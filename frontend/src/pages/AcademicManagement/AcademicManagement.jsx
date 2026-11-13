
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './AcademicManagement.css';

function AcademicManagement() {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('majors');
    const [majors, setMajors] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        major_code: '',
        major_name: '',
        subject_code: '',
        subject_name: '',
    });

    const isMajor = activeTab === 'majors';
    const items = isMajor ? majors : subjects;

    async function fetchData() {
        try {
            setLoading(true);
            setError('');

            const [majorResponse, subjectResponse] = await Promise.all([
                api.get('/admin/majors'),
                api.get('/admin/subjects'),
            ]);

            const majorData = majorResponse.data.data || majorResponse.data;
            const subjectData = subjectResponse.data.data || subjectResponse.data;

            setMajors(Array.isArray(majorData) ? majorData : []);
            setSubjects(Array.isArray(subjectData) ? subjectData : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Không thể tải danh sách ngành học và môn học.'
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchData();
    }, []);

    function resetForm() {
        setForm({
            major_code: '',
            major_name: '',
            subject_code: '',
            subject_name: '',
        });

        setEditingId(null);
        setShowForm(false);
    }

    function handleAdd() {
        resetForm();
        setShowForm(true);
        setError('');
        setSuccess('');
    }

    function handleEdit(item) {
        setEditingId(item.id);

        setForm({
            major_code: item.major_code || '',
            major_name: item.major_name || '',
            subject_code: item.subject_code || '',
            subject_name: item.subject_name || '',
        });

        setShowForm(true);
        setError('');
        setSuccess('');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const code = isMajor ? form.major_code : form.subject_code;
        const name = isMajor ? form.major_name : form.subject_name;

        if (!code.trim() || !name.trim()) {
            setError('Vui lòng nhập đầy đủ mã và tên.');
            return;
        }

        const payload = isMajor
            ? {
                major_code: form.major_code.trim(),
                major_name: form.major_name.trim(),
            }
            : {
                subject_code: form.subject_code.trim(),
                subject_name: form.subject_name.trim(),
            };

        try {
            setError('');
            setSuccess('');

            const endpoint = isMajor ? '/admin/majors' : '/admin/subjects';

            if (editingId) {
                await api.put(`${endpoint}/${editingId}`, payload);
                setSuccess('Cập nhật thành công!');
            } else {
                await api.post(endpoint, payload);
                setSuccess('Thêm mới thành công!');
            }

            resetForm();
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Không thể lưu dữ liệu. Vui lòng kiểm tra lại.'
            );
        }
    }

    async function handleDelete(item) {
        const name = isMajor ? item.major_name : item.subject_name;

        if (!window.confirm(`Bạn có chắc muốn xóa "${name}" không?`)) {
            return;
        }

        try {
            setError('');
            setSuccess('');

            const endpoint = isMajor ? '/admin/majors' : '/admin/subjects';

            await api.delete(`${endpoint}/${item.id}`);

            setSuccess('Xóa thành công!');
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Không thể xóa dữ liệu này.'
            );
        }
    }

    return (
        <div className="academic-management">
            <header className="academic-header">
                <button
                    className="admin-back-button"
                    onClick={() => navigate('/dashboard')}
                >
                    ← Quay lại tổng quan
                </button>

                <h1>Quản lý ngành học & môn học</h1>
                <p>Quản lý danh sách ngành học và môn học của trường</p>
            </header>

            <div className="academic-tabs">
                <button
                    className={activeTab === 'majors' ? 'active' : ''}
                    onClick={() => {
                        setActiveTab('majors');
                        resetForm();
                        setError('');
                        setSuccess('');
                    }}
                >
                    🎓 Ngành học
                </button>

                <button
                    className={activeTab === 'subjects' ? 'active' : ''}
                    onClick={() => {
                        setActiveTab('subjects');
                        resetForm();
                        setError('');
                        setSuccess('');
                    }}
                >
                    📚 Môn học
                </button>
            </div>

            <section className="academic-content">
                <div className="academic-content-header">
                    <div>
                        <h2>{isMajor ? 'Danh sách ngành học' : 'Danh sách môn học'}</h2>
                        <p>Tổng số: {items.length}</p>
                    </div>

                    <button
                        className="academic-add-button"
                        onClick={handleAdd}
                    >
                        + Thêm {isMajor ? 'ngành học' : 'môn học'}
                    </button>
                </div>

                {error && <div className="academic-error">{error}</div>}
                {success && <div className="academic-success">{success}</div>}

                {showForm && (
                    <form className="academic-form" onSubmit={handleSubmit}>
                        <h3>
                            {editingId ? 'Chỉnh sửa' : 'Thêm mới'}{' '}
                            {isMajor ? 'ngành học' : 'môn học'}
                        </h3>

                        <label>
                            Mã {isMajor ? 'ngành' : 'môn học'}
                        </label>

                        <input
                            type="text"
                            value={isMajor ? form.major_code : form.subject_code}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    [isMajor ? 'major_code' : 'subject_code']: e.target.value,
                                })
                            }
                            placeholder={`Nhập mã ${isMajor ? 'ngành' : 'môn học'}`}
                        />

                        <label>
                            Tên {isMajor ? 'ngành học' : 'môn học'}
                        </label>

                        <input
                            type="text"
                            value={isMajor ? form.major_name : form.subject_name}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    [isMajor ? 'major_name' : 'subject_name']: e.target.value,
                                })
                            }
                            placeholder={`Nhập tên ${isMajor ? 'ngành học' : 'môn học'}`}
                        />

                        <div className="academic-form-actions">
                            <button type="submit">
                                {editingId ? 'Lưu thay đổi' : 'Thêm mới'}
                            </button>

                            <button type="button" onClick={resetForm}>
                                Hủy
                            </button>
                        </div>
                    </form>
                )}

                {loading ? (
                    <p className="academic-empty">Đang tải dữ liệu...</p>
                ) : items.length === 0 ? (
                    <p className="academic-empty">Chưa có dữ liệu.</p>
                ) : (
                    <div className="academic-table-wrapper">
                        <table className="academic-table">
                            <thead>
                                <tr>
                                    <th>STT</th>
                                    <th>Mã</th>
                                    <th>Tên</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {items.map((item, index) => (
                                    <tr key={item.id}>
                                        <td>{index + 1}</td>
                                        <td>
                                            {isMajor
                                                ? item.major_code
                                                : item.subject_code}
                                        </td>
                                        <td>
                                            {isMajor
                                                ? item.major_name
                                                : item.subject_name}
                                        </td>
                                        <td>
                                            <button
                                                className="academic-edit-button"
                                                onClick={() => handleEdit(item)}
                                            >
                                                Sửa
                                            </button>

                                            <button
                                                className="academic-delete-button"
                                                onClick={() => handleDelete(item)}
                                            >
                                                Xóa
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

export default AcademicManagement;
