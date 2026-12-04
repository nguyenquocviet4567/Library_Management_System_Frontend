import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { borrowOrderService } from '../../services/borrowOrderService';
import type { BorrowOrderSummary, OrderStatus } from '../../types/borrowOrder';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './BorrowOrderManagementPage.css';

type StatusAction = Extract<OrderStatus, 'APPROVED' | 'REJECTED' | 'RETURNED'>;

interface PendingAction {
    orderId: number;
    status: StatusAction;
}

interface ConfirmConfig {
    icon: string;
    variant: 'success' | 'danger' | 'primary';
    title: string;
    description: (orderId: number) => string;
    confirmLabel: string;
    successMessage: (orderId: number) => string;
}

const CONFIRM_CONFIG: Record<StatusAction, ConfirmConfig> = {
    APPROVED: {
        icon: '✅',
        variant: 'success',
        title: 'Duyệt đơn mượn',
        description: (id) =>
            `Bạn có chắc chắn muốn duyệt đơn mượn #${id}? Số lượng sách trong kho sẽ được trừ tương ứng.`,
        confirmLabel: 'Xác nhận duyệt',
        successMessage: (id) => `Đã duyệt đơn mượn #${id}.`,
    },
    REJECTED: {
        icon: '⛔',
        variant: 'danger',
        title: 'Từ chối đơn mượn',
        description: (id) =>
            `Bạn có chắc chắn muốn từ chối đơn mượn #${id}? Hành động này không thể hoàn tác.`,
        confirmLabel: 'Xác nhận từ chối',
        successMessage: (id) => `Đã từ chối đơn mượn #${id}.`,
    },
    RETURNED: {
        icon: '📦',
        variant: 'primary',
        title: 'Xác nhận trả sách',
        description: (id) =>
            `Xác nhận độc giả đã trả đủ sách cho đơn mượn #${id}? Số lượng sách sẽ được cộng lại vào kho.`,
        confirmLabel: 'Xác nhận trả',
        successMessage: (id) => `Đã xác nhận trả sách cho đơn #${id}.`,
    },
};

export default function BorrowOrderManagementPage() {
    const [orders, setOrders] = useState<BorrowOrderSummary[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [selectedStatus, setSelectedStatus] = useState<OrderStatus | ''>('');
    const [page, setPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [refreshKey, setRefreshKey] = useState<number>(0);

    // Hộp thoại gia hạn
    const [showModal, setShowModal] = useState<boolean>(false);
    const [currentOrderId, setCurrentOrderId] = useState<number | null>(null);
    const [newDueDate, setNewDueDate] = useState<string>('');
    const [savingDueDate, setSavingDueDate] = useState<boolean>(false);

    // Hộp thoại xác nhận duyệt / từ chối / xác nhận trả
    const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
    const [processing, setProcessing] = useState<boolean>(false);

    useEffect(() => {
        let cancelled = false;

        const loadOrders = async () => {
            setLoading(true);

            try {
                const data = await borrowOrderService.getAllOrdersForAdmin(
                    selectedStatus,
                    page,
                    10,
                );

                if (!cancelled) {
                    setOrders(data.items || []);
                    setTotalPages(data.totalPages || 1);
                }
            } catch (error: unknown) {
                if (!cancelled) {
                    console.error('Lỗi tải danh sách đơn mượn (Admin):', error);
                    setOrders([]);
                    toast.error(
                        getErrorMessage(error, 'Không thể tải danh sách đơn mượn.'),
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadOrders();

        return () => {
            cancelled = true;
        };
    }, [selectedStatus, page, refreshKey]);

    // ----- Duyệt / Từ chối / Xác nhận trả -----
    const handleAskConfirm = (orderId: number, status: StatusAction) => {
        setPendingAction({ orderId, status });
    };

    const handleCloseConfirm = () => {
        if (processing) return;
        setPendingAction(null);
    };

    const handleConfirmAction = async () => {
        if (!pendingAction || processing) return;

        const { orderId, status } = pendingAction;
        const config = CONFIRM_CONFIG[status];

        setProcessing(true);

        try {
            await borrowOrderService.updateOrderStatus(orderId, status);
            toast.success(config.successMessage(orderId));
            setRefreshKey((prev) => prev + 1);
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, 'Cập nhật trạng thái thất bại.'));
        } finally {
            setProcessing(false);
            setPendingAction(null);
        }
    };

    // ----- Gia hạn -----
    const handleOpenDueDateModal = (orderId: number, dueDate: string) => {
        setCurrentOrderId(orderId);
        setNewDueDate(dueDate || '');
        setShowModal(true);
    };

    const handleSaveDueDate = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (currentOrderId === null || !newDueDate || savingDueDate) return;

        setSavingDueDate(true);

        try {
            await borrowOrderService.updateOrderDueDate(currentOrderId, newDueDate);
            toast.success(`Đã gia hạn ngày trả cho đơn #${currentOrderId}.`);
            setShowModal(false);
            setRefreshKey((prev) => prev + 1);
        } catch (err: unknown) {
            toast.error(getErrorMessage(err, 'Không thể gia hạn ngày trả.'));
        } finally {
            setSavingDueDate(false);
        }
    };

    const renderStatusBadge = (status: OrderStatus) => {
        switch (status) {
            case 'PENDING':
                return <span className="bo-status pending">Đang chờ duyệt</span>;
            case 'APPROVED':
                return <span className="bo-status approved">Đang mượn</span>;
            case 'RETURNED':
                return <span className="bo-status returned">Đã trả</span>;
            case 'REJECTED':
                return <span className="bo-status rejected">Từ chối</span>;
            default:
                return <span className="bo-status">{status}</span>;
        }
    };

    const today = new Date();
    const minDueDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-');

    const filters: { value: OrderStatus | ''; label: string }[] = [
        { value: '', label: 'Tất cả' },
        { value: 'PENDING', label: 'Chờ duyệt' },
        { value: 'APPROVED', label: 'Đang mượn' },
        { value: 'RETURNED', label: 'Đã trả' },
        { value: 'REJECTED', label: 'Từ chối' },
    ];

    const confirmConfig = pendingAction ? CONFIRM_CONFIG[pendingAction.status] : null;

    return (
        <div className="borrow-order-page">
            <section className="bo-toolbar">
                <div className="bo-heading">
                    <h2 className="bo-title">Quản lý &amp; Duyệt đơn mượn sách</h2>
                    <p className="bo-subtitle">
                        Theo dõi, phê duyệt và quản lý thời hạn trả sách
                    </p>
                </div>

                <div className="bo-filters" aria-label="Lọc theo trạng thái đơn mượn">
                    {filters.map((filter) => (
                        <button
                            key={filter.value || 'ALL'}
                            type="button"
                            onClick={() => {
                                setSelectedStatus(filter.value);
                                setPage(1);
                            }}
                            className={`bo-filter-btn ${selectedStatus === filter.value ? 'active' : ''}`}
                        >
                            {filter.label}
                        </button>
                    ))}
                </div>
            </section>

            <section className="bo-table-card">
                {loading ? (
                    <div className="bo-message">
                        <span className="bo-message-icon" aria-hidden="true">⏳</span>
                        <p>Đang tải danh sách đơn mượn...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="bo-message">
                        <span className="bo-message-icon" aria-hidden="true">📚</span>
                        <p>Không có đơn mượn nào trong hệ thống.</p>
                    </div>
                ) : (
                    <div className="bo-table-scroll">
                        <table className="bo-table">
                            <thead>
                                <tr>
                                    <th scope="col">Mã đơn</th>
                                    <th scope="col">Độc giả</th>
                                    <th scope="col">Số lượng</th>
                                    <th scope="col">Ngày mượn</th>
                                    <th scope="col">Hạn trả</th>
                                    <th scope="col">Trạng thái</th>
                                    <th scope="col" className="bo-actions-heading">Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order.id}>
                                        <td className="bo-order-id">#{order.id}</td>
                                        <td className="bo-reader">
                                            {order.userFullName || `User #${order.userId}`}
                                        </td>
                                        <td className="bo-quantity">{order.totalBooks} cuốn</td>
                                        <td className="bo-date">{order.borrowDate}</td>
                                        <td className="bo-due-date">{order.dueDate}</td>
                                        <td>{renderStatusBadge(order.orderStatus)}</td>
                                        <td className="bo-actions-cell">
                                            <div className="bo-actions">
                                                {order.orderStatus === 'PENDING' && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleAskConfirm(order.id, 'APPROVED')}
                                                            className="bo-action-btn approve"
                                                        >
                                                            Duyệt
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleAskConfirm(order.id, 'REJECTED')}
                                                            className="bo-action-btn reject"
                                                        >
                                                            Từ chối
                                                        </button>
                                                    </>
                                                )}

                                                {order.orderStatus === 'APPROVED' && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleAskConfirm(order.id, 'RETURNED')}
                                                            className="bo-action-btn return"
                                                        >
                                                            Xác nhận trả
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleOpenDueDateModal(order.id, order.dueDate)}
                                                            className="bo-action-btn extend"
                                                        >
                                                            Gia hạn
                                                        </button>
                                                    </>
                                                )}

                                                {(order.orderStatus === 'RETURNED' || order.orderStatus === 'REJECTED') && (
                                                    <span className="bo-no-action">Không có hành động</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {!loading && totalPages > 1 && (
                <nav className="bo-pagination" aria-label="Phân trang đơn mượn">
                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((prev) => prev - 1)}
                        className="bo-page-btn"
                    >
                        ← Trang trước
                    </button>

                    <span className="bo-page-info">
                        Trang <strong>{page}</strong> / <strong>{totalPages}</strong>
                    </span>

                    <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => setPage((prev) => prev + 1)}
                        className="bo-page-btn"
                    >
                        Trang sau →
                    </button>
                </nav>
            )}

            {/* Hộp thoại xác nhận Duyệt / Từ chối / Xác nhận trả */}
            <ConfirmDialog
                open={pendingAction !== null && confirmConfig !== null}
                icon={confirmConfig?.icon}
                variant={confirmConfig?.variant}
                title={confirmConfig?.title ?? ''}
                description={
                    pendingAction && confirmConfig
                        ? confirmConfig.description(pendingAction.orderId)
                        : ''
                }
                confirmLabel={confirmConfig?.confirmLabel ?? 'Xác nhận'}
                processing={processing}
                onConfirm={handleConfirmAction}
                onCancel={handleCloseConfirm}
            />

            {/* Hộp thoại gia hạn */}
            {showModal && (
                <div
                    className="bo-modal-overlay"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget && !savingDueDate) {
                            setShowModal(false);
                        }
                    }}
                >
                    <div
                        className="bo-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="bo-modal-title"
                    >
                        <div className="bo-modal-header">
                            <div className="bo-modal-icon" aria-hidden="true">📅</div>
                            <div>
                                <h3 className="bo-modal-title" id="bo-modal-title">
                                    Gia hạn ngày trả
                                </h3>
                                <p className="bo-modal-description">
                                    Cập nhật hạn trả cho đơn mượn #{currentOrderId}.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleSaveDueDate} className="bo-modal-form">
                            <div className="bo-modal-field">
                                <label htmlFor="bo-new-due-date">Hạn trả mới</label>
                                <input
                                    id="bo-new-due-date"
                                    type="date"
                                    required
                                    min={minDueDate}
                                    value={newDueDate}
                                    onChange={(e) => setNewDueDate(e.target.value)}
                                    className="bo-modal-input"
                                />
                            </div>

                            <div className="bo-modal-footer">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    disabled={savingDueDate}
                                    className="bo-modal-btn"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    disabled={savingDueDate || !newDueDate}
                                    className="bo-modal-btn confirm"
                                >
                                    {savingDueDate ? 'Đang lưu...' : 'Xác nhận gia hạn'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}