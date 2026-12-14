import { useState } from 'react';
import { LockOutlined, MailOutlined, HomeOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { useNavigate } from 'react-router';
import { supabase } from '../lib/supabase';

const { Title, Text } = Typography;

type LoginValues = {
    email: string;
    password: string;
};

function LoginPage() {
    const navigate = useNavigate();
    const [authError, setAuthError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async ({ email, password }: LoginValues) => {
        setAuthError(null);
        setIsSubmitting(true);

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                setAuthError(error.message);
                return;
            }

            if (!data.session) {
                setAuthError('Sign-in completed without an active session.');
                return;
            }

            navigate('/dashboard');
        } catch (error) {
            setAuthError(
                error instanceof Error
                    ? error.message
                    : 'An unexpected error occurred while signing in.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="login-page">
            <Card className="login-card" variant="borderless">
                <div className="login-brand">
                    <div className="login-brand-mark">
                        <HomeOutlined />
                    </div>
                    <div>
                        <strong>Long Creek Haven Care Home</strong>
                        <span>Care Home Management </span>
                    </div>
                </div>

                <div className="login-heading">
                    <Title level={1}>Welcome back</Title>
                    <Text>Sign in to your account.</Text>
                </div>

                <Form
                    layout="vertical"
                    requiredMark={false}
                    className="login-form"
                    onFinish={handleSubmit}
                    onValuesChange={() => setAuthError(null)}
                >
                    <Form.Item
                        label="Email address"
                        name="email"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter your email address.',
                            },
                            {
                                type: 'email',
                                message: 'Please enter a valid email address.',
                            },
                        ]}
                    >
                        <Input
                            size="large"
                            prefix={<MailOutlined />}
                            autoComplete="email"
                            placeholder="you@example.com"
                        />
                    </Form.Item>

                    <Form.Item
                        label="Password"
                        name="password"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter your password.',
                            },
                        ]}
                    >
                        <Input.Password
                            size="large"
                            prefix={<LockOutlined />}
                            autoComplete="current-password"
                            placeholder="Enter your password"
                        />
                    </Form.Item>

                    <div className="login-options">
                        <a href="mailto:longcreekhavencarehome@gmail.com?subject=Password%20reset">
                            Forgot password?
                        </a>
                    </div>

                    {authError && (
                        <Alert
                            type="error"
                            showIcon
                            title={authError}
                            className="login-notice"
                        />
                    )}

                    <Button
                        className="login-submit"
                        htmlType="submit"
                        size="large"
                        type="primary"
                        block
                        loading={isSubmitting}
                    >
                        Sign in
                    </Button>
                </Form>

                <div className="login-account-link">
                    <Text>Need access?</Text>{' '}
                    <a href="mailto:longcreekhavencarehome@gmail.com?subject=Care%20Toolkit%20Access%20Request">
                        Contact a care home admin
                    </a>
                </div>
            </Card>
        </main>
    );
}

export default LoginPage;
