// import { useState, useRef, useEffect } from "react";
// import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
// import { useAuth } from "../../context/AuthContext";
// import logoImg from "../../assets/nqv_library_logo_v4.png";

// import {
//   LayoutDashboard,
//   BookOpen,
//   ClipboardList,
//   FolderOpen,
//   Bell,
//   Sparkles,
//   LogOut,
//   Calendar,
//   ShieldCheck,
//   ChevronRight,
//   Home,
//   User as UserIcon,
//   Mail,
//   Phone,
//   KeyRound,
//   X,
// } from "lucide-react";
// import "./AdminLayout.css";

// const navItems = [
//   {
//     name: "Dashboard",
//     path: "/admin",
//     icon: LayoutDashboard,
//     end: true,
//   },
//   {
//     name: "Quản lý Sách",
//     path: "/admin/books",
//     icon: BookOpen,
//     end: false,
//   },
//   {
//     name: "Quản lý Đơn mượn",
//     path: "/admin/orders",
//     icon: ClipboardList,
//     end: false,
//   },
//   {
//     name: "Quản lý danh mục",
//     path: "/admin/categories",
//     icon: FolderOpen,
//     end: false,
//   },
//   {
//     name: "Quản lý Độc giả",
//     path: "/admin/users",
//     icon: UserIcon,
//     end: false,
//   }
// ];

// // Helper tính toán lời chúc theo giờ
// const getGreetingByHour = (): string => {
//   const hour = new Date().getHours();
//   if (hour < 12) return "Chào buổi sáng";
//   if (hour < 18) return "Chào buổi chiều";
//   return "Chào buổi tối";
// };

// // Helper định dạng ngày tháng tiếng Việt
// const getFormattedCurrentDate = (): string => {
//   const today = new Date();
//   const options: Intl.DateTimeFormatOptions = {
//     weekday: "long",
//     year: "numeric",
//     month: "long",
//     day: "numeric",
//   };
//   return today.toLocaleDateString("vi-VN", options);
// };

// export default function AdminLayout() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   // State đóng/mở Hộp thoại thông tin Admin
//   const [profilePopoverOpen, setProfilePopoverOpen] = useState(false);
//   const popoverRef = useRef<HTMLDivElement>(null);

//   const greeting = getGreetingByHour();
//   const currentDateStr = getFormattedCurrentDate();

//   const displayName = user?.fullName || user?.username || "Administrator";
//   const initial = displayName.charAt(0).toUpperCase() || "A";

//   // Tự động đóng Popover khi click ra ngoài
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (
//         popoverRef.current &&
//         !popoverRef.current.contains(event.target as Node)
//       ) {
//         setProfilePopoverOpen(false);
//       }
//     };

//     if (profilePopoverOpen) {
//       document.addEventListener("mousedown", handleClickOutside);
//     }

//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, [profilePopoverOpen]);

//   const handleLogout = async () => {
//     try {
//       // 1. Chuyển hướng sang Trang chủ trước
//       navigate("/", { replace: true });
//       // 2. Thực hiện xóa phiên đăng nhập
//       await logout();
//     } catch (error) {
//       console.error("Lỗi khi đăng xuất:", error);
//     }
//   };

//   const closeSidebar = () => setSidebarOpen(false);

//   return (
//     <div className="admin-layout">
//       {/* Overlay cho Mobile View */}
//       {sidebarOpen && (
//         <button
//           type="button"
//           className="admin-sidebar-overlay"
//           aria-label="Đóng menu"
//           onClick={closeSidebar}
//         />
//       )}

//       {/* Sidebar */}
//       <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
//         <Link to="/admin" className="sidebar-brand" onClick={closeSidebar}>
//           <div className="brand-logo">
//             <img src={logoImg} alt="Library Logo" />
//           </div>
//           <div className="brand-info">
//             <h2>Admin Portal</h2>
//             <span>Quản lý thư viện</span>
//           </div>
//         </Link>

//         <div className="sidebar-section-label">QUẢN LÝ HỆ THỐNG</div>

//         <nav className="sidebar-nav">
//           {navItems.map((item) => {
//             const Icon = item.icon;

//             return (
//               <NavLink
//                 key={item.path}
//                 to={item.path}
//                 end={item.end}
//                 onClick={closeSidebar}
//                 className={({ isActive }) =>
//                   `nav-item ${isActive ? "active" : ""}`
//                 }
//               >
//                 <span className="nav-icon">
//                   <Icon size={20} strokeWidth={2} />
//                 </span>

//                 <span className="nav-text">{item.name}</span>
//                 <ChevronRight className="nav-arrow" size={16} />
//               </NavLink>
//             );
//           })}
//         </nav>

//         <div className="sidebar-bottom">
//           <div className="sidebar-version">LIBRARY SYSTEM v2.5</div>
//         </div>
//       </aside>

//       {/* Main Content Area */}
//       <div className="admin-main-wrapper">
//         {/* Topbar */}
//         <header className="admin-topbar">
//           <div className="topbar-left">
//             <div className="breadcrumb">
//               <Home size={14} className="breadcrumb-icon" />
//               <span>Thư viện</span>
//               <span className="breadcrumb-separator">/</span>
//               <strong>Quản trị hệ thống</strong>
//             </div>
//           </div>

//           <div className="topbar-right">
//             {/* Nút Thông Báo */}
//             <button
//               type="button"
//               className="topbar-icon-btn"
//               title="Thông báo mới"
//             >
//               <Bell size={18} />
//               <span className="notification-dot" />
//             </button>

//             <div className="admin-status">
//               <span className="status-dot" />
//               Sẵn sàng
//             </div>

//             <div className="topbar-divider" />

//             {/* Popover Wrapper cho thông tin Admin */}
//             <div className="admin-profile-wrapper" ref={popoverRef}>
//               <button
//                 type="button"
//                 className={`user-profile-badge ${profilePopoverOpen ? "active" : ""
//                   }`}
//                 onClick={() => setProfilePopoverOpen((prev) => !prev)}
//                 title="Xem thông tin quản trị viên"
//               >
//                 <div className="avatar">{initial}</div>
//                 <div className="user-info">
//                   <span className="name">{displayName}</span>
//                   <span className="role">
//                     <ShieldCheck size={12} /> QUẢN TRỊ VIÊN
//                   </span>
//                 </div>
//               </button>

//               {/* Hộp thoại Popover hiển thị thông tin Admin */}
//               {profilePopoverOpen && (
//                 <div className="profile-popover-card">
//                   <div className="popover-header">
//                     <div className="popover-avatar-box">
//                       <div className="popover-avatar">{initial}</div>
//                       <span className="popover-status-badge">
//                         <ShieldCheck size={12} /> Live
//                       </span>
//                     </div>
//                     <div className="popover-user-details">
//                       <h3>{displayName}</h3>
//                       <span className="username-tag">
//                         @{user?.username || "admin"}
//                       </span>
//                     </div>
//                     <button
//                       type="button"
//                       className="popover-close-btn"
//                       onClick={() => setProfilePopoverOpen(false)}
//                     >
//                       <X size={16} />
//                     </button>
//                   </div>

//                   <div className="popover-body">
//                     <div className="info-row">
//                       <UserIcon size={15} className="row-icon" />
//                       <div className="row-content">
//                         <span className="row-label">Tên đầy đủ</span>
//                         <strong className="row-value">
//                           {user?.fullName || "Chưa cập nhật"}
//                         </strong>
//                       </div>
//                     </div>

//                     <div className="info-row">
//                       <Mail size={15} className="row-icon" />
//                       <div className="row-content">
//                         <span className="row-label">Email hệ thống</span>
//                         <strong className="row-value">
//                           {user?.email || "N/A"}
//                         </strong>
//                       </div>
//                     </div>

//                     <div className="info-row">
//                       <Phone size={15} className="row-icon" />
//                       <div className="row-content">
//                         <span className="row-label">Số điện thoại</span>
//                         <strong className="row-value">
//                           {user?.phone || "Chưa cập nhật"}
//                         </strong>
//                       </div>
//                     </div>

//                     <div className="info-row">
//                       <ShieldCheck size={15} className="row-icon" />
//                       <div className="row-content">
//                         <span className="row-label">Vai trò phân quyền</span>
//                         <div className="roles-pill-group">
//                           {user?.roles?.map((r) => (
//                             <span key={r} className="role-pill">
//                               {r.replace("ROLE_", "")}
//                             </span>
//                           )) || <span className="role-pill">ADMIN</span>}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                   <div className="popover-footer">
//                     {/* Dẫn trực tiếp sang trang form sửa thông tin */}
//                     <Link
//                       to="/admin/change-profile"
//                       className="popover-btn btn-change-pass"
//                       onClick={() => setProfilePopoverOpen(false)}
//                     >
//                       <UserIcon size={14} />
//                       <span>Sửa thông tin</span>
//                     </Link>

//                     <Link
//                       to="/admin/change-password"
//                       className="popover-btn btn-change-pass"
//                       onClick={() => setProfilePopoverOpen(false)}
//                     >
//                       <KeyRound size={14} />
//                       <span>Đổi mật khẩu</span>
//                     </Link>
//                   </div>
//                 </div>
//               )}
//             </div>

//             <button
//               type="button"
//               onClick={handleLogout}
//               className="btn-logout"
//               title="Đăng xuất"
//             >
//               <LogOut size={15} />
//               <span>Đăng xuất</span>
//             </button>
//           </div>
//         </header>

//         {/* Content Area */}
//         <main className="admin-content-area">
//           {/* Welcome Banner */}
//           <div className="admin-page-heading">
//             <div className="heading-left-content">
//               <div className="heading-badge-group">
//                 <span className="page-eyebrow">LIBRARY ADMINISTRATION</span>
//                 <span className="date-badge">
//                   <Calendar size={13} />
//                   {currentDateStr}
//                 </span>
//               </div>

//               <h1>
//                 {greeting}, <span>{displayName}</span> 👋
//               </h1>

//               <p>
//                 Chào mừng bạn trở lại không gian quản trị. Chúc bạn một ngày làm
//                 việc hiệu quả và năng suất!
//               </p>
//             </div>

//             <div className="heading-decoration" aria-hidden="true">
//               <div className="icon-glow" />
//               <Sparkles size={38} className="sparkle-main" />
//               <span className="star-mini">✦</span>
//             </div>
//           </div>

//           {/* Dynamic Outlet Pages */}
//           <div className="admin-outlet">
//             <Outlet />
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// }



import { useState, useRef, useEffect } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import logoImg from "../../assets/nqv_library_logo_v4.png";

import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  FolderOpen,
  Bell,
  Sparkles,
  LogOut,
  Calendar,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  Home,
  User as UserIcon,
  KeyRound,
} from "lucide-react";
import "./AdminLayout.css";

const navItems = [
  {
    name: "Dashboard",
    path: "/admin",
    icon: LayoutDashboard,
    end: true,
  },
  {
    name: "Quản lý Sách",
    path: "/admin/books",
    icon: BookOpen,
    end: false,
  },
  {
    name: "Quản lý Đơn mượn",
    path: "/admin/orders",
    icon: ClipboardList,
    end: false,
  },
  {
    name: "Quản lý danh mục",
    path: "/admin/categories",
    icon: FolderOpen,
    end: false,
  },
  {
    name: "Quản lý Độc giả",
    path: "/admin/users",
    icon: UserIcon,
    end: false,
  },
];

// Helper tính toán lời chúc theo giờ
const getGreetingByHour = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return "Chào buổi sáng";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
};

// Helper định dạng ngày tháng tiếng Việt
const getFormattedCurrentDate = (): string => {
  const today = new Date();
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  return today.toLocaleDateString("vi-VN", options);
};

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // State đóng/mở Dropdown menu Admin
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const greeting = getGreetingByHour();
  const currentDateStr = getFormattedCurrentDate();

  const displayName = user?.fullName || user?.username || "Administrator";
  const initial = displayName.charAt(0).toUpperCase() || "A";

  // Tự động đóng Dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };

    if (profileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [profileMenuOpen]);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    try {
      navigate("/", { replace: true });
      await logout();
    } catch (error) {
      console.error("Lỗi khi đăng xuất:", error);
    }
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="admin-layout">
      {/* Overlay cho Mobile View */}
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          aria-label="Đóng menu"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <Link to="/admin" className="sidebar-brand" onClick={closeSidebar}>
          <div className="brand-logo">
            <img src={logoImg} alt="Library Logo" />
          </div>
          <div className="brand-info">
            <h2>Admin Portal</h2>
            <span>Quản lý thư viện</span>
          </div>
        </Link>

        <div className="sidebar-section-label">QUẢN LÝ HỆ THỐNG</div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
              >
                <span className="nav-icon">
                  <Icon size={20} strokeWidth={2} />
                </span>

                <span className="nav-text">{item.name}</span>
                <ChevronRight className="nav-arrow" size={16} />
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-version">LIBRARY SYSTEM v2.5</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-wrapper">
        {/* Topbar */}
        <header className="admin-topbar">
          <div className="topbar-left">
            <div className="breadcrumb">
              <Home size={14} className="breadcrumb-icon" />
              <span>Thư viện</span>
              <span className="breadcrumb-separator">/</span>
              <strong>Quản trị hệ thống</strong>
            </div>
          </div>

          <div className="topbar-right">
            {/* Nút Thông Báo */}
            <button
              type="button"
              className="topbar-icon-btn"
              title="Thông báo mới"
            >
              <Bell size={18} />
              <span className="notification-dot" />
            </button>

            <div className="admin-status">
              <span className="status-dot" />
              Sẵn sàng
            </div>

            <div className="topbar-divider" />

            {/* Dropdown Menu cho Admin */}
            <div className="admin-profile-wrapper" ref={dropdownRef}>
              <button
                type="button"
                className={`user-profile-badge ${
                  profileMenuOpen ? "active" : ""
                }`}
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                title="Tùy chọn tài khoản"
              >
                <div className="avatar">{initial}</div>
                <div className="user-info">
                  <span className="name">{displayName}</span>
                  <span className="role">
                    <ShieldCheck size={12} /> QUẢN TRỊ VIÊN
                  </span>
                </div>
                <ChevronDown
                  size={16}
                  className={`profile-chevron ${
                    profileMenuOpen ? "open" : ""
                  }`}
                />
              </button>

              {/* Hộp thoại Dropdown gọn gàng: Thông tin, Đổi mật khẩu, Đăng xuất */}
              {profileMenuOpen && (
                <div className="admin-dropdown-menu" role="menu">
                  <div className="dropdown-user-header">
                    <div className="dropdown-user-name">{displayName}</div>
                    <div className="dropdown-user-email">
                      {user?.email || `@${user?.username || "admin"}`}
                    </div>
                  </div>

                  <div className="dropdown-divider" />

                  <Link
                    to="/admin/profile"
                    className="dropdown-menu-item"
                    role="menuitem"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    <UserIcon size={16} className="dropdown-item-icon" />
                    <span>Thông tin</span>
                  </Link>

                  <Link
                    to="/admin/change-password"
                    className="dropdown-menu-item"
                    role="menuitem"
                    onClick={() => setProfileMenuOpen(false)}
                  >
                    <KeyRound size={16} className="dropdown-item-icon" />
                    <span>Đổi mật khẩu</span>
                  </Link>

                  <div className="dropdown-divider" />

                  <button
                    type="button"
                    className="dropdown-menu-item dropdown-item-danger"
                    role="menuitem"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} className="dropdown-item-icon" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="admin-content-area">
          {/* Welcome Banner */}
          <div className="admin-page-heading">
            <div className="heading-left-content">
              <div className="heading-badge-group">
                <span className="page-eyebrow">LIBRARY ADMINISTRATION</span>
                <span className="date-badge">
                  <Calendar size={13} />
                  {currentDateStr}
                </span>
              </div>

              <h1>
                {greeting}, <span>{displayName}</span> 👋
              </h1>

              <p>
                Chào mừng bạn trở lại không gian quản trị. Chúc bạn một ngày làm
                việc hiệu quả và năng suất!
              </p>
            </div>

            <div className="heading-decoration" aria-hidden="true">
              <div className="icon-glow" />
              <Sparkles size={38} className="sparkle-main" />
              <span className="star-mini">✦</span>
            </div>
          </div>

          {/* Dynamic Outlet Pages */}
          <div className="admin-outlet">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
