import { Alert, Spin } from 'antd';
import { Navigate, Outlet } from 'react-router';
import { useAdminContext } from '../contexts/AdminContext';

function RequireAuthenticatedUser() {
    const { user, isLoading, error } = useAdminContext();

    if (isLoading) {
        return (
            <div className="empty-state">
                <Spin />
                <div>Loading your account…</div>
            </div>
        );
    }

    if (error && !user) {
        return (
            <Alert
                type="error"
                showIcon
                title="Your session could not be verified"
                description={error}
            />
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default RequireAuthenticatedUser;
