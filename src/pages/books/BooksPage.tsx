import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBookOpen,
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";

import { bookService } from "../../services/bookService";
import type { BookSummary } from "../../services/bookService";
import BookCard from "../../components/books/BookCard";
import BookSearchBar from "../../components/books/BookSearchBar";
import { getErrorMessage } from "../../utils/getErrorMessage";
import "./BooksPage.css";

const PAGE_SIZE = 9;

type PageItem = number | "ellipsis-left" | "ellipsis-right";

// Tạo dãy số trang rút gọn: 1 ... 4 5 6 ... 20
function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  if (current <= 3) {
    return [1, 2, 3, 4, "ellipsis-right", total];
  }

  if (current >= total - 2) {
    return [1, "ellipsis-left", total - 3, total - 2, total - 1, total];
  }

  return [
    1,
    "ellipsis-left",
    current - 1,
    current,
    current + 1,
    "ellipsis-right",
    total,
  ];
}

// Từ khóa và số trang nằm trên URL: /books?keyword=lean&page=2
function buildParams(keyword: string, page: number): URLSearchParams {
  const params = new URLSearchParams();

  if (keyword) params.set("keyword", keyword);
  if (page > 1) params.set("page", String(page));

  return params;
}

export default function BooksPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const keyword = (searchParams.get("keyword") ?? "").trim();
  const rawPage = Number(searchParams.get("page"));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [books, setBooks] = useState<BookSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let ignore = false;

    const loadBooks = async () => {
      setLoading(true);
      setHasError(false);

      try {
        const data = await bookService.getAllBooks(
          keyword,
          undefined,
          page,
          PAGE_SIZE,
        );

        if (!ignore) {
          setBooks(data.items || []);
          setTotalPages(Math.max(1, data.totalPages || 1));
        }
      } catch (error) {
        if (!ignore) {
          console.error("Lỗi tải danh sách sách:", error);
          setBooks([]);
          setTotalPages(1);
          setHasError(true);
          toast.error(
            getErrorMessage(error, "Không thể tải danh sách sách."),
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadBooks();

    return () => {
      ignore = true;
    };
  }, [keyword, page]);

  // URL ghi số trang vượt quá tổng số trang: đưa về trang cuối
  useEffect(() => {
    if (!loading && !hasError && page > totalPages) {
      setSearchParams(buildParams(keyword, totalPages), { replace: true });
    }
  }, [loading, hasError, page, totalPages, keyword, setSearchParams]);

  const handleSearch = (newKeyword: string) => {
    if (newKeyword === keyword && page === 1) return;

    setSearchParams(buildParams(newKeyword, 1));
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;

    setSearchParams(buildParams(keyword, newPage));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <main className="catalog-page">
      <section className="catalog-section">
        <div className="catalog-heading">
          <div>
            <span className="catalog-eyebrow">KHO TÀNG TRI THỨC</span>

            <h2>Danh sách sách</h2>

            <p>Tìm cuốn sách tiếp theo sẽ truyền cảm hứng cho bạn.</p>
          </div>

          <Link to="/how-to-rent" className="catalog-guide-link">
            Hướng dẫn thuê sách
            <FontAwesomeIcon icon={faArrowRight} />
          </Link>
        </div>

        {/* key đổi theo từ khóa trên URL để ô nhập tự cập nhật khi bấm Back/Forward */}
        <BookSearchBar
          key={keyword}
          initialKeyword={keyword}
          onSubmit={handleSearch}
        />

        {loading ? (
          <div className="catalog-status">
            <span className="catalog-spinner" />
            <h3>Đang tìm những cuốn sách dành cho bạn...</h3>
            <p>Vui lòng chờ trong giây lát.</p>
          </div>
        ) : hasError ? (
          <div className="catalog-status catalog-empty">
            <span className="empty-book-icon">
              <FontAwesomeIcon icon={faBookOpen} />
            </span>

            <h3>Không thể tải danh sách sách</h3>

            <p>Vui lòng kiểm tra kết nối và thử lại.</p>

            <button
              type="button"
              className="search-button"
              onClick={() => window.location.reload()}
            >
              Tải lại trang
            </button>
          </div>
        ) : books.length === 0 ? (
          <div className="catalog-status catalog-empty">
            <span className="empty-book-icon">
              <FontAwesomeIcon icon={faBookOpen} />
            </span>

            <h3>Chưa tìm thấy sách phù hợp</h3>

            <p>Hãy thử từ khóa khác hoặc xem toàn bộ danh mục sách.</p>

            <button
              type="button"
              className="search-button"
              onClick={handleResetFilters}
            >
              Xem tất cả sách
            </button>
          </div>
        ) : (
          <>
            <div className="catalog-result-heading">
              <p>
                {keyword ? `Kết quả tìm kiếm cho "${keyword}"` : "Tất cả sách"}
              </p>

              <span>
                Trang {page}/{totalPages}
              </span>
            </div>

            <div className="books-grid">
              {books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                className="pagination"
                aria-label="Phân trang danh sách sách"
              >
                <button
                  type="button"
                  className="page-btn page-arrow"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  aria-label="Trang trước"
                >
                  <FontAwesomeIcon icon={faChevronLeft} />
                </button>

                {getPageItems(page, totalPages).map((item) =>
                  typeof item === "number" ? (
                    <button
                      type="button"
                      key={item}
                      onClick={() => handlePageChange(item)}
                      className={`page-btn ${page === item ? "active" : ""}`}
                      aria-current={page === item ? "page" : undefined}
                    >
                      {item}
                    </button>
                  ) : (
                    <span
                      key={item}
                      className="page-ellipsis"
                      aria-hidden="true"
                    >
                      …
                    </span>
                  ),
                )}

                <button
                  type="button"
                  className="page-btn page-arrow"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  aria-label="Trang sau"
                >
                  <FontAwesomeIcon icon={faChevronRight} />
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
}