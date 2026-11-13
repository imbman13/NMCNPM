
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './AdminManageDocuments.css';

function AdminManageDocuments() {
    const navigate = useNavigate();

    const [documents, setDocuments] = useState([]);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [loading, setLoading] = useState(false);

    const fetchDocuments = async (page = 1) => {
        try {
            setLoading(true);

            const response = await api.get('/admin/manage-documents', {
                params: {
                    page,
                    search,
                    status,
                },
            });

            const result = response.data;

            setDocuments(result.data || []);
            setCurrentPage(result.current_page || 1);
            setLastPage(result.last_page || 1);
        } catch (error) {
            console.error('Lỗi lấy danh sách tài liệu:', error);
            alert(
                error.response?.data?.message ||
                'Không thể tải danh sách tài liệu.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments(1);
    }, [search, status]);

    const handleDelete = async (document) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa tài liệu "${document.title}" không?`
        );

        if (!confirmed) return;

        try {
            const response = await api.delete(
                `/admin/documents/${document.id}`
            );

            alert(response.data.message || 'Xóa tài liệu thành công.');

            fetchDocuments(currentPage);
        } catch (error) {
            alert(
                error.response?.data?.message ||
                'Không thể xóa tài liệu.'
            );
        }
    };

    const getStatusLabel = (value) => {
        const labels = {
            pending: 'Chờ duyệt',
            approved: 'Đã duyệt',
            rejected: 'Bị từ chối',
        };

        return labels[value] || value;
    };

    return (
        <div className="manage-documents-page">
            <div className="manage-documents-header">
                <div>
                    <h2>Quản lý tài liệu</h2>
                    <p>Xem, tìm kiếm và quản lý tất cả tài liệu trong hệ thống.</p>
                </div>

                <button
                    className="manage-back-button"
                    onClick={() => navigate('/dashboard')}
                >
                    Quay lại
                </button>
            </div>

            <div className="manage-documents-filters">
                <input
                    type="text"
                    placeholder="Tìm theo mã, tên tài liệu hoặc tác giả..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="pending">Chờ duyệt</option>
                    <option value="approved">Đã duyệt</option>
                    <option value="rejected">Bị từ chối</option>
                </select>
            </div>

            {loading ? (
                <p className="manage-loading">Đang tải dữ liệu...</p>
            ) : documents.length === 0 ? (
                <p className="manage-empty">Không có tài liệu nào.</p>
            ) : (
                <div className="manage-documents-list">
                    {documents.map((document) => (
                        <div
                            className="manage-document-card"
                            key={document.id}
                        >
                            <div className="manage-document-info">
                                <h3>{document.title}</h3>

                                <p>
                                    <strong>Mã tài liệu:</strong>{' '}
                                    {document.document_code}
                                </p>

                                <p>
                                    <strong>Tác giả:</strong>{' '}
                                    {document.author || 'Chưa có'}
                                </p>

                                <p>
                                    <strong>Người đăng:</strong>{' '}
                                    {document.user?.name || 'Không rõ'}
                                </p>

                                <p>
                                    <strong>Ngành học:</strong>{' '}
                                    {document.majors?.map(
                                        (major) => major.major_name
                                    ).join(', ') || 'Chưa phân loại'}
                                </p>

                                <p>
                                    <strong>Môn học:</strong>{' '}
                                    {document.subjects?.map(
                                        (subject) => subject.subject_name
                                    ).join(', ') || 'Chưa phân loại'}
                                </p>

                                <p>
                                    <strong>Trạng thái:</strong>{' '}
                                    <span className={`manage-status ${document.status}`}>
                                        {getStatusLabel(document.status)}
                                    </span>
                                </p>
                            </div>

                            <button
                                className="manage-delete-button"
                                onClick={() => handleDelete(document)}
                            >
                                Xóa tài liệu
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="manage-pagination">
                <button
                    disabled={currentPage <= 1 || loading}
                    onClick={() => fetchDocuments(currentPage - 1)}
                >
                    Trang trước
                </button>

                <span>
                    Trang {currentPage} / {lastPage}
                </span>

                <button
                    disabled={currentPage >= lastPage || loading}
                    onClick={() => fetchDocuments(currentPage + 1)}
                >
                    Trang sau
                </button>
            </div>
        </div>
    );
}

export default AdminManageDocuments;
