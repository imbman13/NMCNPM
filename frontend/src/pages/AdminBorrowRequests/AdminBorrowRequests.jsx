
import { useEffect, useState } from 'react';
import api from '../../api/axios';
import './AdminBorrowRequests.css';

function AdminBorrowRequests() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [processingId, setProcessingId] = useState(null);
    const [filterStatus, setFilterStatus] = useState('');

    async function fetchRequests(page = 1) {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/borrow-requests', {
                params: {
                    page,
                    status: filterStatus,
                },
            });

            const result = response.data;

            console.log('DỮ LIỆU API MƯỢN:', result);

            // Lấy đúng danh sách yêu cầu mượn
            const requestList = Array.isArray(result)
                ? result
                : Array.isArray(result.data)
                    ? result.data
                    : Array.isArray(result.data?.data)
                        ? result.data.data
                        : [];

            setRequests(requestList);

            // Cập nhật phân trang
            const pagination = result.data && !Array.isArray(result.data)
                ? result.data
                : result;

            setCurrentPage(pagination.current_page || 1);
            setLastPage(pagination.last_page || 1);
        } catch (err) {
            console.error('Lỗi tải yêu cầu mượn:', err.response?.data || err);

            setError(
                err.response?.data?.message ||
                'Không thể tải danh sách yêu cầu mượn.'
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchRequests(1);
    }, [filterStatus]);

    async function handleAction(id, action, confirmMessage) {
        if (!window.confirm(confirmMessage)) {
            return;
        }

        try {
            setProcessingId(id);
            setMessage('');

            const response = await api.patch(
                `/admin/borrow-requests/${id}/${action}`
            );

            setMessage(
                response.data.message || 'Thao tác thành công!'
            );

            await fetchRequests(currentPage);
        } catch (err) {
            console.error('Lỗi xử lý yêu cầu:', err.response?.data || err);

            alert(
                err.response?.data?.message ||
                'Không thể thực hiện thao tác.'
            );
        } finally {
            setProcessingId(null);
        }
    }

    function formatDate(date) {
        if (!date) {
            return 'Chưa cập nhật';
        }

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

    function getStatusClass(status) {
        return `status-${status}`;
    }

    function getUserName(request) {
        return request.user?.name ||
            request.user?.mssv ||
            'Không xác định';
    }

    function getDocumentTitle(request) {
        return request.document?.title || 'Tài liệu không tồn tại';
    }

    return (
        <div className="admin-borrow-page">
            <header className="admin-borrow-header">
                <div>
                    <h1>Quản lý yêu cầu mượn</h1>
                    <p>
                        Theo dõi và xử lý các yêu cầu mượn tài liệu của sinh viên
                    </p>
                </div>

                <button
                    className="borrow-refresh-button"
                    onClick={() => fetchRequests(currentPage)}
                >
                    ↻ Làm mới
                </button>
            </header>

            <div className="borrow-filter">
                <label htmlFor="borrow-status-filter">
                    Trạng thái yêu cầu
                </label>

                <select
                    id="borrow-status-filter"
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

            {message && (
                <div className="borrow-success-message">
                    {message}
                </div>
            )}

            {loading ? (
                <div className="borrow-loading">
                    Đang tải danh sách yêu cầu mượn...
                </div>
            ) : error ? (
                <div className="borrow-error">
                    {error}
                </div>
            ) : requests.length === 0 ? (
                <div className="borrow-empty">
                    <div>▤</div>
                    <h3>Chưa có yêu cầu mượn</h3>
                    <p>Danh sách hiện chưa có yêu cầu nào phù hợp.</p>
                </div>
            ) : (
                <div className="borrow-table-wrapper">
                    <table className="borrow-table">
                        <thead>
                            <tr>
                                <th>Người mượn</th>
                                <th>Tài liệu</th>
                                <th>Ngày yêu cầu</th>
                                <th>Hạn trả</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {requests.map((request) => (
                                <tr key={request.id}>
                                    <td>
                                        <strong>{getUserName(request)}</strong>
                                        <small>
                                            {request.user?.mssv || ''}
                                        </small>
                                    </td>

                                    <td>
                                        <strong>
                                            {getDocumentTitle(request)}
                                        </strong>
                                        <small>
                                            {request.document?.document_code || ''}
                                        </small>
                                    </td>

                                    <td>
                                        {formatDate(
                                            request.created_at
                                        )}
                                    </td>

                                    <td>
                                        {formatDate(
                                            request.due_date
                                        )}
                                    </td>

                                    <td>
                                        <span className={`borrow-status ${getStatusClass(request.status)}`}>
                                            {getStatusName(request.status)}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="borrow-actions">
                                            {request.status === 'pending' && (
                                                <>
                                                    <button
                                                        className="borrow-approve-button"
                                                        disabled={processingId === request.id}
                                                        onClick={() => handleAction(
                                                            request.id,
                                                            'approve',
                                                            'Bạn có chắc chắn muốn duyệt yêu cầu mượn này?'
                                                        )}
                                                    >
                                                        Duyệt
                                                    </button>

                                                    <button
                                                        className="borrow-reject-button"
                                                        disabled={processingId === request.id}
                                                        onClick={() => handleAction(
                                                            request.id,
                                                            'reject',
                                                            'Bạn có chắc chắn muốn từ chối yêu cầu này?'
                                                        )}
                                                    >
                                                        Từ chối
                                                    </button>
                                                </>
                                            )}

                                            {request.status === 'borrowed' && (
                                                <button
                                                    className="borrow-return-button"
                                                    disabled={processingId === request.id}
                                                    onClick={() => handleAction(
                                                        request.id,
                                                        'return',
                                                        'Xác nhận sinh viên đã trả tài liệu?'
                                                    )}
                                                >
                                                    Xác nhận trả
                                                </button>
                                            )}

                                            {request.status !== 'pending' &&
                                                request.status !== 'borrowed' && (
                                                    <span className="borrow-no-action">
                                                        Không có thao tác
                                                    </span>
                                                )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {!loading && requests.length > 0 && (
                <div className="borrow-pagination">
                    <button
                        disabled={currentPage <= 1}
                        onClick={() => fetchRequests(currentPage - 1)}
                    >
                        Trang trước
                    </button>

                    <span>
                        Trang {currentPage} / {lastPage}
                    </span>

                    <button
                        disabled={currentPage >= lastPage}
                        onClick={() => fetchRequests(currentPage + 1)}
                    >
                        Trang sau
                    </button>
                </div>
            )}
        </div>
    );
}

export default AdminBorrowRequests;
