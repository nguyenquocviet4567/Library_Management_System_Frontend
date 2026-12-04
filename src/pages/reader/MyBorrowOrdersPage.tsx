import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { borrowOrderService } from '../../services/borrowOrderService';
import type { BorrowOrderSummary, OrderStatus } from '../../types/borrowOrder';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './MyBorrowOrdersPage.css';

export default function MyBorrowOrdersPage() {
    const [orders, setOrders] = useState<BorrowOrderSummary[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [selectedStatus, setSelectedStatus] = useState<OrderStatus | ''>('');
    const [page, setPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);

    useEffect(() => {
        let isMounted = true;

        const loadOrders = async () => {
            try {
                const data = await borrowOrderService.getMyOrdersSummary(
                    selectedStatus,
                    page,
                    10
                );

                if (isMounted) {
                    setOrders(data.items || []);
                    setTotalPages(data.totalPages || 1);
                }
            } catch (error) {
                if (isMounted) {
                    console.error('Lỗi khi tải lịch sử đơn mượn:', error);
                    toast.error(
                        getErrorMessage(error, 'Không thể tải lịch sử đơn mượn.')
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        void loadOrders();

        return () => {
            isMounted = false;
        };
    }, [selectedStatus, page]);

    const handleFilterChange = (status: OrderStatus | '') => {
        if (status !== selectedStatus || page !== 1) {
            setLoading(true);
        }

        setSelectedStatus(status);
        setPage(1);
    };

    const renderStatusBadge = (status: OrderStatus) => {
        switch (status) {
            case 'PENDING':
                return <span className="status-badge badge-pending">⏳ Đang chờ duyệt</span>;
            case 'APPROVED':
                return <span className="status-badge badge-approved">✅ Đang mượn</span>;
            case 'RETURNED':
                return <span className="status-badge badge-returned">📦 Đã trả sách</span>;
            case 'REJECTED':
                return <span className="status-badge badge-rejected">❌ Từ chối</span>;
            default:
                return <span className="status-badge">{status}</span>;
        }
    };

    return (
        <div className="orders-container">
            {/* Header & Filter Card */}
            <div className="orders-filter-card">
                <div className="title-group">
                    <h1 className="orders-page-title">📋 Lịch Sử Mượn Sách</h1>
                    <p className="orders-page-subtitle">Theo dõi tiến độ duyệt và hạn trả các cuốn sách bạn đã đăng ký</p>
                </div>

                <div className="filter-tabs">
                    <button
                        type="button"
                        onClick={() => handleFilterChange('')}
                        className={`filter-btn ${selectedStatus === '' ? 'active' : ''}`}
                    >
                        Tất cả
                    </button>
                    <button
                        type="button"
                        onClick={() => handleFilterChange('PENDING')}
                        className={`filter-btn ${selectedStatus === 'PENDING' ? 'active' : ''}`}
                    >
                        Đang chờ
                    </button>
                    <button
                        type="button"
                        onClick={() => handleFilterChange('APPROVED')}
                        className={`filter-btn ${selectedStatus === 'APPROVED' ? 'active' : ''}`}
                    >
                        Đang mượn
                    </button>
                    <button
                        type="button"
                        onClick={() => handleFilterChange('RETURNED')}
                        className={`filter-btn ${selectedStatus === 'RETURNED' ? 'active' : ''}`}
                    >
                        Đã trả
                    </button>
                    <button
                        type="button"
                        onClick={() => handleFilterChange('REJECTED')}
                        className={`filter-btn ${selectedStatus === 'REJECTED' ? 'active' : ''}`}
                    >
                        Từ chối
                    </button>
                </div>
            </div>

            {/* Bảng danh sách đơn mượn */}
            <div className="table-card">
                {loading ? (
                    <div className="status-container">
                        <div className="loading-spinner"></div>
                        <p>⏳ Đang tải lịch sử đơn mượn...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="status-container empty-orders">
                        <div className="empty-icon">📚</div>
                        <h3>Chưa có đơn mượn nào</h3>
                        <p>Bạn chưa thực hiện tạo đơn mượn sách nào trong danh mục này.</p>
                        <Link to="/books" className="btn-explore-books">
                            Khám phá kho sách ngay →
                        </Link>
                    </div>
                ) : (
                    <div className="orders-table-wrapper">
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>Mã đơn</th>
                                    <th>Số lượng</th>
                                    <th>Ngày mượn</th>
                                    <th>Hạn trả sách</th>
                                    <th>Ngày trả thực tế</th>
                                    <th>Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order.id}>
                                        <td className="order-id">#{order.id}</td>
                                        <td>
                                            <span className="book-count-badge">
                                                <strong>{order.totalBooks}</strong> cuốn
                                            </span>
                                        </td>
                                        <td className="text-slate-600">{order.borrowDate}</td>
                                        <td className="due-date-cell">{order.dueDate}</td>
                                        <td className="text-slate-500">{order.returnDate || '—'}</td>
                                        <td>{renderStatusBadge(order.orderStatus)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Bộ phân trang hiện đại */}
            {totalPages > 1 && (
                <div className="pagination">
                    {Array.from({ length: totalPages }, (_, index) => index + 1).map((p) => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => {
                                if (p !== page) {
                                    setLoading(true);
                                    setPage(p);
                                }
                            }}
                            className={`page-btn ${page === p ? 'active' : ''}`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}