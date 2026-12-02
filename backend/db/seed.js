require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const { normalizeCompanyEmail } = require('../helpers/companyEmail');

const REQUIRED = [
  'DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME',
  'SEED_ADMIN_CODE', 'SEED_ADMIN_NAME', 'SEED_ADMIN_EMAIL', 'SEED_ADMIN_PASSWORD',
];

for (const k of REQUIRED) {
  if (!process.env[k]) {
    console.error(`[seed] missing env var: ${k}`);
    process.exit(1);
  }
}

const DEPARTMENTS = {
  Operations: ['Field Officer', 'Supervisor', 'Operations Manager'],
  Finance: ['Accountant', 'Finance Officer'],
  HR: ['Recruiter', 'HR Officer'],
  Sales: ['Sales Rep', 'Sales Manager'],
};

// Primary admin is required; secondary admin is optional (skipped if env vars absent).
const ADMINS = [
  {
    label:    'admin',
    code:     process.env.SEED_ADMIN_CODE,
    name:     process.env.SEED_ADMIN_NAME,
    email:    process.env.SEED_ADMIN_EMAIL,
    password: process.env.SEED_ADMIN_PASSWORD,
    gender:   process.env.SEED_ADMIN_GENDER || null,
    dept:     process.env.SEED_ADMIN_DEPARTMENT,
    role:     process.env.SEED_ADMIN_ROLE,
  },
  {
    label:    'admin2',
    code:     process.env.SEED_ADMIN2_CODE,
    name:     process.env.SEED_ADMIN2_NAME,
    email:    process.env.SEED_ADMIN2_EMAIL,
    password: process.env.SEED_ADMIN2_PASSWORD,
    gender:   process.env.SEED_ADMIN2_GENDER || null,
    dept:     process.env.SEED_ADMIN2_DEPARTMENT,
    role:     process.env.SEED_ADMIN2_ROLE,
  },
];

// Validate the primary admin email up front (fail fast).
const primaryEmail = normalizeCompanyEmail(process.env.SEED_ADMIN_EMAIL);
if (!primaryEmail) {
  console.error('[seed] SEED_ADMIN_EMAIL must end in @angelcommoditiesltd.org');
  process.exit(1);
}

async function main() {
  const started = Date.now();
  console.log('[seed] connecting to', process.env.DB_HOST, 'port', process.env.DB_PORT || 3306);

  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: { rejectUnauthorized: false },
  });

  // Verify migrations have been applied. If not, abort.
  const [tables] = await db.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME IN
       ('departments','roles','employees','attendance','settings','early_leave_requests','attendance_presence_events')`,
    [process.env.DB_NAME]
  );
  if (tables.length < 7) {
    console.error('[seed] Required tables missing. Run "npm run db:migrate" first.');
    await db.end();
    process.exit(1);
  }
  console.log('[seed] all required tables present');

  await db.beginTransaction();
  try {
    // --- Departments ---
    for (const name of Object.keys(DEPARTMENTS)) {
      await db.query('INSERT IGNORE INTO departments (name) VALUES (?)', [name]);
    }

    // --- Roles ---
    const [deptRows] = await db.query('SELECT id, name FROM departments');
    const deptMap = Object.fromEntries(deptRows.map((d) => [d.name, d.id]));

    for (const [dept, roles] of Object.entries(DEPARTMENTS)) {
      const deptId = deptMap[dept];
      if (!deptId) continue;
      for (const role of roles) {
        await db.query(
          'INSERT IGNORE INTO roles (department_id, name) VALUES (?, ?)',
          [deptId, role]
        );
      }
    }
    console.log('[seed] departments + roles ensured');

    // --- Admin users ---
    const createdEmails = [];

    for (const admin of ADMINS) {
      // Skip optional admins whose required fields are missing.
      if (!admin.code || !admin.email || !admin.password) {
        if (admin.label !== 'admin') {
          console.log(`[seed] ${admin.label} not configured — skipping`);
          continue;
        }
        // Primary admin missing would have been caught by REQUIRED loop, but belt-and-braces:
        throw new Error(`[seed] ${admin.label} missing required fields`);
      }

      const email = normalizeCompanyEmail(admin.email);
      if (!email) {
        throw new Error(`[seed] ${admin.label} email must end in @angelcommoditiesltd.org: ${admin.email}`);
      }

      const [existing] = await db.query(
        'SELECT id, is_approved FROM employees WHERE email = ?',
        [email]
      );

      if (existing.length === 0) {
        let deptId = null;
        if (admin.dept) {
          const [deptRow] = await db.query(
            'SELECT id FROM departments WHERE name = ?',
            [admin.dept]
          );
          deptId = deptRow[0]?.id || null;
        }

        let roleId = null;
        if (deptId && admin.role) {
          const [roleRow] = await db.query(
            'SELECT id FROM roles WHERE department_id = ? AND name = ?',
            [deptId, admin.role]
          );
          roleId = roleRow[0]?.id || null;
        }

        const hash = await bcrypt.hash(admin.password, 10);
        await db.query(
          `INSERT INTO employees
            (employee_code, full_name, email, password_hash, gender, department_id, role_id, system_role, is_approved, approval_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'admin', TRUE, 'approved')`,
          [admin.code, admin.name, email, hash, admin.gender, deptId, roleId]
        );
        console.log(`[seed] ${admin.label} created: ${email}`);
        createdEmails.push(email);
      } else if (!existing[0].is_approved) {
        await db.query(
          "UPDATE employees SET is_approved = TRUE, approval_status = 'approved' WHERE id = ?",
          [existing[0].id]
        );
        console.log(`[seed] ${admin.label} existing force-approved: ${email}`);
      } else {
        console.log(`[seed] ${admin.label} already exists: ${email}`);
      }
    }

    await db.commit();

    if (process.env.SEED_SHOW_CREDENTIALS === 'true') {
      console.log('\n================ ADMIN LOGINS ================');
      for (const admin of ADMINS) {
        if (!admin.email || !admin.password) continue;
        const email = normalizeCompanyEmail(admin.email);
        if (!email) continue;
        console.log(`  [${admin.label}]`);
        console.log('    Email    :', email);
        console.log('    Password :', admin.password);
      }
      console.log('=============================================\n');
    }

    console.log(`[seed] done in ${Date.now() - started}ms`);
  } catch (err) {
    await db.rollback();
    throw err;
  } finally {
    await db.end();
  }
}

main().catch((err) => {
  console.error('[seed] FAILED:', err.message);
  process.exit(1);
});