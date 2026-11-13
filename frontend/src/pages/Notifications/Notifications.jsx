
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './Notifications.css';

function Notifications() {
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    async function fetchNotifications() {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/notifications');

            const paginator = response.data.data;
            const notificationList = paginator?.data || [];

            setNotifications(notificationList);
            setTotalCount(paginator?.total || notificationList.length);
            setUnreadCount(response.data.unread_count || 0);
        } catch (error) {
            console.error('Lỗi lấy thông báo:', error.response?.data || error);
            setError(
                error.response?.data?.message ||
                'Không thể tải danh sách thông báo.'
            );
        } finally {
            setLoading(false);
        }
    }
    async function handleMarkAllAsRead() {
        try {
            await api.patch('/notifications/read-all');

            setNotifications((previous) =>
                previous.map((item) => ({
                    ...item,
                    is_read: true,
                }))
            );

            setUnreadCount(0);
        } catch (error) {
            console.error('Lỗi đánh dấu tất cả:', error.response?.data || error);
            alert('Không thể đánh dấu tất cả thông báo đã đọc.');
        }
    }

    useEffect(() => {
        fetchNotifications();
    }, []);

    return (
        <div className="notifications-page">
            <header className="notifications-header">
                <div>
                    <button
                        className="notifications-back"
                        onClick={() => navigate('/dashboard')}
                    >
                        ← Quay lại Dashboard
                    </button>

                    <h1>Thông báo</h1>
                    <p>Cập nhật những hoạt động mới nhất của bạn.</p>
                </div>

                <button
                    className="notifications-read-all"
                    onClick={handleMarkAllAsRead}
                    disabled={unreadCount === 0}
                >
                    Đánh dấu tất cả đã đọc
                </button>
            </header>

            <section className="notifications-summary">
                <div>
                    <span>Tổng số thông báo</span>
                    <strong>{totalCount}</strong>
                </div>

                <div>
                    <span>Chưa đọc</span>
                    <strong>{unreadCount}</strong>
                </div>
            </section>

            <section className="notifications-content">
                <h2>Danh sách thông báo</h2>

                {loading ? (
                    <p className="notifications-message">
                        Đang tải thông báo...
                    </p>
                ) : error ? (
                    <p className="notifications-message error">{error}</p>
                ) : notifications.length === 0 ? (
                    <p className="notifications-message">
                        Bạn chưa có thông báo nào.
                    </p>
                ) : (
                    <div className="notifications-list">
                        {notifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`notification-card ${notification.is_read ? 'read' : 'unread'
                                    }`}
                            >
                                <div className="notification-card-icon">
                                    🔔
                                </div>

                                <div className="notification-card-info">
                                    <strong>
                                        {notification.title || 'Thông báo mới'}
                                    </strong>

                                    <p>
                                        {notification.message ||
                                            notification.content ||
                                            'Không có nội dung.'}
                                    </p>

                                    <small>
                                        {notification.created_at
                                            ? new Date(
                                                notification.created_at
                                            ).toLocaleString('vi-VN')
                                            : ''}
                                    </small>
                                </div>

                                {!notification.is_read && (
                                    <button
                                        className="notification-read-button"
                                        onClick={() =>
                                            handleMarkAsRead(notification.id)
                                        }
                                    >
                                        Đánh dấu đã đọc
                                    </button>
                                )}

                                {!notification.is_read && (
                                    <span className="notification-dot"></span>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Notifications;
