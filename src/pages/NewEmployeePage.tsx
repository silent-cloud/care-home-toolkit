import { useState } from 'react';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button, Layout, message, Typography } from 'antd';
import { useNavigate } from 'react-router';
import AppSidebar from '../components/AppSidebar';
import EmployeeForm, {
    type EmployeeFormValues,
} from '../components/EmployeeForm';
import { manageEmployee } from '../lib/employee-admin';

const { Content, Header } = Layout;
const { Title, Text } = Typography;

function NewEmployeePage() {
    const navigate = useNavigate();
    const [activeNav, setActiveNav] = useState('employees');
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (values: EmployeeFormValues) => {
        setSubmitError(null);
        setIsSubmitting(true);

        try {
            const result = await manageEmployee({
                action: 'create',
                firstName: values.firstName.trim(),
                lastName: values.lastName.trim(),
                email: values.email.trim(),
                jobTitle: values.jobTitle?.trim(),
            });

            if (result.error) {
                setSubmitError(result.error);
                return;
            }

            message.success('Employee invitation sent.');
            navigate('/employees');
        } catch {
            setSubmitError(
                'We could not add this employee. Please try again or contact support.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Layout className="app-shell">
            <AppSidebar activeKey={activeNav} onSelect={setActiveNav} />

            <Layout className="workspace">
                <Header className="topbar">
                    <div>
                        <Title level={2}>Add employee</Title>
                    </div>
                    <Button
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate('/employees')}
                    >
                        Back to employees
                    </Button>
                </Header>

                <Content className="dashboard residents-page">
                    <EmployeeForm
                        mode="create"
                        title="Employee details"
                        description="Create an Auth account and invite the employee"
                        submitError={submitError}
                        isSubmitting={isSubmitting}
                        onSubmit={handleSubmit}
                        onCancel={() => navigate('/employees')}
                        onValuesChange={() => setSubmitError(null)}
                    />
                </Content>
            </Layout>
        </Layout>
    );
}

export default NewEmployeePage;
