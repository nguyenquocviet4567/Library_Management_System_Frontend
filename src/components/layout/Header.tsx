// import { Link, NavLink, useNavigate } from "react-router-dom";
// import { useAuth } from "../../context/AuthContext";
// import logoImg from "../../assets/nqv_library_logo_v4.png";
// import "./Header.css";

// export default function Header() {
//     const { user, logout } = useAuth();
//     const navigate = useNavigate();

//     const handleLogout = async () => {
//         await logout();
//         navigate("/login");
//     };

//     return (
//         <header className="ob-header-wrapper">
//             {/* 1. Top Utility Announcement Bar (Nằm trên cùng) */}
//             <div className="ob-top-bar">
//                 <div className="ob-container ob-top-bar-content">
//                     <div className="ob-top-links">
//                         <span className="ob-badge-mini">🎁 MƯỢN SÁCH</span>
//                         <a href="#how-it-works">Cách hoạt động</a>
//                         <a href="#coverage">Khu vực phục vụ</a>
//                     </div>
//                     <div className="ob-top-announcement">
//                         Giao tận nhà, đổi sách linh hoạt, giảm 50% tháng đầu tiên
//                     </div>
//                 </div>
//             </div>

//             {/* 2. Main Navigation Header */}
//             <div className="ob-main-header">
//                 <div className="ob-container ob-main-header-content">
//                     {/* Logo & Thương hiệu */}
//                     <div className="ob-brand-group">
//                         <Link to={user ? "/reader" : "/"} className="ob-logo">
//                             <div className="brand-icon">
//                                 <img src={logoImg} alt="Library Logo" />
//                             </div>
//                         </Link>

//                         <Link to={user ? "/reader" : "/"} className="ob-brand-link">
//                             <div className="brand">
//                                 <span>
//                                     N<span className="brand-highlight">QV </span>
//                                     Lib<span className="brand-highlight">rary</span>
//                                 </span>
//                             </div>
//                         </Link>
//                     </div>

//                     {/* Navigation Menu & User Actions */}
//                     <div className="ob-user-actions">
//                         <div className="ob-auth-btns">
//                             {/* Công khai: ai cũng xem được danh sách sách.
//                                 NavLink tự thêm class "active" ở /books và /books/:id */}
//                             <NavLink
//                                 to="/books"
//                                 className={({ isActive }) =>
//                                     isActive ? "ob-auth-link active" : "ob-auth-link"
//                                 }
//                             >
//                                 Tất cả sách
//                             </NavLink>

//                             {user && (
//                                 <Link to="/my-orders" className="ob-auth-link">
//                                     Đơn mượn
//                                 </Link>
//                             )}

//                             <Link to="#help" className="ob-auth-link">
//                                 Trợ giúp
//                             </Link>

//                             {!user && (
//                                 <>
//                                     <Link to="/login" className="ob-auth-link">
//                                         Đăng nhập
//                                     </Link>
//                                     <Link
//                                         to="/register"
//                                         className="ob-auth-link ob-auth-link-primary"
//                                     >
//                                         Tạo tài khoản
//                                     </Link>
//                                 </>
//                             )}
//                         </div>

//                         {/* Thông tin User & Nút Đăng xuất đồng bộ style */}
//                         {user && (
//                             <div className="ob-user-profile">
//                                 <span className="ob-user-name">
//                                     Chào, <strong>{user.fullName || user.username}</strong>
//                                 </span>
//                                 <button
//                                     onClick={handleLogout}
//                                     className="ob-auth-link ob-btn-logout"
//                                 >
//                                     Đăng xuất
//                                 </button>
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             </div>
//         </header>
//     );
// }


import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logoImg from '../../assets/nqv_library_logo_v4.png';
import './Header.css';

export default function Header() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const displayName = user?.fullName || user?.username || 'Độc giả';
    const avatarInitial = displayName.charAt(0).toUpperCase();

    // Đóng hộp thoại khi click ra ngoài hoặc bấm phím Esc
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const handleLogout = async () => {
        setMenuOpen(false);
        await logout();
        navigate('/login');
    };

    return (
        <header className="ob-header-wrapper">
            {/* 1. Top Utility Announcement Bar (Nằm trên cùng) */}
            <div className="ob-top-bar">
                <div className="ob-container ob-top-bar-content">
                    <div className="ob-top-links">
                        <span className="ob-badge-mini">🎁 MƯỢN SÁCH</span>
                        <a href="#how-it-works">Cách hoạt động</a>
                        <a href="#coverage">Khu vực phục vụ</a>
                    </div>
                    <div className="ob-top-announcement">
                        Giao tận nhà, đổi sách linh hoạt, giảm 50% tháng đầu tiên
                    </div>
                </div>
            </div>

            {/* 2. Main Navigation Header */}
            <div className="ob-main-header">
                <div className="ob-container ob-main-header-content">
                    {/* Logo & Thương hiệu */}
                    <div className="ob-brand-group">
                        <Link to={user ? '/reader' : '/'} className="ob-logo">
                            <div className="brand-icon">
                                <img src={logoImg} alt="Library Logo" />
                            </div>
                        </Link>

                        <Link to={user ? '/reader' : '/'} className="ob-brand-link">
                            <div className="brand">
                                <span>
                                    N<span className="brand-highlight">QV </span>
                                    Lib<span className="brand-highlight">rary</span>
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Navigation Menu & User Actions */}
                    <div className="ob-user-actions">
                        <div className="ob-auth-btns">
                            <NavLink
                                to="/books"
                                className={({ isActive }) =>
                                    isActive ? 'ob-auth-link active' : 'ob-auth-link'
                                }
                            >
                                Tất cả sách
                            </NavLink>

                            {user && (
                                <NavLink
                                    to="/my-orders"
                                    className={({ isActive }) =>
                                        isActive ? 'ob-auth-link active' : 'ob-auth-link'
                                    }
                                >
                                    Đơn mượn
                                </NavLink>
                            )}

                            <Link to="/how-to-rent" className="ob-auth-link">
                                Trợ giúp
                            </Link>

                            {!user && (
                                <>
                                    <Link to="/login" className="ob-auth-link">
                                        Đăng nhập
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="ob-auth-link ob-auth-link-primary"
                                    >
                                        Tạo tài khoản
                                    </Link>
                                </>
                            )}
                        </div>

                        {/* Khu vực Tài khoản Độc giả + Hộp thoại Dropdown */}
                        {user && (
                            <div className="ob-account-menu" ref={dropdownRef}>
                                <button
                                    type="button"
                                    className={`ob-account-trigger ${menuOpen ? 'open' : ''}`}
                                    onClick={() => setMenuOpen((prev) => !prev)}
                                    aria-expanded={menuOpen}
                                    aria-haspopup="menu"
                                >
                                    <span className="ob-account-avatar">{avatarInitial}</span>
                                    <span className="ob-account-name">{displayName}</span>
                                    <svg
                                        className="ob-account-chevron"
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <polyline points="6 9 12 15 18 9" />
                                    </svg>
                                </button>

                                {menuOpen && (
                                    <div className="ob-account-dropdown" role="menu">
                                        {/* Tầng 1: Thông tin tóm tắt độc giả */}
                                        <div className="ob-dropdown-header">
                                            <div className="ob-dropdown-avatar">{avatarInitial}</div>
                                            <div className="ob-dropdown-user-info">
                                                <strong>{displayName}</strong>
                                                <span>{user.email || `@${user.username}`}</span>
                                                <span className="ob-role-tag">Độc giả thành viên</span>
                                            </div>
                                        </div>

                                        <div className="ob-dropdown-divider" />

                                        {/* Tầng 2: Các chức năng tài khoản */}
                                        <div className="ob-dropdown-list">
                                            <Link
                                                to="/profile"
                                                className="ob-dropdown-item"
                                                role="menuitem"
                                                onClick={() => setMenuOpen(false)}
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                                    <circle cx="12" cy="7" r="4" />
                                                </svg>
                                                <span>Thông tin cá nhân</span>
                                            </Link>

                                            <Link
                                                to="/my-orders"
                                                className="ob-dropdown-item"
                                                role="menuitem"
                                                onClick={() => setMenuOpen(false)}
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                                                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                                </svg>
                                                <span>Đơn mượn của tôi</span>
                                            </Link>

                                            <Link
                                                to="/change-password"
                                                className="ob-dropdown-item"
                                                role="menuitem"
                                                onClick={() => setMenuOpen(false)}
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                                </svg>
                                                <span>Đổi mật khẩu</span>
                                            </Link>
                                        </div>

                                        <div className="ob-dropdown-divider" />

                                        {/* Tầng 3: Đăng xuất */}
                                        <div className="ob-dropdown-list">
                                            <button
                                                type="button"
                                                className="ob-dropdown-item ob-dropdown-logout"
                                                role="menuitem"
                                                onClick={handleLogout}
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                                    <polyline points="16 17 21 12 16 7" />
                                                    <line x1="21" y1="12" x2="9" y2="12" />
                                                </svg>
                                                <span>Đăng xuất</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}