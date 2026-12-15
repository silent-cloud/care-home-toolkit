import {
    Alert,
    Button,
    Card,
    Col,
    Form,
    Input,
    Row,
    Select,
    Typography,
} from 'antd';

const { Title, Text } = Typography;

export type ResidentFormValues = {
    residentFirstName: string;
    residentLastName: string;
    residentMiddleName?: string;
    careStartDate?: string;
    careEndDate?: string;
    memo?: string;
    contactFirstName: string;
    contactLastName: string;
    contactMiddleName?: string;
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    email?: string;
    phoneNumber?: string;
    phoneType?: string;
};

type ResidentFormProps = {
    mode: 'create' | 'edit';
    title: string;
    description: string;
    submitLabel: string;
    initialValues?: Partial<ResidentFormValues>;
    submitError: string | null;
    isSubmitting: boolean;
    additionalMethodsNotice?: string;
    onSubmit: (values: ResidentFormValues) => void | Promise<void>;
    onCancel: () => void;
    onValuesChange: () => void;
};

function ResidentForm({
    mode,
    title,
    description,
    submitLabel,
    initialValues,
    submitError,
    isSubmitting,
    additionalMethodsNotice,
    onSubmit,
    onCancel,
    onValuesChange,
}: ResidentFormProps) {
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
                    title="Resident information"
                    description="Resident and contact first and last names, email, and phone number are required. Other information is optional."
                    className="resident-form-notice"
                />

                {additionalMethodsNotice && (
                    <Alert
                        type="warning"
                        showIcon
                        title="Additional contact methods"
                        description={additionalMethodsNotice}
                        className="resident-form-notice"
                    />
                )}

                {submitError && (
                    <Alert
                        type="error"
                        showIcon
                        title={
                            mode === 'create'
                                ? 'Resident could not be fully saved'
                                : 'Resident could not be fully updated'
                        }
                        description={submitError}
                        className="resident-form-notice"
                    />
                )}

                <Form<ResidentFormValues>
                    layout="vertical"
                    initialValues={{ phoneType: 'mobile', ...initialValues }}
                    onFinish={onSubmit}
                    onValuesChange={onValuesChange}
                >
                    <Title level={5}>Resident</Title>
                    <Row gutter={16}>
                        <Col xs={24} sm={8}>
                            <Form.Item
                                label="First name"
                                name="residentFirstName"
                                required
                                rules={[
                                    {
                                        required: true,
                                        whitespace: true,
                                        message:
                                            'Enter the resident’s first name.',
                                    },
                                ]}
                            >
                                <Input autoComplete="given-name" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={8}>
                            <Form.Item
                                label="Last name"
                                name="residentLastName"
                                required
                                rules={[
                                    {
                                        required: true,
                                        whitespace: true,
                                        message:
                                            'Enter the resident’s last name.',
                                    },
                                ]}
                            >
                                <Input autoComplete="family-name" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={8}>
                            <Form.Item
                                label="Middle name"
                                name="residentMiddleName"
                            >
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Care start date"
                                name="careStartDate"
                            >
                                <Input type="date" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item label="Care end date" name="careEndDate">
                                <Input type="date" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item label="Memo" name="memo">
                        <Input.TextArea rows={3} />
                    </Form.Item>

                    <Title level={5}>Contact</Title>
                    <Row gutter={16}>
                        <Col xs={24} sm={8}>
                            <Form.Item
                                label="First name"
                                name="contactFirstName"
                                required
                                rules={[
                                    {
                                        required: true,
                                        whitespace: true,
                                        message:
                                            'Enter the contact’s first name.',
                                    },
                                ]}
                            >
                                <Input autoComplete="given-name" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={8}>
                            <Form.Item
                                label="Last name"
                                name="contactLastName"
                                required
                                rules={[
                                    {
                                        required: true,
                                        whitespace: true,
                                        message:
                                            'Enter the contact’s last name.',
                                    },
                                ]}
                            >
                                <Input autoComplete="family-name" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={8}>
                            <Form.Item
                                label="Middle name"
                                name="contactMiddleName"
                            >
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item label="Street" name="street">
                                <Input autoComplete="street-address" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item label="City" name="city">
                                <Input autoComplete="address-level2" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item label="State" name="state">
                                <Input
                                    autoComplete="address-level1"
                                    maxLength={100}
                                />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item label="ZIP code" name="zipCode">
                                <Input autoComplete="postal-code" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Email"
                                name="email"
                                required
                                rules={[
                                    {
                                        required: true,
                                        whitespace: true,
                                        message:
                                            'Enter the contact’s email address.',
                                    },
                                    {
                                        type: 'email',
                                        message: 'Enter a valid email address.',
                                    },
                                ]}
                            >
                                <Input autoComplete="email" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item
                                label="Phone number"
                                name="phoneNumber"
                                required
                                rules={[
                                    {
                                        required: true,
                                        whitespace: true,
                                        message:
                                            'Enter the contact’s phone number.',
                                    },
                                ]}
                            >
                                <Input autoComplete="tel" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12}>
                            <Form.Item label="Phone type" name="phoneType">
                                <Select
                                    options={[
                                        { value: 'mobile', label: 'Mobile' },
                                        { value: 'home', label: 'Home' },
                                        { value: 'work', label: 'Work' },
                                        { value: 'other', label: 'Other' },
                                    ]}
                                />
                            </Form.Item>
                        </Col>
                    </Row>

                    <div className="resident-form-actions">
                        <Button onClick={onCancel} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={isSubmitting}
                        >
                            {submitLabel}
                        </Button>
                    </div>
                </Form>
            </div>
        </Card>
    );
}

export default ResidentForm;
