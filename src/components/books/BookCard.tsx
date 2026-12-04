import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import './BookCard.css'; // <-- Đã bổ sung import CSS
import type { BookSummary } from '../../services/bookService';

const FALLBACK_COVER =
    'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400&auto=format&fit=crop';

const getBookCoverUrl = (id: number) =>
    `https://picsum.photos/seed/book-${id}/400/500`;

interface BookCardProps {
    book: BookSummary;
}

// Thẻ sách dùng chung cho trang chủ và trang danh sách sách.
// Style nằm trong Home.css (book-card, book-cover-wrapper, ...)
export default function BookCard({ book }: BookCardProps) {
    const isOutOfStock = book.quantity <= 0;

    return (
        <article className="book-card">
            <Link
                to={`/books/${book.id}`}
                className="book-cover-wrapper"
                aria-label={`Xem chi tiết ${book.title}`}
            >
                <img
                    src={getBookCoverUrl(book.id)}
                    alt={`Bìa sách ${book.title}`}
                    className="book-cover-img"
                    loading="lazy"
                    onError={(e) => {
                        const img = e.currentTarget;

                        img.onerror = null;
                        img.src = FALLBACK_COVER;
                    }}
                />

                <span className="category-tag">
                    {book.categoryName || 'Chung'}
                </span>

                <span
                    className={`stock-tag ${
                        isOutOfStock ? 'stock-out' : 'stock-available'
                    }`}
                >
                    <span className="stock-dot" />
                    {isOutOfStock ? 'Hết sách' : `Còn ${book.quantity} cuốn`}
                </span>
            </Link>

            <div className="book-info">
                <div className="book-main-info">
                    <h3 className="book-title">
                        <Link to={`/books/${book.id}`}>{book.title}</Link>
                    </h3>

                    <p className="book-author">
                        <span>Tác giả</span>
                        {book.author || 'Đang cập nhật'}
                    </p>
                </div>

                <div className="book-meta">
                    <span className="book-year">
                        {book.publicationYear
                            ? `Xuất bản ${book.publicationYear}`
                            : 'Chưa cập nhật năm XB'}
                    </span>

                    <Link to={`/books/${book.id}`} className="book-detail-link">
                        Chi tiết
                        <FontAwesomeIcon icon={faArrowRight} />
                    </Link>
                </div>
            </div>
        </article>
    );
}
