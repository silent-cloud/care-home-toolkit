import { useEffect, useState } from 'react';
import {
    ArrowLeftOutlined,
    DeleteOutlined,
    KeyOutlined,
} from '@ant-design/icons';
import {
    Alert,
    Button,
    Card,
    Layout,
    Modal,
    Spin,
    Space,
    Typography,
    message,
} from 'antd';
import type { Database } from '../lib/database.types';
import { useNavigate, useParams } from 'react-router';
import AppSidebar from '../components/AppSidebar';
import EmployeeForm, {
    type EmployeeFormValues,
} from '../components/EmployeeForm';
import { manageEmployee } from '../lib/employee-admin';
import { supabase } from '../lib/supabase';
import { useAdminContext } from '../contexts/AdminContext';

const { Content, Header } = Layout;
const { Title, Text } = Typography;

type EmployeeRecord = Database['public']['Tables']['employees']['Row'];

function getEmployeeQuery(employeeId: string) {
    return supabase
        .from('employees')
        .select(
            'user_id, first_name, last_name, email, job_title, is_active, created_at',
        )
        .eq('user_id', employeeId)
        .maybeSingle();
}

function EditEmployeePage() {
    const navigate = useNavigate();
    const { user, refresh } = useAdminContext();
    const { employeeId } = useParams();
    const [activeNav, setActiveNav] = useState('employees');
    const [employee, setEmployee] = useState<EmployeeRecord | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isChangingStatus, setIsChangingStatus] = useState(false);
    const [isSendingPasswordReset, setIsSendingPasswordReset] = useState(false);

    useEffect(() => {
        let isCurrent = true;

        const loadEmployee = async () => {
            if (!employeeId) {
                setLoadError(
                    'We could not load this employee. Return to the Employees page and try again.',
                );
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            setLoadError(null);

            try {
                const { data, error } = await getEmployeeQuery(employeeId);

                if (error) {
                    if (isCurrent) {
                        setLoadError(
                            'We could not load this employee. Please try again or contact support.',
                        );
                    }
                    return;
                }

                if (isCurrent) {
                    if (!data) {
                        setLoadError(
                            'This employee was not found or is not available to your account.',
                        );
                    } else {
                        setEmployee(data);
                    }
                }
            } catch {
                if (isCurrent) {
                    setLoadError(
                        'We could not load this employee. Please try again or contact support.',
                    );
                }
            } finally {
                if (isCurrent) {
                    setIsLoading(false);
                }
            }
        };

        void loadEmployee();

        return () => {
            isCurrent = false;
        };
    }, [employeeId]);

    const handleSubmit = async (values: EmployeeFormValues) => {
        if (!employee) {
            return;
        }

        setSubmitError(null);
        setIsSubmitting(true);

        try {
            const result = await manageEmployee({
                action: 'update',
                userId: employee.user_id,
                firstName: values.firstName.trim(),
                lastName: values.lastName.trim(),
                email: values.email.trim(),
                jobTitle: values.jobTitle?.trim(),
            });

            if (result.error) {
                setSubmitError(result.error);
                return;
            }

            if (employee.user_id === user?.id) {
                await refresh();
            }
            message.success('Employee updated.');
            navigate('/employees');
        } catch {
            setSubmitError(
                'We could not update this employee. Please try again or contact support.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSetActive = async (isActive: boolean) => {
        if (!employee) {
            return;
        }

        setSubmitError(null);
        setIsChangingStatus(true);

        try {
            const result = await manageEmployee({
                action: 'set-active',
                userId: employee.user_id,
                isActive,
            });

            if (result.error) {
                setSubmitError(result.error);
                return;
            }

            message.success(
                isActive
                    ? 'Employee account reactivated.'
                    : 'Employee deactivated.',
            );
            navigate('/employees');
        } catch {
            setSubmitError(
                'The employee status could not be changed. Please try again or contact support.',
            );
        } finally {
            setIsChangingStatus(false);
        }
    };

    const handleSendPasswordReset = async () => {
        if (!employee?.email || !employee.is_active) {
            return;
        }

        setSubmitError(null);
        setIsSendingPasswordReset(true);

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(
                employee.email,
            );

            if (error) {
                console.error('Could not send employee password reset:', error);
                setSubmitError(
                    'The password reset email could not be sent. Please try again or contact support.',
                );
                return;
            }

            message.success('Password reset email sent.');
        } catch (error) {
            console.error('Could not send employee password reset:', error);
            setSubmitError(
                'The password reset email could not be sent. Please try again or contact support.',
            );
        } finally {
            setIsSendingPasswordReset(false);
        }
    };

    const initialValues: Partial<EmployeeFormValues> | undefined = employee
        ? {
              firstName: employee.first_name ?? '',
              lastName: employee.last_name ?? '',
              email: employee.email ?? '',
              jobTitle: employee.job_title ?? '',
          }
        : undefined;

    return (
        <Layout className="app-shell">
            <AppSidebar activeKey={activeNav} onSelect={setActiveNav} />

            <Layout className="workspace">
                <Header className="topbar">
                    <div>
                        <Title level={2}>Edit employee</Title>
                    </div>
                    <Space>
                        {!isLoading && !loadError && (
                            <Button
                                icon={<KeyOutlined />}
                                loading={isSendingPasswordReset}
                                disabled={
                                    isSubmitting ||
                                    !employee?.is_active ||
                                    !employee.email
                                }
                                title={
                                    !employee?.is_active
                                        ? 'Reactivate this employee before sending a reset email.'
                                        : undefined
                                }
                                onClick={handleSendPasswordReset}
                            >
                                Send password reset
                            </Button>
                        )}
                        {!isLoading && !loadError && (
                            <Button
                                danger={employee?.is_active}
                                icon={
                                    employee?.is_active ? (
                                        <DeleteOutlined />
                                    ) : undefined
                                }
                                loading={isChangingStatus}
                                disabled={isSubmitting}
                                onClick={() =>
                                    Modal.confirm({
                                        title: employee?.is_active
                                            ? 'Deactivate this employee?'
                                            : 'Reactivate this employee?',
                                        content: employee?.is_active
                                            ? 'This preserves the employee and Auth records, blocks future sign-ins, and denies app data access. Existing access tokens may remain valid until they expire, but RLS will block their data access.'
                                            : 'This restores the employee as active and allows their Auth account to sign in again.',
                                        okText: employee?.is_active
                                            ? 'Deactivate employee'
                                            : 'Reactivate employee',
                                        okButtonProps: {
                                            danger: employee?.is_active,
                                        },
                                        cancelText: 'Cancel',
                                        onOk: () =>
                                            handleSetActive(
                                                !employee?.is_active,
                                            ),
                                    })
                                }
                            >
                                {employee?.is_active
                                    ? 'Deactivate employee'
                                    : 'Reactivate employee'}
                            </Button>
                        )}
                        <Button
                            icon={<ArrowLeftOutlined />}
                            onClick={() => navigate('/employees')}
                        >
                            Back to employees
                        </Button>
                    </Space>
                </Header>

                <Content className="dashboard residents-page">
                    {isLoading ? (
                        <Card
                            className="residents-panel resident-form-card"
                            title={<Title level={4}>Loading employee</Title>}
                            variant="borderless"
                        >
                            <div className="empty-state">
                                <Spin />
                            </div>
                        </Card>
                    ) : loadError ? (
                        <Card
                            className="residents-panel resident-form-card"
                            title={<Title level={4}>Employee details</Title>}
                            variant="borderless"
                        >
                            <div className="resident-form-content">
                                <Alert
                                    type="error"
                                    showIcon
                                    title="Employee could not be loaded"
                                    description={loadError}
                                />
                            </div>
                        </Card>
                    ) : (
                        <EmployeeForm
                            mode="edit"
                            title="Employee details"
                            description="Update this employee’s profile information"
                            initialValues={initialValues}
                            submitError={submitError}
                            isSubmitting={isSubmitting}
                            onSubmit={handleSubmit}
                            onCancel={() => navigate('/employees')}
                            onValuesChange={() => setSubmitError(null)}
                        />
                    )}
                </Content>
            </Layout>
        </Layout>
    );
}

export default EditEmployeePage;
