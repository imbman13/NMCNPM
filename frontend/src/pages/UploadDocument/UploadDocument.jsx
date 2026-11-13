
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './UploadDocument.css';

const resourceTypes = [
    { value: 'link', label: 'Đường dẫn' },
    { value: 'pdf', label: 'Tài liệu PDF' },
    { value: 'word', label: 'Tài liệu Word' },
    { value: 'image', label: 'Hình ảnh' },
    { value: 'video', label: 'Video' },
    { value: 'physical_document', label: 'Tài liệu vật lý' },
    { value: 'low_value_equipment', label: 'Vật dụng giá trị thấp' },
    { value: 'high_value_equipment', label: 'Vật dụng giá trị cao' },
    { value: 'school_equipment', label: 'Vật dụng của trường' },
];

const physicalTypes = [
    'physical_document',
    'low_value_equipment',
    'high_value_equipment',
    'school_equipment',
];

function UploadDocument() {
    const navigate = useNavigate();

    const [majors, setMajors] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [loadingData, setLoadingData] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [errors, setErrors] = useState({});
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const [form, setForm] = useState({
        title: '',
        author: '',
        resource_type: 'pdf',
        external_url: '',
        description: '',
        total_quantity: '',
        loan_duration_days: '',
        requires_borrow_approval: '1',
        major_ids: [],
        subject_ids: [],
    });

    const [selectedFile, setSelectedFile] = useState(null);

    const isPhysical = physicalTypes.includes(form.resource_type);

    // Lay danh sach nganh hoc va mon hoc
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoadingData(true);

                const [majorResponse, subjectResponse] = await Promise.all([
                    api.get('/majors'),
                    api.get('/subjects'),
                ]);

                const getList = (response) => {
                    const result = response.data?.data;

                    if (Array.isArray(result)) {
                        return result;
                    }

                    if (Array.isArray(result?.data)) {
                        return result.data;
                    }

                    if (Array.isArray(response.data)) {
                        return response.data;
                    }

                    return [];
                };

                setMajors(getList(majorResponse));
                setSubjects(getList(subjectResponse));
            } catch (error) {
                console.error('Loi tai nganh hoc va mon hoc:', error);
                setErrorMessage(
                    'Không thể tải danh sách ngành học và môn học. Vui lòng tải lại trang.'
                );
            } finally {
                setLoadingData(false);
            }
        };

        fetchData();
    }, []);

    // Cap nhat gia tri form
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: undefined,
        }));
    };

    // Chon hoac bo chon nganh hoc
    const handleMajorChange = (id) => {
        setForm((previous) => ({
            ...previous,
            major_ids: previous.major_ids.includes(id)
                ? previous.major_ids.filter((item) => item !== id)
                : [...previous.major_ids, id],
        }));
    };

    // Chon hoac bo chon mon hoc
    const handleSubjectChange = (id) => {
        setForm((previous) => ({
            ...previous,
            subject_ids: previous.subject_ids.includes(id)
                ? previous.subject_ids.filter((item) => item !== id)
                : [...previous.subject_ids, id],
        }));
    };

    // Chon file
    const handleFileChange = (event) => {
        const file = event.target.files?.[0] || null;
        setSelectedFile(file);
        setErrors((previous) => ({
            ...previous,
            file: undefined,
        }));
    };

    // Gui du lieu len Laravel
    const handleSubmit = async (event) => {
        event.preventDefault();

        setErrors({});
        setErrorMessage('');
        setSuccessMessage('');

        if (!form.title.trim()) {
            setErrors({ title: ['Vui lòng nhập tên tài liệu.'] });
            return;
        }

        if (form.resource_type === 'link' && !form.external_url.trim()) {
            setErrors({
                external_url: ['Vui lòng nhập đường dẫn tài liệu.'],
            });
            return;
        }

        if (
            form.resource_type !== 'link' &&
            !isPhysical &&
            !selectedFile &&
            !form.external_url.trim()
        ) {
            setErrorMessage('Vui lòng tải file hoặc nhập đường dẫn tài liệu.');
            return;
        }

        if (isPhysical && (!form.total_quantity || !form.loan_duration_days)) {
            setErrorMessage(
                'Tài liệu vật lý cần có số lượng và thời hạn mượn.'
            );
            return;
        }

        const formData = new FormData();

        formData.append('title', form.title.trim());
        formData.append('author', form.author.trim());
        formData.append('resource_type', form.resource_type);
        formData.append('description', form.description);
        formData.append(
            'requires_borrow_approval',
            form.requires_borrow_approval
        );

        if (form.external_url.trim()) {
            formData.append('external_url', form.external_url.trim());
        }

        if (selectedFile) {
            formData.append('file', selectedFile);
        }

        if (isPhysical) {
            formData.append('total_quantity', form.total_quantity);
            formData.append('loan_duration_days', form.loan_duration_days);
        }

        form.major_ids.forEach((id) => {
            formData.append('major_ids[]', id);
        });

        form.subject_ids.forEach((id) => {
            formData.append('subject_ids[]', id);
        });

        try {
            setSubmitting(true);

            const response = await api.post('/documents', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setSuccessMessage(
                response.data?.message || 'Đăng tài liệu thành công!'
            );
        } catch (error) {
            console.error('Loi dang tai lieu:', error);

            const responseData = error.response?.data;

            if (responseData?.errors) {
                setErrors(responseData.errors);
                setErrorMessage('Vui lòng kiểm tra lại thông tin đã nhập.');
            } else {
                setErrorMessage(
                    responseData?.message || 'Không thể đăng tài liệu. Vui lòng thử lại.'
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    const getError = (field) => {
        const value = errors[field];
        return Array.isArray(value) ? value[0] : value;
    };

    if (loadingData) {
        return (
            <div className="upload-loading">
                <div className="upload-spinner"></div>
                <p>Đang tải dữ liệu...</p>
            </div>
        );
    }

    return (
        <div className="upload-page">
            <div className="upload-container">

                <button
                    type="button"
                    className="upload-back"
                    onClick={() => navigate('/my-documents')}
                >
                    ← Quay lại Tài liệu của tôi
                </button>

                <div className="upload-heading">
                    <div>
                        <h1>Đăng tài liệu mới</h1>
                        <p>
                            Chia sẻ tài liệu và kiến thức với cộng đồng HCMUE.
                        </p>
                    </div>
                    <div className="upload-heading-icon">📚</div>
                </div>

                {errorMessage && (
                    <div className="upload-alert upload-alert-error">
                        {errorMessage}
                    </div>
                )}

                {successMessage && (
                    <div className="upload-alert upload-alert-success">
                        <strong>✓ {successMessage}</strong>
                        <p>
                            {form.resource_type && (
                                <span>
                                    {form.resource_type && 'Tài liệu đã được gửi lên hệ thống.'}
                                </span>
                            )}
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate('/my-documents')}
                        >
                            Xem tài liệu của tôi
                        </button>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="upload-form">

                    {/* THONG TIN CO BAN */}
                    <section className="upload-section">
                        <h2>1. Thông tin cơ bản</h2>

                        <div className="upload-field">
                            <label>
                                Tên tài liệu <span>*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="Nhập tên tài liệu..."
                                maxLength="50"
                                disabled={submitting || !!successMessage}
                            />
                            <div className="upload-field-bottom">
                                {getError('title') && (
                                    <small className="upload-error">
                                        {getError('title')}
                                    </small>
                                )}
                                <small>{form.title.length}/50 ký tự</small>
                            </div>
                        </div>

                        <div className="upload-field">
                            <label>Tác giả</label>
                            <input
                                type="text"
                                name="author"
                                value={form.author}
                                onChange={handleChange}
                                placeholder="Nhập tên tác giả..."
                                disabled={submitting || !!successMessage}
                            />
                            {getError('author') && (
                                <small className="upload-error">
                                    {getError('author')}
                                </small>
                            )}
                        </div>

                        <div className="upload-field">
                            <label>
                                Loại tài liệu <span>*</span>
                            </label>
                            <select
                                name="resource_type"
                                value={form.resource_type}
                                onChange={handleChange}
                                disabled={submitting || !!successMessage}
                            >
                                {resourceTypes.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                            {getError('resource_type') && (
                                <small className="upload-error">
                                    {getError('resource_type')}
                                </small>
                            )}
                        </div>

                        <div className="upload-field">
                            <label>Mô tả tài liệu</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Giới thiệu nội dung tài liệu..."
                                rows="4"
                                maxLength="1000"
                                disabled={submitting || !!successMessage}
                            />
                            <div className="upload-field-bottom">
                                {getError('description') && (
                                    <small className="upload-error">
                                        {getError('description')}
                                    </small>
                                )}
                                <small>{form.description.length}/1000 ký tự</small>
                            </div>
                        </div>
                    </section>

                    {/* FILE */}
                    <section className="upload-section">
                        <h2>2. File hoặc đường dẫn tài liệu</h2>

                        <div className="upload-field">
                            <label>
                                Tải file lên
                                {!isPhysical && form.resource_type !== 'link' && (
                                    <span> *</span>
                                )}
                            </label>

                            <input
                                type="file"
                                onChange={handleFileChange}
                                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.webp,.mp4,.mov"
                                disabled={submitting || !!successMessage}
                            />

                            <small>
                                Hỗ trợ PDF, Word, hình ảnh và video. Dung lượng tối đa 100 MB.
                            </small>

                            {selectedFile && (
                                <div className="upload-selected-file">
                                    📎 {selectedFile.name}
                                </div>
                            )}

                            {getError('file') && (
                                <small className="upload-error">
                                    {getError('file')}
                                </small>
                            )}
                        </div>

                        <div className="upload-field">
                            <label>
                                Đường dẫn tài liệu
                                {form.resource_type === 'link' && <span> *</span>}
                            </label>
                            <input
                                type="url"
                                name="external_url"
                                value={form.external_url}
                                onChange={handleChange}
                                placeholder="https://example.com/tai-lieu"
                                disabled={submitting || !!successMessage}
                            />
                            {getError('external_url') && (
                                <small className="upload-error">
                                    {getError('external_url')}
                                </small>
                            )}
                        </div>
                    </section>

                    {/* NGANH VA MON HOC */}
                    <section className="upload-section">
                        <h2>3. Phân loại tài liệu</h2>

                        <div className="upload-field">
                            <label>Ngành học</label>
                            <p className="upload-hint">
                                Bạn có thể chọn nhiều ngành học.
                            </p>

                            <div className="upload-check-list">
                                {majors.length > 0 ? majors.map((major) => (
                                    <label
                                        className="upload-check-item"
                                        key={major.id}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={form.major_ids.includes(major.id)}
                                            onChange={() => handleMajorChange(major.id)}
                                            disabled={submitting || !!successMessage}
                                        />
                                        <span>
                                            {major.major_name}
                                            {major.major_code && (
                                                <small>{major.major_code}</small>
                                            )}
                                        </span>
                                    </label>
                                )) : (
                                    <p>Chưa có dữ liệu ngành học.</p>
                                )}
                            </div>
                        </div>

                        <div className="upload-field">
                            <label>Môn học</label>
                            <p className="upload-hint">
                                Bạn có thể chọn nhiều môn học.
                            </p>

                            <div className="upload-check-list">
                                {subjects.length > 0 ? subjects.map((subject) => (
                                    <label
                                        className="upload-check-item"
                                        key={subject.id}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={form.subject_ids.includes(subject.id)}
                                            onChange={() => handleSubjectChange(subject.id)}
                                            disabled={submitting || !!successMessage}
                                        />
                                        <span>
                                            {subject.subject_code && (
                                                <strong>{subject.subject_code} - </strong>
                                            )}
                                            {subject.subject_name}
                                        </span>
                                    </label>
                                )) : (
                                    <p>Chưa có dữ liệu môn học.</p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* THONG TIN MUON */}
                    <section className="upload-section">
                        <h2>4. Thông tin mượn tài liệu</h2>

                        {isPhysical && (
                            <>
                                <div className="upload-field">
                                    <label>
                                        Số lượng <span>*</span>
                                    </label>
                                    <input
                                        type="number"
                                        name="total_quantity"
                                        min="1"
                                        value={form.total_quantity}
                                        onChange={handleChange}
                                        placeholder="Nhập số lượng..."
                                        disabled={submitting || !!successMessage}
                                    />
                                    {getError('total_quantity') && (
                                        <small className="upload-error">
                                            {getError('total_quantity')}
                                        </small>
                                    )}
                                </div>

                                <div className="upload-field">
                                    <label>
                                        Thời hạn mượn (ngày) <span>*</span>
                                    </label>
                                    <input
                                        type="number"
                                        name="loan_duration_days"
                                        min="1"
                                        max="365"
                                        value={form.loan_duration_days}
                                        onChange={handleChange}
                                        placeholder="Ví dụ: 7"
                                        disabled={submitting || !!successMessage}
                                    />
                                    {getError('loan_duration_days') && (
                                        <small className="upload-error">
                                            {getError('loan_duration_days')}
                                        </small>
                                    )}
                                </div>
                            </>
                        )}

                        <div className="upload-field">
                            <label>Yêu cầu duyệt khi có người mượn?</label>
                            <select
                                name="requires_borrow_approval"
                                value={form.requires_borrow_approval}
                                onChange={handleChange}
                                disabled={submitting || !!successMessage}
                            >
                                <option value="1">Có, cần người đăng duyệt</option>
                                <option value="0">Không, cho phép mượn ngay</option>
                            </select>
                        </div>

                        {!isPhysical && (
                            <div className="upload-note">
                                Đây là tài liệu điện tử nên không cần khai báo số lượng
                                và thời hạn mượn.
                            </div>
                        )}
                    </section>

                    {/* SUBMIT */}
                    {!successMessage && (
                        <div className="upload-actions">
                            <button
                                type="button"
                                className="upload-cancel"
                                onClick={() => navigate('/my-documents')}
                                disabled={submitting}
                            >
                                Hủy
                            </button>

                            <button
                                type="submit"
                                className="upload-submit"
                                disabled={submitting}
                            >
                                {submitting ? 'Đang đăng tài liệu...' : '+ Đăng tài liệu'}
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}

export default UploadDocument;
