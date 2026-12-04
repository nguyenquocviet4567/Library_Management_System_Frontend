import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faUserPlus,
    faRightToBracket,
    faMagnifyingGlass,
    faBookOpen,
    faClipboardCheck,
    faArrowRight,
    faCircleCheck,
    faLightbulb,
    faQuestionCircle,
    faHouse,
} from '@fortawesome/free-solid-svg-icons';

import './HowToRentBooksPage.css';

const steps = [
    {
        number: '01',
        title: 'Đăng ký tài khoản',
        description:
            'Tạo tài khoản để sử dụng các chức năng dành cho độc giả. Điền đầy đủ thông tin theo biểu mẫu đăng ký và hoàn thành các bước xác nhận nếu được yêu cầu.',
        icon: faUserPlus,
        linkText: 'Đăng ký ngay',
        link: '/register',
    },
    {
        number: '02',
        title: 'Đăng nhập hệ thống',
        description:
            'Sau khi đăng ký thành công, đăng nhập bằng tài khoản của bạn để truy cập các chức năng dành cho người đọc.',
        icon: faRightToBracket,
        linkText: 'Đến trang đăng nhập',
        link: '/login',
    },
    {
        number: '03',
        title: 'Tìm cuốn sách yêu thích',
        description:
            'Khám phá danh mục sách. Bạn có thể tìm theo tên sách hoặc tác giả, xem thể loại và kiểm tra số lượng sách hiện có.',
        icon: faMagnifyingGlass,
        linkText: 'Khám phá sách',
        link: '/books',
    },
    {
        number: '04',
        title: 'Xem thông tin chi tiết',
        description:
            'Chọn một cuốn sách để xem thông tin chi tiết. Hãy kiểm tra tình trạng còn sách trước khi tiếp tục.',
        icon: faBookOpen,
        linkText: 'Xem danh mục',
        link: '/books',
    },
    {
        number: '05',
        title: 'Gửi yêu cầu mượn sách',
        description:
            'Nếu sách còn và tài khoản của bạn đủ điều kiện, thực hiện thao tác mượn sách theo hướng dẫn trên trang chi tiết. Sau đó, kiểm tra đơn mượn để theo dõi trạng thái và thời hạn.',
        icon: faClipboardCheck,
        linkText: 'Xem đơn mượn',
        link: '/my-orders',
    },
];

export default function HowToRentBooksPage() {
    return (
        <main className="rent-guide-page">
            {/* HERO */}
            <section className="rent-guide-hero">
                <div className="rent-guide-breadcrumb">
                    <Link to="/">
                        <FontAwesomeIcon icon={faHouse} />
                        Trang chủ
                    </Link>

                    <span>/</span>

                    <span>Hướng dẫn thuê sách</span>
                </div>

                <div className="rent-guide-hero-content">
                    <span className="rent-guide-eyebrow">
                        OPENBOOX READER GUIDE
                    </span>

                    <h1>
                        Thuê sách dễ dàng,
                        <span> bắt đầu từ đây.</span>
                    </h1>

                    <p>
                        Chỉ với vài bước đơn giản, bạn có thể khám phá kho
                        sách, tìm cuốn sách yêu thích và tìm hiểu cách sử dụng
                        các chức năng mượn sách trên OpenBoox.
                    </p>

                    <div className="rent-guide-hero-actions">
                        <Link to="/register" className="rent-guide-primary">
                            <FontAwesomeIcon icon={faUserPlus} />
                            Tạo tài khoản
                            <FontAwesomeIcon icon={faArrowRight} />
                        </Link>

                        <Link to="/books" className="rent-guide-secondary">
                            Khám phá danh mục sách
                        </Link>
                    </div>

                    <div className="rent-guide-trust">
                        <span>
                            <FontAwesomeIcon icon={faCircleCheck} />
                            Hướng dẫn từng bước
                        </span>

                        <span>
                            <FontAwesomeIcon icon={faCircleCheck} />
                            Dễ dàng theo dõi
                        </span>
                    </div>
                </div>

                <div className="rent-guide-hero-illustration">
                    <div className="rent-guide-book-circle">
                        <FontAwesomeIcon icon={faBookOpen} />
                    </div>

                    <div className="rent-guide-float-card guide-card-top">
                        <FontAwesomeIcon icon={faUserPlus} />
                        <span>Tạo tài khoản</span>
                    </div>

                    <div className="rent-guide-float-card guide-card-bottom">
                        <FontAwesomeIcon icon={faCircleCheck} />
                        <span>Sẵn sàng khám phá</span>
                    </div>
                </div>
            </section>

            {/* INTRO */}
            <section className="rent-guide-intro">
                <span className="rent-guide-eyebrow">
                    BẮT ĐẦU HÀNH TRÌNH
                </span>

                <h2>5 bước để bắt đầu</h2>

                <p>
                    Làm theo hướng dẫn dưới đây để biết cách sử dụng OpenBoox
                    từ khi tạo tài khoản đến khi theo dõi đơn mượn sách.
                </p>
            </section>

            {/* STEPS */}
            <section className="rent-guide-steps">
                {steps.map((step, index) => (
                    <article className="rent-guide-step" key={step.number}>
                        <div className="rent-guide-step-visual">
                            <div className="rent-guide-step-icon">
                                <FontAwesomeIcon icon={step.icon} />
                            </div>

                            {index !== steps.length - 1 && (
                                <div className="rent-guide-step-line" />
                            )}
                        </div>

                        <div className="rent-guide-step-content">
                            <span className="rent-guide-step-number">
                                BƯỚC {step.number}
                            </span>

                            <h3>{step.title}</h3>

                            <p>{step.description}</p>

                            <Link
                                to={step.link}
                                className="rent-guide-step-link"
                            >
                                {step.linkText}
                                <FontAwesomeIcon icon={faArrowRight} />
                            </Link>
                        </div>
                    </article>
                ))}
            </section>

            {/* NOTE */}
            <section className="rent-guide-note">
                <div className="rent-guide-note-icon">
                    <FontAwesomeIcon icon={faLightbulb} />
                </div>

                <div>
                    <h3>Một vài lưu ý dành cho bạn</h3>

                    <ul>
                        <li>
                            Hãy sử dụng thông tin chính xác khi đăng ký tài
                            khoản.
                        </li>

                        <li>
                            Kiểm tra số lượng sách còn lại trước khi gửi yêu
                            cầu mượn.
                        </li>

                        <li>
                            Theo dõi trạng thái đơn mượn và thời hạn trả sách
                            trong khu vực quản lý đơn mượn nếu hệ thống cung
                            cấp thông tin này.
                        </li>
                    </ul>
                </div>
            </section>

            {/* FAQ */}
            <section className="rent-guide-faq">
                <div className="rent-guide-faq-heading">
                    <span className="rent-guide-eyebrow">
                        CẦN BIẾT THÊM?
                    </span>

                    <h2>Câu hỏi thường gặp</h2>
                </div>

                <div className="rent-guide-faq-grid">
                    <article className="rent-guide-faq-card">
                        <FontAwesomeIcon icon={faQuestionCircle} />

                        <h3>Tôi cần làm gì để mượn sách?</h3>

                        <p>
                            Hãy đăng ký tài khoản, đăng nhập, tìm sách và làm
                            theo hướng dẫn mượn sách được hiển thị trên hệ
                            thống.
                        </p>
                    </article>

                    <article className="rent-guide-faq-card">
                        <FontAwesomeIcon icon={faBookOpen} />

                        <h3>Nếu sách đã hết thì sao?</h3>

                        <p>
                            Bạn có thể tìm một cuốn sách khác đang có sẵn
                            trong danh mục.
                        </p>
                    </article>

                    <article className="rent-guide-faq-card">
                        <FontAwesomeIcon icon={faClipboardCheck} />

                        <h3>Làm sao theo dõi đơn mượn?</h3>

                        <p>
                            Truy cập mục đơn mượn của tôi sau khi đăng nhập
                            để xem thông tin mà hệ thống cung cấp.
                        </p>
                    </article>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="rent-guide-final-cta">
                <div>
                    <span>TRI THỨC ĐANG CHỜ BẠN</span>

                    <h2>Bắt đầu với cuốn sách đầu tiên của bạn.</h2>

                    <p>
                        Tạo tài khoản và khám phá danh mục sách ngay hôm nay.
                    </p>
                </div>

                <div className="rent-guide-final-actions">
                    <Link to="/register" className="rent-guide-primary">
                        Đăng ký tài khoản
                        <FontAwesomeIcon icon={faArrowRight} />
                    </Link>

                    <Link to="/books" className="rent-guide-back">
                        Quay lại danh mục
                    </Link>
                </div>
            </section>
        </main>
    );
}