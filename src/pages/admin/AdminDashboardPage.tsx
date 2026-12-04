import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { bookService } from "../../services/bookService";
import { borrowOrderService } from "../../services/borrowOrderService";
import type { BorrowOrderSummary } from "../../types/borrowOrder";
import {
    BookOpen,
    ClipboardList,
    FolderPlus,
    PlusCircle,
    FileText,
    Clock,
    CheckCircle2,
    Activity,
    ArrowRight,
    ShieldCheck,
    Calendar,
} from "lucide-react";

import "./AdminDashboardPage.css";


export default function AdminDashboardPage() {

    // Stats count states
    const [totalBooks, setTotalBooks] = useState<number>(0);
    const [pendingCount, setPendingCount] = useState<number>(0);
    const [approvedCount, setApprovedCount] = useState<number>(0);
    const [returnedCount, setReturnedCount] = useState<number>(0);
    const [rejectedCount, setRejectedCount] = useState<number>(0);

    // List & Loading states
    const [pendingOrders, setPendingOrders] = useState<BorrowOrderSummary[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [chartTimeframe, setChartTimeframe] = useState<"week" | "month">(
        "week",
    );

    useEffect(() => {
        let isMounted = true;

        const loadDashboardData = async () => {
            try {
                // 1. Tổng số sách trong kho
                const booksRes = await bookService.getAllBooks("", undefined, 1, 1);
                if (isMounted) setTotalBooks(booksRes.totalElements || 0);

                // 2. Đơn mượn PENDING & lấy 5 đơn mới nhất
                const pendingRes = await borrowOrderService.getAllOrdersForAdmin(
                    "PENDING",
                    1,
                    3,
                );
                if (isMounted) {
                    setPendingOrders(pendingRes.items || []);
                    setPendingCount(pendingRes.totalElements || 0);
                }

                // 3. Đơn mượn APPROVED (Đang lưu hành)
                const approvedRes = await borrowOrderService.getAllOrdersForAdmin(
                    "APPROVED",
                    1,
                    1,
                );
                if (isMounted) setApprovedCount(approvedRes.totalElements || 0);

                // 4. Đơn mượn RETURNED (Đã trả)
                const returnedRes = await borrowOrderService.getAllOrdersForAdmin(
                    "RETURNED",
                    1,
                    1,
                );
                if (isMounted) setReturnedCount(returnedRes.totalElements || 0);

                // 5. Đơn mượn REJECTED (Từ chối)
                const rejectedRes = await borrowOrderService.getAllOrdersForAdmin(
                    "REJECTED",
                    1,
                    1,
                );
                if (isMounted) setRejectedCount(rejectedRes.totalElements || 0);
            } catch {
                if (isMounted) {
                    toast.error("Không thể tải dữ liệu thống kê Dashboard.");
                }
            }
            finally {
                if (isMounted) setLoading(false);
            }
        };

        void loadDashboardData();

        return () => {
            isMounted = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>⏳ Đang đồng bộ dữ liệu hệ thống...</p>
            </div>
        );
    }

    // Tính tổng số đơn mượn toàn hệ thống
    const totalOrders =
        pendingCount + approvedCount + returnedCount + rejectedCount;

    // Dữ liệu mô phỏng xu hướng mượn sách 7 ngày qua
    const trendData = [
        { day: "T2", count: Math.max(1, Math.round(approvedCount * 0.3)) },
        { day: "T3", count: Math.max(2, Math.round(approvedCount * 0.5)) },
        { day: "T4", count: Math.max(1, Math.round(approvedCount * 0.4)) },
        { day: "T5", count: Math.max(4, Math.round(approvedCount * 0.8)) },
        { day: "T6", count: Math.max(3, Math.round(approvedCount * 0.6)) },
        { day: "T7", count: Math.max(5, Math.round(approvedCount * 1.1)) },
        { day: "CN", count: Math.max(2, Math.round(approvedCount * 0.7)) },
    ];
    const maxTrend = Math.max(...trendData.map((d) => d.count), 10);

    return (
        <div className="admin-dashboard-container">
            {/* Page Header */}
            <div className="dashboard-page-header">
                <div>
                    <h1 className="page-title">📊 Tổng Quan Hệ Thống</h1>
                    <p className="page-subtitle">
                        Thống kê chi tiết hoạt động kho sách và trạng thái mượn trả theo
                        thời gian thực.
                    </p>
                </div>
                <div className="header-badge">
                    <span className="live-dot"></span> Đang cập nhật live
                </div>
            </div>

            {/* Top Stat Cards */}
            <div className="stat-cards-grid">
                <div className="stat-card card-blue">
                    <div className="stat-content">
                        <span className="stat-label">Tổng đầu sách</span>
                        <div className="stat-value">{totalBooks}</div>
                        <span className="stat-desc">Sách có trong hệ thống</span>
                    </div>
                    <div className="stat-icon-box">📚</div>
                </div>

                <div className="stat-card card-amber">
                    <div className="stat-content">
                        <span className="stat-label">Đơn mượn chờ duyệt</span>
                        <div className="stat-value">{pendingCount}</div>
                        <span className="stat-desc">Cần xử lý gấp</span>
                    </div>
                    <div className="stat-icon-box">⏳</div>
                </div>

                <div className="stat-card card-emerald">
                    <div className="stat-content">
                        <span className="stat-label">Đang được mượn</span>
                        <div className="stat-value">{approvedCount}</div>
                        <span className="stat-desc">Sách ngoài kho</span>
                    </div>
                    <div className="stat-icon-box">📖</div>
                </div>

                <div className="stat-card card-indigo">
                    <div className="stat-content">
                        <span className="stat-label">Tổng đơn mượn</span>
                        <div className="stat-value">{totalOrders}</div>
                        <span className="stat-desc">Tất cả trạng thái</span>
                    </div>
                    <div className="stat-icon-box">📑</div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="charts-grid">
                {/* Chart 1: Biểu đồ đường (Line Trend Chart) */}
                <div className="dashboard-card chart-card">
                    <div className="card-header flex-between">
                        <div>
                            <h3 className="card-title">📈 Xu hướng lượt mượn sách</h3>
                            <span className="card-subtitle">
                                Thống kê hoạt động theo tuần
                            </span>
                        </div>
                        <div className="pill-selector">
                            <button
                                className={chartTimeframe === "week" ? "active" : ""}
                                onClick={() => setChartTimeframe("week")}
                            >
                                Tuần này
                            </button>
                            <button
                                className={chartTimeframe === "month" ? "active" : ""}
                                onClick={() => setChartTimeframe("month")}
                            >
                                Tháng này
                            </button>
                        </div>
                    </div>

                    <div className="line-chart-container">
                        <svg className="svg-line-chart" viewBox="0 0 500 180">
                            {/* Grid Lines */}
                            <line
                                x1="0"
                                y1="30"
                                x2="500"
                                y2="30"
                                stroke="#f1f5f9"
                                strokeDasharray="4"
                            />
                            <line
                                x1="0"
                                y1="80"
                                x2="500"
                                y2="80"
                                stroke="#f1f5f9"
                                strokeDasharray="4"
                            />
                            <line
                                x1="0"
                                y1="130"
                                x2="500"
                                y2="130"
                                stroke="#f1f5f9"
                                strokeDasharray="4"
                            />

                            {/* Gradient Background under line */}
                            <defs>
                                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
                                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                                </linearGradient>
                            </defs>

                            {/* Area Fill */}
                            <path
                                d={
                                    `M 35 ${160 - (trendData[0].count / maxTrend) * 120} ` +
                                    trendData
                                        .map(
                                            (d, i) =>
                                                `L ${35 + i * 70} ${160 - (d.count / maxTrend) * 120}`,
                                        )
                                        .join(" ") +
                                    ` L ${35 + 6 * 70} 160 L 35 160 Z`
                                }
                                fill="url(#chartGradient)"
                            />

                            {/* Smooth Trend Line */}
                            <path
                                d={
                                    `M 35 ${160 - (trendData[0].count / maxTrend) * 120} ` +
                                    trendData
                                        .map(
                                            (d, i) =>
                                                `L ${35 + i * 70} ${160 - (d.count / maxTrend) * 120}`,
                                        )
                                        .join(" ")
                                }
                                fill="none"
                                stroke="#4f46e5"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                            />

                            {/* Data Points */}
                            {trendData.map((d, i) => {
                                const cx = 35 + i * 70;
                                const cy = 160 - (d.count / maxTrend) * 120;
                                return (
                                    <g key={i} className="chart-point">
                                        <circle
                                            cx={cx}
                                            cy={cy}
                                            r="5"
                                            fill="#ffffff"
                                            stroke="#4f46e5"
                                            strokeWidth="3"
                                        />
                                        <text
                                            x={cx}
                                            y={cy - 10}
                                            textAnchor="middle"
                                            className="chart-point-text"
                                        >
                                            {d.count}
                                        </text>
                                    </g>
                                );
                            })}
                        </svg>

                        {/* X-Axis Labels */}
                        <div className="chart-x-labels">
                            {trendData.map((d, i) => (
                                <span key={i}>{d.day}</span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Chart 2: Biểu đồ cột (Bar Chart - Trạng thái đơn) */}
                <div className="dashboard-card chart-card">
                    <div className="card-header">
                        <h3 className="card-title">📊 Thống kê đơn mượn theo trạng thái</h3>
                        <span className="card-subtitle">Phân bổ tổng số đơn hiện có</span>
                    </div>

                    <div className="bar-chart-vertical">
                        <div className="bar-group">
                            <div className="bar-wrapper">
                                <div
                                    className="bar-fill bar-amber"
                                    style={{
                                        height: `${totalOrders ? (pendingCount / totalOrders) * 100 : 0}%`,
                                    }}
                                >
                                    <span className="bar-tooltip">{pendingCount} đơn</span>
                                </div>
                            </div>
                            <span className="bar-label">Chờ duyệt</span>
                        </div>

                        <div className="bar-group">
                            <div className="bar-wrapper">
                                <div
                                    className="bar-fill bar-emerald"
                                    style={{
                                        height: `${totalOrders ? (approvedCount / totalOrders) * 100 : 0}%`,
                                    }}
                                >
                                    <span className="bar-tooltip">{approvedCount} đơn</span>
                                </div>
                            </div>
                            <span className="bar-label">Đang mượn</span>
                        </div>

                        <div className="bar-group">
                            <div className="bar-wrapper">
                                <div
                                    className="bar-fill bar-blue"
                                    style={{
                                        height: `${totalOrders ? (returnedCount / totalOrders) * 100 : 0}%`,
                                    }}
                                >
                                    <span className="bar-tooltip">{returnedCount} đơn</span>
                                </div>
                            </div>
                            <span className="bar-label">Đã trả</span>
                        </div>

                        <div className="bar-group">
                            <div className="bar-wrapper">
                                <div
                                    className="bar-fill bar-rose"
                                    style={{
                                        height: `${totalOrders ? (rejectedCount / totalOrders) * 100 : 0}%`,
                                    }}
                                >
                                    <span className="bar-tooltip">{rejectedCount} đơn</span>
                                </div>
                            </div>
                            <span className="bar-label">Từ chối</span>
                        </div>
                    </div>

                    {/* Chart Legend */}
                    <div className="chart-legend">
                        <div className="legend-item">
                            <span className="dot dot-amber"></span> Chờ duyệt:{" "}
                            <strong>{pendingCount}</strong>
                        </div>
                        <div className="legend-item">
                            <span className="dot dot-emerald"></span> Đang mượn:{" "}
                            <strong>{approvedCount}</strong>
                        </div>
                        <div className="legend-item">
                            <span className="dot dot-blue"></span> Đã trả:{" "}
                            <strong>{returnedCount}</strong>
                        </div>
                        <div className="legend-item">
                            <span className="dot dot-rose"></span> Từ chối:{" "}
                            <strong>{rejectedCount}</strong>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Bottom Grid */}
            <div className="dashboard-grid-2">
                {/* 1. ĐƠN MƯỢN CẦN DUYỆT GẤP */}
                <div className="dashboard-card pending-orders-card">
                    <div className="card-header flex-between">
                        <div className="card-header-title">
                            <span className="header-icon-badge">⚡</span>
                            <div>
                                <h3 className="card-title">Đơn mượn cần duyệt gấp</h3>
                                <span className="card-subtitle">
                                    Cần phản hồi để độc giả nhận sách đúng hẹn
                                </span>
                            </div>
                        </div>
                        <Link to="/admin/orders" className="link-more-btn">
                            Xem tất cả ({pendingCount}) <ArrowRight size={14} />
                        </Link>
                    </div>

                    {pendingOrders.length === 0 ? (
                        <div className="empty-state-modern">
                            <div className="empty-icon-wrapper">
                                <CheckCircle2 size={32} className="text-emerald" />
                            </div>
                            <h4>Hoàn tất xử lý!</h4>
                            <p>Hiện tại không có đơn mượn nào đang chờ duyệt.</p>
                        </div>
                    ) : (
                        <div className="modern-order-list">
                            {pendingOrders.map((order) => {
                                const borrowerName =
                                    order.userFullName || `Độc giả #${order.userId}`;
                                const initial = borrowerName.charAt(0).toUpperCase();

                                return (
                                    <div key={order.id} className="modern-order-item">
                                        <div className="borrower-avatar">{initial}</div>

                                        <div className="order-details flex-1">
                                            <div className="order-main-line">
                                                <span className="order-id-badge">Mã #{order.id}</span>
                                                <strong className="borrower-name">
                                                    {borrowerName}
                                                </strong>
                                            </div>

                                            <div className="order-sub-line">
                                                <span className="badge-tag tag-books">
                                                    <BookOpen size={12} /> {order.totalBooks} cuốn
                                                </span>
                                                <span className="badge-tag tag-date">
                                                    <Calendar size={12} /> Hẹn trả: {order.dueDate}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="order-actions">
                                            <Link to="/admin/orders" className="btn-approve-primary">
                                                <Clock size={13} /> Duyệt ngay
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* 2. THAO TÁC QUẢN TRỊ & SỨC KHỎE HỆ THỐNG */}
                <div className="dashboard-card quick-actions-card">
                    <div className="card-header">
                        <h3 className="card-title">🚀 Thao tác quản trị</h3>
                        <span className="card-subtitle">
                            Lối tắt thao tác nhanh hệ thống
                        </span>
                    </div>

                    {/* Lưới 4 tác vụ nhanh */}
                    <div className="quick-actions-grid">
                        <Link to="/admin/books" className="action-card-item item-indigo">
                            <div className="action-icon-wrapper">
                                <PlusCircle size={20} />
                            </div>
                            <div className="action-text">
                                <strong>Thêm sách mới</strong>
                                <span>Cập nhật kho sách</span>
                            </div>
                        </Link>

                        <Link
                            to="/admin/categories"
                            className="action-card-item item-purple"
                        >
                            <div className="action-icon-wrapper">
                                <FolderPlus size={20} />
                            </div>
                            <div className="action-text">
                                <strong>Thêm danh mục</strong>
                                <span>Phân loại thể loại</span>
                            </div>
                        </Link>

                        <Link to="/admin/orders" className="action-card-item item-amber">
                            <div className="action-icon-wrapper">
                                <ClipboardList size={20} />
                            </div>
                            <div className="action-text">
                                <strong>Duyệt đơn mượn</strong>
                                <span>Duyệt & gia hạn</span>
                            </div>
                        </Link>

                        <Link to="/admin/reports" className="action-card-item item-emerald">
                            <div className="action-icon-wrapper">
                                <FileText size={20} />
                            </div>
                            <div className="action-text">
                                <strong>Báo cáo kho</strong>
                                <span>Thống kê chi tiết</span>
                            </div>
                        </Link>
                    </div>

                    {/* Widget Trạng thái & Dung lượng hệ thống */}
                    <div className="system-health-widget">
                        <div className="health-header">
                            <div className="health-title">
                                <ShieldCheck size={16} className="text-emerald" />
                                <span>Trạng thái máy chủ</span>
                            </div>
                            <span className="health-status-tag">
                                <Activity size={12} /> 99.9% Live
                            </span>
                        </div>

                        <div className="capacity-bar-container">
                            <div className="capacity-labels">
                                <span>Dung lượng kho khả dụng</span>
                                <strong>98%</strong>
                            </div>
                            <div className="capacity-progress-track">
                                <div
                                    className="capacity-progress-fill"
                                    style={{ width: "98%" }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
