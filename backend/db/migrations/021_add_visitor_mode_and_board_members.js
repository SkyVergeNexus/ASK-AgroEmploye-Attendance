// Migration 021: add visitor_mode toggle to settings and board_members table
// so the public visitor page can switch between guest and board sign-in.

async function columnExists(db, table, column) {
  const [rows] = await db.query(`
    SELECT COLUMN_NAME
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = ?
      AND COLUMN_NAME = ?
  `, [table, column]);
  return rows.length > 0;
}

async function tableExists(db, table) {
  const [rows] = await db.query(`
    SELECT TABLE_NAME
    FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = ?
  `, [table]);
  return rows.length > 0;
}

exports.up = async function (db) {
  // 1. settings.visitor_mode — controls which public form is shown
  if (!(await columnExists(db, 'settings', 'visitor_mode'))) {
    await db.query(
      "ALTER TABLE settings ADD COLUMN visitor_mode ENUM('guest','board') NOT NULL DEFAULT 'guest' AFTER company_name"
    );
  }

  // 2. board_members — one row per board member check-in
  if (!(await tableExists(db, 'board_members'))) {
    await db.query(`
      CREATE TABLE board_members (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(120) NOT NULL,
        phone VARCHAR(30) NOT NULL,
        email VARCHAR(160) NOT NULL,
        gender ENUM('male','female','other') NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_board_created (created_at),
        INDEX idx_board_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
  }
};

exports.down = async function (db) {
  if (await tableExists(db, 'board_members')) {
    await db.query('DROP TABLE IF EXISTS board_members');
  }

  if (await columnExists(db, 'settings', 'visitor_mode')) {
    await db.query('ALTER TABLE settings DROP COLUMN visitor_mode');
  }
};