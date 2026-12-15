import React from 'react';
import { createRoot } from 'react-dom/client';
import { ConfigProvider } from 'antd';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import AdminOnlyRoute from './components/AdminOnlyRoute';
import RequireAuthenticatedUser from './components/RequireAuthenticatedUser';
import { AdminProvider } from './contexts/AdminContext';
import DashboardPage from './pages/DashboardPage';
import EditEmployeePage from './pages/EditEmployeePage';
import EditResidentPage from './pages/EditResidentPage';
import EmployeesPage from './pages/EmployeesPage';
import LoginPage from './pages/LoginPage';
import NewEmployeePage from './pages/NewEmployeePage';
import NewResidentPage from './pages/NewResidentPage';
import ResidentsPage from './pages/ResidentsPage';
import './index.css';

function App() {
    return (
        <ConfigProvider
            theme={{
                token: {
                    fontFamily: 'Lexend, "Segoe UI", sans-serif',
                    colorPrimary: '#355a3b',
                    colorInfo: '#355a3b',
                    colorSuccess: '#547756',
                    colorWarning: '#b97749',
                    colorTextBase: '#26342a',
                    colorBgLayout: '#f7f8f4',
                    borderRadius: 12,
                },
            }}
        >
            <AdminProvider>
                <HashRouter>
                    <Routes>
                        <Route
                            path="/"
                            element={<Navigate to="/login" replace />}
                        />
                        <Route path="/login" element={<LoginPage />} />
                        <Route element={<RequireAuthenticatedUser />}>
                            <Route
                                path="/dashboard"
                                element={<DashboardPage />}
                            />
                            <Route
                                path="/residents"
                                element={<ResidentsPage />}
                            />
                            <Route element={<AdminOnlyRoute />}>
                                <Route
                                    path="/employees"
                                    element={<EmployeesPage />}
                                />
                                <Route
                                    path="/employees/new"
                                    element={<NewEmployeePage />}
                                />
                                <Route
                                    path="/employees/:employeeId/edit"
                                    element={<EditEmployeePage />}
                                />
                                <Route
                                    path="/residents/new"
                                    element={<NewResidentPage />}
                                />
                                <Route
                                    path="/residents/:residentId/edit"
                                    element={<EditResidentPage />}
                                />
                            </Route>
                        </Route>
                        <Route
                            path="*"
                            element={<Navigate to="/login" replace />}
                        />
                    </Routes>
                </HashRouter>
            </AdminProvider>
        </ConfigProvider>
    );
}

const root = createRoot(document.body);
root.render(<App />);
