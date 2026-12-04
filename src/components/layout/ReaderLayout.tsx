import { Outlet } from 'react-router-dom';

import Header from './Header';
import Footer from './Footer';
import './ReaderLayout.css';

export default function ReaderLayout() {
    return (
        <div className="ob-layout-wrapper">
            {/* Header hiển thị cố định trên mọi trang */}
            <Header />

            {/* Nội dung thay đổi của từng trang (Outlet) */}
            <main className="ob-layout-main">
                <Outlet />
            </main>

            {/* Footer hiển thị cố định ở chân trang */}
            <Footer />
        </div>
    );
}