import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import toast from "react-hot-toast";
import type {
    BookSummary,
    BookCreationRequest,
    BookUpdationRequest,
} from "../../services/bookService";
import { Pencil, Trash2 } from "lucide-react";

import { bookService } from "../../services/bookService";

import AddBookModal from "../../components/books/AddBookModal";
import EditBookModal from "../../components/books/EditBookModal";
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { getErrorMessage } from '../../utils/getErrorMessage';
import "./BookManagementPage.css";
import { BookOpen, Plus } from 'lucide-react';

export default function BookManagementPage() {
    const [books, setBooks] = useState<BookSummary[]>([]);
    const [loading, setLoading] = useState(true);

    const [keyword, setKeyword] = useState("");
    const [submittedKeyword, setSubmittedKeyword] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [refreshKey, setRefreshKey] = useState(0);

    const [showAddModal, setShowAddModal] = useState(false);
    const [editingBook, setEditingBook] = useState<BookSummary | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<BookSummary | null>(null);

    useEffect(() => {
        let cancelled = false;

        const loadBooks = async () => {
            setLoading(true);

            try {
                const data = await bookService.getAllBooks(
                    submittedKeyword,
                    undefined,
                    page,
                    10,
                );

                if (!cancelled) {
                    setBooks(data.items || []);
                    setTotalPages(data.totalPages || 1);
                }
            } catch (error) {
                if (!cancelled) {
                    console.error("Lỗi tải danh sách sách:", error);
                    setBooks([]);
                    toast.error(getErrorMessage(error, "Không thể tải danh sách sách."));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadBooks();

        return () => {
            cancelled = true;
        };
    }, [page, refreshKey, submittedKeyword]);

    const handleSearch = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setPage(1);
        setSubmittedKeyword(keyword.trim());
    };

    const refreshBooks = () => {
        setRefreshKey((prev) => prev + 1);
    };

    // 1. Thêm sách mới
    const handleCreateBook = async (data: BookCreationRequest) => {
        try {
            await bookService.createBook(data);
            setShowAddModal(false);
            toast.success("Thêm sách mới thành công.");
            refreshBooks();
        } catch (error) {
            toast.error(getErrorMessage(error, "Không thể thêm sách. Vui lòng thử lại."));
        }
    };

    // 2. Cập nhật sách
    const handleUpdateBook = async (id: number, data: BookUpdationRequest) => {
        try {
            await bookService.updateBook(id, data);
            setEditingBook(null);
            toast.success(`Cập nhật sách #${id} thành công.`);
            refreshBooks();
        } catch (error) {
            toast.error(getErrorMessage(error, "Không thể cập nhật sách. Vui lòng thử lại."));
        }
    };

    // 3. Chuẩn bị xóa sách
    const handleAskDelete = (book: BookSummary) => {
        setDeleteTarget(book);
    };

    const handleCancelDelete = () => {
        if (deletingId !== null) return;
        setDeleteTarget(null);
    };

    // 4. Xác nhận xóa sách
    const handleConfirmDelete = async () => {
        if (!deleteTarget || deletingId !== null) return;

        const { id, title } = deleteTarget;

        try {
            setDeletingId(id);

            await bookService.deleteBook(id);
            toast.success(`Đã xóa sách "${title}".`);

            if (books.length === 1 && page > 1) {
                setPage((prev) => prev - 1);
            } else {
                refreshBooks();
            }
        } catch (error) {
            toast.error(
                getErrorMessage(
                    error,
                    "Không thể xóa sách do có thể đang được sử dụng trong đơn mượn.",
                ),
            );
        } finally {
            setDeletingId(null);
            setDeleteTarget(null);
        }
    };

    return (
        <div className="book-management">
            <div className="book-page-heading">
                <div className="book-heading-left">
                    <div className="book-heading-icon">
                        <BookOpen size={26} />
                    </div>
                    <div className="book-heading-text">
                        <h1>Quản lý sách</h1>
                        <p>Quản lý danh sách và thông tin sách trong thư viện.</p>
                    </div>
                </div>

                <button
                    type="button"
                    className="book-add-button"
                    onClick={() => setShowAddModal(true)}
                >
                    <Plus size={18} />
                    Thêm sách mới
                </button>
            </div>

            <div className="book-summary-grid">
                <div className="book-summary-card">
                    <div className="book-summary-icon blue">▤</div>
                    <div>
                        <p>Tổng số sách hiển thị</p>
                        <h3>{books.length}</h3>
                    </div>
                </div>

                <div className="book-summary-card">
                    <div className="book-summary-icon green">▣</div>
                    <div>
                        <p>Tổng số lượng trong kho</p>
                        <h3>{books.reduce((total, book) => total + book.quantity, 0)}</h3>
                    </div>
                </div>

                <div className="book-summary-card">
                    <div className="book-summary-icon orange">▧</div>
                    <div>
                        <p>Số trang</p>
                        <h3>{totalPages}</h3>
                    </div>
                </div>
            </div>

            <div className="book-table-section">
                <div className="book-table-toolbar">
                    <div>
                        <h2>Danh sách sách</h2>
                        <p>Thông tin các đầu sách đang có trong hệ thống</p>
                    </div>

                    <form className="book-search-form" onSubmit={handleSearch}>
                        <input
                            type="text"
                            placeholder="Tìm theo tên sách, tác giả..."
                            value={keyword}
                            onChange={(e) => setKeyword(e.target.value)}
                        />
                        <button type="submit">Tìm kiếm</button>
                    </form>
                </div>

                <div className="book-table-wrapper">
                    {loading ? (
                        <div className="book-table-state">
                            <div className="book-loading-spinner" />
                            <p>Đang tải danh sách sách...</p>
                        </div>
                    ) : books.length === 0 ? (
                        <div className="book-table-state">
                            <div className="book-empty-icon">▤</div>
                            <h3>Không tìm thấy sách</h3>
                            <p>Thử thay đổi từ khóa tìm kiếm hoặc thêm sách mới.</p>
                        </div>
                    ) : (
                        <table className="book-management-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Tên sách</th>
                                    <th>Tác giả</th>
                                    <th>Thể loại</th>
                                    <th>Năm XB</th>
                                    <th>Số lượng</th>
                                    <th className="book-col-action">Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {books.map((book) => (
                                    <tr key={book.id}>
                                        <td className="book-id">#{book.id}</td>
                                        <td className="book-title-cell">{book.title}</td>
                                        <td>{book.author}</td>
                                        <td>
                                            <span className="book-category-tag">
                                                {book.categoryName || "Chung"}
                                            </span>
                                        </td>
                                        <td>{book.publicationYear}</td>
                                        <td>
                                            <span
                                                className={`book-quantity ${book.quantity === 0 ? "out-of-stock" : ""
                                                    }`}
                                            >
                                                {book.quantity}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="book-actions">
                                                <button
                                                    type="button"
                                                    className="book-action-edit"
                                                    title="Chỉnh sửa"
                                                    onClick={() => setEditingBook(book)}
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="book-action-delete"
                                                    title="Xóa"
                                                    disabled={deletingId === book.id}
                                                    onClick={() => handleAskDelete(book)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {!loading && totalPages > 1 && (
                    <div className="book-pagination">
                        <button
                            disabled={page === 1}
                            onClick={() => setPage((prev) => prev - 1)}
                        >
                            ← Trước
                        </button>

                        {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                            (number) => (
                                <button
                                    key={number}
                                    className={page === number ? "active" : ""}
                                    onClick={() => setPage(number)}
                                >
                                    {number}
                                </button>
                            ),
                        )}

                        <button
                            disabled={page === totalPages}
                            onClick={() => setPage((prev) => prev + 1)}
                        >
                            Sau →
                        </button>
                    </div>
                )}
            </div>

            {showAddModal && (
                <AddBookModal
                    onClose={() => setShowAddModal(false)}
                    onSubmit={handleCreateBook}
                />
            )}

            {editingBook && (
                <EditBookModal
                    book={editingBook}
                    onClose={() => setEditingBook(null)}
                    onSubmit={handleUpdateBook}
                />
            )}

            <ConfirmDialog
                open={deleteTarget !== null}
                icon="🗑️"
                variant="danger"
                title="Xóa sách"
                description={
                    deleteTarget
                        ? `Bạn có chắc chắn muốn xóa sách "${deleteTarget.title}" (#${deleteTarget.id})? Hành động này không thể hoàn tác.`
                        : ""
                }
                confirmLabel="Xác nhận xóa"
                processing={deletingId !== null}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
            />
        </div>
    );
}