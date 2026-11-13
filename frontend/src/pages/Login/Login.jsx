import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../App.css';
import api from '../../api/axios';
function Login({ onLoginSuccess }) {
    const [mssv, setMssv] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    async function handleSubmit(event) {
        event.preventDefault();

        if (!mssv.trim() || !password.trim()) {
            setMessage('Vui lòng nhập đầy đủ MSSV và mật khẩu.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {

            const response = await api.post('/login', {
                mssv: mssv.trim(),
                password: password,
            });

            const result = response.data;

            if (!result.token) {
                throw new Error(
                    result.message || 'Đăng nhập thất bại.'
                );
            }

            // Lưu token Sanctum
            localStorage.setItem('access_token', result.token);

            if (onLoginSuccess) {
                onLoginSuccess(result.token);
            }

            // Lưu thông tin tài khoản nếu API trả về
            if (result.user) {
                localStorage.setItem(
                    'user',
                    JSON.stringify(result.user)
                );
            }

            // Chuyển sang Dashboard
            navigate('/dashboard');

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                error.message ||
                'Không thể kết nối đến máy chủ.'
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="login-page">
            <div className="login-container">

                {/* Khu vực giới thiệu */}
                <section className="welcome-section">
                    <div className="brand">
                        <div className="brand-logo">H</div>

                        <div className="brand-name">
                            <span>HCMUE</span>
                            <small>EDUEXCHANGE</small>
                        </div>
                    </div>

                    <div className="welcome-content">
                        <span className="welcome-label">
                            NỀN TẢNG CHIA SẺ TRỰC TUYẾN
                        </span>

                        <h1>
                            Kết nối tri thức,
                            <br />
                            chia sẻ tương lai.
                        </h1>

                        <p>
                            Không gian chia sẻ tài liệu học tập dành cho
                            sinh viên và giảng viên Trường Đại học Sư phạm
                            Thành phố Hồ Chí Minh.
                        </p>

                        <div className="feature-list">
                            <div className="feature-item">
                                <span className="feature-icon">▤</span>
                                <div>
                                    <strong>Kho tài liệu học tập</strong>
                                    <small>
                                        Tìm kiếm và chia sẻ tài liệu dễ dàng
                                    </small>
                                </div>
                            </div>

                            <div className="feature-item">
                                <span className="feature-icon">◎</span>
                                <div>
                                    <strong>Cộng đồng HCMUE</strong>
                                    <small>
                                        Kết nối sinh viên và giảng viên
                                    </small>
                                </div>
                            </div>

                            <div className="feature-item">
                                <span className="feature-icon">✓</span>
                                <div>
                                    <strong>Chia sẻ an toàn</strong>
                                    <small>
                                        Tài liệu được kiểm duyệt trước khi đăng
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="welcome-footer">
                        TRƯỜNG ĐẠI HỌC SƯ PHẠM TP. HỒ CHÍ MINH
                    </div>

                    <div className="decoration-circle circle-one"></div>
                    <div className="decoration-circle circle-two"></div>
                </section>

                {/* Khu vực đăng nhập */}
                <section className="form-section">
                    <div className="form-wrapper">
                        <div className="mobile-brand">
                            <div className="brand-logo">H</div>
                            <div className="brand-name">
                                <span>HCMUE</span>
                                <small>EDUEXCHANGE</small>
                            </div>
                        </div>

                        <div className="form-heading">
                            <span className="form-label">CHÀO MỪNG BẠN</span>
                            <h2>Đăng nhập</h2>
                            <p>
                                Đăng nhập để tiếp tục khám phá kho tài liệu
                                học tập.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="mssv">
                                    Mã số sinh viên / Giảng viên
                                </label>

                                <div className="input-wrapper">
                                    <span className="input-icon">♙</span>
                                    <input
                                        id="mssv"
                                        type="text"
                                        placeholder="Nhập mã số của bạn"
                                        value={mssv}
                                        onChange={(event) => {
                                            setMssv(event.target.value);
                                            setMessage('');
                                        }}
                                        autoComplete="username"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="password">Mật khẩu</label>

                                <div className="input-wrapper">
                                    <span className="input-icon">▣</span>
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Nhập mật khẩu"
                                        value={password}
                                        onChange={(event) => {
                                            setPassword(event.target.value);
                                            setMessage('');
                                        }}
                                        autoComplete="current-password"
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => {
                                            setShowPassword(!showPassword);
                                        }}
                                        aria-label={
                                            showPassword
                                                ? 'Ẩn mật khẩu'
                                                : 'Hiện mật khẩu'
                                        }
                                    >
                                        {showPassword ? 'Ẩn' : 'Hiện'}
                                    </button>
                                </div>
                            </div>

                            <div className="form-options">
                                <label className="remember-option">
                                    <input
                                        type="checkbox"
                                        checked={remember}
                                        onChange={(event) => {
                                            setRemember(event.target.checked);
                                        }}
                                    />
                                    <span>Ghi nhớ đăng nhập</span>
                                </label>
                            </div>

                            <button
                                type="submit"
                                className="login-button"
                                disabled={loading}
                            >
                                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                                {!loading && <span>→</span>}
                            </button>

                            {message && (
                                <div className="form-message" role="status">
                                    {message}
                                </div>
                            )}
                        </form>

                        <div className="form-bottom">
                            <div className="security-note">
                                <span>◈</span>
                                <p>
                                    Hệ thống dành riêng cho cộng đồng HCMUE.
                                </p>
                            </div>

                            <p className="copyright">
                                © 2026 HCMUE EduExchange
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}
export default Login;