import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Button, Card, Form, Input, Select, Space, Typography, message, Tag,
} from 'antd';
import {
  ArrowLeftOutlined, CheckCircleOutlined, PhoneOutlined, UserOutlined,
  MailOutlined, CrownOutlined, SafetyCertificateOutlined, StarFilled,
  TeamOutlined, TrophyOutlined, IdcardOutlined,
} from '@ant-design/icons';
import api from '../api/axios';

const { Title, Text, Paragraph } = Typography;

const BRAND = '#064e3b';
const GOLD = '#b45309';
const GOLD_SOFT = '#fef3c7';

export default function BoardRegister() {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState(null);

  const submit = async (values) => {
    if (submitting) return; // guard against double-fire
    setSubmitting(true);
    try {
      const { data } = await api.post('/board/register', values);
      setRegistered(data);
      // Friendlier message when this is a repeat check-in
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

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(1200px 600px at 0% 0%, #065f46 0%, #022c22 55%, #000 100%)',
        padding: '48px 16px 64px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* decorative glows */}
      <div style={{ position: 'absolute', top: -120, right: -120, width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,0.35), transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -140, left: -100, width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.30), transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: 1080, margin: '0 auto', position: 'relative' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Space size={8} style={{ marginBottom: 12 }}>
            <CrownOutlined style={{ color: '#fbbf24', fontSize: 22 }} />
            <Text style={{ color: '#fbbf24', letterSpacing: 3, fontWeight: 700, fontSize: 12 }}>
              ASK AGROBUSINESS · BOARD OF DIRECTORS
            </Text>
            <CrownOutlined style={{ color: '#fbbf24', fontSize: 22 }} />
          </Space>
          <Title
            level={1}
            style={{
              color: '#fff',
              margin: 0,
              fontSize: 42,
              lineHeight: 1.1,
              letterSpacing: -0.5,
              textShadow: '0 2px 20px rgba(0,0,0,0.4)',
            }}
          >
            Board Meeting Sign-In
          </Title>
          <Paragraph style={{ color: '#a7f3d0', marginTop: 12, fontSize: 15 }}>
            Please confirm your attendance. This is used only to prepare the meeting and welcome you.
          </Paragraph>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1fr)',
            gap: 24,
            alignItems: 'stretch',
          }}
          className="board-grid"
        >
          {/* LEFT: form card */}
          <Card
            variant="borderless"
            style={{
              borderRadius: 20,
              boxShadow: '0 30px 60px -20px rgba(0,0,0,0.6)',
              background: 'rgba(255,255,255,0.98)',
              backdropFilter: 'blur(10px)',
            }}
            styles={{ body: { padding: '32px 32px 28px' } }}
          >
            {registered ? (
              <div style={{ textAlign: 'center', padding: '24px 8px' }}>
                <div
                  style={{
                    width: 84, height: 84, margin: '0 auto 20px',
                    borderRadius: '50%',
                    background: `linear-gradient(135deg, ${GOLD}, #f59e0b)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: `0 10px 30px -8px ${GOLD}`,
                  }}
                >
                  <CheckCircleOutlined style={{ color: '#fff', fontSize: 42 }} />
                </div>
                <Title level={3} style={{ margin: 0, color: BRAND }}>
                  {registered.already_registered ? 'Already signed in' : 'Welcome, Director'}
                </Title>
                <Paragraph type="secondary" style={{ marginTop: 8 }}>
                  {registered.already_registered
                    ? 'You have already signed in for today. We look forward to seeing you at the meeting.'
                    : 'Your attendance has been recorded. We are honoured to have you with us today.'}
                </Paragraph>
                <div
                  style={{
                    marginTop: 16, display: 'inline-block',
                    padding: '10px 16px', borderRadius: 10,
                    background: GOLD_SOFT, border: `1px dashed ${GOLD}`,
                  }}
                >
                  <Text style={{ color: GOLD, fontWeight: 700, letterSpacing: 1 }}>
                    <IdcardOutlined /> PASS #{registered.board_member_id}
                  </Text>
                </div>
                <div style={{ marginTop: 28 }}>
                  <Link to="/login">
                    <Button type="primary" size="large" icon={<ArrowLeftOutlined />} style={{ background: BRAND }}>
                      Return to login
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
                  <div
                    style={{
                      width: 44, height: 44, borderRadius: 12,
                      background: `linear-gradient(135deg, ${BRAND}, #047857)`,
                      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 20,
                    }}
                  >
                    <CrownOutlined />
                  </div>
                  <div>
                    <Title level={4} style={{ margin: 0, color: BRAND }}>Confirm your attendance</Title>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      Just the essentials — name, phone and email.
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
                      placeholder="e.g. Dr. Jane Doe"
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
                      placeholder="+254 7xx xxx xxx"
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

          {/* RIGHT: prestige panel */}
          <div
            style={{
              borderRadius: 20,
              padding: 28,
              color: '#ecfdf5',
              background:
                'linear-gradient(160deg, rgba(6,95,70,0.85) 0%, rgba(2,44,34,0.95) 60%, rgba(0,0,0,0.9) 100%)',
              border: '1px solid rgba(251,191,36,0.35)',
              boxShadow: 'inset 0 0 60px rgba(251,191,36,0.08)',
              display: 'flex', flexDirection: 'column', gap: 22,
            }}
          >
            <div>
              <Tag
                style={{
                  background: 'transparent',
                  border: '1px solid #fbbf24',
                  color: '#fbbf24',
                  fontWeight: 600,
                  letterSpacing: 1.5,
                  padding: '4px 10px',
                }}
              >
                <StarFilled /> BOARD SESSION
              </Tag>
              <Title level={3} style={{ color: '#fff', margin: '14px 0 6px' }}>
                Governance. Vision. Growth.
              </Title>
              <Text style={{ color: '#a7f3d0', fontSize: 14, lineHeight: 1.6 }}>
                A meeting of minds shaping the future of agribusiness in the region.
              </Text>
            </div>

            <div style={{ height: 1, background: 'rgba(251,191,36,0.25)' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { icon: <TeamOutlined />, title: 'Executive attendance', text: 'Your presence is logged for the meeting record.' },
                { icon: <TrophyOutlined />, title: 'Priority welcome', text: 'Fast-track sign-in for board members.' },
                { icon: <SafetyCertificateOutlined />, title: 'Confidential', text: 'Details stay within the organisation.' },
              ].map((item) => (
                <div key={item.title} style={{ display: 'flex', gap: 12 }}>
                  <div
                    style={{
                      width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                      background: 'rgba(251,191,36,0.15)',
                      border: '1px solid rgba(251,191,36,0.35)',
                      color: '#fbbf24',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <Text strong style={{ color: '#fff', display: 'block', fontSize: 14 }}>{item.title}</Text>
                    <Text style={{ color: '#a7f3d0', fontSize: 12.5 }}>{item.text}</Text>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ height: 3, flex: 1, borderRadius: 2, background: i === 0 ? '#fbbf24' : 'rgba(251,191,36,0.25)' }} />
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 26, textAlign: 'center' }}>
          <Link to="/login" style={{ color: '#a7f3d0' }}>
            <Space>
              <ArrowLeftOutlined />
              Return to employee login
            </Space>
          </Link>
        </div>
      </div>

      {/* responsive tweak */}
      <style>{`
        @media (max-width: 820px) {
          .board-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}