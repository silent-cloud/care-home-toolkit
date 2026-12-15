import { useState } from 'react';
import {
    AppstoreOutlined,
    CalendarOutlined,
    CommentOutlined,
    FileTextOutlined,
    LogoutOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    RightOutlined,
    SettingOutlined,
    TeamOutlined,
} from '@ant-design/icons';
import { Avatar, Badge, Button, Layout, Menu } from 'antd';
import { useNavigate } from 'react-router';

const { Sider } = Layout;

const navItems = [
    { key: 'overview', label: 'Overview', icon: <AppstoreOutlined /> },
    { key: 'residents', label: 'Residents', icon: <TeamOutlined /> },
    { key: 'schedule', label: 'Schedule', icon: <CalendarOutlined /> },
    { key: 'care-plans', label: 'Care Plans', icon: <FileTextOutlined /> },
    { key: 'messages', label: 'Messages', icon: <CommentOutlined /> },
];

type AppSidebarProps = {
    activeKey: string;
    onSelect: (key: string) => void;
};

function AppSidebar({ activeKey, onSelect }: AppSidebarProps) {
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);

    const handleNavigation = (key: string) => {
        if (key === 'overview') {
            navigate('/dashboard');
        } else if (key === 'residents') {
            navigate('/residents');
        } else {
            onSelect(key);
        }
    };

    return (
        <Sider
            width={300}
            collapsedWidth={74}
            collapsible
            collapsed={collapsed}
            onCollapse={setCollapsed}
            breakpoint="lg"
            className="sidebar"
            trigger={null}
        >
            <div className="brand">
                <Button
                    type="text"
                    aria-label={
                        collapsed ? 'Expand sidebar' : 'Collapse sidebar'
                    }
                    aria-expanded={!collapsed}
                    icon={
                        collapsed ? (
                            <MenuUnfoldOutlined />
                        ) : (
                            <MenuFoldOutlined />
                        )
                    }
                    onClick={() => setCollapsed((value) => !value)}
                    className="brand-mark sidebar-toggle"
                />
                {!collapsed && (
                    <div className="brand-copy">
                        <strong>Long Creek Haven Care Home</strong>
                        <span>Care Home Management</span>
                    </div>
                )}
            </div>

            <Menu
                mode="inline"
                selectedKeys={[activeKey]}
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
                onClick={({ key }) => handleNavigation(key)}
                className="main-menu"
            />

            <Menu
                selectable
                mode="inline"
                selectedKeys={activeKey === 'settings' ? ['settings'] : []}
                items={[
                    {
                        key: 'settings',
                        label: 'Settings',
                        icon: <SettingOutlined />,
                    },
                ]}
                onClick={({ key }) => onSelect(key)}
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
    );
}

export default AppSidebar;
