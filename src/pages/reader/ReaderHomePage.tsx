import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faArrowRight,
    faBookOpen,
    faClipboardList,
    faWandMagicSparkles,
    faCircleCheck,
    faChevronLeft,
    faChevronRight,
} from '@fortawesome/free-solid-svg-icons';

import { useAuth } from '../../context/AuthContext';
import { bookService } from '../../services/bookService';
import type { BookSummary } from '../../services/bookService';
import BookCard from '../../components/books/BookCard';
import BookSearchBar from '../../components/books/BookSearchBar';
import '../../styles/catalog.css';
import './ReaderHomePage.css';

const FEATURED_BOOKS_COUNT = 6;

// Bộ ảnh bìa sách nghệ thuật dự phòng khi sách từ backend chưa có ảnh
const FALLBACK_COVERS = [
    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80',
];

const SLIDE_BADGES = [
    '🔥 Sách nổi bật tuần này',
    '✨ Gợi ý dành riêng cho bạn',
    '📚 Được độc giả mượn nhiều',
    '🌟 Tuyển tập tinh hoa',
];

export default function ReaderHomePage() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [books, setBooks] = useState<BookSummary[]>([]);
    const [loading, setLoading] = useState(true);

    // State điều khiển Carousel bên phải
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const displayName = user?.fullName || user?.username || 'Độc giả';

    useEffect(() => {
        let ignore = false;

        const loadFeaturedBooks = async () => {
            try {
                const data = await bookService.getAllBooks('', undefined, 1, FEATURED_BOOKS_COUNT);
                if (!ignore) {
                    setBooks(data.items || []);
                }
            } catch (error) {
                if (!ignore) {
                    console.error('Lỗi tải sách gợi ý:', error);
                    setBooks([]);
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        void loadFeaturedBooks();
        return () => {
            ignore = true;
        };
    }, []);

    // Lấy tối đa 4 cuốn sách để đưa lên Banner Carousel
    const spotlightBooks = books.slice(0, 4);

    // Tự động chuyển slide mỗi 4.5 giây
    useEffect(() => {
        if (spotlightBooks.length <= 1 || isPaused) return;

        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % spotlightBooks.length);
        }, 4500);

        return () => clearInterval(timer);
    }, [spotlightBooks.length, isPaused]);

    const handlePrevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + spotlightBooks.length) % spotlightBooks.length);
    };

    const handleNextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % spotlightBooks.length);
    };

    const handleSearch = (keyword: string) => {
        navigate(keyword ? `/books?keyword=${encodeURIComponent(keyword)}` : '/books');
    };

    const activeBook = spotlightBooks[currentSlide];

    return (
        <div className="reader-home-page">
            {/* HERO BANNER CÁ NHÂN HÓA CHO ĐỘC GIẢ */}
            <section className="rh-hero-banner">
                {/* Cột trái: Chào mừng + Tìm kiếm + CTA */}
                <div className="rh-hero-left">
                    <span className="rh-welcome-badge">
                        <FontAwesomeIcon icon={faWandMagicSparkles} />
                        <span>Không gian đọc của {displayName}</span>
                    </span>

                    <h1 className="rh-hero-title">
                        Chào mừng trở lại,
                        <span>hôm nay bạn muốn đọc gì?</span>
                    </h1>

                    <p className="rh-hero-desc">
                        Khám phá kho đầu sách phong phú, đặt lịch mượn trực tuyến nhanh chóng và theo dõi hạn trả sách của bạn ngay tại một nơi.
                    </p>

                    <div className="rh-search-wrapper">
                        <BookSearchBar initialKeyword="" onSubmit={handleSearch} />
                    </div>

                    <div className="rh-cta-group">
                        <Link to="/books" className="rh-btn-primary">
                            <FontAwesomeIcon icon={faBookOpen} />
                            <span>Khám phá kho sách</span>
                        </Link>

                        <Link to="/my-orders" className="rh-btn-secondary">
                            <FontAwesomeIcon icon={faClipboardList} />
                            <span>Đơn mượn của tôi</span>
                        </Link>
                    </div>

                    <div className="rh-perks-row">
                        <span>
                            <FontAwesomeIcon icon={faCircleCheck} /> Đặt mượn 24/7
                        </span>
                        <span>
                            <FontAwesomeIcon icon={faCircleCheck} /> Theo dõi hạn trả tự động
                        </span>
                        <span>
                            <FontAwesomeIcon icon={faCircleCheck} /> Đổi sách linh hoạt
                        </span>
                    </div>
                </div>

                {/* Cột phải: Banner Slider Sách Nổi Bật */}
                <div
                    className="rh-hero-right"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                >
                    <div className="rh-spotlight-card">
                        {/* Thanh trên cùng của Banner */}
                        <div className="rh-spotlight-top">
                            <span className="rh-spotlight-tag">
                                {SLIDE_BADGES[currentSlide % SLIDE_BADGES.length]}
                            </span>

                            {spotlightBooks.length > 1 && (
                                <div className="rh-slider-controls">
                                    <button
                                        type="button"
                                        onClick={handlePrevSlide}
                                        className="rh-slider-arrow"
                                        aria-label="Sách trước"
                                    >
                                        <FontAwesomeIcon icon={faChevronLeft} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleNextSlide}
                                        className="rh-slider-arrow"
                                        aria-label="Sách tiếp theo"
                                    >
                                        <FontAwesomeIcon icon={faChevronRight} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Nội dung Slide động */}
                        {activeBook ? (
                            <div key={activeBook.id} className="rh-spotlight-body">
                                <div className="rh-book-stage">
                                    <div className="rh-book-glow" />
                                    <img
                                        src={
                                            (activeBook as { imageUrl?: string }).imageUrl ||
                                            FALLBACK_COVERS[currentSlide % FALLBACK_COVERS.length]
                                        }
                                        alt={activeBook.title}
                                        className="rh-spotlight-cover"
                                        onError={(e) => {
                                            e.currentTarget.src =
                                                FALLBACK_COVERS[currentSlide % FALLBACK_COVERS.length];
                                        }}
                                    />
                                    <span
                                        className={`rh-stock-pill ${
                                            activeBook.quantity > 0 ? 'in-stock' : 'out-stock'
                                        }`}
                                    >
                                        {activeBook.quantity > 0
                                            ? `Còn ${activeBook.quantity} cuốn`
                                            : 'Tạm hết sách'}
                                    </span>
                                </div>

                                <div className="rh-spotlight-info">
                                    <span className="rh-book-category">
                                        {activeBook.categoryName || 'Sách chọn lọc'}
                                    </span>
                                    <h3 className="rh-book-title" title={activeBook.title}>
                                        {activeBook.title}
                                    </h3>
                                    <p className="rh-book-author">Tác giả: {activeBook.author}</p>

                                    <Link
                                        to={`/books/${activeBook.id}`}
                                        className="rh-spotlight-cta"
                                    >
                                        <span>Xem chi tiết & Mượn ngay</span>
                                        <FontAwesomeIcon icon={faArrowRight} />
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            /* Slide dự phòng khi đang tải hoặc kho chưa có sách */
                            <div className="rh-spotlight-body">
                                <div className="rh-book-stage">
                                    <div className="rh-book-glow" />
                                    <img
                                        src={FALLBACK_COVERS[0]}
                                        alt="NQV Library Collection"
                                        className="rh-spotlight-cover"
                                    />
                                </div>
                                <div className="rh-spotlight-info">
                                    <span className="rh-book-category">BỘ SƯU TẬP MỚI</span>
                                    <h3 className="rh-book-title">
                                        Khám phá hàng trăm đầu sách chọn lọc tại NQV Library
                                    </h3>
                                    <p className="rh-book-author">
                                        Đặt mượn nhanh chóng, giao nhận thuận tiện
                                    </p>
                                    <Link to="/books" className="rh-spotlight-cta">
                                        <span>Khám phá ngay</span>
                                        <FontAwesomeIcon icon={faArrowRight} />
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* Dấu chấm chuyển trang (Dots Indicator) */}
                        {spotlightBooks.length > 1 && (
                            <div className="rh-slider-dots">
                                {spotlightBooks.map((item, idx) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setCurrentSlide(idx)}
                                        className={`rh-dot ${idx === currentSlide ? 'active' : ''}`}
                                        aria-label={`Chuyển tới sách ${idx + 1}`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* KHU VỰC SÁCH GỢI Ý */}
            <section className="rh-featured-section">
                <div className="rh-section-header">
                    <div>
                        <span className="rh-eyebrow">Gợi ý dành cho bạn</span>
                        <h2>Sách nổi bật trong thư viện</h2>
                    </div>
                    <Link to="/books" className="rh-view-all-link">
                        <span>Xem tất cả sách</span>
                        <FontAwesomeIcon icon={faArrowRight} />
                    </Link>
                </div>

                {loading ? (
                    <div className="rh-loading-box">Đang tải danh sách sách gợi ý...</div>
                ) : (
                    <div className="books-grid">
                        {books.map((book) => (
                            <BookCard key={book.id} book={book} />
                        ))}
                    </div>
                )}
            </section>

            {/* BOTTOM CTA DÀNH CHO READER */}
            <section className="rh-bottom-cta">
                <div>
                    <span className="rh-eyebrow">Quản lý mượn trả</span>
                    <h2>Kiểm tra lịch sử và hạn trả sách của bạn</h2>
                    <p>
                        Theo dõi chi tiết các đơn đang chờ duyệt, sách đang mượn hoặc lịch sử đã trả tại mục Đơn mượn.
                    </p>
                </div>

                <Link to="/my-orders" className="rh-btn-primary">
                    <span>Xem đơn mượn của tôi</span>
                    <FontAwesomeIcon icon={faArrowRight} />
                </Link>
            </section>
        </div>
    );
}