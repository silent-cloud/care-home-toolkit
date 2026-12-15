import { useEffect, useState } from 'react';
import {
    AppstoreOutlined,
    BellOutlined,
    FileTextOutlined,
    HomeOutlined,
    RightOutlined,
    SearchOutlined,
    TeamOutlined,
} from '@ant-design/icons';
import {
    Alert,
    Avatar,
    Badge,
    Button,
    Card,
    Col,
    Input,
    Layout,
    Row,
    Spin,
    Statistic,
    Typography,
} from 'antd';
import type { QueryData } from '@supabase/supabase-js';
import { useNavigate } from 'react-router';
import AppSidebar from '../components/AppSidebar';
import { useAdminContext } from '../contexts/AdminContext';
import { supabase } from '../lib/supabase';

const { Content, Header } = Layout;
const { Title, Text } = Typography;

function getDashboardResidentsQuery() {
    return supabase
        .from('residents')
        .select(
            'id, first_name, last_name, middle_name, care_start_date, care_end_date, created_at',
            { count: 'exact' },
        )
        .order('created_at', { ascending: false })
        .limit(5);
}

type DashboardResident = QueryData<
    ReturnType<typeof getDashboardResidentsQuery>
>[number];

function formatCareDate(date: string): string {
    return new Date(`${date}T00:00:00`).toLocaleDateString();
}

function DashboardPage() {
    const navigate = useNavigate();
    const {
        user,
        employee,
        displayName,
        roleLabel,
        isAdmin,
        error: accountError,
    } = useAdminContext();
    const [activeNav, setActiveNav] = useState('overview');
    const [query, setQuery] = useState('');
    const [residents, setResidents] = useState<DashboardResident[]>([]);
    const [totalResidents, setTotalResidents] = useState<number | null>(null);
    const [residentLoadError, setResidentLoadError] = useState(false);
    const [isLoadingResidents, setIsLoadingResidents] = useState(true);

    useEffect(() => {
        let isCurrent = true;

        const loadResidents = async () => {
            try {
                const { data, count, error } =
                    await getDashboardResidentsQuery();

                if (error) {
                    if (isCurrent) {
                        setResidentLoadError(true);
                    }
                    return;
                }

                if (isCurrent) {
                    setResidents(data ?? []);
                    setTotalResidents(count);
                }
            } catch {
                if (isCurrent) {
                    setResidentLoadError(true);
                }
            } finally {
                if (isCurrent) {
                    setIsLoadingResidents(false);
                }
            }
        };

        void loadResidents();

        return () => {
            isCurrent = false;
        };
    }, []);

    const normalizedQuery = query.trim().toLowerCase();
    const greetingName =
        employee?.first_name?.trim() ||
        user?.email?.split('@')[0] ||
        displayName;
    const filteredResidents = residents.filter((resident) =>
        `${resident.first_name} ${resident.middle_name ?? ''} ${resident.last_name}`
            .toLowerCase()
            .includes(normalizedQuery),
    );

    const statCards = [
        {
            title: 'Total Residents',
            value: totalResidents ?? (isLoadingResidents ? '…' : '—'),
            suffix: 'residents',
            detail: residentLoadError
                ? 'Unavailable'
                : isLoadingResidents
                  ? 'Loading'
                  : 'From directory',
            icon: <TeamOutlined />,
            className: 'people',
        },
        {
            title: 'Staff On Duty',
            value: '—',
            detail: 'Staff data unavailable',
            icon: <AppstoreOutlined />,
            className: 'staff',
        },
        {
            title: 'Medications Due',
            value: '—',
            detail: 'Medication data unavailable',
            icon: <FileTextOutlined />,
            className: 'medication',
        },
        {
            title: 'Occupancy',
            value: '—',
            detail: 'Room data unavailable',
            icon: <HomeOutlined />,
            className: 'occupancy',
        },
    ];

    return (
        <Layout className="app-shell">
            <AppSidebar activeKey={activeNav} onSelect={setActiveNav} />

            <Layout className="workspace">
                <Header className="topbar">
                    <div>
                        <Title level={2}>Welcome back, {greetingName}</Title>
                    </div>
                    <div className="top-actions">
                        <Input
                            allowClear
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search"
                            prefix={<SearchOutlined />}
                            className="resident-search"
                        />
                        <Badge dot color="#c98958">
                            <Button
                                aria-label="Notifications"
                                icon={<BellOutlined />}
                                className="notification-button"
                            />
                        </Badge>
                    </div>
                </Header>

                <Content className="dashboard">
                    {accountError && (
                        <Alert
                            type="error"
                            showIcon
                            title="Account details could not be loaded"
                            description={accountError}
                        />
                    )}
                    <Row gutter={[14, 14]} className="stats-grid">
                        {statCards.map((stat) => (
                            <Col xs={24} sm={12} xl={6} key={stat.title}>
                                <Card
                                    className="stat-card"
                                    variant="borderless"
                                >
                                    <div
                                        className={`stat-icon ${stat.className}`}
                                    >
                                        {stat.icon}
                                    </div>
                                    <Statistic
                                        title={stat.title}
                                        value={stat.value}
                                        suffix={stat.suffix}
                                    />
                                    <Text className="stat-detail">
                                        {stat.detail}
                                    </Text>
                                </Card>
                            </Col>
                        ))}
                    </Row>

                    <Row gutter={[16, 16]} className="dashboard-grid">
                        <Col xs={24} xl={16}>
                            <Card
                                className="residents-panel"
                                title={
                                    <div className="panel-title">
                                        <Title level={4}>
                                            Recently Added Residents
                                        </Title>
                                        <Text>
                                            Newest residents in the directory
                                        </Text>
                                    </div>
                                }
                                extra={
                                    <Button
                                        type="link"
                                        onClick={() => navigate('/residents')}
                                    >
                                        View all <RightOutlined />
                                    </Button>
                                }
                                variant="borderless"
                            >
                                {residentLoadError ? (
                                    <Alert
                                        type="error"
                                        showIcon
                                        title="Residents could not be loaded"
                                        description="We could not load residents. Please refresh the dashboard or contact support."
                                    />
                                ) : isLoadingResidents ? (
                                    <div className="empty-state">
                                        <Spin />
                                        <div>Loading residents…</div>
                                    </div>
                                ) : (
                                    <div className="resident-list">
                                        {filteredResidents.map((resident) => {
                                            const name = [
                                                resident.first_name,
                                                resident.middle_name,
                                                resident.last_name,
                                            ]
                                                .filter(Boolean)
                                                .join(' ');
                                            const carePeriod = [
                                                resident.care_start_date &&
                                                    `From ${formatCareDate(resident.care_start_date)}`,
                                                resident.care_end_date &&
                                                    `To ${formatCareDate(resident.care_end_date)}`,
                                            ]
                                                .filter(Boolean)
                                                .join(' · ');

                                            return (
                                                <button
                                                    className="resident-row"
                                                    key={resident.id}
                                                    disabled={!isAdmin}
                                                    title={
                                                        isAdmin
                                                            ? undefined
                                                            : 'Only administrators can edit resident records.'
                                                    }
                                                    onClick={() =>
                                                        isAdmin &&
                                                        navigate(
                                                            `/residents/${resident.id}/edit`,
                                                        )
                                                    }
                                                >
                                                    <Avatar className="resident-avatar">
                                                        {`${resident.first_name[0] ?? ''}${resident.last_name[0] ?? ''}`.toUpperCase()}
                                                    </Avatar>
                                                    <div className="resident-name">
                                                        <strong>{name}</strong>
                                                        <Text>
                                                            {carePeriod ||
                                                                'Care dates not set'}
                                                        </Text>
                                                    </div>
                                                    <time
                                                        dateTime={
                                                            resident.created_at
                                                        }
                                                    >
                                                        Added{' '}
                                                        {new Date(
                                                            resident.created_at,
                                                        ).toLocaleDateString()}
                                                    </time>
                                                    <RightOutlined className="row-chevron" />
                                                </button>
                                            );
                                        })}
                                        {filteredResidents.length === 0 && (
                                            <div className="empty-state">
                                                {residents.length === 0
                                                    ? 'No residents have been added yet.'
                                                    : 'No residents match your search.'}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </Card>
                        </Col>

                        <Col xs={24} xl={8} className="right-column">
                            <Card
                                className="schedule-panel"
                                title={
                                    <div className="panel-title">
                                        <Title level={4}>
                                            Today’s Schedule
                                        </Title>
                                        <Text>Schedule data unavailable</Text>
                                    </div>
                                }
                                variant="borderless"
                            >
                                <div className="empty-state">
                                    Schedule information is not available.
                                </div>
                            </Card>

                            <Card
                                className="alerts-panel"
                                title={
                                    <div className="panel-title">
                                        <Title level={4}>Care Alerts</Title>
                                        <Text>Alert records unavailable</Text>
                                    </div>
                                }
                                variant="borderless"
                            >
                                <div className="alert-list">
                                    <Alert
                                        type="info"
                                        showIcon
                                        title="Care alert information is unavailable"
                                        description="No alert details are available to display."
                                    />
                                </div>
                            </Card>
                        </Col>
                    </Row>
                </Content>
            </Layout>
        </Layout>
    );
}

export default DashboardPage;
