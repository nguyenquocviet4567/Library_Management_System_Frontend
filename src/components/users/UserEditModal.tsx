import React, { useState } from 'react';
import { X, User as UserIcon, Mail, Phone, ShieldCheck, RefreshCw, KeyRound, UserCog, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import type { UserResponse } from '../../types/user';
import { userService } from '../../services/userService';
import type { AdminUserUpdateRequest } from '../../services/userService';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './UserEditModal.css';

interface UserEditModalProps {
    user: UserResponse | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

interface UserEditFormProps {
    user: UserResponse;
    onClose: () => void;
    onSuccess: () => void;
}

const UserEditForm: React.FC<UserEditFormProps> = ({ user, onClose, onSuccess }) => {
    // State lưu giá trị các trường
    const [formData, setFormData] = useState(() => ({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        newPassword: '',
        isAdminRole: Array.from(user.roles || []).some((r) => r.includes('ADMIN')),
    }));

    // State quản lý việc bật/tắt cho phép sửa từng trường
    const [editableFields, setEditableFields] = useState({
        fullName: false,
        phone: false,
        email: false,
        newPassword: false,
    });

    const [submitting, setSubmitting] = useState(false);

    // Hàm bật/tắt chỉnh sửa trường tương ứng
    const toggleEditable = (field: keyof typeof editableFields) => {
        setEditableFields((prev) => ({
            ...prev,
            [field]: !prev[field],
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const roleIds: number[] = formData.isAdminRole ? [1, 2] : [2];

            const updateData: AdminUserUpdateRequest = {
                fullName: formData.fullName.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                roles: roleIds,
            };

            // Chỉ gửi password nếu trường newPassword được bật sửa và có nhập giá trị
            if (editableFields.newPassword && formData.newPassword.trim()) {
                updateData.password = formData.newPassword.trim();
            }

            await userService.updateUserByAdmin(user.id, updateData);
            toast.success('Cập nhật tài khoản độc giả thành công!');
            onSuccess();
            onClose();
        } catch (err: unknown) {
            console.error('Lỗi cập nhật người dùng:', err);
            toast.error(getErrorMessage(err, 'Không thể cập nhật thông tin người dùng.'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="user-edit-modal-card">
                <div className="modal-header">
                    <div className="modal-title-box">
                        <UserCog size={22} className="modal-header-icon" />
                        <div>
                            <h3>Quản lý Độc giả #{user.id}</h3>
                            <span className="username-subtitle">@{user.username}</span>
                        </div>
                    </div>
                    <button type="button" className="btn-close-modal" onClick={onClose}>
                        <X size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form-body">
                    {/* NHÓM 1: PHÂN QUYỀN HỆ THỐNG */}
                    <div className="form-section group-permission">
                        <div className="section-title">
                            <ShieldCheck size={16} />
                            <span>1. Vai trò & Quyền hạn</span>
                        </div>
                        <div className="role-checkbox-card">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={formData.isAdminRole}
                                    onChange={(e) => setFormData({ ...formData, isAdminRole: e.target.checked })}
                                />
                                <div className="role-info-text">
                                    <strong>Quyền Quản trị viên (ADMIN)</strong>
                                    <p>Cho phép truy cập trang quản trị Admin Portal, quản lý sách, đơn mượn và độc giả.</p>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* NHÓM 2: THÔNG TIN CÁ NHÂN & ĐỔI MẬT KHẨU */}
                    <div className="form-section group-profile">
                        <div className="section-title">
                            <UserIcon size={16} />
                            <span>2. Cập nhật thông tin & Đổi mật khẩu</span>
                        </div>

                        <div className="form-grid-2col">
                            {/* Trường Họ tên */}
                            <div className="form-group">
                                <label>Họ và tên</label>
                                <div className={`input-with-icon ${editableFields.fullName ? 'editable-active' : 'editable-disabled'}`}>
                                    <UserIcon className="input-icon" size={18} />
                                    <input
                                        type="text"
                                        value={formData.fullName}
                                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                        placeholder="Nhập họ tên độc giả"
                                        disabled={!editableFields.fullName}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className={`btn-toggle-edit ${editableFields.fullName ? 'active' : ''}`}
                                        onClick={() => toggleEditable('fullName')}
                                        title={editableFields.fullName ? 'Khóa chỉnh sửa' : 'Chỉnh sửa'}
                                    >
                                        <Pencil size={15} />
                                    </button>
                                </div>
                            </div>

                            {/* Trường Số điện thoại */}
                            <div className="form-group">
                                <label>Số điện thoại</label>
                                <div className={`input-with-icon ${editableFields.phone ? 'editable-active' : 'editable-disabled'}`}>
                                    <Phone className="input-icon" size={18} />
                                    <input
                                        type="text"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        placeholder="Nhập số điện thoại"
                                        disabled={!editableFields.phone}
                                    />
                                    <button
                                        type="button"
                                        className={`btn-toggle-edit ${editableFields.phone ? 'active' : ''}`}
                                        onClick={() => toggleEditable('phone')}
                                        title={editableFields.phone ? 'Khóa chỉnh sửa' : 'Chỉnh sửa'}
                                    >
                                        <Pencil size={15} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Trường Email */}
                        <div className="form-group">
                            <label>Địa chỉ Email</label>
                            <div className={`input-with-icon ${editableFields.email ? 'editable-active' : 'editable-disabled'}`}>
                                <Mail className="input-icon" size={18} />
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="email@library.com"
                                    disabled={!editableFields.email}
                                    required
                                />
                                <button
                                    type="button"
                                    className={`btn-toggle-edit ${editableFields.email ? 'active' : ''}`}
                                    onClick={() => toggleEditable('email')}
                                    title={editableFields.email ? 'Khóa chỉnh sửa' : 'Chỉnh sửa'}
                                >
                                    <Pencil size={15} />
                                </button>
                            </div>
                        </div>

                        {/* Trường Đặt mật khẩu mới */}
                        <div className="form-group reset-password-box">
                            <label className="label-with-badge">
                                <span>Đặt mật khẩu mới</span>
                                <span className="optional-badge">Không bắt buộc</span>
                            </label>
                            <div className={`input-with-icon ${editableFields.newPassword ? 'editable-active' : 'editable-disabled'}`}>
                                <KeyRound className="input-icon" size={18} />
                                <input
                                    type="password"
                                    value={formData.newPassword}
                                    onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                                    placeholder={editableFields.newPassword ? 'Nhập mật khẩu mới...' : 'Đổi mật khẩu'}
                                    disabled={!editableFields.newPassword}
                                />
                                <button
                                    type="button"
                                    className={`btn-toggle-edit ${editableFields.newPassword ? 'active' : ''}`}
                                    onClick={() => toggleEditable('newPassword')}
                                    title={editableFields.newPassword ? 'Khóa chỉnh sửa' : 'Chỉnh sửa mật khẩu'}
                                >
                                    <Pencil size={15} />
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="modal-footer-actions">
                        <button type="button" className="btn-cancel" onClick={onClose} disabled={submitting}>
                            Hủy bỏ
                        </button>
                        <button type="submit" className="btn-save" disabled={submitting}>
                            {submitting ? (
                                <>
                                    <RefreshCw size={16} className="spin-icon" /> Đang lưu...
                                </>
                            ) : (
                                'Lưu thay đổi'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const UserEditModal: React.FC<UserEditModalProps> = ({ user, isOpen, onClose, onSuccess }) => {
    if (!isOpen || !user) return null;

    return <UserEditForm key={user.id} user={user} onClose={onClose} onSuccess={onSuccess} />;
};