import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { KeyRound, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
// import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './ChangePasswordPage.css';

export default function ChangePasswordPage() {
    // 1. Lấy thêm hàm logout từ AuthContext
    const { logout } = useAuth();
    // const navigate = useNavigate();

    const [formData, setFormData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [errorMsg, setErrorMsg] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');

        if (formData.newPassword !== formData.confirmPassword) {
            setErrorMsg('Mật khẩu xác nhận không khớp.');
            return;
        }

        setSubmitting(true);

        try {
            // 1. Gọi API đổi mật khẩu thành công
            await userService.changePassword({
                oldPassword: formData.oldPassword,
                newPassword: formData.newPassword,
            });

            // 2. Bật thông báo Toast ngay lập tức
            toast.success('Đổi mật khẩu thành công! Vui lòng đăng nhập lại.');

            // 3. Chờ 1.5 giây để người dùng nhìn thấy thông báo rồi mới logout & chuyển hướng
            setTimeout(async () => {
                await logout();
            }, 1500);
        } catch (err: unknown) {
            console.error('Lỗi khi đổi mật khẩu:', err);
            const apiMessage = getErrorMessage(err, 'Đổi mật khẩu thất bại. Vui lòng thử lại.');
            setErrorMsg(apiMessage);
            toast.error(apiMessage);
            setSubmitting(false); // Chỉ tắt loading khi bị lỗi
        }
    };

    return (
        <div className="change-password-container">
            <div className="change-password-card">
                <div className="card-header">
                    <div className="header-icon-box">
                        <KeyRound size={24} />
                    </div>
                    <div>
                        <h2>Đổi Mật Khẩu</h2>
                        <p>Cập nhật mật khẩu để bảo vệ tài khoản của bạn</p>
                    </div>
                </div>

                {errorMsg && <div className="error-alert-banner">{errorMsg}</div>}

                <form onSubmit={handleSubmit} className="password-form">
                    <div className="form-group">
                        <label htmlFor="oldPassword">Mật khẩu hiện tại</label>
                        <div className="input-input-wrapper">
                            <Lock className="field-icon" size={18} />
                            <input
                                id="oldPassword"
                                name="oldPassword"
                                type={showOldPassword ? 'text' : 'password'}
                                placeholder="Nhập mật khẩu hiện tại"
                                value={formData.oldPassword}
                                onChange={handleChange}
                                required
                            />
                            <button
                                type="button"
                                className="toggle-eye-btn"
                                onClick={() => setShowOldPassword(!showOldPassword)}
                            >
                                {showOldPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="newPassword">Mật khẩu mới</label>
                        <div className="input-input-wrapper">
                            <Lock className="field-icon" size={18} />
                            <input
                                id="newPassword"
                                name="newPassword"
                                type={showNewPassword ? 'text' : 'password'}
                                placeholder="Tối thiểu 8 ký tự"
                                value={formData.newPassword}
                                onChange={handleChange}
                                required
                            />
                            <button
                                type="button"
                                className="toggle-eye-btn"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                            >
                                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Xác nhận mật khẩu mới</label>
                        <div className="input-input-wrapper">
                            <Lock className="field-icon" size={18} />
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type={showConfirmPassword ? 'text' : 'password'}
                                placeholder="Nhập lại mật khẩu mới"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                            <button
                                type="button"
                                className="toggle-eye-btn"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="password-policy-box">
                        <ShieldCheck size={18} className="policy-icon" />
                        <div>
                            <strong>Lưu ý bảo mật:</strong>
                            <ul>
                                <li>Mật khẩu cần ít nhất 8 ký tự.</li>
                                <li>Nên kết hợp chữ cái, chữ số và ký tự đặc biệt.</li>
                            </ul>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="btn-submit-password"
                            disabled={submitting}
                        >
                            {submitting ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}