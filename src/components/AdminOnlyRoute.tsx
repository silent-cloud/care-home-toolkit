import { Alert, Spin } from 'antd';
import { Navigate, Outlet } from 'react-router';
import { useAdminContext } from '../contexts/AdminContext';

function AdminOnlyRoute() {
    const { isAdmin, isLoading, error } = useAdminContext();

    if (isLoading) {
        return (
            <div className="empty-state">
                <Spin />
                <div>Checking administrator access…</div>
            </div>
        );
    }

    if (error) {
        return (
            <Alert
                type="error"
                showIcon
                title="Administrator access could not be verified"
                description={error}
            />
        );
    }

    if (!isAdmin) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

export default AdminOnlyRoute;
