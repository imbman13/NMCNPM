import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './BorrowHistory.css';

function BorrowHistory() {
    const navigate = useNavigate();

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [filterStatus, setFilterStatus] = useState('');

    async function fetchHistory(page = 1) {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/borrow-requests', {
                params: {
                    page,
                    status: filterStatus,
                },
            });

            const result = response.data;

            const list = Array.isArray(result.data)
                ? result.data
                : Array.isArray(result.data?.data)
                    ? result.data.data
                    : Array.isArray(result)
                        ? result
                        : [];

            setRequests(list);

            const pagination =
                result.data && !Array.isArray(result.data)
                    ? result.data
                    : result;

            setCurrentPage(pagination.current_page || 1);
            setLastPage(pagination.last_page || 1);
        } catch (err) {
            console.error('Lỗi lấy lịch sử mượn:', err.response?.data || err);
            setError(
                err.response?.data?.message ||
                'Không thể tải lịch sử mượn.'
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchHistory(1);
    }, [filterStatus]);

    function formatDate(date) {
        if (!date) return 'Chưa cập nhật';

        return new Date(date).toLocaleDateString('vi-VN');
    }

    function getStatusName(status) {
        const statuses = {
            pending: 'Chờ duyệt',
            approved: 'Đã duyệt',
            rejected: 'Đã từ chối',
            borrowed: 'Đang mượn',
            returned: 'Đã trả',
            overdue: 'Quá hạn',
        };

        return statuses[status] || status || 'Không xác định';
    }

    return (
        <div className="borrow-history-page">
            <header className="history-header">
                <div>
                    <h1>Lịch sử mượn</h1>
                    <p>Theo dõi các yêu cầu mượn tài liệu của bạn</p>
                </div>

                <button onClick={() => navigate('/dashboard')}>
                    ← Quay lại Tổng quan
                </button>
            </header>

            <div className="history-filter">
                <label htmlFor="history-status">Lọc trạng thái:</label>

                <select
                    id="history-status"
                    value={filterStatus}
                    onChange={(event) => setFilterStatus(event.target.value)}
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="pending">Chờ duyệt</option>
                    <option value="approved">Đã duyệt</option>
                    <option value="rejected">Đã từ chối</option>
                    <option value="borrowed">Đang mượn</option>
                    <option value="returned">Đã trả</option>
                    <option value="overdue">Quá hạn</option>
                </select>
            </div>

            {loading ? (
                <div className="history-message">
                    Đang tải lịch sử mượn...
                </div>
            ) : error ? (
                <div className="history-error">{error}</div>
            ) : requests.length === 0 ? (
                <div className="history-empty">
                    <h3>Bạn chưa có yêu cầu mượn nào</h3>
                    <p>Các yêu cầu mượn tài liệu sẽ xuất hiện tại đây.</p>
                    <button onClick={() => navigate('/dashboard')}>
                        Khám phá tài liệu
                    </button>
                </div>
            ) : (
                <div className="history-table-wrapper">
                    <table className="history-table">
                        <thead>
                            <tr>
                                <th>Tài liệu</th>
                                <th>Mã tài liệu</th>
                                <th>Ngày yêu cầu</th>
                                <th>Hạn trả</th>
                                <th>Trạng thái</th>
                            </tr>
                        </thead>

                        <tbody>
                            {requests.map((request) => (
                                <tr key={request.id}>
                                    <td>
                                        <strong>
                                            {request.document?.title ||
                                                'Tài liệu không tồn tại'}
                                        </strong>
                                    </td>

                                    <td>
                                        {request.document?.document_code || '—'}
                                    </td>

                                    <td>
                                        {formatDate(request.created_at)}
                                    </td>

                                    <td>
                                        {formatDate(request.due_date)}
                                    </td>

                                    <td>
                                        <span className={`history-status status-${request.status}`}>
                                            {getStatusName(request.status)}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {!loading && requests.length > 0 && (
                <div className="history-pagination">
                    <button
                        disabled={currentPage <= 1}
                        onClick={() => fetchHistory(currentPage - 1)}
                    >
                        Trang trước
                    </button>

                    <span>
                        Trang {currentPage} / {lastPage}
                    </span>

                    <button
                        disabled={currentPage >= lastPage}
                        onClick={() => fetchHistory(currentPage + 1)}
                    >
                        Trang sau
                    </button>
                </div>
            )}
        </div>
    );
}

export default BorrowHistory;