import { User, Mail, Phone, ShieldCheck, Edit3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './ProfilePage.css';

export default function ProfilePage() {
    const { user } = useAuth();
    const isAdmin = user?.roles?.some((r) => r.includes('ADMIN'));

    return (
        <div className="profile-page-container">
            <div className="profile-card">
                {/* Header Profile */}
                <div className="profile-card-header">
                    <div className="profile-avatar-large">
                        {(user?.fullName || user?.username || 'A').charAt(0).toUpperCase()}
                    </div>
                    <div className="profile-header-info">
                        <h2>{user?.fullName || user?.username}</h2>
                        <span className="profile-username-tag">@{user?.username}</span>
                        <div className="profile-roles-badge">
                            <ShieldCheck size={14} />
                            <span>
                                {user?.roles?.map((r) => r.replace('ROLE_', '')).join(', ') || 'USER'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Chi tiết thông tin cá nhân */}
                <div className="profile-details-list">
                    <div className="detail-item">
                        <User className="item-icon" size={20} />
                        <div>
                            <span className="item-label">Họ và tên</span>
                            <strong className="item-value">{user?.fullName || 'Chưa cập nhật'}</strong>
                        </div>
                    </div>

                    <div className="detail-item">
                        <Mail className="item-icon" size={20} />
                        <div>
                            <span className="item-label">Địa chỉ Email</span>
                            <strong className="item-value">{user?.email || 'N/A'}</strong>
                        </div>
                    </div>

                    <div className="detail-item">
                        <Phone className="item-icon" size={20} />
                        <div>
                            <span className="item-label">Số điện thoại</span>
                            <strong className="item-value">{user?.phone || 'Chưa cập nhật'}</strong>
                        </div>
                    </div>
                </div>

                {/* Nút điều hướng */}
                <div className="profile-action-buttons">
                    <Link
                        to={isAdmin ? '/admin/change-profile' : '/change-profile'}
                        className="btn-edit-profile"
                    >
                        <Edit3 size={16} />
                        <span>Chỉnh sửa thông tin</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}