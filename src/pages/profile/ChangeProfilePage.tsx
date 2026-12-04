import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { User, Mail, Phone, Save, RefreshCw, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './ChangeProfilePage.css';

export default function ChangeProfilePage() {
    const { user, refreshProfile } = useAuth();
    const navigate = useNavigate();
    const isAdmin = user?.roles?.some((r) => r.includes('ADMIN'));

    const [formData, setFormData] = useState(() => ({
        fullName: user?.fullName || '',
        email: user?.email || '',
        phone: user?.phone || '',
    }));

    const [submitting, setSubmitting] = useState(false);

    const handleBack = () => {
        navigate(isAdmin ? '/admin' : '/profile');
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await userService.updateMyProfile({
                fullName: formData.fullName.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
            });

            toast.success('Cập nhật thông tin cá nhân thành công!');
            await refreshProfile();
            handleBack(); // Quay về trang profile sau khi cập nhật thành công
        } catch (err: unknown) {
            console.error('Lỗi cập nhật profile:', err);
            toast.error(getErrorMessage(err, 'Không thể cập nhật thông tin cá nhân.'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="change-profile-container">
            <div className="change-profile-card">
                <div className="card-header-group">
                    <button type="button" className="btn-back-link" onClick={handleBack}>
                        <ArrowLeft size={18} />
                        <span>Quay lại</span>
                    </button>
                    <h2>Chỉnh Sửa Thông Tin Cá Nhân</h2>
                    <p>Cập nhật họ tên, email và số điện thoại của bạn</p>
                </div>

                <form onSubmit={handleSubmit} className="change-profile-form">
                    <div className="form-group">
                        <label htmlFor="fullName">Tên đầy đủ</label>
                        <div className="input-with-icon">
                            <User className="input-icon" size={18} />
                            <input
                                id="fullName"
                                name="fullName"
                                type="text"
                                placeholder="Nhập họ và tên"
                                value={formData.fullName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Địa chỉ Email</label>
                        <div className="input-with-icon">
                            <Mail className="input-icon" size={18} />
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="example@library.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="phone">Số điện thoại</label>
                        <div className="input-with-icon">
                            <Phone className="input-icon" size={18} />
                            <input
                                id="phone"
                                name="phone"
                                type="text"
                                placeholder="Nhập số điện thoại (10 chữ số)"
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn-cancel-edit"
                            onClick={handleBack}
                            disabled={submitting}
                        >
                            Hủy bỏ
                        </button>
                        <button
                            type="submit"
                            className="btn-submit-change"
                            disabled={submitting}
                        >
                            {submitting ? (
                                <>
                                    <RefreshCw size={16} className="spin-icon" />
                                    <span>Đang lưu...</span>
                                </>
                            ) : (
                                <>
                                    <Save size={16} />
                                    <span>Lưu thay đổi</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}