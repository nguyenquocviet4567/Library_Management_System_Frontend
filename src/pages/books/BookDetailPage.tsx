import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleLeft } from '@fortawesome/free-solid-svg-icons';

import { bookService } from '../../services/bookService';
import { borrowOrderService } from '../../services/borrowOrderService';
import { useAuth } from '../../context/AuthContext';
import type { BookResponse } from '../../types/book';

import { getErrorMessage } from '../../utils/getErrorMessage';

import './BookDetailPage.css';

// Ngày hôm nay theo giờ địa phương (yyyy-MM-dd).
const getTodayLocal = (): string => {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0'),
    ].join('-');
};

export default function BookDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const [book, setBook] = useState<BookResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [quantity, setQuantity] = useState<number>(1);
    const [dueDate, setDueDate] = useState<string>('');

    const [submitting, setSubmitting] = useState<boolean>(false);

    // Chỉ dùng cho lỗi tải thông tin sách
    const [errorMsg, setErrorMsg] = useState<string>('');

    // Lưu timer chuyển trang để hủy khi rời khỏi trang
    const redirectTimer = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (redirectTimer.current !== null) {
                window.clearTimeout(redirectTimer.current);
            }
        };
    }, []);

    useEffect(() => {
        const fetchBookDetail = async (bookId: number) => {
            try {
                const data = await bookService.getBookById(bookId);
                setBook(data);
            } catch (err: unknown) {
                setErrorMsg(
                    getErrorMessage(err, 'Không thể tìm thấy thông tin cuốn sách này.'),
                );
            } finally {
                setLoading(false);
            }
        };

        if (id && Number.isFinite(Number(id))) {
            void fetchBookDetail(Number(id));
        }
    }, [id]);

    // Chưa đăng nhập: báo bằng toast rồi chuyển sang trang đăng nhập.
    const redirectToLogin = () => {
        toast('Vui lòng đăng nhập hoặc tạo tài khoản để mượn sách.', {
            icon: 'ℹ️',
        });

        if (redirectTimer.current !== null) {
            window.clearTimeout(redirectTimer.current);
        }

        redirectTimer.current = window.setTimeout(() => {
            navigate('/login', { state: { from: location } });
        }, 1500);
    };

    // Quay lại trang trước
    const handleBack = () => {
        if (location.key === 'default') {
            navigate('/books');
        } else {
            navigate(-1);
        }
    };

    const handleCreateBorrowOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!book || submitting) return;

        if (!user) {
            redirectToLogin();
            return;
        }

        setSubmitting(true);

        try {
            await borrowOrderService.createOrder({
                dueDate,
                items: [
                    {
                        bookId: book.id,
                        quantity: Number(quantity),
                    },
                ],
            });

            toast.success('Gửi yêu cầu mượn sách thành công!');

            redirectTimer.current = window.setTimeout(() => {
                navigate('/my-orders');
            }, 1200);
        } catch (err: unknown) {
            if (axios.isAxiosError(err) && err.response?.status === 401) {
                redirectToLogin();
                return;
            }

            toast.error(
                getErrorMessage(
                    err,
                    'Không thể tạo đơn mượn. Vui lòng kiểm tra lại số lượng hoặc ngày trả.',
                ),
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (!id || !Number.isFinite(Number(id))) {
        return <div className="status-container">⚠️ Mã sách không hợp lệ.</div>;
    }

    if (loading) {
        return <div className="status-container">⏳ Đang tải chi tiết sách...</div>;
    }

    if (!book) {
        return <div className="status-container">❌ {errorMsg || 'Sách không tồn tại.'}</div>;
    }

    const coverImgUrl = `https://picsum.photos/seed/book-${book.id}/500/700`;
    const outOfStock = book.quantity <= 0;

    return (
        <div className="detail-container">
            <button onClick={handleBack} className="back-button">
                <FontAwesomeIcon icon={faCircleLeft} fade style={{ color: 'rgb(116, 192, 252)' }} />
                Quay lại danh sách
            </button>

            <div className="detail-card">
                {/* Cột trái: Ảnh bìa & Trạng thái */}
                <div className="detail-cover-sidebar">
                    <img
                        src={coverImgUrl}
                        alt={book.title}
                        className="detail-cover-img"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=500&auto=format&fit=crop';
                        }}
                    />
                    <span
                        className={`stock-status-pill ${
                            outOfStock ? 'stock-out' : 'stock-available'
                        }`}
                    >
                        {outOfStock ? 'Đã hết sách' : `Còn trong kho: ${book.quantity} cuốn`}
                    </span>
                </div>

                {/* Cột phải: Thông tin & Form đăng ký */}
                <div className="detail-content">
                    <span className="detail-category-badge">
                        {book.categoryName || 'Danh mục chung'}
                    </span>

                    <div>
                        <h1 className="detail-title">{book.title}</h1>
                        <p className="detail-author">
                            Tác giả: <strong className="text-slate-800">{book.author}</strong>
                        </p>
                    </div>

                    <div className="detail-specs-grid">
                        <div className="spec-item">
                            Năm xuất bản: <strong>{book.publicationYear}</strong>
                        </div>
                        <div className="spec-item">
                            Mã sách: <strong>#{book.id}</strong>
                        </div>
                    </div>

                    {/* Form tạo yêu cầu mượn */}
                    <form onSubmit={handleCreateBorrowOrder} className="borrow-form-section">
                        <h3 className="borrow-form-title">Đăng ký mượn cuốn sách này</h3>

                        <div className="form-grid-2">
                            <div className="form-group">
                                <label htmlFor="quantity">Số lượng mượn</label>
                                <input
                                    id="quantity"
                                    type="number"
                                    min={1}
                                    max={book.quantity}
                                    value={quantity}
                                    onChange={(e) => setQuantity(Number(e.target.value))}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="dueDate">Ngày hẹn trả (Due Date)</label>
                                <input
                                    id="dueDate"
                                    type="date"
                                    value={dueDate}
                                    min={getTodayLocal()}
                                    onChange={(e) => setDueDate(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type={user ? 'submit' : 'button'}
                            onClick={user ? undefined : redirectToLogin}
                            disabled={submitting || outOfStock}
                            className="submit-borrow-btn"
                        >
                            {submitting
                                ? 'Đang gửi yêu cầu...'
                                : outOfStock
                                ? 'Sách hiện tạm hết'
                                : user
                                ? 'Xác nhận mượn sách ngay'
                                : 'Đăng nhập để mượn sách'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}