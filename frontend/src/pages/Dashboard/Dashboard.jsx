
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import Comments from '../Comments/Comments';
import './Dashboard.css';

function Dashboard() {
    const navigate = useNavigate();

    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const [searchText, setSearchText] = useState('');
    const [filterTitle, setFilterTitle] = useState('');
    const [filterCode, setFilterCode] = useState('');
    const [filterAuthor, setFilterAuthor] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [filterMajor, setFilterMajor] = useState('');
    const [filterType, setFilterType] = useState('');

    const [documents, setDocuments] = useState([]);
    const [majors, setMajors] = useState([]);
    const [loadingDocuments, setLoadingDocuments] = useState(true);
    const [documentError, setDocumentError] = useState('');

    const [statistics, setStatistics] = useState({
        total_documents: 0,
        total_views: 0,
        total_users: 0,
    });

    const [selectedDocument, setSelectedDocument] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);

    const [borrowingDocumentId, setBorrowingDocumentId] = useState(null);

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    // Lấy danh sách tài liệu
    async function fetchDocuments(page = 1) {
        try {
            setLoadingDocuments(true);
            setDocumentError('');

            const response = await api.get('/documents', {
                params: {
                    page,
                    q: searchText,
                    title: filterTitle,
                    document_code: filterCode,
                    author: filterAuthor,
                    posted_date: filterDate,
                    major_id: filterMajor,
                    resource_type: filterType,
                },
            });

            const result = response.data;

            setDocuments(result.data || []);
            setCurrentPage(result.current_page || 1);
            setLastPage(result.last_page || 1);
        } catch (error) {
            console.error('Lỗi lấy tài liệu:', error.response?.data || error);
            setDocumentError(
                error.response?.data?.message || 'Không thể tải danh sách tài liệu.'
            );
        } finally {
            setLoadingDocuments(false);
        }
    }

    // Lấy danh sách ngành học
    async function fetchMajors() {
        try {
            const response = await api.get('/majors');
            setMajors(response.data.data || response.data || []);
        } catch (error) {
            console.error('Lỗi lấy ngành học:', error.response?.data || error);
        }
    }

    // Lấy thống kê Dashboard
    async function fetchStatistics() {
        try {
            const response = await api.get('/dashboard/statistics');
            setStatistics(response.data.data || response.data);
        } catch (error) {
            console.error('Lỗi lấy thống kê:', error.response?.data || error);
        }
    }

    useEffect(() => {
        fetchDocuments(1);
        fetchMajors();
        fetchStatistics();
    }, []);

    // Tìm kiếm
    function handleSearch(event) {
        event.preventDefault();
        fetchDocuments(1);
    }

    // Xóa bộ lọc
    function handleResetFilters() {
        setSearchText('');
        setFilterTitle('');
        setFilterCode('');
        setFilterAuthor('');
        setFilterDate('');
        setFilterMajor('');
        setFilterType('');
    }

    // Lấy chi tiết tài liệu
    async function handleViewDocument(documentId) {
        try {
            setLoadingDetail(true);

            const response = await api.get(`/documents/${documentId}`);

            setSelectedDocument(
                response.data.data || response.data.document || response.data
            );
        } catch (error) {
            console.error('Lỗi xem tài liệu:', error.response?.data || error);
            alert(
                error.response?.data?.message || 'Không thể tải chi tiết tài liệu.'
            );
        } finally {
            setLoadingDetail(false);
        }
    }

    // Đóng chi tiết tài liệu
    function closeDocumentDetail() {
        setSelectedDocument(null);
    }

    // Gửi yêu cầu mượn tài liệu
    async function handleBorrow(document) {
        if (document.available_quantity < 1) {
            alert('Tài liệu hiện đã hết số lượng có thể mượn.');
            return;
        }

        try {
            setBorrowingDocumentId(document.id);

            const response = await api.post('/borrow-requests', {
                document_id: document.id,
            });

            alert(
                response.data.message || 'Gửi yêu cầu mượn tài liệu thành công!'
            );

            await fetchDocuments(currentPage);

            if (selectedDocument) {
                await handleViewDocument(document.id);
            }
        } catch (error) {
            console.error('Lỗi mượn tài liệu:', error.response?.data || error);

            alert(
                error.response?.data?.message ||
                'Không thể gửi yêu cầu mượn tài liệu.'
            );
        } finally {
            setBorrowingDocumentId(null);
        }
    }

    // Đăng xuất
    async function handleLogout() {
        try {
            await api.post('/logout');
        } catch (error) {
            console.error('Lỗi đăng xuất:', error);
        } finally {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            navigate('/login');
            window.location.reload();
        }
    }

    // Đổi trang
    function handleChangePage(page) {
        if (page < 1 || page > lastPage) {
            return;
        }

        fetchDocuments(page);
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    }

    // Hiển thị loại tài liệu
    function getResourceTypeName(type) {
        const types = {
            link: 'Đường dẫn',
            pdf: 'Tài liệu PDF',
            word: 'Tài liệu Word',
            image: 'Hình ảnh',
            video: 'Video',
            physical_document: 'Tài liệu vật lý',
            low_value_equipment: 'Vật dụng giá trị thấp',
            high_value_equipment: 'Vật dụng giá trị cao',
            school_equipment: 'Vật dụng của trường',
        };

        return types[type] || type || 'Chưa phân loại';
    }

    // Định dạng ngày
    function formatDate(date) {
        if (!date) {
            return 'Chưa cập nhật';
        }

        return new Date(date).toLocaleDateString('vi-VN');
    }

    return (
        <div className="dashboard">

            {/* SIDEBAR */}
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <div className="logo-icon">E</div>

                    <div>
                        <h2>EduExchange</h2>
                        <p>HCMUE</p>
                    </div>
                </div>

                <div className="sidebar-user">
                    <div className="user-avatar">
                        {(user.name || 'U').charAt(0).toUpperCase()}
                    </div>

                    <div className="user-information">
                        <strong>{user.name || 'Người dùng'}</strong>
                        <span>{user.mssv || user.email || ''}</span>
                    </div>
                </div>

                <nav className="sidebar-menu">
                    <button
                        className="menu-item active"
                        onClick={() => navigate('/dashboard')}
                    >
                        <span>📊</span>
                        Tổng quan
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/my-documents')}
                    >
                        <span>📚</span>
                        Tài liệu của tôi
                    </button>
                    {/* Chỉ Admin mới nhìn thấy mục kiểm duyệt */}
                    {user.role === 'admin' && (
                        <button
                            className="menu-item"
                            onClick={() => navigate('/admin/documents')}
                        >
                            <span>🛡️</span>
                            Kiểm duyệt tài liệu
                        </button>
                    )}
                    {user.role === 'admin' && (
    <button
        className="menu-item"
        onClick={() => navigate('/admin/manage-documents')}
    >
                            <span>🗂️</span>
        Quản lý tài liệu
    </button>
)}
                    {user.role === 'admin' && (
                        <button
                            className="menu-item"
                            onClick={() => navigate('/admin/borrow-requests')}
                        >
                            <span>🗂️</span>
                            Quản lý yêu cầu mượn
                        </button>
                    )}
                    {user.role === 'admin' && (
                        <button
                            className="menu-item"
                            onClick={() => navigate('/admin/users')}
                        >
                            <span>👥</span>
                            Tài khoản
                        </button>
                    )}
                    {user.role === 'admin' && (
                        <button
                            className="menu-item"
                            onClick={() => navigate('/admin/academic-management')}
                        >
                            <span>🎓</span>
                            Ngành học & môn học
                        </button>
                    )}
                    <button
                        className="menu-item"
                        onClick={() => navigate('/borrow-history')}
                    >
                        <span>🕘</span>
                        Lịch sử mượn
                    </button>

                    {/* Chuyển sang trang thông báo riêng */}
                    <button
                        className="menu-item"
                        onClick={() => navigate('/notifications')}
                    >
                        <span>🔔</span>
                        Thông báo
                    </button>

                    <button
                        className="menu-item"
                        onClick={() => navigate('/profile')}
                    >
                        <span>👤</span>
                        Hồ sơ cá nhân
                    </button>
                    {user.role === 'admin' && (
                        <button
                            className="menu-item"
                            onClick={() => navigate('/admin/statistics')}
                        >
                            <span>📈</span>
                            Thống kê hệ thống
                        </button>
                    )}
                </nav>

                <div className="sidebar-bottom">
                    <button
                        className="menu-item logout-button"
                        onClick={handleLogout}
                    >
                        <span>⇥</span>
                        Đăng xuất
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="dashboard-main">

                {/* HEADER */}
                <header className="dashboard-header">
                    <div>
                        <h1>Tổng quan</h1>
                        <p>Chào mừng bạn đến với HCMUE EduExchange</p>
                    </div>

                    <div className="header-actions">
                        {/* Chuyển sang trang thông báo riêng */}
                        <button
                            className="notification-button"
                            title="Thông báo"
                            onClick={() => navigate('/notifications')}
                        >
                            🔔
                        </button>

                        <div className="header-user">
                            <div className="user-avatar small">
                                {(user.name || 'U').charAt(0).toUpperCase()}
                            </div>

                            <span>{user.name || 'Người dùng'}</span>
                        </div>
                    </div>
                </header>

                {/* WELCOME */}
                <section className="welcome-banner">
                    <div>
                        <h2>Chào mừng trở lại, {user.name || 'bạn'}!</h2>
                        <p>
                            Khám phá, chia sẻ và trao đổi tài liệu học tập
                            cùng cộng đồng sinh viên HCMUE.
                        </p>
                    </div>

                    <button
                        className="welcome-button"
                        onClick={() => navigate('/upload-document')}
                    >
                        + Đăng tài liệu
                    </button>
                </section>

                {/* STATISTICS */}
                <section className="statistics-grid">
                    <div className="statistics-card">
                        <div className="statistics-icon purple">▤</div>
                        <div>
                            <p>Tổng tài liệu</p>
                            <h2>{statistics.total_documents}</h2>
                        </div>
                    </div>

                    <div className="statistics-card">
                        <div className="statistics-icon blue">◉</div>
                        <div>
                            <p>Lượt xem tài liệu</p>
                            <h2>{statistics.total_views}</h2>
                        </div>
                    </div>

                    <div className="statistics-card">
                        <div className="statistics-icon orange">♙</div>
                        <div>
                            <p>Người dùng</p>
                            <h2>{statistics.total_users}</h2>
                        </div>
                    </div>
                </section>

                {/* DOCUMENT SECTION */}
                <section className="document-section">
                    <div className="section-heading">
                        <div>
                            <h2>Tài liệu mới cập nhật</h2>
                            <p>Những tài liệu được chia sẻ gần đây</p>
                        </div>
                    </div>

                    {/* SEARCH */}
                    <form className="search-form" onSubmit={handleSearch}>
                        <input
                            type="text"
                            placeholder="Tìm kiếm tài liệu..."
                            value={searchText}
                            onChange={(event) => setSearchText(event.target.value)}
                        />

                        <button type="submit">Tìm kiếm</button>
                    </form>

                    {/* ADVANCED FILTERS */}
                    <div className="filter-container">
                        <h3>Bộ lọc nâng cao</h3>

                        <div className="filter-grid">
                            <input
                                type="text"
                                placeholder="Mã tài liệu"
                                value={filterCode}
                                onChange={(event) => setFilterCode(event.target.value)}
                            />

                            <input
                                type="text"
                                placeholder="Tên tài liệu"
                                value={filterTitle}
                                onChange={(event) => setFilterTitle(event.target.value)}
                            />

                            <input
                                type="text"
                                placeholder="Tác giả"
                                value={filterAuthor}
                                onChange={(event) => setFilterAuthor(event.target.value)}
                            />

                            <input
                                type="date"
                                value={filterDate}
                                onChange={(event) => setFilterDate(event.target.value)}
                            />

                            <select
                                value={filterMajor}
                                onChange={(event) => setFilterMajor(event.target.value)}
                            >
                                <option value="">Tất cả ngành học</option>

                                {majors.map((major) => (
                                    <option key={major.id} value={major.id}>
                                        {major.major_name || major.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={filterType}
                                onChange={(event) => setFilterType(event.target.value)}
                            >
                                <option value="">Tất cả loại tài liệu</option>
                                <option value="link">Đường dẫn</option>
                                <option value="pdf">PDF</option>
                                <option value="word">Word</option>
                                <option value="image">Hình ảnh</option>
                                <option value="video">Video</option>
                                <option value="physical_document">Tài liệu vật lý</option>
                                <option value="low_value_equipment">Vật dụng giá trị thấp</option>
                                <option value="high_value_equipment">Vật dụng giá trị cao</option>
                                <option value="school_equipment">Vật dụng của trường</option>
                            </select>
                        </div>

                        <div className="filter-actions">
                            <button
                                type="button"
                                onClick={handleSearch}
                            >
                                Áp dụng bộ lọc
                            </button>

                            <button
                                type="button"
                                className="reset-filter-button"
                                onClick={() => {
                                    handleResetFilters();
                                    setTimeout(() => fetchDocuments(1), 0);
                                }}
                            >
                                Xóa bộ lọc
                            </button>
                        </div>
                    </div>

                    {/* DOCUMENT LIST */}
                    {loadingDocuments ? (
                        <div className="loading-message">
                            Đang tải danh sách tài liệu...
                        </div>
                    ) : documentError ? (
                        <div className="error-message">
                            {documentError}
                        </div>
                    ) : documents.length === 0 ? (
                        <div className="empty-message">
                            Chưa có tài liệu phù hợp.
                        </div>
                    ) : (
                        <div className="document-grid">
                            {documents.map((document) => (
                                <div className="document-card" key={document.id}>
                                    <div className="document-card-top">
                                        <span className="document-type">
                                            {getResourceTypeName(document.resource_type)}
                                        </span>

                                        <span className="document-date">
                                            {formatDate(document.posted_at || document.created_at)}
                                        </span>
                                    </div>

                                    <h3>{document.title}</h3>

                                    <p className="document-code">
                                        {document.document_code}
                                    </p>

                                    <p className="document-author">
                                        Tác giả: {document.author || document.user?.name || 'Chưa cập nhật'}
                                    </p>

                                    <div className="document-tags">
                                        {document.majors?.length > 0 ? (
                                            document.majors.map((major) => (
                                                <span key={major.id}>
                                                    {major.major_name || major.name}
                                                </span>
                                            ))
                                        ) : (
                                            <span>Chưa phân loại ngành học</span>
                                        )}
                                    </div>

                                    <div className="document-card-bottom">
                                        <span>
                                            Còn lại: {document.available_quantity ?? 0}
                                        </span>

                                        <button
                                            onClick={() => handleViewDocument(document.id)}
                                        >
                                            Xem chi tiết
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* PAGINATION */}
                    {!loadingDocuments && documents.length > 0 && (
                        <div className="pagination">
                            <button
                                disabled={currentPage <= 1}
                                onClick={() => handleChangePage(currentPage - 1)}
                            >
                                Trang trước
                            </button>

                            <span>
                                Trang {currentPage} / {lastPage}
                            </span>

                            <button
                                disabled={currentPage >= lastPage}
                                onClick={() => handleChangePage(currentPage + 1)}
                            >
                                Trang sau
                            </button>
                        </div>
                    )}
                </section>
            </main>

            {/* DOCUMENT DETAIL MODAL */}
            {(selectedDocument || loadingDetail) && (
                <div
                    className="modal-overlay"
                    onClick={closeDocumentDetail}
                >
                    <div
                        className="document-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {loadingDetail ? (
                            <p>Đang tải chi tiết tài liệu...</p>
                        ) : selectedDocument ? (
                            <>
                                <button
                                    className="modal-close"
                                    onClick={closeDocumentDetail}
                                >
                                    ×
                                </button>

                                <h2>{selectedDocument.title}</h2>

                                <p>
                                    <strong>Mã tài liệu:</strong>{' '}
                                    {selectedDocument.document_code}
                                </p>

                                <p>
                                    <strong>Tác giả:</strong>{' '}
                                    {selectedDocument.author || selectedDocument.user?.name || 'Chưa cập nhật'}
                                </p>

                                <p>
                                    <strong>Loại tài liệu:</strong>{' '}
                                    {getResourceTypeName(selectedDocument.resource_type)}
                                </p>

                                <p>
                                    <strong>Mô tả:</strong>{' '}
                                    {selectedDocument.description || 'Không có mô tả.'}
                                </p>

                                <p>
                                    <strong>Ngày đăng:</strong>{' '}
                                    {formatDate(selectedDocument.posted_at || selectedDocument.created_at)}
                                </p>

                                <p>
                                    <strong>Số lượng còn lại:</strong>{' '}
                                    {selectedDocument.available_quantity ?? 0}
                                </p>

                                <p>
                                    <strong>Ngành học:</strong>{' '}
                                    {selectedDocument.majors?.length
                                        ? selectedDocument.majors.map((major) => major.major_name || major.name).join(', ')
                                        : 'Chưa phân loại'}
                                </p>

                                <p>
                                    <strong>Môn học:</strong>{' '}
                                    {selectedDocument.subjects?.length
                                        ? selectedDocument.subjects.map((subject) => subject.subject_name || subject.name).join(', ')
                                        : 'Chưa phân loại'}
                                </p>

                                {selectedDocument.external_url && (
                                    <p>
                                        <strong>Đường dẫn:</strong>{' '}
                                        <a
                                            href={selectedDocument.external_url}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            Mở tài liệu
                                        </a>
                                    </p>
                                )}

                                {selectedDocument.file_path && (
                                    <p>
                                        <strong>Tệp tài liệu:</strong>{' '}
                                        <a
                                            href={`http://127.0.0.1:8000/storage/${selectedDocument.file_path}`}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            Xem / tải tài liệu
                                        </a>
                                    </p>
                                )}

                                <button
                                    className="borrow-button"
                                    disabled={
                                        selectedDocument.available_quantity < 1 ||
                                        borrowingDocumentId === selectedDocument.id
                                    }
                                    onClick={() => handleBorrow(selectedDocument)}
                                >
                                    {selectedDocument.available_quantity < 1
                                        ? 'Đã hết tài liệu'
                                        : borrowingDocumentId === selectedDocument.id
                                            ? 'Đang gửi yêu cầu...'
                                            : 'Mượn tài liệu'}
                                    </button>
                                    <Comments
                                        documentId={selectedDocument.id}
                                        currentUser={user}
                                    />
                            </>
                        ) : null}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
