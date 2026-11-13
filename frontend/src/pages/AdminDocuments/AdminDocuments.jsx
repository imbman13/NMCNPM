import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './AdminDocuments.css';

const resourceLabels = {
    link: 'Đường dẫn liên kết',
    pdf: 'Tài liệu PDF',
    word: 'Tài liệu Word',
    image: 'Hình ảnh',
    video: 'Video',
    physical_document: 'Tài liệu vật lý',
    low_value_equipment: 'Vật dụng giá trị thấp',
    high_value_equipment: 'Vật dụng giá trị cao',
    school_equipment: 'Vật dụng của trường',
};

function AdminDocuments() {
    const navigate = useNavigate();

    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [processingId, setProcessingId] = useState(null);

    const fetchDocuments = async (page = 1) => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/documents', {
                params: { page },
            });

            const paginator = response.data;

            setDocuments(paginator.data || []);
            setCurrentPage(paginator.current_page || 1);
            setLastPage(paginator.last_page || 1);
            setTotal(paginator.total || 0);
        } catch (err) {
            console.error('Lỗi lấy danh sách tài liệu:', err);

            setError(
                err.response?.data?.message ||
                'Không thể tải danh sách tài liệu chờ duyệt.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const handleViewDetail = async (documentId) => {
        try {
            setError('');

            const response = await api.get(
                `/admin/documents/${documentId}`
            );

            setSelectedDocument(response.data.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Không thể tải chi tiết tài liệu.'
            );
        }
    };

    const handleApprove = async (document) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn duyệt tài liệu "${document.title}" không?`
        );

        if (!confirmed) return;

        try {
            setProcessingId(document.id);
            setError('');
            setMessage('');

            const response = await api.patch(
                `/admin/documents/${document.id}/approve`
            );

            setMessage(
                response.data.message || 'Duyệt tài liệu thành công.'
            );

            setSelectedDocument(null);
            await fetchDocuments(currentPage);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Duyệt tài liệu thất bại.'
            );
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (document) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn từ chối tài liệu "${document.title}" không?`
        );

        if (!confirmed) return;

        try {
            setProcessingId(document.id);
            setError('');
            setMessage('');

            const response = await api.patch(
                `/admin/documents/${document.id}/reject`
            );

            setMessage(
                response.data.message || 'Từ chối tài liệu thành công.'
            );

            setSelectedDocument(null);
            await fetchDocuments(currentPage);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Từ chối tài liệu thất bại.'
            );
        } finally {
            setProcessingId(null);
        }
    };

    const handleDelete = async (document) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa tài liệu "${document.title}" không? Thao tác này không thể hoàn tác.`
        );

        if (!confirmed) return;

        try {
            setProcessingId(document.id);
            setError('');
            setMessage('');

            const response = await api.delete(
                `/admin/documents/${document.id}`
            );

            setMessage(
                response.data.message || 'Xóa tài liệu thành công.'
            );

            setSelectedDocument(null);

            // Neu xoa tai lieu cuoi cung tren trang
            // thi quay ve trang truoc
            const nextPage =
                documents.length === 1 && currentPage > 1
                    ? currentPage - 1
                    : currentPage;

            await fetchDocuments(nextPage);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Xóa tài liệu thất bại.'
            );
        } finally {
            setProcessingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Chưa có thông tin';

        return new Date(date).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    const getFileUrl = (filePath) => {
        if (!filePath) return null;

        return `http://127.0.0.1:8000/storage/${filePath}`;
    };

    return (
        <div className="admin-documents-page">
            <div className="admin-documents-container">

                <button
                    className="admin-back-button"
                    onClick={() => navigate('/dashboard')}
                >
                    ← Quay lại Tông quan
                </button>

                <div className="admin-documents-header">
                    <div>
                        <span className="admin-eyebrow">
                            QUẢN TRỊ HỆ THỐNG
                        </span>

                        <h1>Quản lý tài liệu</h1>

                        <p>
                            Kiểm tra và xử lý các tài liệu sinh viên gửi lên.
                        </p>
                    </div>

                    <div className="admin-pending-count">
                        <span>Đang chờ duyệt</span>
                        <strong>{total}</strong>
                        <small>tài liệu</small>
                    </div>
                </div>

                {message && (
                    <div className="admin-alert admin-alert-success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="admin-alert admin-alert-error">
                        {error}
                    </div>
                )}

                <div className="admin-documents-section">
                    <div className="admin-section-heading">
                        <div>
                            <h2>Danh sách chờ duyệt</h2>
                            <p>
                                Các tài liệu cần Admin kiểm tra trước khi
                                công khai.
                            </p>
                        </div>

                        <button
                            className="admin-refresh-button"
                            onClick={() => fetchDocuments(currentPage)}
                            disabled={loading}
                        >
                            ↻ Làm mới
                        </button>
                    </div>

                    {loading ? (
                        <div className="admin-loading">
                            <div className="admin-spinner"></div>
                            <p>Đang tải danh sách tài liệu...</p>
                        </div>
                    ) : documents.length === 0 ? (
                        <div className="admin-empty">
                            <div className="admin-empty-icon">✓</div>
                            <h3>Không có tài liệu chờ duyệt</h3>
                            <p>
                                Hiện tại tất cả tài liệu đã được xử lý
                                hoặc chưa có tài liệu mới.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="admin-document-list">
                                {documents.map((document) => (
                                    <div
                                        className="admin-document-card"
                                        key={document.id}
                                    >
                                        <div className="admin-document-main">
                                            <div className="admin-document-icon">
                                                {document.resource_type === 'pdf'
                                                    ? 'PDF'
                                                    : document.resource_type === 'word'
                                                        ? 'DOC'
                                                        : 'FILE'}
                                            </div>

                                            <div className="admin-document-info">
                                                <div className="admin-document-top">
                                                    <span className="admin-pending-badge">
                                                        Chờ duyệt
                                                    </span>

                                                    <span className="admin-document-code">
                                                        {document.document_code}
                                                    </span>
                                                </div>

                                                <h3>{document.title}</h3>

                                                <p>
                                                    Tác giả:{' '}
                                                    {document.author || 'Chưa cập nhật'}
                                                </p>

                                                <div className="admin-document-meta">
                                                    <span>
                                                        Người đăng:{' '}
                                                        {document.user?.name || 'Không rõ'}
                                                    </span>

                                                    <span>
                                                        MSSV:{' '}
                                                        {document.user?.mssv || 'Không có'}
                                                    </span>

                                                    <span>
                                                        Ngày đăng:{' '}
                                                        {formatDate(
                                                            document.posted_at ||
                                                            document.created_at
                                                        )}
                                                    </span>
                                                </div>

                                                <div className="admin-document-tags">
                                                    <span>
                                                        {resourceLabels[document.resource_type] ||
                                                            document.resource_type}
                                                    </span>

                                                    {(document.majors || []).map((major) => (
                                                        <span key={major.id}>
                                                            {major.major_name}
                                                        </span>
                                                    ))}

                                                    {(document.subjects || []).map((subject) => (
                                                        <span key={subject.id}>
                                                            {subject.subject_name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="admin-document-actions">
                                            <button
                                                className="admin-detail-button"
                                                onClick={() =>
                                                    handleViewDetail(document.id)
                                                }
                                            >
                                                Chi tiết
                                            </button>

                                            <button
                                                className="admin-approve-button"
                                                onClick={() =>
                                                    handleApprove(document)
                                                }
                                                disabled={processingId === document.id}
                                            >
                                                Duyệt
                                            </button>

                                            <button
                                                className="admin-reject-button"
                                                onClick={() =>
                                                    handleReject(document)
                                                }
                                                disabled={processingId === document.id}
                                            >
                                                Từ chối
                                            </button>
                                            <button
                                                className="admin-delete-button"
                                                onClick={() => handleDelete(document)}
                                                disabled={processingId === document.id}
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="admin-pagination">
                                <span>
                                    Tổng cộng {total} tài liệu
                                </span>

                                <div>
                                    <button
                                        disabled={currentPage <= 1}
                                        onClick={() =>
                                            fetchDocuments(currentPage - 1)
                                        }
                                    >
                                        ← Trước
                                    </button>

                                    <span>
                                        Trang {currentPage} / {lastPage}
                                    </span>

                                    <button
                                        disabled={currentPage >= lastPage}
                                        onClick={() =>
                                            fetchDocuments(currentPage + 1)
                                        }
                                    >
                                        Sau →
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {selectedDocument && (
                <div
                    className="admin-modal-overlay"
                    onClick={() => setSelectedDocument(null)}
                >
                    <div
                        className="admin-detail-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="admin-modal-header">
                            <div>
                                <span>CHI TIẾT TÀI LIỆU</span>
                                <h2>{selectedDocument.title}</h2>
                            </div>

                            <button
                                onClick={() => setSelectedDocument(null)}
                                className="admin-modal-close"
                            >
                                ×
                            </button>
                        </div>

                        <div className="admin-modal-body">
                            <div className="admin-detail-row">
                                <strong>Mã tài liệu</strong>
                                <span>{selectedDocument.document_code}</span>
                            </div>

                            <div className="admin-detail-row">
                                <strong>Tác giả</strong>
                                <span>{selectedDocument.author || 'Chưa có'}</span>
                            </div>

                            <div className="admin-detail-row">
                                <strong>Người đăng</strong>
                                <span>
                                    {selectedDocument.user?.name || 'Không rõ'}
                                    {' - '}
                                    {selectedDocument.user?.mssv || ''}
                                </span>
                            </div>

                            <div className="admin-detail-row">
                                <strong>Loại tài liệu</strong>
                                <span>
                                    {resourceLabels[selectedDocument.resource_type] ||
                                        selectedDocument.resource_type}
                                </span>
                            </div>

                            <div className="admin-detail-row">
                                <strong>Ngày đăng</strong>
                                <span>
                                    {formatDate(
                                        selectedDocument.posted_at ||
                                        selectedDocument.created_at
                                    )}
                                </span>
                            </div>

                            <div className="admin-detail-row">
                                <strong>Số lượng</strong>
                                <span>
                                    {selectedDocument.total_quantity ?? 'Không áp dụng'}
                                </span>
                            </div>

                            <div className="admin-detail-row">
                                <strong>Mô tả</strong>
                                <span>
                                    {selectedDocument.description || 'Không có mô tả'}
                                </span>
                            </div>

                            <div className="admin-detail-row">
                                <strong>Ngành học</strong>
                                <span>
                                    {(selectedDocument.majors || [])
                                        .map((major) => major.major_name)
                                        .join(', ') || 'Chưa phân loại'}
                                </span>
                            </div>

                            <div className="admin-detail-row">
                                <strong>Môn học</strong>
                                <span>
                                    {(selectedDocument.subjects || [])
                                        .map((subject) => subject.subject_name)
                                        .join(', ') || 'Chưa phân loại'}
                                </span>
                            </div>

                            {selectedDocument.external_url && (
                                <div className="admin-detail-row">
                                    <strong>Đường dẫn</strong>
                                    <a
                                        href={selectedDocument.external_url}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        Mở tài liệu
                                    </a>
                                </div>
                            )}

                            {selectedDocument.file_path && (
                                <div className="admin-detail-row">
                                    <strong>Tệp đính kèm</strong>
                                    <a
                                        href={getFileUrl(selectedDocument.file_path)}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        Xem / Tải tài liệu
                                    </a>
                                </div>
                            )}
                        </div>

                        <div className="admin-modal-actions">
                            <button
                                className="admin-reject-button"
                                onClick={() => handleReject(selectedDocument)}
                                disabled={processingId === selectedDocument.id}
                            >
                                Từ chối
                            </button>

                            <button
                                className="admin-approve-button"
                                onClick={() => handleApprove(selectedDocument)}
                                disabled={processingId === selectedDocument.id}
                            >
                                Duyệt tài liệu
                            </button>

                            <button
                                className="admin-delete-button"
                                onClick={() => handleDelete(selectedDocument)}
                                disabled={processingId === selectedDocument.id}
                            >
                                Xóa tài liệu
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDocuments;