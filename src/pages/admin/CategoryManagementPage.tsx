import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
    Search,
    Plus,
    Pencil,
    Trash2,
    FolderOpen,
    X,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';

import { categoryService } from '../../services/categoryService';
import type { CategoryResponse } from '../../types/category';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './CategoryManagementPage.css';

export default function CategoryManagementPage() {
    const [categories, setCategories] = useState<CategoryResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);

    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] =
        useState<CategoryResponse | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<CategoryResponse | null>(null);

    // Lấy danh sách danh mục
    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError('');

            const result = await categoryService.getAllCategories(
                page,
                pageSize,
            );

            setCategories(result.items);
            setTotalPages(result.totalPages);
            setTotalElements(result.totalElements);
        } catch (err) {
            console.error('Lỗi lấy danh sách danh mục:', err);
            setCategories([]);
            setError('Không thể tải danh sách danh mục.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        const loadCategories = async () => {
            try {
                setLoading(true);
                setError('');

                const result = await categoryService.getAllCategories(
                    page,
                    pageSize,
                );

                if (!isMounted) return;

                setCategories(result.items);
                setTotalPages(result.totalPages);
                setTotalElements(result.totalElements);
            } catch (err) {
                if (!isMounted) return;

                console.error('Lỗi lấy danh sách danh mục:', err);
                setCategories([]);
                setError('Không thể tải danh sách danh mục.');
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        void loadCategories();

        return () => {
            isMounted = false;
        };
    }, [page]);

    // Mở modal thêm
    const handleOpenAdd = () => {
        setEditingCategory(null);
        setFormData({
            name: '',
            description: '',
        });
        setError('');
        setShowModal(true);
    };

    // Mở modal sửa
    const handleOpenEdit = (category: CategoryResponse) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            description: category.description || '',
        });
        setError('');
        setShowModal(true);
    };

    // Đóng modal
    const handleCloseModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditingCategory(null);
        setError('');
    };

    // Thay đổi dữ liệu form
    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Thêm hoặc cập nhật danh mục
    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const name = formData.name.trim();
        const description = formData.description.trim();

        if (!name) {
            setError('Vui lòng nhập tên danh mục.');
            return;
        }

        try {
            setSaving(true);
            setError('');

            if (editingCategory) {
                await categoryService.updateCategory(editingCategory.id, {
                    name,
                    description,
                });
            } else {
                await categoryService.createCategory({
                    name,
                    description,
                });
            }

            toast.success(
                editingCategory
                    ? `Đã cập nhật danh mục "${name}".`
                    : `Đã thêm danh mục "${name}".`,
            );

            setShowModal(false);
            setEditingCategory(null);

            if (page === 1) {
                await fetchCategories();
            } else {
                setPage(1);
            }
        } catch (err: unknown) {
            console.error('Lỗi lưu danh mục:', err);

            toast.error(
                getErrorMessage(err, 'Không thể lưu danh mục. Vui lòng thử lại.'),
            );
        } finally {
            setSaving(false);
        }
    };

    // Bấm nút xóa: chỉ mở hộp thoại xác nhận
    const handleAskDelete = (category: CategoryResponse) => {
        setDeleteTarget(category);
    };

    const handleCancelDelete = () => {
        if (deletingId !== null) return;
        setDeleteTarget(null);
    };

    // Xác nhận trong hộp thoại: mới thực sự xóa
    const handleConfirmDelete = async () => {
        if (!deleteTarget || deletingId !== null) return;

        const category = deleteTarget;

        try {
            setDeletingId(category.id);
            setError('');

            await categoryService.deleteCategory(category.id);
            toast.success(`Đã xóa danh mục "${category.name}".`);

            if (categories.length === 1 && page > 1) {
                setPage((prev) => prev - 1);
            } else {
                await fetchCategories();
            }
        } catch (err: unknown) {
            console.error('Lỗi xóa danh mục:', err);

            toast.error(
                getErrorMessage(
                    err,
                    'Không thể xóa danh mục. Có thể danh mục đang được sử dụng bởi sách.',
                ),
            );
        } finally {
            setDeletingId(null);
            setDeleteTarget(null);
        }
    };

    // Tìm kiếm trong danh sách hiện tại
    const filteredCategories = categories.filter((category) =>
        `${category.name} ${category.description || ''}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase().trim()),
    );

    return (
        <div className="category-management">
            {/* Tiêu đề + thanh tìm kiếm */}
            <div className="category-page-header">
                <div className="category-header-top">
                    <div className="category-header-left">
                        <div className="category-header-icon">
                            <FolderOpen size={26} />
                        </div>
                        <div className="category-header-text">
                            <h2>Quản lý danh mục</h2>
                            <p>Quản lý các danh mục sách trong thư viện.</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="category-add-button"
                        onClick={handleOpenAdd}
                    >
                        <Plus size={18} />
                        <span>Thêm danh mục</span>
                    </button>
                </div>

                <div className="category-toolbar">
                    <div className="category-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Tìm kiếm danh mục..."
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />
                    </div>

                    <span className="category-total">
                        Tổng số: <strong>{totalElements}</strong> danh mục
                    </span>
                </div>
            </div>

            {/* Thông báo lỗi tải dữ liệu */}
            {error && !showModal && (
                <div className="category-page-error">{error}</div>
            )}

            {/* Bảng danh mục */}
            <div className="category-table-wrapper">
                <table className="category-table">
                    <thead>
                        <tr>
                            <th className="category-col-id">ID</th>
                            <th>Tên danh mục</th>
                            <th>Mô tả</th>
                            <th className="category-col-action">Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="category-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredCategories.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="category-empty">
                                    <FolderOpen size={32} />
                                    <span>Không tìm thấy danh mục nào.</span>
                                </td>
                            </tr>
                        ) : (
                            filteredCategories.map((category) => (
                                <tr key={category.id}>
                                    <td className="category-id">
                                        #{category.id}
                                    </td>

                                    <td>
                                        <div className="category-name-cell">
                                            <div className="category-icon">
                                                <FolderOpen size={18} />
                                            </div>
                                            <strong>{category.name}</strong>
                                        </div>
                                    </td>

                                    <td className="category-description">
                                        {category.description || 'Chưa có mô tả'}
                                    </td>

                                    <td>
                                        <div className="category-actions">
                                            <button
                                                type="button"
                                                className="category-action-edit"
                                                title="Chỉnh sửa"
                                                onClick={() =>
                                                    handleOpenEdit(category)
                                                }
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                type="button"
                                                className="category-action-delete"
                                                title="Xóa"
                                                disabled={
                                                    deletingId === category.id
                                                }
                                                onClick={() =>
                                                    handleAskDelete(category)
                                                }
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Phân trang */}
            {!loading && totalPages > 0 && (
                <div className="category-pagination">
                    <span>
                        Trang {page} / {totalPages}
                    </span>

                    <div className="category-pagination-buttons">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => setPage((prev) => prev - 1)}
                            title="Trang trước"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => setPage((prev) => prev + 1)}
                            title="Trang sau"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            )}

            {/* Modal thêm / sửa */}
            {showModal && (
                <div
                    className="category-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            handleCloseModal();
                        }
                    }}
                >
                    <div
                        className="category-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="category-modal-title"
                    >
                        <div className="category-modal-header">
                            <div>
                                <h3 id="category-modal-title">
                                    {editingCategory
                                        ? 'Cập nhật danh mục'
                                        : 'Thêm danh mục mới'}
                                </h3>
                                <p>
                                    {editingCategory
                                        ? 'Chỉnh sửa thông tin danh mục.'
                                        : 'Nhập thông tin để tạo danh mục mới.'}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="category-modal-close"
                                onClick={handleCloseModal}
                                disabled={saving}
                                aria-label="Đóng"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="category-modal-body">
                                {error && (
                                    <div className="category-form-error">
                                        {error}
                                    </div>
                                )}

                                <div className="category-form-group">
                                    <label htmlFor="category-name">
                                        Tên danh mục
                                        <span>*</span>
                                    </label>

                                    <input
                                        id="category-name"
                                        name="name"
                                        type="text"
                                        placeholder="Nhập tên danh mục"
                                        value={formData.name}
                                        onChange={handleChange}
                                        maxLength={255}
                                        required
                                    />
                                </div>

                                <div className="category-form-group">
                                    <label htmlFor="category-description">
                                        Mô tả
                                    </label>

                                    <textarea
                                        id="category-description"
                                        name="description"
                                        placeholder="Nhập mô tả danh mục"
                                        value={formData.description}
                                        onChange={handleChange}
                                        rows={4}
                                    />
                                </div>
                            </div>

                            <div className="category-modal-footer">
                                <button
                                    type="button"
                                    className="category-cancel-button"
                                    onClick={handleCloseModal}
                                    disabled={saving}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="category-save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Đang lưu...'
                                        : editingCategory
                                            ? 'Cập nhật'
                                            : 'Thêm danh mục'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={deleteTarget !== null}
                icon="🗑️"
                variant="danger"
                title="Xóa danh mục"
                description={
                    deleteTarget
                        ? `Bạn có chắc chắn muốn xóa danh mục "${deleteTarget.name}"? Hành động này không thể hoàn tác.`
                        : ''
                }
                confirmLabel="Xác nhận xóa"
                processing={deletingId !== null}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </div>
    );
}