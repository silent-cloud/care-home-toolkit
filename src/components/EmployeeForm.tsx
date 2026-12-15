import { Alert, Button, Card, Col, Form, Input, Row, Typography } from 'antd';

const { Title, Text } = Typography;

export type EmployeeFormValues = {
    firstName: string;
    lastName: string;
    email: string;
    jobTitle?: string;
};

type EmployeeFormProps = {
    mode: 'create' | 'edit';
    title: string;
    description: string;
    initialValues?: Partial<EmployeeFormValues>;
    submitError: string | null;
    isSubmitting: boolean;
    onSubmit: (values: EmployeeFormValues) => void | Promise<void>;
    onCancel: () => void;
    onValuesChange: () => void;
};

function EmployeeForm({
    mode,
    title,
    description,
    initialValues,
    submitError,
    isSubmitting,
    onSubmit,
    onCancel,
    onValuesChange,
}: EmployeeFormProps) {
    return (
        <Card
            className="residents-panel resident-form-card"
            title={
                <div className="panel-title">
                    <Title level={4}>{title}</Title>
                    <Text>{description}</Text>
                </div>
            }
            variant="borderless"
        >
            <div className="resident-form-content">
                <Alert
                    type="info"
                    showIcon
                    title={
                        mode === 'create'
                            ? 'An invitation will be sent'
                            : 'Linked Auth account'
                    }
                    description={
                        mode === 'create'
                            ? 'This creates a Supabase Auth account and sends an invitation email. The employee can set their password from the invitation link.'
                            : 'Changing the email updates the employee’s Supabase Auth sign-in email as well as their profile.'
                    }
                    className="resident-form-notice"
                />

                {submitError && (
                    <Alert
                        type="error"
                        showIcon
                        title={
                            mode === 'create'
                                ? 'Employee could not be added'
                                : 'Employee could not be updated'
                        }
                        description={submitError}
                        className="resident-form-notice"
                    />
                )}

                <Form<EmployeeFormValues>
                    layout="vertical"
                    initialValues={initialValues}
                    onFinish={onSubmit}
                    onValuesChange={onValuesChange}
                >
                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="First name"
                                name="firstName"
                                required
                                rules={[
                                    {
                                        required: true,
                                        whitespace: true,
                                        message:
                                            'Enter the employee’s first name.',
                                    },
                                    {
                                        max: 100,
                                        message:
                                            'First name must be 100 characters or fewer.',
                                    },
                                ]}
                            >
                                <Input autoComplete="given-name" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Last name"
                                name="lastName"
                                required
                                rules={[
                                    {
                                        required: true,
                                        whitespace: true,
                                        message:
                                            'Enter the employee’s last name.',
                                    },
                                    {
                                        max: 100,
                                        message:
                                            'Last name must be 100 characters or fewer.',
                                    },
                                ]}
                            >
                                <Input autoComplete="family-name" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Job title"
                                name="jobTitle"
                                rules={[
                                    {
                                        max: 100,
                                        message:
                                            'Job title must be 100 characters or fewer.',
                                    },
                                ]}
                            >
                                <Input placeholder="Care assistant" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Email"
                                name="email"
                                extra="This is the employee’s Auth sign-in email."
                                required
                                rules={[
                                    {
                                        required: true,
                                        whitespace: true,
                                        message:
                                            'Enter the employee’s email address.',
                                    },
                                    {
                                        type: 'email',
                                        message: 'Enter a valid email address.',
                                    },
                                    {
                                        max: 254,
                                        message:
                                            'Email must be 254 characters or fewer.',
                                    },
                                ]}
                            >
                                <Input
                                    type="email"
                                    autoComplete="email"
                                    placeholder="employee@example.com"
                                />
                            </Form.Item>
                        </Col>
                    </Row>

                    <div className="resident-form-actions">
                        <Button onClick={onCancel}>Cancel</Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={isSubmitting}
                        >
                            {mode === 'create'
                                ? 'Send invitation'
                                : 'Save changes'}
                        </Button>
                    </div>
                </Form>
            </div>
        </Card>
    );
}

export default EmployeeForm;
