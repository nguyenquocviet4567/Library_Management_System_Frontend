import { useState } from 'react';
import type { FormEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import './BookSearchBar.css'; 

interface BookSearchBarProps {
    initialKeyword?: string;
    onSubmit: (keyword: string) => void;
}

export default function BookSearchBar({
    initialKeyword = '',
    onSubmit,
}: BookSearchBarProps) {
    const [keyword, setKeyword] = useState(initialKeyword);

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit(keyword.trim());
    };

    return (
        <div className="search-card">
            <form onSubmit={handleSubmit} className="search-form">
                <div className="search-input-wrapper">
                    <FontAwesomeIcon
                        icon={faMagnifyingGlass}
                        className="search-icon"
                    />

                    <input
                        type="text"
                        placeholder="Tìm theo tên sách hoặc tác giả..."
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        className="search-input"
                        aria-label="Tìm kiếm sách"
                    />

                    {keyword && (
                        <button
                            type="button"
                            className="search-clear"
                            onClick={() => setKeyword('')}
                            aria-label="Xóa từ khóa"
                        >
                            ×
                        </button>
                    )}
                </div>

                <button type="submit" className="search-button">
                    Tìm kiếm
                </button>
            </form>
        </div>
    );
}
