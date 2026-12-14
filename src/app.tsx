import React from 'react';
import { createRoot } from 'react-dom/client';
import { ConfigProvider } from 'antd';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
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
            <HashRouter>
                <Routes>
                    <Route
                        path="/"
                        element={<Navigate to="/login" replace />}
                    />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route
                        path="*"
                        element={<Navigate to="/login" replace />}
                    />
                </Routes>
            </HashRouter>
        </ConfigProvider>
    );
}

const root = createRoot(document.body);
root.render(<App />);
