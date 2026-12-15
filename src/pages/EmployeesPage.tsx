import { useEffect, useState } from 'react';
import {
    EditOutlined,
    PlusOutlined,
    SearchOutlined,
    UserOutlined,
} from '@ant-design/icons';
import {
    Alert,
    Avatar,
    Button,
    Card,
    Input,
    Layout,
    Spin,
    Tag,
    Typography,
} from 'antd';
import type { Database } from '../lib/database.types';
import { useNavigate } from 'react-router';
import AppSidebar from '../components/AppSidebar';
import { supabase } from '../lib/supabase';

const { Content, Header } = Layout;
const { Title, Text } = Typography;

type EmployeeRecord = Database['public']['Tables']['employees']['Row'];

function getEmployeesQuery() {
    return supabase
        .from('employees')
        .select(
            'user_id, first_name, last_name, email, job_title, is_active, created_at',
        )
        .order('last_name', { ascending: true })
        .order('first_name', { ascending: true });
}

function EmployeesPage() {
    const navigate = useNavigate();
    const [activeNav, setActiveNav] = useState('employees');
    const [query, setQuery] = useState('');
    const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isCurrent = true;

        const loadEmployees = async () => {
            setIsLoading(true);
            setLoadError(null);

            try {
                const { data, error } = await getEmployeesQuery();

                if (error) {
                    if (isCurrent) {
                        setLoadError(
                            'We could not load employees. Please try again or contact support.',
                        );
                    }
                    return;
                }

                if (isCurrent) {
                    setEmployees(data ?? []);
                }
            } catch {
                if (isCurrent) {
                    setLoadError(
                        'We could not load employees. Please try again or contact support.',
                    );
                }
            } finally {
                if (isCurrent) {
                    setIsLoading(false);
                }
            }
        };

        void loadEmployees();

        return () => {
            isCurrent = false;
        };
    }, []);

    const normalizedQuery = query.trim().toLowerCase();
    const filteredEmployees = employees.filter((employee) =>
        [
            employee.first_name,
            employee.last_name,
            employee.email,
            employee.job_title,
            employee.is_active ? 'active' : 'inactive',
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(normalizedQuery),
    );

    return (
        <Layout className="app-shell">
            <AppSidebar activeKey={activeNav} onSelect={setActiveNav} />

            <Layout className="workspace">
                <Header className="topbar">
                    <div>
                        <Title level={2}>Employees</Title>
                    </div>
                    <div className="top-actions">
                        <Input
                            allowClear
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search employees"
                            prefix={<SearchOutlined />}
                            className="resident-search"
                        />
                    </div>
                </Header>

                <Content className="dashboard residents-page">
                    <Card
                        className="residents-panel"
                        title={
                            <div className="panel-title">
                                <Title level={4}>All Employees</Title>
                                <Text>
                                    {loadError
                                        ? 'Unable to load employees'
                                        : `${filteredEmployees.length} of ${employees.length} employees`}
                                </Text>
                            </div>
                        }
                        extra={
                            <Button
                                type="primary"
                                icon={<PlusOutlined />}
                                onClick={() => navigate('/employees/new')}
                            >
                                Add employee
                            </Button>
                        }
                        variant="borderless"
                    >
                        {loadError ? (
                            <Alert
                                type="error"
                                showIcon
                                title="Employees could not be loaded"
                                description={loadError}
                            />
                        ) : isLoading ? (
                            <div className="empty-state">
                                <Spin />
                                <div>Loading employees…</div>
                            </div>
                        ) : filteredEmployees.length === 0 ? (
                            <div className="empty-state">
                                <UserOutlined />
                                <div>
                                    {employees.length === 0
                                        ? 'No employees have been added yet.'
                                        : 'No employees match your search.'}
                                </div>
                            </div>
                        ) : (
                            <div className="resident-list">
                                {filteredEmployees.map((employee) => {
                                    const name = [
                                        employee.first_name,
                                        employee.last_name,
                                    ]
                                        .filter(Boolean)
                                        .join(' ');
                                    const initials = [
                                        employee.first_name?.[0],
                                        employee.last_name?.[0],
                                    ]
                                        .filter(Boolean)
                                        .join('')
                                        .toUpperCase();

                                    return (
                                        <div
                                            className="resident-row employee-directory-row"
                                            key={employee.user_id}
                                        >
                                            <Avatar className="resident-avatar">
                                                {initials || <UserOutlined />}
                                            </Avatar>
                                            <div className="employee-profile">
                                                <strong>
                                                    {name ||
                                                        'Profile incomplete'}
                                                </strong>
                                                <Text>
                                                    {[
                                                        employee.email,
                                                        employee.job_title,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' · ') ||
                                                        'No profile details'}
                                                </Text>
                                                <Tag
                                                    color={
                                                        employee.is_active
                                                            ? 'green'
                                                            : 'default'
                                                    }
                                                    className="employee-status"
                                                >
                                                    {employee.is_active
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </Tag>
                                            </div>
                                            <time
                                                className="employee-created"
                                                dateTime={employee.created_at}
                                            >
                                                {new Date(
                                                    employee.created_at,
                                                ).toLocaleDateString()}
                                            </time>
                                            <Button
                                                type="text"
                                                aria-label={`Edit ${name || 'employee'}`}
                                                icon={<EditOutlined />}
                                                className="resident-edit-button"
                                                onClick={() =>
                                                    navigate(
                                                        `/employees/${employee.user_id}/edit`,
                                                    )
                                                }
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </Card>
                </Content>
            </Layout>
        </Layout>
    );
}

export default EmployeesPage;
