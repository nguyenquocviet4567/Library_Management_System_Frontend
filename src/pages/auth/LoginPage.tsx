import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, ArrowRight, Sparkles, BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import libraryLogo from '../../assets/nqv_library_logo_v4.png';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './LoginPage.css';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, user } = useAuth();
    const navigate = useNavigate();

    // Điều hướng an toàn trong useEffect khi user đã được cập nhật
    useEffect(() => {
        if (!user) return;

        const hasAdminRole = user.roles?.some(
            (role) => role === 'ADMIN' || role === 'ROLE_ADMIN'
        );

        if (hasAdminRole) {
            navigate('/admin', { replace: true });
        } else {
            navigate('/reader', { replace: true });
        }
    }, [user, navigate]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg('');
        setLoading(true);

        try {
            await login({ username, password });
        } catch (err: unknown) {
            console.error('Lỗi đăng nhập:', err);
            setErrorMsg(
                getErrorMessage(
                    err,
                    'Đăng nhập thất bại. Vui lòng kiểm tra tài khoản và mật khẩu.'
                )
            );
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            {/* Các khối ánh sáng động phía nền */}
            <div className="login-orb login-orb-1" aria-hidden="true" />
            <div className="login-orb login-orb-2" aria-hidden="true" />

            <div className="login-container">
                {/* CỘT TRÁI: SHOWCASE THƯƠNG HIỆU & SÁCH 3D */}
                <aside className="login-showcase">
                    <div className="showcase-top">
                        <Link to="/" className="showcase-brand">
                            <div className="showcase-logo-box">
                                <img src={libraryLogo} alt="NQV Library Logo" />
                            </div>
                            <span className="showcase-brand-name">
                                NQV <span>Library</span>
                            </span>
                        </Link>
                    </div>

                    <div className="showcase-middle">
                        <div className="showcase-pill">
                            <Sparkles size={14} />
                            <span>HỆ THỐNG THƯ VIỆN SỐ</span>
                        </div>

                        <h1>
                            
                            <span>Mở ra thế giới tri thức bất tận.</span>
                        </h1>

                        <p>
                            Tra cứu hàng nghìn đầu sách, đặt lịch mượn trực tuyến nhanh chóng và theo dõi hành trình đọc của bạn mọi lúc, mọi nơi.
                        </p>

                        {/* Minh họa 3 cuốn sách xếp lớp 3D */}
                        <div className="books-stage" aria-hidden="true">
                            <div className="stage-book stage-book-left">
                                <div className="stage-book-lines" />
                            </div>
                            <div className="stage-book stage-book-center">
                                <BookOpen size={24} />
                                <span>KNOWLEDGE</span>
                            </div>
                            <div className="stage-book stage-book-right">
                                <span className="stage-tag">NQV EDITION</span>
                                <strong>READING</strong>
                                <small>Explore · Learn</small>
                            </div>
                        </div>
                    </div>

                    <div className="showcase-bottom">
                        <span className="status-pulse" />
                        <span>Sẵn sàng phục vụ độc giả 24/7</span>
                    </div>
                </aside>

                {/* CỘT PHẢI: FORM ĐĂNG NHẬP */}
                <main className="login-form-pane">
                    <div className="login-form-box">
                        {/* Logo hiển thị riêng trên mobile */}
                        <div className="mobile-login-brand">
                            <img src={libraryLogo} alt="NQV Library Logo" />
                            <span>NQV Library</span>
                        </div>

                        <header className="login-header">
                            <span className="login-eyebrow">ĐĂNG NHẬP HỆ THỐNG</span>
                            <h2>Chào mừng trở lại!</h2>
                            <p>Đăng nhập để tiếp tục khám phá kho tri thức của bạn.</p>
                        </header>

                        {errorMsg && (
                            <div
                                className="login-message login-error"
                                role="alert"
                                aria-live="polite"
                            >
                                <span aria-hidden="true">⚠️</span>
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        <form className="login-form" onSubmit={handleSubmit}>
                            <div className="login-field">
                                <label htmlFor="login-username">Tên đăng nhập</label>
                                <div className="login-input-group">
                                    <User className="login-field-icon" size={18} />
                                    <input
                                        id="login-username"
                                        name="username"
                                        type="text"
                                        placeholder="Nhập tên đăng nhập"
                                        autoComplete="username"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        disabled={loading}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="login-field">
                                <div className="login-label-row">
                                    <label htmlFor="login-password">Mật khẩu</label>
                                    <Link
                                        to="/forgot-password"
                                        className="login-forgot-link"
                                    >
                                        Quên mật khẩu?
                                    </Link>
                                </div>

                                <div className="login-input-group">
                                    <Lock className="login-field-icon" size={18} />
                                    <input
                                        id="login-password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Nhập mật khẩu"
                                        autoComplete="current-password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        disabled={loading}
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="login-password-toggle"
                                        onClick={() =>
                                            setShowPassword((current) => !current)
                                        }
                                        disabled={loading}
                                        aria-label={
                                            showPassword
                                                ? 'Ẩn mật khẩu'
                                                : 'Hiện mật khẩu'
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="login-button"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="login-spinner" />
                                        <span>Đang xác thực...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Đăng nhập</span>
                                        <ArrowRight size={18} className="login-btn-arrow" />
                                    </>
                                )}
                            </button>
                        </form>

                        <footer className="login-footer">
                            <span>Chưa có tài khoản độc giả?</span>
                            <Link to="/register">Đăng ký tại đây</Link>
                        </footer>
                    </div>
                </main>
            </div>
        </div>
    );
}