import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Users, Trash2, ShieldCheck, UserCheck, ChevronLeft, ChevronRight, Search, Pencil } from 'lucide-react';
import type { UserResponse } from '../../types/user';
import type { PageResponse } from '../../types/common';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { UserEditModal } from '../../components/users/UserEditModal';
import './UserManagementPage.css';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export default function UserManagementPage() {
    const [pageData, setPageData] = useState<PageResponse<UserResponse> | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const [deletingId, setDeletingId] = useState<number | string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<UserResponse | null>(null);

    // Gọi API trong effect, không setState đồng bộ ở thân effect
    useEffect(() => {
        let cancelled = false;

        userService
            .getUsers(currentPage, 10)
            .then((data) => {
                if (!cancelled) setPageData(data);
            })
            .catch((err: unknown) => {
                if (!cancelled) toast.error(getErrorMessage(err, 'Không thể tải danh sách độc giả.'));
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        // Tránh setState khi component đã unmount hoặc đã đổi trang
        return () => {
            cancelled = true;
        };
    }, [currentPage, reloadKey]);

    const goToPage = (page: number) => {
        setLoading(true);
        setCurrentPage(page);
    };

    const refresh = () => {
        setLoading(true);
        setReloadKey((k) => k + 1);
    };

    const handleAskDelete = (user: UserResponse) => {
        setDeleteTarget(user);
    };

    const handleCancelDelete = () => {
        if (deletingId !== null) return;
        setDeleteTarget(null);
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget || deletingId !== null) return;

        const { id, username } = deleteTarget;

        try {
            setDeletingId(id);

            await userService.deleteUser(id);
            toast.success(`Đã xóa tài khoản "@${username}".`);

            // Xóa phần tử cuối của trang (không phải trang 1) thì lùi về trang trước
            if (pageData && pageData.items.length === 1 && currentPage > 1) {
                goToPage(currentPage - 1);
            } else {
                refresh();
            }
        } catch (err: unknown) {
            console.error('Lỗi xóa user:', err);
            toast.error(getErrorMessage(err, 'Không thể xóa người dùng này.'));
        } finally {
            setDeletingId(null);
            setDeleteTarget(null);
        }
    };

    const handleOpenEdit = (user: UserResponse) => {
        setSelectedUser(user);
        setIsEditModalOpen(true);
    };

    // TODO: đổi "items" thành đúng tên field trong PageResponse của bạn
    const filteredUsers =
        pageData?.items.filter(
            (u) =>
                u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (u.fullName && u.fullName.toLowerCase().includes(searchTerm.toLowerCase()))
        ) || [];

    return (
        <div className="user-management-container">
            <div className="page-action-header">
                <div className="title-box">
                    <h2><Users size={24} /> Quản Lý Độc Giả</h2>
                    <p>Quản lý tài khoản độc giả, thông tin cá nhân và cấp quyền hệ thống</p>
                </div>

                <div className="search-box">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Tìm kiếm theo Tài khoản/Họ và tên"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="table-responsive-card">
                <table className="user-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Tài khoản</th>
                            <th>Họ và tên</th>
                            <th>Email</th>
                            <th>Số điện thoại</th>
                            <th>Vai trò</th>
                            <th className="text-center">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="text-center py-6">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="text-center py-6">
                                    Không tìm thấy độc giả nào.
                                </td>
                            </tr>
                        ) : (
                            filteredUsers.map((u) => {
                                const rolesArray = Array.from(u.roles || []);
                                const isAdmin = rolesArray.some((r) => r.includes('ADMIN'));
                                return (
                                    <tr key={u.id}>
                                        <td>#{u.id}</td>
                                        <td>
                                            <strong className="user-username">{u.username}</strong>
                                        </td>
                                        <td>{u.fullName || 'Chưa cập nhật'}</td>
                                        <td>{u.email || 'N/A'}</td>
                                        <td>{u.phone || 'Chưa cập nhật'}</td>
                                        <td>
                                            <span className={`role-badge ${isAdmin ? 'badge-admin' : 'badge-user'}`}>
                                                {isAdmin ? <ShieldCheck size={13} /> : <UserCheck size={13} />}
                                                {rolesArray.map((r) => r.replace('ROLE_', '')).join(', ') || 'USER'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons-cell">
                                                <button
                                                    type="button"
                                                    className="btn-action btn-edit"
                                                    title="Chỉnh sửa / Đổi mật khẩu"
                                                    onClick={() => handleOpenEdit(u)}
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn-action btn-delete"
                                                    title="Xóa tài khoản"
                                                    onClick={() => handleAskDelete(u)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {pageData && pageData.totalPages > 1 && (
                <div className="pagination-wrapper">
                    <button
                        type="button"
                        className="btn-page"
                        disabled={currentPage === 1}
                        onClick={() => goToPage(Math.max(currentPage - 1, 1))}
                    >
                        <ChevronLeft size={16} /> Trang trước
                    </button>

                    <span className="page-indicator">
                        Trang <strong>{pageData.page}</strong> / {pageData.totalPages}
                    </span>

                    <button
                        type="button"
                        className="btn-page"
                        disabled={currentPage === pageData.totalPages}
                        onClick={() => goToPage(Math.min(currentPage + 1, pageData.totalPages))}
                    >
                        Trang sau <ChevronRight size={16} />
                    </button>
                </div>
            )}

            <UserEditModal
                user={selectedUser}
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={refresh}
            />
            <ConfirmDialog
                open={deleteTarget !== null}
                title="Xóa tài khoản độc giả?"
                description={
                    <>
                        Bạn có chắc chắn muốn xóa tài khoản <strong>@{deleteTarget?.username}</strong>?
                        Hành động này không thể hoàn tác.
                    </>
                }
                confirmLabel="Xóa tài khoản"
                icon="🗑️"
                variant="danger"
                processing={deletingId !== null}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </div>
    );
}