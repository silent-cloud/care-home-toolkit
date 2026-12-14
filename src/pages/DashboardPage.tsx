import { useState } from 'react';
import {
    AppstoreOutlined,
    BellOutlined,
    CalendarOutlined,
    CommentOutlined,
    FileTextOutlined,
    HomeOutlined,
    LogoutOutlined,
    PlusOutlined,
    RightOutlined,
    SettingOutlined,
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
    Menu,
    Row,
    Statistic,
    Tag,
    Timeline,
    Typography,
} from 'antd';
import { useNavigate } from 'react-router';

const { Sider, Content, Header } = Layout;
const { Title, Text } = Typography;

const residents = [
    {
        name: 'Margaret Wilson',
        room: '101',
        initials: 'MW',
        status: 'In good health',
        statusColor: 'success',
        date: 'Today, 8:30 AM',
    },
    {
        name: 'Robert Chen',
        room: '102',
        initials: 'RC',
        status: 'Medication due',
        statusColor: 'warning',
        date: 'Today, 10:00 AM',
    },
    {
        name: 'Dorothy Miller',
        room: '104',
        initials: 'DM',
        status: 'Care plan review',
        statusColor: 'processing',
        date: 'Today, 11:30 AM',
    },
    {
        name: 'James Foster',
        room: '106',
        initials: 'JF',
        status: 'In good health',
        statusColor: 'success',
        date: 'Yesterday, 4:15 PM',
    },
];

const navItems = [
    { key: 'overview', label: 'Overview', icon: <AppstoreOutlined /> },
    { key: 'residents', label: 'Residents', icon: <TeamOutlined /> },
    { key: 'schedule', label: 'Schedule', icon: <CalendarOutlined /> },
    { key: 'care-plans', label: 'Care Plans', icon: <FileTextOutlined /> },
    {
        key: 'messages',
        label: 'Messages',
        icon: <CommentOutlined />,
    },
];

function DashboardPage() {
    const navigate = useNavigate();
    const [activeNav, setActiveNav] = useState('overview');
    const [collapsed, setCollapsed] = useState(false);
    const [query, setQuery] = useState('');

    const filteredResidents = residents.filter((resident) =>
        `${resident.name} ${resident.room}`
            .toLowerCase()
            .includes(query.toLowerCase()),
    );

    const statCards = [
        {
            title: 'Total Residents',
            value: 24,
            suffix: 'residents',
            detail: '+2 this month',
            icon: <TeamOutlined />,
            className: 'people',
        },
        {
            title: 'Staff On Duty',
            value: 8,
            suffix: 'of 12',
            detail: 'Currently scheduled',
            icon: <AppstoreOutlined />,
            className: 'staff',
        },
        {
            title: 'Medications Due',
            value: 6,
            suffix: 'today',
            detail: '2 overdue',
            icon: <FileTextOutlined />,
            className: 'medication',
            warning: true,
        },
        {
            title: 'Occupancy',
            value: 92,
            suffix: '%',
            detail: '22 of 24 rooms',
            icon: <HomeOutlined />,
            className: 'occupancy',
        },
    ];

    return (
        <Layout className="app-shell">
            <Sider
                width={232}
                collapsedWidth={74}
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                breakpoint="lg"
                className="sidebar"
                trigger={null}
            >
                <div className="brand">
                    <div className="brand-mark">
                        <HomeOutlined />
                    </div>
                    {!collapsed && (
                        <div className="brand-copy">
                            <strong>Long Creek Haven Care Home</strong>
                            <span>Care Home Management</span>
                        </div>
                    )}
                </div>

                <Menu
                    mode="inline"
                    selectedKeys={[activeNav]}
                    items={navItems.map((item) => ({
                        ...item,
                        label:
                            item.key === 'messages' ? (
                                <span className="menu-label">
                                    {item.label}
                                    <Badge count={3} size="small" />
                                </span>
                            ) : (
                                item.label
                            ),
                    }))}
                    onClick={({ key }) => setActiveNav(key)}
                    className="main-menu"
                />

                <Menu
                    selectable
                    mode="inline"
                    selectedKeys={activeNav === 'settings' ? ['settings'] : []}
                    items={[
                        {
                            key: 'settings',
                            label: 'Settings',
                            icon: <SettingOutlined />,
                        },
                    ]}
                    onClick={({ key }) => setActiveNav(key)}
                    className="settings-menu"
                />

                <div className="user-card">
                    <Avatar className="user-avatar">LS</Avatar>
                    {!collapsed && (
                        <div className="user-info">
                            <strong>Leah Santos</strong>
                            <span>Administrator</span>
                        </div>
                    )}
                    {!collapsed && <RightOutlined className="user-chevron" />}
                </div>
                <Button
                    type="text"
                    icon={<LogoutOutlined />}
                    onClick={() => navigate('/login')}
                    className="sign-out-button"
                >
                    {!collapsed && 'Sign out'}
                </Button>
            </Sider>

            <Layout className="workspace">
                <Header className="topbar">
                    <div>
                        <Text className="eyebrow">Monday, December 13</Text>
                        <Title level={2}>Good morning, Leah</Title>
                    </div>
                    <div className="top-actions">
                        <Input
                            allowClear
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search residents"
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
                                        className={
                                            stat.warning ? 'warning-stat' : ''
                                        }
                                    />
                                    <Text
                                        className={
                                            stat.warning
                                                ? 'stat-detail warning'
                                                : 'stat-detail'
                                        }
                                    >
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
                                            Recent Resident Updates
                                        </Title>
                                        <Text>
                                            Latest activity and care records
                                        </Text>
                                    </div>
                                }
                                extra={
                                    <Button type="link">
                                        View all <RightOutlined />
                                    </Button>
                                }
                                variant="borderless"
                            >
                                <div className="resident-list">
                                    {filteredResidents.map((resident) => (
                                        <button
                                            className="resident-row"
                                            key={resident.name}
                                        >
                                            <Avatar className="resident-avatar">
                                                {resident.initials}
                                            </Avatar>
                                            <div className="resident-name">
                                                <strong>{resident.name}</strong>
                                                <Text>
                                                    Room {resident.room}
                                                </Text>
                                            </div>
                                            <Tag
                                                color={resident.statusColor}
                                                className="resident-status"
                                            >
                                                {resident.status}
                                            </Tag>
                                            <time>{resident.date}</time>
                                            <RightOutlined className="row-chevron" />
                                        </button>
                                    ))}
                                    {filteredResidents.length === 0 && (
                                        <div className="empty-state">
                                            No residents match your search.
                                        </div>
                                    )}
                                </div>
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
                                        <Text>3 upcoming events</Text>
                                    </div>
                                }
                                extra={
                                    <Button
                                        aria-label="Add schedule event"
                                        icon={<PlusOutlined />}
                                        className="add-button"
                                    />
                                }
                                variant="borderless"
                            >
                                <Timeline
                                    items={[
                                        {
                                            children: (
                                                <div className="timeline-content">
                                                    <strong>
                                                        Morning medications
                                                    </strong>
                                                    <Text>
                                                        09:00 · 12 residents
                                                    </Text>
                                                </div>
                                            ),
                                        },
                                        {
                                            children: (
                                                <div className="timeline-content">
                                                    <strong>
                                                        Physical therapy
                                                    </strong>
                                                    <Text>
                                                        10:30 · Dining room
                                                    </Text>
                                                </div>
                                            ),
                                        },
                                        {
                                            children: (
                                                <div className="timeline-content">
                                                    <strong>
                                                        Family visits
                                                    </strong>
                                                    <Text>
                                                        14:00 · Common area
                                                    </Text>
                                                </div>
                                            ),
                                        },
                                    ]}
                                />
                            </Card>

                            <Card
                                className="alerts-panel"
                                title={
                                    <div className="panel-title">
                                        <Title level={4}>Care Alerts</Title>
                                        <Text>Needs attention</Text>
                                    </div>
                                }
                                variant="borderless"
                            >
                                <div className="alert-list">
                                    <Alert
                                        type="error"
                                        showIcon
                                        message="Medication overdue"
                                        description="Robert Chen · Room 102"
                                    />
                                    <Alert
                                        type="warning"
                                        showIcon
                                        message="Care plan review due"
                                        description="Dorothy Miller · Room 104"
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
