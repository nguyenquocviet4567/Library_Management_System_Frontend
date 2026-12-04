import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    User,
    Lock,
    Mail,
    Phone,
    BadgeCheck,
    Eye,
    EyeOff,
    ArrowRight,
    Sparkles,
    BookOpen,
    CheckCircle2,
} from 'lucide-react';
import axiosClient from '../../services/axiosClient';
import { getErrorMessage } from '../../utils/getErrorMessage';
import libraryLogo from '../../assets/nqv_library_logo_v4.png';
import './Register.css';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        fullName: '',
        email: '',
        phone: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');
        setLoading(true);

        try {
            await axiosClient.post('/users', formData);
            setSuccessMsg('Đăng ký tài khoản thành công! Đang chuyển hướng về trang đăng nhập...');
            setTimeout(() => {
                navigate('/login', { replace: true });
            }, 1800);
        } catch (err: unknown) {
            setErrorMsg(
                getErrorMessage(
                    err,
                    'Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.'
                )
            );
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            {/* Các khối ánh sáng động phía nền */}
            <div className="register-orb register-orb-1" aria-hidden="true" />
            <div className="register-orb register-orb-2" aria-hidden="true" />

            <div className="register-container">
                {/* CỘT TRÁI: SHOWCASE THƯƠNG HIỆU & QUYỀN LỢI ĐỘC GIẢ */}
                <aside className="register-showcase">
                    <div className="reg-showcase-top">
                        <Link to="/" className="reg-showcase-brand">
                            <div className="reg-showcase-logo-box">
                                <img src={libraryLogo} alt="NQV Library Logo" />
                            </div>
                            <span className="reg-showcase-brand-name">
                                NQV <span>Library</span>
                            </span>
                        </Link>
                    </div>

                    <div className="reg-showcase-middle">
                        <div className="reg-showcase-pill">
                            <Sparkles size={14} />
                            <span>THÀNH VIÊN MỚI</span>
                        </div>

                        <h1>
                            Bắt đầu hành trình
                            <span>đọc sách mỗi ngày.</span>
                        </h1>

                        <p>
                            Đăng ký thẻ độc giả trực tuyến miễn phí để tiếp cận kho đầu sách phong phú và quản lý đơn mượn dễ dàng.
                        </p>

                        {/* Danh sách quyền lợi nổi bật */}
                        <div className="reg-perks-list">
                            <div className="reg-perk-item">
                                <CheckCircle2 size={18} />
                                <span>Đặt mượn sách trực tuyến 24/7 nhanh chóng</span>
                            </div>
                            <div className="reg-perk-item">
                                <CheckCircle2 size={18} />
                                <span>Theo dõi lịch sử mượn & hạn trả tự động</span>
                            </div>
                            <div className="reg-perk-item">
                                <CheckCircle2 size={18} />
                                <span>Gợi ý đầu sách hay theo sở thích cá nhân</span>
                            </div>
                        </div>

                        {/* Minh họa 3 cuốn sách xếp lớp 3D đồng bộ Login */}
                        <div className="reg-books-stage" aria-hidden="true">
                            <div className="reg-stage-book reg-book-left">
                                <div className="reg-book-lines" />
                            </div>
                            <div className="reg-stage-book reg-book-center">
                                <BookOpen size={22} />
                                <span>READER</span>
                            </div>
                            <div className="reg-stage-book reg-book-right">
                                <span className="reg-stage-tag">NQV MEMBER</span>
                                <strong>PASS</strong>
                                <small>Free Access</small>
                            </div>
                        </div>
                    </div>

                    <div className="reg-showcase-bottom">
                        <span className="reg-status-pulse" />
                        <span>Đăng ký nhanh chóng chỉ trong 30 giây</span>
                    </div>
                </aside>

                {/* CỘT PHẢI: FORM ĐĂNG KÝ */}
                <main className="register-form-pane">
                    <div className="register-form-box">
                        {/* Brand hiển thị trên mobile */}
                        <div className="mobile-register-brand">
                            <img src={libraryLogo} alt="NQV Library Logo" />
                            <span>NQV Library</span>
                        </div>

                        <header className="register-header">
                            <span className="register-eyebrow">TẠO TÀI KHOẢN MỚI</span>
                            <h2>Đăng ký tài khoản</h2>
                            <p>Tạo tài khoản độc giả để bắt đầu trải nghiệm thư viện số.</p>
                        </header>

                        {errorMsg && (
                            <div className="register-message register-error" role="alert">
                                <span aria-hidden="true">⚠️</span>
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        {successMsg && (
                            <div className="register-message register-success" role="status">
                                <span aria-hidden="true">✅</span>
                                <span>{successMsg}</span>
                            </div>
                        )}

                        <form className="register-form" onSubmit={handleSubmit}>
                            {/* Hàng 1: Username & Password */}
                            <div className="register-grid-2">
                                <div className="register-field">
                                    <label htmlFor="username">Tên đăng nhập</label>
                                    <div className="register-input-group">
                                        <User className="register-field-icon" size={17} />
                                        <input
                                            id="username"
                                            type="text"
                                            name="username"
                                            required
                                            minLength={5}
                                            value={formData.username}
                                            onChange={handleChange}
                                            disabled={loading}
                                            placeholder="Tối thiểu 5 ký tự"
                                            autoComplete="username"
                                        />
                                    </div>
                                </div>

                                <div className="register-field">
                                    <label htmlFor="password">Mật khẩu</label>
                                    <div className="register-input-group">
                                        <Lock className="register-field-icon" size={17} />
                                        <input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            required
                                            minLength={8}
                                            value={formData.password}
                                            onChange={handleChange}
                                            disabled={loading}
                                            placeholder="Tối thiểu 8 ký tự"
                                            autoComplete="new-password"
                                        />
                                        <button
                                            type="button"
                                            className="password-toggle-btn"
                                            onClick={() => setShowPassword(!showPassword)}
                                            disabled={loading}
                                            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                        >
                                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Hàng 2: Họ và tên */}
                            <div className="register-field">
                                <label htmlFor="fullName">Họ và tên</label>
                                <div className="register-input-group">
                                    <BadgeCheck className="register-field-icon" size={17} />
                                    <input
                                        id="fullName"
                                        type="text"
                                        name="fullName"
                                        required
                                        minLength={8}
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        disabled={loading}
                                        placeholder="Nhập họ và tên đầy đủ"
                                        autoComplete="name"
                                    />
                                </div>
                            </div>

                            {/* Hàng 3: Email & Số điện thoại */}
                            <div className="register-grid-2">
                                <div className="register-field">
                                    <label htmlFor="email">Email</label>
                                    <div className="register-input-group">
                                        <Mail className="register-field-icon" size={17} />
                                        <input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                            disabled={loading}
                                            placeholder="vi-du@library.com"
                                            autoComplete="email"
                                        />
                                    </div>
                                </div>

                                <div className="register-field">
                                    <label htmlFor="phone">Số điện thoại</label>
                                    <div className="register-input-group">
                                        <Phone className="register-field-icon" size={17} />
                                        <input
                                            id="phone"
                                            type="tel"
                                            name="phone"
                                            required
                                            pattern="(03|05|07|08|09)[0-9]{8}"
                                            title="Vui lòng nhập số điện thoại Việt Nam gồm 10 chữ số."
                                            value={formData.phone}
                                            onChange={handleChange}
                                            disabled={loading}
                                            placeholder="VD: 0336999999"
                                            autoComplete="tel"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="register-button"
                            >
                                {loading ? (
                                    <>
                                        <span className="register-spinner" />
                                        <span>Đang tạo tài khoản...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Tạo tài khoản ngay</span>
                                        <ArrowRight size={18} className="register-btn-arrow" />
                                    </>
                                )}
                            </button>
                        </form>

                        <footer className="register-footer">
                            <span>Đã có tài khoản độc giả?</span>
                            <Link to="/login">Đăng nhập tại đây</Link>
                        </footer>
                    </div>
                </main>
            </div>
        </div>
    );
}