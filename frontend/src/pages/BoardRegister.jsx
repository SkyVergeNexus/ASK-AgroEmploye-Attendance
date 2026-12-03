import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Button, Card, Form, Input, Select, Space, Typography, message,
} from 'antd';
import {
  ArrowLeftOutlined, CheckCircleOutlined, PhoneOutlined, UserOutlined,
  MailOutlined, CrownOutlined, SafetyCertificateOutlined, LogoutOutlined,
} from '@ant-design/icons';
import api from '../api/axios';

const { Title, Text, Paragraph } = Typography;

const BRAND = '#064e3b';
const GOLD = '#b45309';

const COMPANY = 'Angel Commodities';
const AUTO_EXIT_SECONDS = 8;

export default function BoardRegister() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState(null); // { board_member_id, already_registered }
  const [registeredName, setRegisteredName] = useState('');
  const [countdown, setCountdown] = useState(AUTO_EXIT_SECONDS);
  const [exiting, setExiting] = useState(false);

  const submit = async (values) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/board/register', values);
      setRegistered(data);
      setRegisteredName((values.full_name || '').trim().split(' ')[0] || '');
      if (data?.already_registered) {
        message.success('You have already signed in — welcome back!');
      } else {
        message.success('Welcome aboard');
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Auto exit countdown after a successful sign-in
  useEffect(() => {
    if (!registered || exiting) return;
    if (countdown <= 0) {
      handleExit();
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registered, countdown, exiting]);

  const handleExit = () => {
    if (exiting) return;
    setExiting(true);
    // Clear anything the board member may have left on this tab
    try { sessionStorage.clear(); } catch { /* ignore */ }
    try { localStorage.removeItem('board_pass'); } catch { /* ignore */ }
    // Navigate to login (public page) — the app shell will not try to keep
    // them signed in because there is no auth session here.
    navigate('/login', { replace: true });
    // Best-effort: if the tab was opened via window.open, try to close it.
    // Browsers block this if the tab wasn't script-opened, so it's a no-op
    // in most cases — the redirect above already does the job.
    setTimeout(() => {
      try { window.close(); } catch { /* ignore */ }
    }, 150);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(1200px 600px at 50% -10%, #065f46 0%, #022c22 55%, #000 100%)',
        padding: '56px 16px 72px',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
      }}
    >
      {/* decorative glows */}
      <div
        style={{
          position: 'absolute', top: -120, right: -120, width: 380, height: 380,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(245,158,11,0.30), transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute', bottom: -140, left: -100, width: 420, height: 420,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16,185,129,0.25), transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ width: '100%', maxWidth: 560, position: 'relative' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Space size={8} style={{ marginBottom: 14 }}>
            <CrownOutlined style={{ color: '#fbbf24', fontSize: 18 }} />
            <Text
              style={{
                color: '#fbbf24', letterSpacing: 3.5, fontWeight: 700, fontSize: 11,
              }}
            >
              {COMPANY.toUpperCase()} · BOARD OF DIRECTORS
            </Text>
            <CrownOutlined style={{ color: '#fbbf24', fontSize: 18 }} />
          </Space>
          <Title
            level={1}
            style={{
              color: '#fff',
              margin: 0,
              fontSize: 36,
              lineHeight: 1.15,
              letterSpacing: -0.5,
              textShadow: '0 2px 20px rgba(0,0,0,0.4)',
            }}
          >
            Board Meeting Sign-In
          </Title>
          <Paragraph style={{ color: '#a7f3d0', marginTop: 12, fontSize: 14, marginBottom: 0 }}>
            Please confirm your attendance. This information is used solely to prepare for today&apos;s meeting.
          </Paragraph>
        </div>

        {/* Card */}
        <Card
          variant="borderless"
          style={{
            borderRadius: 18,
            boxShadow: '0 30px 60px -20px rgba(0,0,0,0.6)',
            background: 'rgba(255,255,255,0.98)',
            backdropFilter: 'blur(10px)',
          }}
          styles={{ body: { padding: '34px 32px 30px' } }}
        >
          {registered ? (
            /* ============ SUCCESS ============ */
            <div style={{ textAlign: 'center', padding: '10px 4px' }}>
              <div
                style={{
                  width: 76, height: 76, margin: '0 auto 22px',
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${GOLD}, #f59e0b)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 10px 30px -8px ${GOLD}`,
                }}
              >
                <CheckCircleOutlined style={{ color: '#fff', fontSize: 38 }} />
              </div>

              <Title level={3} style={{ margin: 0, color: BRAND, fontWeight: 700 }}>
                Welcome{registeredName ? `, ${registeredName}` : ''}
              </Title>
              <Paragraph style={{ marginTop: 10, color: '#475569', fontSize: 14.5, lineHeight: 1.65 }}>
                {registered.already_registered
                  ? `We are glad to have you back at this board meeting. Your earlier sign-in has been noted.`
                  : `Thank you for joining us at this board meeting. We are honoured to have you with us today.`}
              </Paragraph>

              <div
                style={{
                  marginTop: 24,
                  display: 'inline-block',
                  padding: '10px 16px',
                  borderRadius: 10,
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                }}
              >
                <Text style={{ color: BRAND, fontSize: 12.5, fontWeight: 600 }}>
                  <SafetyCertificateOutlined style={{ marginRight: 6 }} />
                  Your attendance has been recorded.
                </Text>
              </div>

              <div style={{ marginTop: 26 }}>
                <Button
                  type="primary"
                  size="large"
                  icon={<LogoutOutlined />}
                  onClick={handleExit}
                  loading={exiting}
                  style={{
                    background: BRAND,
                    border: 'none',
                    height: 48,
                    minWidth: 220,
                    fontWeight: 600,
                  }}
                >
                  Close and exit
                </Button>
              </div>

              <div style={{ marginTop: 14 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {exiting
                    ? 'Signing you out…'
                    : `You will be automatically signed out in ${countdown} second${countdown === 1 ? '' : 's'}.`}
                </Text>
              </div>
            </div>
          ) : (
            /* ============ FORM ============ */
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
                <div
                  style={{
                    width: 44, height: 44, borderRadius: 12,
                    background: `linear-gradient(135deg, ${BRAND}, #047857)`,
                    color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20,
                  }}
                >
                  <CrownOutlined />
                </div>
                <div>
                  <Title level={4} style={{ margin: 0, color: BRAND }}>
                    Confirm your attendance
                  </Title>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Name, phone, and email — that&apos;s all we need.
                  </Text>
                </div>
              </div>

              <Form form={form} layout="vertical" requiredMark="optional" onFinish={submit}>
                <Form.Item
                  label="Full name"
                  name="full_name"
                  rules={[
                    { required: true, whitespace: true, message: 'Please enter your full name' },
                    { max: 120, message: 'Name must be 120 characters or fewer' },
                  ]}
                >
                  <Input
                    prefix={<UserOutlined style={{ color: BRAND }} />}
                    placeholder="e.g. Kojo Mensah"
                    size="large"
                    autoComplete="name"
                    disabled={submitting}
                  />
                </Form.Item>

                <Form.Item
                  label="Phone number"
                  name="phone"
                  rules={[
                    { required: true, whitespace: true, message: 'Please enter your phone number' },
                    { max: 30, message: 'Phone number must be 30 characters or fewer' },
                  ]}
                >
                  <Input
                    prefix={<PhoneOutlined style={{ color: BRAND }} />}
                    placeholder="+233 5x xxx xxxx"
                    size="large"
                    autoComplete="tel"
                    disabled={submitting}
                  />
                </Form.Item>

                <Form.Item
                  label="Email address"
                  name="email"
                  rules={[
                    { required: true, message: 'Please enter your email' },
                    { type: 'email', message: 'Enter a valid email address' },
                    { max: 160, message: 'Email must be 160 characters or fewer' },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined style={{ color: BRAND }} />}
                    placeholder="director@company.com"
                    size="large"
                    autoComplete="email"
                    disabled={submitting}
                  />
                </Form.Item>

                <Form.Item label="Gender (optional)" name="gender">
                  <Select
                    allowClear
                    size="large"
                    placeholder="Select if you wish"
                    disabled={submitting}
                    options={[
                      { value: 'female', label: 'Female' },
                      { value: 'male', label: 'Male' },
                      { value: 'other', label: 'Other' },
                    ]}
                  />
                </Form.Item>

                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  loading={submitting}
                  disabled={submitting}
                  style={{
                    marginTop: 6,
                    height: 50,
                    fontWeight: 700,
                    letterSpacing: 0.5,
                    background: `linear-gradient(135deg, ${BRAND}, #047857)`,
                    border: 'none',
                    boxShadow: `0 10px 24px -10px ${BRAND}`,
                  }}
                >
                  {submitting ? 'Signing in…' : 'Sign in to the board meeting'}
                </Button>

                <div style={{ textAlign: 'center', marginTop: 14 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    <SafetyCertificateOutlined /> Your details are used only for this meeting.
                  </Text>
                </div>
              </Form>
            </>
          )}
        </Card>

        {/* Only show the return link on the FORM screen; on success the exit button handles navigation */}
        {!registered && (
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <Link to="/login" style={{ color: '#a7f3d0', fontSize: 13 }}>
              <Space>
                <ArrowLeftOutlined />
                Return to login
              </Space>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}