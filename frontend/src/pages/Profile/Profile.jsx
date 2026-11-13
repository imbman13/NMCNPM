
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './Profile.css';

function Profile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        mssv: '',
        name: '',
        email: '',
        date_of_birth: '',
        school_name: '',
        major_name: '',
        phone: '',
        role: '',
        account_status: '',
    });

    const [password, setPassword] = useState({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    async function fetchProfile() {
        try {
            setLoading(true);

            const response = await api.get('/profile');

            setProfile(response.data.data);
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                'Không thể tải thông tin cá nhân.'
            );
        } finally {
            setLoading(false);
        }
    }

    function handleProfileChange(event) {
        const { name, value } = event.target;

        setProfile((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    async function handleUpdateProfile(event) {
        event.preventDefault();

        try {
            setSaving(true);
            setMessage('');
            setError('');

            const response = await api.put('/profile', {
                name: profile.name,
                email: profile.email,
                date_of_birth: profile.date_of_birth || null,
                school_name: profile.school_name,
                major_name: profile.major_name,
                phone: profile.phone,
            });

            setProfile(response.data.data);

            setMessage(
                response.data.message ||
                'Cập nhật hồ sơ thành công!'
            );
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                'Cập nhật hồ sơ thất bại.'
            );
        } finally {
            setSaving(false);
        }
    }

    function handlePasswordChange(event) {
        const { name, value } = event.target;

        setPassword((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    async function handleChangePassword(event) {
        event.preventDefault();

        if (
            password.new_password !==
            password.new_password_confirmation
        ) {
            setError('Mật khẩu xác nhận không khớp.');
            return;
        }

        try {
            setChangingPassword(true);
            setMessage('');
            setError('');

            const response = await api.patch(
                '/profile/password',
                password
            );

            setMessage(
                response.data.message ||
                'Đổi mật khẩu thành công!'
            );

            setPassword({
                current_password: '',
                new_password: '',
                new_password_confirmation: '',
            });
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                'Đổi mật khẩu thất bại.'
            );
        } finally {
            setChangingPassword(false);
        }
    }

    if (loading) {
        return (
            <div className="profile-loading">
                Đang tải hồ sơ cá nhân...
            </div>
        );
    }

    return (
        <div className="profile-page">
            <header className="profile-header">
                <div>
                    <h1>Hồ sơ cá nhân</h1>
                    <p>Quản lý thông tin tài khoản EduExchange</p>
                </div>

                <button
                    className="profile-back-button"
                    onClick={() => navigate('/dashboard')}
                >
                    ← Quay lại Dashboard
                </button>
            </header>

            {message && (
                <div className="profile-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="profile-error">
                    {error}
                </div>
            )}

            <div className="profile-layout">
                <section className="profile-card">
                    <h2>Thông tin cá nhân</h2>

                    <form onSubmit={handleUpdateProfile}>
                        <div className="profile-form-grid">
                            <div className="profile-field">
                                <label>Mã số sinh viên</label>
                                <input
                                    value={profile.mssv || ''}
                                    disabled
                                />
                            </div>

                            <div className="profile-field">
                                <label>Vai trò</label>
                                <input
                                    value={profile.role || ''}
                                    disabled
                                />
                            </div>

                            <div className="profile-field">
                                <label>Họ và tên</label>
                                <input
                                    name="name"
                                    value={profile.name || ''}
                                    onChange={handleProfileChange}
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={profile.email || ''}
                                    onChange={handleProfileChange}
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label>Ngày sinh</label>
                                <input
                                    type="date"
                                    name="date_of_birth"
                                    value={
                                        profile.date_of_birth
                                            ? profile.date_of_birth.substring(0, 10)
                                            : ''
                                    }
                                    onChange={handleProfileChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label>Số điện thoại</label>
                                <input
                                    name="phone"
                                    value={profile.phone || ''}
                                    onChange={handleProfileChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label>Trường học</label>
                                <input
                                    name="school_name"
                                    value={profile.school_name || ''}
                                    onChange={handleProfileChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label>Ngành học</label>
                                <input
                                    name="major_name"
                                    value={profile.major_name || ''}
                                    onChange={handleProfileChange}
                                />
                            </div>

                            <div className="profile-field">
                                <label>Trạng thái tài khoản</label>
                                <input
                                    value={profile.account_status || ''}
                                    disabled
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="profile-save-button"
                            disabled={saving}
                        >
                            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                        </button>
                    </form>
                </section>

                <section className="profile-card">
                    <h2>Đổi mật khẩu</h2>

                    <form onSubmit={handleChangePassword}>
                        <div className="profile-field">
                            <label>Mật khẩu hiện tại</label>
                            <input
                                type="password"
                                name="current_password"
                                value={password.current_password}
                                onChange={handlePasswordChange}
                                required
                            />
                        </div>

                        <div className="profile-field">
                            <label>Mật khẩu mới</label>
                            <input
                                type="password"
                                name="new_password"
                                value={password.new_password}
                                onChange={handlePasswordChange}
                                minLength={8}
                                required
                            />
                        </div>

                        <div className="profile-field">
                            <label>Xác nhận mật khẩu mới</label>
                            <input
                                type="password"
                                name="new_password_confirmation"
                                value={password.new_password_confirmation}
                                onChange={handlePasswordChange}
                                minLength={8}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="profile-save-button"
                            disabled={changingPassword}
                        >
                            {changingPassword
                                ? 'Đang cập nhật...'
                                : 'Đổi mật khẩu'}
                        </button>
                    </form>
                </section>
            </div>
        </div>
    );
}

export default Profile;
