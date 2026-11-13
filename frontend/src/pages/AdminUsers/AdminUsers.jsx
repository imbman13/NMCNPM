
import { useState, useEffect } from 'react';
import api from '../../api/axios';
import './AdminUsers.css';

function AdminUsers() {
    const initialForm = {
        mssv: '',
        name: '',
        email: '',
        password: '',
        role: 'student',
        date_of_birth: '',
        school_name: '',
        major_name: '',
        phone: '',
    };

    const [form, setForm] = useState(initialForm);

    // Danh sach tai khoan
    const [users, setUsers] = useState([]);
    const [listLoading, setListLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [filterRole, setFilterRole] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    // Trang thai tao tai khoan
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [editingUser, setEditingUser] = useState(null);
    const [editLoading, setEditLoading] = useState(false);

    // Lay danh sach tai khoan
    async function fetchUsers(page = 1, filters = {}) {
        try {
            setListLoading(true);

            const response = await api.get('/admin/users', {
                params: {
                    page,
                    search: filters.search ?? search,
                    role: filters.role ?? filterRole,
                    account_status: filters.status ?? filterStatus,
                },
            });

            setUsers(response.data.data.data);
            setCurrentPage(response.data.data.current_page);
            setLastPage(response.data.data.last_page);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Khong the tai danh sach tai khoan.'
            );
        } finally {
            setListLoading(false);
        }
    }

    // Tim kiem tai khoan
    function handleSearch(event) {
        event.preventDefault();
        fetchUsers(1);
    }

    // Loc tai khoan
    function handleFilterChange(type, value) {
        if (type === 'role') {
            setFilterRole(value);
            fetchUsers(1, { role: value });
        } else {
            setFilterStatus(value);
            fetchUsers(1, { status: value });
        }
    }

    // Tu dong tai danh sach khi vao trang
    useEffect(() => {
        fetchUsers(1);
    }, []);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm({
            ...form,
            [name]: value,
        });
    }
    // Bat dau sua tai khoan
    function handleEdit(user) {
        setEditingUser({
            id: user.id,
            name: user.name || '',
            email: user.email || '',
            date_of_birth: user.date_of_birth
                ? user.date_of_birth.substring(0, 10)
                : '',
            school_name: user.school_name || '',
            major_name: user.major_name || '',
            phone: user.phone || '',
        });

        setMessage('');
        setError('');
    }
    // Luu thong tin tai khoan
    async function handleUpdateUser(event) {
        event.preventDefault();

        try {
            setEditLoading(true);
            setMessage('');
            setError('');

            const response = await api.put(
                `/admin/users/${editingUser.id}`,
                {
                    name: editingUser.name,
                    email: editingUser.email,
                    date_of_birth: editingUser.date_of_birth || null,
                    school_name: editingUser.school_name,
                    major_name: editingUser.major_name,
                    phone: editingUser.phone,
                }
            );

            setMessage(
                response.data.message || 'Cap nhat tai khoan thanh cong!'
            );

            setEditingUser(null);
            fetchUsers(currentPage);

        } catch (err) {
            const errors = err.response?.data?.errors;

            if (errors) {
                setError(Object.values(errors).flat().join(' '));
            } else {
                setError(
                    err.response?.data?.message ||
                    'Khong the cap nhat tai khoan.'
                );
            }
        } finally {
            setEditLoading(false);
        }
    }
    // Khoa tai khoan
    async function handleBlockUser(user) {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn khóa tài khoản ${user.name}?`
        );

        if (!confirmed) return;

        try {
            setMessage('');
            setError('');

            const response = await api.patch(
                `/admin/users/${user.id}/block`
            );

            setMessage(
                response.data.message || 'Khóa tài khoản thành công!'
            );

            fetchUsers(currentPage);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Không thể khóa tài khoản.'
            );
        }
    }

    // Mo khoa tai khoan
    async function handleUnblockUser(user) {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn mở khóa tài khoản ${user.name}?`
        );

        if (!confirmed) return;

        try {
            setMessage('');
            setError('');

            const response = await api.patch(
                `/admin/users/${user.id}/unblock`
            );

            setMessage(
                response.data.message || 'Mở khóa tài khoản thành công!'
            );

            fetchUsers(currentPage);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Không thể mở khóa tài khoản.'
            );
        }
    }
    // Xoa tai khoan
    async function handleDeleteUser(user) {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa tài khoản ${user.mssv} - ${user.name}?`
        );

        if (!confirmed) return;

        try {
            setMessage('');
            setError('');

            const response = await api.delete(
                `/admin/users/${user.id}`
            );

            setMessage(
                response.data.message || 'Xóa tài khoản thành công!'
            );

            // Neu xoa tai khoan cuoi cung cua trang
            // thi quay lai trang truoc
            if (users.length === 1 && currentPage > 1) {
                fetchUsers(currentPage - 1);
            } else {
                fetchUsers(currentPage);
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Không thể xóa tài khoản.'
            );
        }
    }
    async function handleSubmit(event) {
        event.preventDefault();

        setMessage('');
        setError('');

        try {
            setLoading(true);

            const response = await api.post('/admin/users', form);

            setMessage(
                response.data.message || 'Tạo tài khoản thành công!'
            );

            setForm(initialForm);
        } catch (err) {
            const errors = err.response?.data?.errors;

            if (errors) {
                setError(Object.values(errors).flat().join(' '));
            } else {
                setError(
                    err.response?.data?.message ||
                    'Không thể tạo tài khoản.'
                );
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="admin-users-page">
            <div className="admin-users-container">
                <h1>Tạo tài khoản mới</h1>
                <p>Quản lý và cấp tài khoản cho người dùng HCMUE EduExchange</p>

                {message && (
                    <div className="admin-users-success">{message}</div>
                )}

                {error && (
                    <div className="admin-users-error">{error}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <label>Mã số sinh viên / Mã nhân viên</label>
                    <input
                        type="text"
                        name="mssv"
                        value={form.mssv}
                        onChange={handleChange}
                        placeholder="Nhập mã số"
                        required
                    />

                    <label>Họ và tên</label>
                    <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Nhập họ và tên"
                        required
                    />

                    <label>Email</label>
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="Nhập email"
                        required
                    />

                    <label>Mật khẩu</label>
                    <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Tối thiểu 8 ký tự"
                        minLength="8"
                        required
                    />

                    <label>Vai trò tài khoản</label>
                    <select
                        name="role"
                        value={form.role}
                        onChange={handleChange}
                    >
                        <option value="student">Sinh viên</option>
                        <option value="teacher">Giáo viên</option>
                        <option value="admin">Quản trị viên</option>
                    </select>
                    <label>Ngày sinh</label>
                    <input
                        type="date"
                        name="date_of_birth"
                        value={form.date_of_birth}
                        onChange={handleChange}
                    />

                    <label>Trường học</label>
                    <input
                        type="text"
                        name="school_name"
                        value={form.school_name}
                        onChange={handleChange}
                        placeholder="Nhập tên trường"
                    />

                    <label>Ngành học</label>
                    <input
                        type="text"
                        name="major_name"
                        value={form.major_name}
                        onChange={handleChange}
                        placeholder="Nhập ngành học"
                    />

                    <label>Số điện thoại</label>
                    <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="Nhập số điện thoại"
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? 'Đang tạo...' : 'Tạo tài khoản'}
                    </button>
                </form>
                {editingUser && (
                    <form
                        className="user-edit-form"
                        onSubmit={handleUpdateUser}
                    >
                        <h2>Chỉnh sửa tài khoản</h2>

                        <label>Họ và tên</label>
                        <input
                            type="text"
                            value={editingUser.name}
                            onChange={(e) =>
                                setEditingUser({
                                    ...editingUser,
                                    name: e.target.value,
                                })
                            }
                            required
                        />

                        <label>Email</label>
                        <input
                            type="email"
                            value={editingUser.email}
                            onChange={(e) =>
                                setEditingUser({
                                    ...editingUser,
                                    email: e.target.value,
                                })
                            }
                            required
                        />

                        <label>Ngày sinh</label>
                        <input
                            type="date"
                            value={editingUser.date_of_birth}
                            onChange={(e) =>
                                setEditingUser({
                                    ...editingUser,
                                    date_of_birth: e.target.value,
                                })
                            }
                        />

                        <label>Trường học</label>
                        <input
                            type="text"
                            value={editingUser.school_name}
                            onChange={(e) =>
                                setEditingUser({
                                    ...editingUser,
                                    school_name: e.target.value,
                                })
                            }
                        />

                        <label>Ngành học</label>
                        <input
                            type="text"
                            value={editingUser.major_name}
                            onChange={(e) =>
                                setEditingUser({
                                    ...editingUser,
                                    major_name: e.target.value,
                                })
                            }
                        />

                        <label>Số điện thoại</label>
                        <input
                            type="tel"
                            value={editingUser.phone}
                            onChange={(e) =>
                                setEditingUser({
                                    ...editingUser,
                                    phone: e.target.value,
                                })
                            }
                        />

                        <button type="submit" disabled={editLoading}>
                            {editLoading ? 'Đang lưu...' : 'Lưu thay đổi'}
                        </button>

                        <button
                            type="button"
                            onClick={() => setEditingUser(null)}
                        >
                            Hủy
                        </button>
                    </form>
                )}
                <div className="users-management">
                    <h2>Danh sách tài khoản</h2>

                    <form onSubmit={handleSearch} className="users-search-form">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Tìm theo MSSV, họ tên hoặc email..."
                        />

                        <button type="submit">
                            Tìm kiếm
                        </button>
                    </form>

                    <div className="users-filters">
                        <select
                            value={filterRole}
                            onChange={(e) => handleFilterChange('role', e.target.value)}
                        >
                            <option value="">Tất cả vai trò</option>
                            <option value="student">Sinh viên</option>
                            <option value="teacher">Giáo viên</option>
                            <option value="admin">Quản trị viên</option>
                        </select>

                        <select
                            value={filterStatus}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                        >
                            <option value="">Tất cả trạng thái</option>
                            <option value="active">Đang hoạt động</option>
                            <option value="blocked">Đã khóa</option>
                        </select>

                        <button
                            type="button"
                            onClick={() => {
                                setSearch('');
                                setFilterRole('');
                                setFilterStatus('');

                                api.get('/admin/users', {
                                    params: { page: 1 }
                                }).then((response) => {
                                    setUsers(response.data.data.data);
                                    setCurrentPage(response.data.data.current_page);
                                    setLastPage(response.data.data.last_page);
                                });
                            }}
                        >
                            Làm mới bộ lọc
                        </button>
                    </div>
                </div>
                <div className="users-table-container">
                    {listLoading ? (
                        <p>Đang tải danh sách tài khoản...</p>
                    ) : (
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>MSSV / Mã NV</th>
                                    <th>Họ và tên</th>
                                    <th>Email</th>
                                    <th>Vai trò</th>
                                    <th>Trạng thái</th>
                                    <th>Ngày tạo</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.length > 0 ? (
                                    users.map((user) => (
                                        <tr key={user.id}>
                                            <td>{user.mssv}</td>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>
                                            <td>
                                                {user.role === 'student' && 'Sinh viên'}
                                                {user.role === 'teacher' && 'Giáo viên'}
                                                {user.role === 'admin' && 'Quản trị viên'}
                                            </td>
                                            <td>
                                                <span className={
                                                    user.account_status === 'active'
                                                        ? 'user-status-active'
                                                        : 'user-status-blocked'
                                                }>
                                                    {user.account_status === 'active'
                                                        ? 'Đang hoạt động'
                                                        : 'Đã khóa'}
                                                </span>
                                            </td>
                                            <td>
                                                {user.created_at
                                                    ? new Date(user.created_at).toLocaleDateString('vi-VN')
                                                    : ''}
                                            </td>
                                            
                                            <td>
                                                <div className="user-action-buttons">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(user)}
                                                    >
                                                        Sửa
                                                    </button>

                                                    {user.account_status === 'active' ? (
                                                        <button
                                                            type="button"
                                                            className="user-block-button"
                                                            onClick={() => handleBlockUser(user)}
                                                        >
                                                            Khóa
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="user-unblock-button"
                                                            onClick={() => handleUnblockUser(user)}
                                                        >
                                                            Mở khóa
                                                        </button>
                                                    )}

                                                    <button
                                                        type="button"
                                                        className="user-delete-button"
                                                        onClick={() => handleDeleteUser(user)}
                                                    >
                                                        Xóa
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7">
                                            Không tìm thấy tài khoản nào.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="users-pagination">
                    <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => fetchUsers(currentPage - 1)}
                    >
                        Trang trước
                    </button>

                    <span>
                        Trang {currentPage} / {lastPage}
                    </span>

                    <button
                        type="button"
                        disabled={currentPage >= lastPage}
                        onClick={() => fetchUsers(currentPage + 1)}
                    >
                        Trang sau
                    </button>
                </div>
            </div>
        </div>
    );
}

export default AdminUsers;
