import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../../api/axios';
import './AdminStatistics.css';

function AdminStatistics() {
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    useEffect(() => {
        fetchStatistics();
    }, []);

    async function fetchStatistics() {
        try {
            setLoading(true);

            const response = await api.get('/admin/statistics');

            setStatistics(response.data.data);
        } catch (err) {
            console.error(
                'Loi lay thong ke:',
                err.response?.data || err
            );

            setError(
                err.response?.data?.message ||
                'Khong the tai du lieu thong ke.'
            );
        } finally {
            setLoading(false);
        }
    }

    const formatNumber = (number) => {
        return Number(number || 0).toLocaleString('vi-VN');
    };

    const roleNames = {
        student: 'Sinh viên',
        teacher: 'Giảng viên',
        admin: 'Quản trị viên',
    };

    const documentStatusNames = {
        pending: 'Chờ duyệt',
        approved: 'Đã duyệt',
        rejected: 'Từ chối',
    };

    const borrowStatusNames = {
        pending: 'Chờ duyệt',
        approved: 'Đã duyệt',
        rejected: 'Từ chối',
        borrowed: 'Đang mượn',
        returned: 'Đã trả',
        overdue: 'Quá hạn',
    };

    if (loading) {
        return (
            <div className="admin-statistics-loading">
                Đang tải dữ liệu thống kê...
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-statistics-error">
                {error}
                <button onClick={fetchStatistics}>
                    Thử lại
                </button>
            </div>
        );
    }

    if (!statistics) {
        return <div>Không có dữ liệu thống kê.</div>;
    }

    const roleData = statistics.users_by_role || [];
    const documentData = statistics.documents_by_status || [];
    const borrowData = statistics.borrow_requests_by_status || [];
    const monthlyData = statistics.documents_per_month || [];
    const topDocuments = statistics.top_viewed_documents || [];

    const maxMonthly = Math.max(
        1,
        ...monthlyData.map(item => Number(item.total))
    );

    const maxViews = Math.max(
        1,
        ...topDocuments.map(item => Number(item.total_views))
    );

    return (
        <div className="admin-statistics-page">
            <div className="statistics-header">
                <div>
                    <button
                        className="statistics-back"
                        onClick={() => navigate('/dashboard')}
                    >
                        ← Quay lại tổng quan
                    </button>

                    <h1>Thống kê hệ thống</h1>
                    <p>
                        Tổng quan hoạt động của HCMUE EduExchange
                    </p>
                </div>
                <button
                    className="statistics-refresh"
                    onClick={fetchStatistics}
                >
                    ↻ Làm mới
                </button>
            </div>

            {/* Thong ke tong quan */}
            <div className="statistics-cards">
                <div className="statistics-card purple">
                    <div className="statistics-card-icon">📚</div>
                    <div>
                        <p>Tổng tài liệu</p>
                        <h2>{formatNumber(statistics.total_documents)}</h2>
                    </div>
                </div>

                <div className="statistics-card blue">
                    <div className="statistics-card-icon">👥</div>
                    <div>
                        <p>Tổng tài khoản</p>
                        <h2>{formatNumber(statistics.total_users)}</h2>
                    </div>
                </div>

                <div className="statistics-card orange">
                    <div className="statistics-card-icon">⏳</div>
                    <div>
                        <p>Tài liệu chờ duyệt</p>
                        <h2>{formatNumber(statistics.pending_documents)}</h2>
                    </div>
                </div>

                <div className="statistics-card green">
                    <div className="statistics-card-icon">👁️</div>
                    <div>
                        <p>Tổng lượt xem</p>
                        <h2>{formatNumber(statistics.total_views)}</h2>
                    </div>
                </div>
            </div>

            {/* Tai lieu theo trang thai */}
            <div className="statistics-grid">
                <section className="statistics-panel">
                    <h2>Tài liệu theo trạng thái</h2>

                    {documentData.length === 0 ? (
                        <p>Chưa có dữ liệu.</p>
                    ) : (
                        <div className="statistics-list">
                            {documentData.map(item => (
                                <div
                                    className="statistics-list-item"
                                    key={item.status}
                                >
                                    <div>
                                        <span className="statistics-dot purple-dot"></span>
                                        {documentStatusNames[item.status] || item.status}
                                    </div>

                                    <strong>{formatNumber(item.total)}</strong>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Tai khoan theo vai tro */}
                <section className="statistics-panel">
                    <h2>Tài khoản theo vai trò</h2>

                    {roleData.length === 0 ? (
                        <p>Chưa có dữ liệu.</p>
                    ) : (
                        <div className="statistics-list">
                            {roleData.map(item => (
                                <div
                                    className="statistics-list-item"
                                    key={item.role}
                                >
                                    <div>
                                        <span className="statistics-dot blue-dot"></span>
                                        {roleNames[item.role] || item.role}
                                    </div>

                                    <strong>{formatNumber(item.total)}</strong>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Yeu cau muon */}
                <section className="statistics-panel">
                    <h2>Yêu cầu mượn theo trạng thái</h2>

                    {borrowData.length === 0 ? (
                        <p>Chưa có dữ liệu.</p>
                    ) : (
                        <div className="statistics-list">
                            {borrowData.map(item => (
                                <div
                                    className="statistics-list-item"
                                    key={item.status}
                                >
                                    <div>
                                        <span className="statistics-dot orange-dot"></span>
                                        {borrowStatusNames[item.status] || item.status}
                                    </div>

                                    <strong>{formatNumber(item.total)}</strong>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Bieu do tai lieu theo thang */}
            <section className="statistics-panel monthly-panel">
                <h2>Tài liệu đăng theo tháng</h2>
                <p className="statistics-description">
                    Số lượng tài liệu được đăng trong 12 tháng gần nhất
                </p>

                {monthlyData.length === 0 ? (
                    <p>Chưa có dữ liệu.</p>
                ) : (
                    <div className="monthly-chart">
                        {monthlyData.map(item => {
                            const height =
                                (Number(item.total) / maxMonthly) * 100;

                            return (
                                <div
                                    className="monthly-chart-column"
                                    key={item.month}
                                >
                                    <strong>{item.total}</strong>

                                    <div className="monthly-bar-container">
                                        <div
                                            className="monthly-bar"
                                            style={{
                                                height: `${height}%`
                                            }}
                                        ></div>
                                    </div>

                                    <span>{item.month}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Top tai lieu duoc xem nhieu */}
            <section className="statistics-panel top-documents-panel">
                <h2>Top 5 tài liệu được xem nhiều nhất</h2>

                {topDocuments.length === 0 ? (
                    <p>Chưa có dữ liệu.</p>
                ) : (
                    <div className="top-documents-list">
                        {topDocuments.map((item, index) => (
                            <div
                                className="top-document-item"
                                key={item.id}
                            >
                                <div className="top-document-rank">
                                    {index + 1}
                                </div>

                                <div className="top-document-info">
                                    <strong>{item.title}</strong>
                                    <span>
                                        Mã tài liệu: {item.document_code}
                                    </span>
                                    <span>
                                        Tác giả: {item.author || 'Chưa cập nhật'}
                                    </span>
                                </div>

                                <div className="top-document-views">
                                    <strong>
                                        {formatNumber(item.total_views)}
                                    </strong>
                                    <span>Lượt xem</span>

                                    <div className="top-document-progress">
                                        <div
                                            style={{
                                                width: `${(Number(item.total_views) /
                                                        maxViews) * 100
                                                    }%`
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Tai lieu moi dang */}
            <section className="statistics-panel recent-documents-panel">
                <h2>5 tài liệu mới đăng gần đây</h2>

                {statistics.recent_documents?.length ? (
                    <div className="recent-documents-table-wrapper">
                        <table className="recent-documents-table">
                            <thead>
                                <tr>
                                    <th>Mã tài liệu</th>
                                    <th>Tên tài liệu</th>
                                    <th>Tác giả</th>
                                    <th>Người đăng</th>
                                    <th>Trạng thái</th>
                                </tr>
                            </thead>

                            <tbody>
                                {statistics.recent_documents.map(item => (
                                    <tr key={item.id}>
                                        <td>{item.document_code}</td>
                                        <td>{item.title}</td>
                                        <td>{item.author}</td>
                                        <td>{item.user?.name || 'Không rõ'}</td>
                                        <td>
                                            {documentStatusNames[item.status] || item.status}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p>Chưa có tài liệu mới.</p>
                )}
            </section>
        </div>
    );
}

export default AdminStatistics;
