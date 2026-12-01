import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Typography, theme } from 'antd';
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, type LoginState } from '../../shared/auth/AuthContext';
import { loginErrorMessage } from './loginError';

interface LoginForm {
  username: string;
  password: string;
}

export default function LoginPage() {
  const { isLoggedIn, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = theme.useToken();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const state = location.state as LoginState | null;
  const from = state?.from ?? '/';

  if (isLoggedIn) return <Navigate to={from} replace />;

  const onFinish = async (values: LoginForm) => {
    setLoading(true);
    setError(null);
    try {
      await login(values.username, values.password);
      void navigate(from, { replace: true });
    } catch (e) {
      setError(loginErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: token.colorBgLayout,
        padding: 16,
      }}
    >
      <Card style={{ width: '100%', maxWidth: 380 }}>
        <Typography.Title level={3} style={{ marginTop: 0 }}>
          두식 관리자
        </Typography.Title>
        <Typography.Paragraph type="secondary">관리자 계정으로 로그인하세요.</Typography.Paragraph>
        {error ? (
          <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />
        ) : (
          state?.reason === 'expired' && (
            <Alert
              type="info"
              showIcon
              message="로그인 시간이 끝났어요. 다시 로그인하면 보던 화면으로 돌아가요."
              style={{ marginBottom: 16 }}
            />
          )
        )}
        <Form<LoginForm> layout="vertical" onFinish={(v) => void onFinish(v)} requiredMark={false}>
          <Form.Item
            label="아이디"
            name="username"
            rules={[{ required: true, message: '아이디를 입력하세요.' }]}
          >
            <Input id="username" prefix={<UserOutlined />} autoComplete="username" />
          </Form.Item>
          <Form.Item
            label="비밀번호"
            name="password"
            rules={[{ required: true, message: '비밀번호를 입력하세요.' }]}
          >
            <Input.Password
              id="password"
              prefix={<LockOutlined />}
              autoComplete="current-password"
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            로그인
          </Button>
        </Form>
      </Card>
    </div>
  );
}
