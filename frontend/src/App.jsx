import UploadDocument from './pages/UploadDocument/UploadDocument';
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Notifications from './pages/Notifications/Notifications';
import MyDocuments from './pages/MyDocuments/MyDocuments';
import AdminDocuments from './pages/AdminDocuments/AdminDocuments';
import AdminBorrowRequests from './pages/AdminBorrowRequests/AdminBorrowRequests';
import BorrowHistory from './pages/BorrowHistory/BorrowHistory';
import Profile from './pages/Profile/Profile';
import AdminUsers from './pages/AdminUsers/AdminUsers';
import AdminManageDocuments from './pages/AdminManageDocuments/AdminManageDocuments';
import AdminStatistics from './pages/AdminStatistics/AdminStatistics';
import AcademicManagement from './pages/AcademicManagement/AcademicManagement';
function AppContent() {
    const [token, setToken] = useState(
        localStorage.getItem('access_token')
    );

    useEffect(() => {
        const handleStorageChange = () => {
            setToken(localStorage.getItem('access_token'));
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    return (
        <Routes>
            <Route
                path="/login"
                element={
                    token
                        ? <Navigate to="/dashboard" replace />
                        : <Login onLoginSuccess={(newToken) => setToken(newToken)} />
                }
            />
            <Route
                path="/admin/academic-management"
                element={
                    token
                        ? <AcademicManagement />
                        : <Navigate to="/login" replace />
                }
            />
            <Route
                path="/admin/borrow-requests"
                element={
                    token
                        ? <AdminBorrowRequests />
                        : <Navigate to="/login" replace />
                }
            />
            <Route
                path="/dashboard"
                element={
                    token
                        ? <Dashboard />
                        : <Navigate to="/login" replace />
                }
            />
            <Route
                path="/admin/statistics"
                element={
                    token
                        ? <AdminStatistics />
                        : <Navigate to="/login" replace />
                }
            />
            <Route
                path="/admin/manage-documents"
                element={token ? <AdminManageDocuments /> : <Navigate to="/login" replace />}
            />
            <Route
                path="/notifications"
                element={
                    token
                        ? <Notifications />
                        : <Navigate to="/login" replace />
                }
            />
            <Route path="/admin/users" element={<AdminUsers />}
            />
            <Route
                path="/my-documents"
                element={
                    token
                        ? <MyDocuments />
                        : <Navigate to="/login" replace />
                }
            />
            <Route
                path="/upload-document"
                element={
                    token
                        ? <UploadDocument />
                        : <Navigate to="/login" replace />
                }
            />
            <Route
                path="/admin/documents"
                element={
                    token
                        ? <AdminDocuments />
                        : <Navigate to="/login" replace />
                }
            />
            <Route
                path="/"
                element={
                    <Navigate
                        to={token ? '/dashboard' : '/login'}
                        replace
                    />
                }
            />
            <Route
                path="/profile"
                element={
                    token
                        ? <Profile />
                        : <Navigate to="/login" replace />
                }
            />
            <Route
                path="/borrow-history"
                element={
                    token
                        ? <BorrowHistory />
                        : <Navigate to="/login" replace />
                }
            />
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );
}

export default App;
