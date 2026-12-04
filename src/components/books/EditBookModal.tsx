import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type {
    BookSummary,
    BookUpdationRequest,
} from '../../services/bookService';
import { categoryService } from '../../services/categoryService';
import type { CategoryResponse } from '../../types/category';
import './EditBookModal.css';

interface EditBookModalProps {
    book: BookSummary;
    onClose: () => void;
    onSubmit: (id: number, data: BookUpdationRequest) => Promise<void>;
}

export default function EditBookModal({
    book,
    onClose,
    onSubmit,
}: EditBookModalProps) {
    const [categories, setCategories] = useState<CategoryResponse[]>([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [categoryError, setCategoryError] = useState('');

    const [formData, setFormData] = useState<BookUpdationRequest>({
        title: book.title,
        author: book.author,
        categoryId: book.categoryId??undefined,
        quantity: book.quantity,
        publicationYear: book.publicationYear,
    });

    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const loadCategories = async () => {
            try {
                const result = await categoryService.getAllCategories(1,100);

                if (!cancelled) {
                    // Lấy danh sách từ thuộc tính items
                    const data = result.items;

                    setCategories(data);

                    if (
                        !book.categoryId ||
                        !data.some(
                            (category) => category.id === book.categoryId,
                        )
                    ) {
                        setCategoryError(
                            'Không tìm thấy thể loại hiện tại của sách. Vui lòng chọn lại.',
                        );
                    }
                }
            } catch (error) {
                if (!cancelled) {
                    console.error('Lỗi tải danh sách thể loại:', error);
                    setCategoryError('Không thể tải danh sách thể loại.');
                }
            } finally {
                if (!cancelled) {
                    setLoadingCategories(false);
                }
            }
        };

        void loadCategories();

        return () => {
            cancelled = true;
        };
    }, [book.categoryId]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!formData.categoryId) {
            setCategoryError('Vui lòng chọn thể loại sách.');
            return;
        }

        setSaving(true);

        try {
            await onSubmit(book.id, formData);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="book-modal-overlay" onMouseDown={onClose}>
            <div
                className="book-modal"
                onMouseDown={(e) => e.stopPropagation()}
            >
                <div className="book-modal-header">
                    <div className="book-modal-heading">
                        <div className="book-modal-icon edit-icon">✎</div>
                        <div>
                            <h2>Chỉnh sửa sách</h2>
                            <p>Cập nhật thông tin sách #{book.id}</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="book-modal-close"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="book-modal-body">
                        <div className="book-form-group">
                            <label htmlFor="edit-title">
                                Tên sách <span>*</span>
                            </label>
                            <input
                                id="edit-title"
                                type="text"
                                value={formData.title ?? ''}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        title: e.target.value,
                                    })
                                }
                                required
                            />
                        </div>

                        <div className="book-form-group">
                            <label htmlFor="edit-author">
                                Tác giả <span>*</span>
                            </label>
                            <input
                                id="edit-author"
                                type="text"
                                value={formData.author ?? ''}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        author: e.target.value,
                                    })
                                }
                                required
                            />
                        </div>

                        <div className="book-form-group">
                            <label htmlFor="edit-category">
                                Thể loại <span>*</span>
                            </label>

                            <select
                                id="edit-category"
                                value={formData.categoryId ?? ''}
                                onChange={(e) => {
                                    setFormData({
                                        ...formData,
                                        categoryId: Number(e.target.value),
                                    });
                                    setCategoryError('');
                                }}
                                disabled={loadingCategories || categories.length === 0}
                                required
                            >
                                <option value="" disabled>
                                    {loadingCategories
                                        ? 'Đang tải thể loại...'
                                        : 'Chọn thể loại sách'}
                                </option>

                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>

                            {categoryError && (
                                <p className="book-category-error">
                                    {categoryError}
                                </p>
                            )}
                        </div>

                        <div className="book-form-row">
                            <div className="book-form-group">
                                <label htmlFor="edit-quantity">
                                    Số lượng <span>*</span>
                                </label>
                                <input
                                    id="edit-quantity"
                                    type="number"
                                    min={0}
                                    value={formData.quantity ?? 0}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            quantity: Number(e.target.value),
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div className="book-form-group">
                                <label htmlFor="edit-year">
                                    Năm xuất bản <span>*</span>
                                </label>
                                <input
                                    id="edit-year"
                                    type="number"
                                    min={1900}
                                    max={new Date().getFullYear()}
                                    value={formData.publicationYear ?? ''}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            publicationYear: Number(e.target.value),
                                        })
                                    }
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="book-modal-footer">
                        <button
                            type="button"
                            className="book-btn-cancel"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Hủy
                        </button>

                        <button
                            type="submit"
                            className="book-btn-update"
                            disabled={
                                saving ||
                                loadingCategories ||
                                categories.length === 0
                            }
                        >
                            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}