
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './MyDocuments.css';

function MyDocuments() {
    const navigate = useNavigate();

    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [searchText, setSearchText] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterResourceType, setFilterResourceType] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [totalDocuments, setTotalDocuments] = useState(0);

    const [appliedFilters, setAppliedFilters] = useState({
        q: '',
        status: '',
        resource_type: '',
    });

    // Lay danh sach tai lieu cua toi
    async function fetchMyDocuments() {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/my-documents', {
                params: {
                    page: currentPage,
                    ...appliedFilters,
                },
            });

            const paginator = response.data.data;

            setDocuments(paginator?.data || []);
            setCurrentPage(paginator?.current_page || 1);
            setLastPage(paginator?.last_page || 1);
            setTotalDocuments(paginator?.total || 0);
        } catch (error) {
            console.error(
                'Loi lay tai lieu:',
                error.response?.data || error
            );

            setError(
                error.response?.data?.message ||
                'Khong the tai danh sach tai lieu cua ban.'
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchMyDocuments();
    }, [currentPage, appliedFilters]);

    // Tim kiem va loc
    function handleSearch(event) {
        event.preventDefault();

        setCurrentPage(1);

        setAppliedFilters({
            q: searchText.trim(),
            status: filterStatus,
            resource_type: filterResourceType,
        });
    }

    // Xoa bo loc
    function handleReset() {
        setSearchText('');
        setFilterStatus('');
        setFilterResourceType('');
        setCurrentPage(1);

        setAppliedFilters({
            q: '',
            status: '',
            resource_type: '',
        });
    }

    // Chuyen trang
    function handleChangePage(page) {
        if (page < 1 || page > lastPage) {
            return;
        }

        setCurrentPage(page);
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    }

    // Ten trang thai
    function getStatusName(status) {
        const statuses = {
            pending: 'Chờ duyệt',
            approved: 'Đã duyệt',
            rejected: 'Bị từ chối',
        };

        return statuses[status] || status || 'Chưa xác định';
    }

    // Ten loai tai lieu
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

    // Ngay dang
    function formatDate(date) {
        if (!date) {
            return 'Chưa có ngày đăng';
        }

        return new Date(date).toLocaleDateString('vi-VN');
    }

    return (
        <div className="my-documents-page">

            {/* HEADER */}
            <header className="my-documents-header">
                <div>
                    <button
                        className="my-documents-back"
                        onClick={() => navigate('/dashboard')}
                    >
                        ← Quay lại Dashboard
                    </button>

                    <h1>Tài liệu của tôi</h1>

                    <p>
                        Quản lý những tài liệu bạn đã chia sẻ trên EduExchange.
                    </p>
                </div>

                <button
                    className="my-documents-create"
                    onClick={() => navigate('/upload-document')}
                >
                    + Đăng tài liệu
                </button>
            </header>

            {/* THONG KE */}
            <section className="my-documents-summary">
                <div className="my-documents-summary-card">
                    <span>Tổng số tài liệu</span>
                    <strong>{totalDocuments}</strong>
                </div>
            </section>

            {/* TIM KIEM VA LOC */}
            <section className="my-documents-filter">
                <h2>Tìm kiếm và lọc tài liệu</h2>

                <form onSubmit={handleSearch}>
                    <div className="my-documents-filter-grid">

                        <div className="my-documents-filter-field">
                            <label>Tìm kiếm</label>

                            <input
                                type="text"
                                placeholder="Nhập mã, tên tài liệu hoặc tác giả..."
                                value={searchText}
                                onChange={(event) =>
                                    setSearchText(event.target.value)
                                }
                            />
                        </div>

                        <div className="my-documents-filter-field">
                            <label>Trạng thái duyệt</label>

                            <select
                                value={filterStatus}
                                onChange={(event) =>
                                    setFilterStatus(event.target.value)
                                }
                            >
                                <option value="">Tất cả trạng thái</option>
                                <option value="pending">Chờ duyệt</option>
                                <option value="approved">Đã duyệt</option>
                                <option value="rejected">Bị từ chối</option>
                            </select>
                        </div>

                        <div className="my-documents-filter-field">
                            <label>Loại tài liệu</label>

                            <select
                                value={filterResourceType}
                                onChange={(event) =>
                                    setFilterResourceType(event.target.value)
                                }
                            >
                                <option value="">Tất cả loại tài liệu</option>
                                <option value="link">Đường dẫn</option>
                                <option value="pdf">Tài liệu PDF</option>
                                <option value="word">Tài liệu Word</option>
                                <option value="image">Hình ảnh</option>
                                <option value="video">Video</option>
                                <option value="physical_document">
                                    Tài liệu vật lý
                                </option>
                                <option value="low_value_equipment">
                                    Vật dụng giá trị thấp
                                </option>
                                <option value="high_value_equipment">
                                    Vật dụng giá trị cao
                                </option>
                                <option value="school_equipment">
                                    Vật dụng của trường
                                </option>
                            </select>
                        </div>

                    </div>

                    <div className="my-documents-filter-actions">
                        <button type="submit">
                            Tìm kiếm
                        </button>

                        <button
                            type="button"
                            onClick={handleReset}
                        >
                            Xóa bộ lọc
                        </button>
                    </div>
                </form>
            </section>

            {/* DANH SACH TAI LIEU */}
            <section className="my-documents-content">
                <div className="my-documents-section-heading">
                    <h2>Danh sách tài liệu đã đăng</h2>

                    <span>
                        {totalDocuments} tài liệu
                    </span>
                </div>

                {loading ? (
                    <p className="my-documents-message">
                        Đang tải danh sách tài liệu...
                    </p>
                ) : error ? (
                    <p className="my-documents-message error">
                        {error}
                    </p>
                ) : documents.length === 0 ? (
                    <div className="my-documents-empty">
                        <div>📚</div>
                        <h3>Bạn chưa có tài liệu nào</h3>
                        <p>
                            Hãy đăng tài liệu để chia sẻ với cộng đồng HCMUE.
                        </p>

                        <button
                            onClick={() => navigate('/upload-document')}
                        >
                            Đăng tài liệu ngay
                        </button>
                    </div>
                ) : (
                    <div className="my-documents-list">
                        {documents.map((document) => (
                            <article
                                className="my-document-card"
                                key={document.id}
                            >
                                <div className="my-document-card-top">
                                    <span className="my-document-type">
                                        {getResourceTypeName(
                                            document.resource_type
                                        )}
                                    </span>

                                    <span
                                        className={`my-document-status ${document.status}`}
                                    >
                                        {getStatusName(document.status)}
                                    </span>
                                </div>

                                <h3>{document.title}</h3>

                                <p className="my-document-code">
                                    Mã tài liệu: {document.document_code}
                                </p>

                                <p className="my-document-author">
                                    Tác giả: {document.author || 'Chưa cập nhật'}
                                </p>

                                <div className="my-document-tags">
                                    <span>
                                        Ngành học:{' '}
                                        {document.majors?.length
                                            ? document.majors
                                                .map((major) => major.name)
                                                .join(', ')
                                            : 'Chưa phân loại'}
                                    </span>

                                    <span>
                                        Môn học:{' '}
                                        {document.subjects?.length
                                            ? document.subjects
                                                .map((subject) => subject.name)
                                                .join(', ')
                                            : 'Chưa phân loại'}
                                    </span>
                                </div>

                                <div className="my-document-card-bottom">
                                    <span>
                                        Ngày đăng:{' '}
                                        {formatDate(
                                            document.posted_at ||
                                            document.created_at
                                        )}
                                    </span>

                                    <span>
                                        Số lượng: {document.available_quantity}
                                        /{document.total_quantity}
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {/* PHAN TRANG */}
                {!loading && !error && documents.length > 0 && (
                    <div className="my-documents-pagination">
                        <button
                            onClick={() =>
                                handleChangePage(currentPage - 1)
                            }
                            disabled={currentPage <= 1}
                        >
                            ← Trước
                        </button>

                        <span>
                            Trang {currentPage} / {lastPage}
                        </span>

                        <button
                            onClick={() =>
                                handleChangePage(currentPage + 1)
                            }
                            disabled={currentPage >= lastPage}
                        >
                            Sau →
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}

export default MyDocuments;
