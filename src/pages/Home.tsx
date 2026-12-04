import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBookOpen,
  faTruckFast,
  faRotate,
  faClock,
  faCircleCheck,
  faGift,
} from "@fortawesome/free-solid-svg-icons";

import { bookService } from "../services/bookService";
import type { BookSummary } from "../services/bookService";
import BookCard from "../components/books/BookCard";
import BookSearchBar from "../components/books/BookSearchBar";
import "../styles/catalog.css";
import "./Home.css";

// Trang chủ chỉ hiển thị một số sách gợi ý. Danh sách đầy đủ nằm ở /books
const FEATURED_BOOKS_COUNT = 6;

export default function Home() {
  const navigate = useNavigate();

  const [books, setBooks] = useState<BookSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let ignore = false;

    const loadFeaturedBooks = async () => {
      try {
        const data = await bookService.getAllBooks(
          "",
          undefined,
          1,
          FEATURED_BOOKS_COUNT,
        );

        if (!ignore) {
          setBooks(data.items || []);
        }
      } catch (error) {
        if (!ignore) {
          console.error("Lỗi tải sách gợi ý:", error);
          setBooks([]);
          setHasError(true);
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

  // Tìm kiếm ở trang chủ: chuyển sang trang danh sách kèm từ khóa
  const handleSearch = (keyword: string) => {
    navigate(
      keyword ? `/books?keyword=${encodeURIComponent(keyword)}` : "/books",
    );
  };

  return (
    <main className="catalog-page">
      {/* HERO BANNER */}
      <section className="ob-hero-banner">
        <div className="ob-hero-left">
          <span className="ob-badge-discount">
            <FontAwesomeIcon icon={faGift} />
            <span>Ưu đãi thành viên mới</span>
          </span>

          <h1 className="ob-hero-title">
            Một thế giới sách hay,
            <span> giao tận cửa nhà bạn.</span>
          </h1>

          <p className="ob-hero-subtitle">
            Đọc sách theo cách của bạn. Đổi sách khi muốn khám phá điều mới.
          </p>

          <p className="ob-hero-desc">
            Khám phá những cuốn sách yêu thích, lựa chọn sách muốn đọc và tìm
            hiểu quy trình thuê sách tại OpenBoox. Hành trình tri thức bắt đầu
            từ một cuốn sách.
          </p>

          <div className="ob-hero-cta-group">
            <Link to="/books" className="ob-btn-primary">
              Khám phá sách
              <FontAwesomeIcon icon={faArrowRight} />
            </Link>

            <Link to="/how-to-rent" className="ob-btn-secondary">
              Cách thuê sách
            </Link>
          </div>

          <div className="ob-hero-checkmarks">
            <span>
              <FontAwesomeIcon icon={faCircleCheck} />
              Dễ dàng tìm sách
            </span>
            <span>
              <FontAwesomeIcon icon={faCircleCheck} />
              Quản lý đơn mượn
            </span>
            <span>
              <FontAwesomeIcon icon={faCircleCheck} />
              Khám phá tri thức
            </span>
          </div>
        </div>

        <div className="ob-hero-right">
          <img
            src="https://images.unsplash.com/photo-1512820790803-83ca734da794?w=900&auto=format&fit=crop"
            alt="Không gian đọc sách OpenBoox"
            className="ob-hero-img"
          />
        </div>
      </section>

      {/* BENEFITS */}
      <section className="ob-benefits">
        <article className="ob-benefit-item">
          <span className="ob-benefit-icon">
            <FontAwesomeIcon icon={faBookOpen} />
          </span>
          <div>
            <h3>Khám phá sách</h3>
            <p>Tìm kiếm sách theo nhu cầu</p>
          </div>
        </article>

        <article className="ob-benefit-item">
          <span className="ob-benefit-icon">
            <FontAwesomeIcon icon={faTruckFast} />
          </span>
          <div>
            <h3>Thuê sách tiện lợi</h3>
            <p>Tìm hiểu quy trình thuê sách</p>
          </div>
        </article>

        <article className="ob-benefit-item">
          <span className="ob-benefit-icon">
            <FontAwesomeIcon icon={faRotate} />
          </span>
          <div>
            <h3>Đọc và đổi sách</h3>
            <p>Mở rộng trải nghiệm đọc</p>
          </div>
        </article>

        <article className="ob-benefit-item">
          <span className="ob-benefit-icon">
            <FontAwesomeIcon icon={faClock} />
          </span>
          <div>
            <h3>Theo dõi đơn mượn</h3>
            <p>Quản lý sách đã mượn</p>
          </div>
        </article>
      </section>

      {/* SÁCH GỢI Ý + TÌM KIẾM */}
      <section id="book-catalog" className="catalog-section">
        <div className="catalog-heading">
          <div>
            <span className="catalog-eyebrow">KHO TÀNG TRI THỨC</span>

            <h2>Khám phá sách</h2>

            <p>Tìm cuốn sách tiếp theo sẽ truyền cảm hứng cho bạn.</p>
          </div>

          <Link to="/books" className="catalog-guide-link">
            Xem tất cả sách
            <FontAwesomeIcon icon={faArrowRight} />
          </Link>
        </div>

        <BookSearchBar onSubmit={handleSearch} />

        {loading ? (
          <div className="catalog-status">
            <span className="catalog-spinner" />
            <h3>Đang tìm những cuốn sách dành cho bạn...</h3>
            <p>Vui lòng chờ trong giây lát.</p>
          </div>
        ) : hasError || books.length === 0 ? (
          <div className="catalog-status catalog-empty">
            <span className="empty-book-icon">
              <FontAwesomeIcon icon={faBookOpen} />
            </span>

            <h3>
              {hasError
                ? "Không thể tải sách lúc này"
                : "Thư viện chưa có sách nào"}
            </h3>

            <p>
              {hasError
                ? "Vui lòng thử lại sau hoặc xem danh sách sách."
                : "Vui lòng quay lại sau."}
            </p>
          </div>
        ) : (
          <>
            <div className="catalog-result-heading">
              <p>Sách dành cho bạn</p>
            </div>

            <div className="books-grid">
              {books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: 28,
              }}
            >
              <Link to="/books" className="ob-btn-primary">
                Xem tất cả sách
                <FontAwesomeIcon icon={faArrowRight} />
              </Link>
            </div>
          </>
        )}
      </section>

      {/* BOTTOM GUIDE CTA */}
      <section className="ob-catalog-cta">
        <div>
          <span className="catalog-eyebrow">BẮT ĐẦU HÀNH TRÌNH</span>
          <h2>Bạn đã sẵn sàng khám phá thế giới sách?</h2>
          <p>
            Tìm hiểu cách tạo tài khoản và sử dụng OpenBoox để bắt đầu hành
            trình đọc của bạn.
          </p>
        </div>

        <Link to="/how-to-rent" className="ob-btn-primary">
          Xem hướng dẫn
          <FontAwesomeIcon icon={faArrowRight} />
        </Link>
      </section>
    </main>
  );
}
