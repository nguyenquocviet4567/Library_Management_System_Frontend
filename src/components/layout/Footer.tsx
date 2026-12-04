import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faTruck,
    faCreditCard,
    faBookOpen,
    faStore,
    faWallet,
    faHeart,
} from '@fortawesome/free-solid-svg-icons';

export default function Footer() {
    return (
        <footer className="ob-footer">
            {/* Partner Logos Banner */}
            <div className="ob-partners-section">
                <div className="ob-container">
                    <p className="ob-partners-title">
                        ĐỐI TÁC ĐỒNG HÀNH CÙNG NQV Library
                    </p>

                    <div className="ob-partners-logos">
                        <span className="ob-partner fahasa">
                            <FontAwesomeIcon icon={faBookOpen} />
                            <span>FAHASA</span>
                        </span>

                        <span className="ob-partner tiki">
                            <FontAwesomeIcon icon={faStore} />
                            <span>TIKI</span>
                        </span>

                        <span className="ob-partner viettelpost">
                            <FontAwesomeIcon
                                icon={faTruck}
                                fade
                                style={{ color: 'rgb(252, 164, 116)' }}
                            />
                            <span>ViettelPost</span>
                        </span>

                        <span className="ob-partner vnpay">
                            <FontAwesomeIcon
                                icon={faCreditCard}
                                beat
                                style={{ color: 'rgb(116, 192, 252)' }}
                            />
                            <span>VNPAY</span>
                        </span>

                        <span className="ob-partner momo">
                            <FontAwesomeIcon
                                icon={faWallet}
                                style={{ color: '#A50064' }}
                            />
                            <span>MoMo</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Footer Links */}
            <div className="ob-container ob-footer-main">
                {/* Column 1: Info & Support */}
                <div className="ob-footer-col ob-col-brand">
                    <div className="ob-logo">
                        <span className="ob-logo-icon">📖</span>
                        <span className="ob-logo-text">
                            NQV<span>Library</span>
                        </span>
                    </div>

                    <p className="ob-footer-desc">
                        Thuê sách giấy giao tận cửa. Đọc xong là đổi,
                        miễn phí hai chiều, không phí trễ hạn khi còn gói.
                    </p>

                    <div className="ob-support-box">
                        <p className="ob-support-title">Cần hỗ trợ?</p>

                        <button className="ob-btn-outline ob-support-btn">
                            ✉️ Gửi yêu cầu hỗ trợ
                        </button>

                        <p className="ob-support-info">
                            Trợ giúp / FAQ • support@NQVLibrary.vn
                        </p>

                        <p className="ob-support-time">
                            10:00 - 17:00, Thứ 2 đến Thứ 6
                        </p>
                    </div>
                </div>

                {/* Column 2: Dịch vụ */}
                <div className="ob-footer-col">
                    <h4>Dịch vụ</h4>
                    <ul>
                        <li><Link to="/">Cách hoạt động</Link></li>
                        <li><a href="#pricing">Bảng giá</a></li>
                        <li><Link to="/">Thể loại sách</Link></li>
                        <li><a href="#shipping">Khu vực giao hàng</a></li>
                    </ul>
                </div>

                {/* Column 3: Thành viên */}
                <div className="ob-footer-col">
                    <h4>Thành viên</h4>
                    <ul>
                        <li><Link to="/login">Đăng nhập</Link></li>
                        <li><Link to="/my-orders">Đơn mượn của tôi</Link></li>
                        <li><a href="#shelf">Kệ sách cá nhân</a></li>
                        <li>
                            <a href="#gift">
                                Quà tặng <span className="ob-tag-mini">Sắp có</span>
                            </a>
                        </li>
                    </ul>
                </div>

                {/* Column 4: Về OpenBoox */}
                <div className="ob-footer-col">
                    <h4>Về NQV Library</h4>
                    <ul>
                        <li><a href="#story">Câu chuyện thương hiệu</a></li>
                        <li><a href="#authors">Dành cho tác giả</a></li>
                        <li><a href="#publishers">Dành cho nhà xuất bản</a></li>
                        <li>
                            <a href="#careers">
                                Tuyển dụng <span className="ob-tag-mini">Sắp có</span>
                            </a>
                        </li>
                    </ul>
                </div>

                {/* Column 5: Cộng đồng */}
                <div className="ob-footer-col">
                    <h4>Cộng đồng</h4>
                    <ul>
                        <li>
                            <a href="#donate">
                                <FontAwesomeIcon icon={faHeart} className="ob-community-icon" />
                                Quyên góp sách
                            </a>
                        </li>
                        <li><a href="#ranking">Bảng xếp hạng</a></li>
                        <li><a href="#request">Yêu cầu sách mới</a></li>
                    </ul>
                </div>
            </div>

            {/* Bottom Copyright */}
            <div className="ob-footer-bottom">
                <div className="ob-container">
                    <p>
                        © 2026 NQV Library Management System. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
