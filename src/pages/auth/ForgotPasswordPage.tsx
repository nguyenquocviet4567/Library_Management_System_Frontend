import {
    useEffect,
    useRef,
    useState,
    type ClipboardEvent,
    type FormEvent,
    type KeyboardEvent,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    Lock,
    Mail,
    RefreshCw,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { authService } from '../../services/authService';
import { getErrorMessage } from '../../utils/getErrorMessage';
import libraryLogo from '../../assets/nqv_library_logo_v4.png';
import './ForgotPasswordPage.css';

type Step = 'EMAIL' | 'OTP' | 'RESET';

const OTP_LENGTH = 6;
const OTP_EXPIRE_SECONDS = 5 * 60; // 5 phút khớp với LocalDateTime.now().plusMinutes(5) ở Backend

export default function ForgotPasswordPage() {
    const navigate = useNavigate();

    const [step, setStep] = useState<Step>('EMAIL');
    const [email, setEmail] = useState('');
    const [otpDigits, setOtpDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [secondsLeft, setSecondsLeft] = useState(OTP_EXPIRE_SECONDS);

    const otpInputsRef = useRef<Array<HTMLInputElement | null>>([]);

    // Đếm ngược 5 phút khi ở bước nhập OTP
    useEffect(() => {
        if (step !== 'OTP' || secondsLeft <= 0) return;

        const timer = window.setInterval(() => {
            setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => window.clearInterval(timer);
    }, [step, secondsLeft]);

    // Tự động focus vào ô OTP đầu tiên khi chuyển sang bước OTP
    useEffect(() => {
        if (step === 'OTP') {
            otpInputsRef.current[0]?.focus();
        }
    }, [step]);

    const formatCountdown = (totalSeconds: number): string => {
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    const otpCode = otpDigits.join('');

    // BƯỚC 1: Gửi Email nhận mã OTP
    const handleSendOtp = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');
        setLoading(true);

        try {
            const cleanEmail = email.trim();
            const message = await authService.forgotPassword({ email: cleanEmail });
            setEmail(cleanEmail);
            setOtpDigits(Array(OTP_LENGTH).fill(''));
            setSecondsLeft(OTP_EXPIRE_SECONDS);
            setSuccessMsg(message);
            setStep('OTP');
        } catch (err: unknown) {
            setErrorMsg(
                getErrorMessage(err, 'Không thể gửi mã OTP. Vui lòng kiểm tra lại địa chỉ email.')
            );
        } finally {
            setLoading(false);
        }
    };

    // Gửi lại mã OTP
    const handleResendOtp = async () => {
        if (resending || loading) return;
        setErrorMsg('');
        setSuccessMsg('');
        setResending(true);

        try {
            const message = await authService.forgotPassword({ email: email.trim() });
            setOtpDigits(Array(OTP_LENGTH).fill(''));
            setSecondsLeft(OTP_EXPIRE_SECONDS);
            setSuccessMsg(message || 'Đã gửi lại mã OTP mới tới email của bạn.');
            otpInputsRef.current[0]?.focus();
        } catch (err: unknown) {
            setErrorMsg(getErrorMessage(err, 'Gửi lại mã OTP thất bại. Vui lòng thử lại.'));
        } finally {
            setResending(false);
        }
    };

    // Xử lý nhập từng ô OTP
    const handleOtpChange = (index: number, rawValue: string) => {
        const digit = rawValue.replace(/\D/g, '').slice(-1);
        const updated = [...otpDigits];
        updated[index] = digit;
        setOtpDigits(updated);

        if (digit && index < OTP_LENGTH - 1) {
            otpInputsRef.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
            otpInputsRef.current[index - 1]?.focus();
        }
        if (e.key === 'ArrowLeft' && index > 0) {
            otpInputsRef.current[index - 1]?.focus();
        }
        if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
            otpInputsRef.current[index + 1]?.focus();
        }
    };

    // Hỗ trợ dán (Paste) 6 chữ số OTP cùng lúc
    const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
        if (!pasted) return;

        const updated = Array(OTP_LENGTH).fill('');
        pasted.split('').forEach((char, idx) => {
            updated[idx] = char;
        });
        setOtpDigits(updated);

        const nextFocusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
        otpInputsRef.current[nextFocusIndex]?.focus();
    };

    // BƯỚC 2: Xác thực mã OTP
    const handleVerifyOtp = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (otpCode.length !== OTP_LENGTH) {
            setErrorMsg('Vui lòng nhập đầy đủ 6 chữ số OTP.');
            return;
        }

        if (secondsLeft <= 0) {
            setErrorMsg('Mã OTP đã hết hạn. Vui lòng bấm "Gửi lại mã OTP".');
            return;
        }

        setLoading(true);
        try {
            const message = await authService.verifyOtp({
                email: email.trim(),
                otpCode,
            });
            setSuccessMsg(message);
            setStep('RESET');
        } catch (err: unknown) {
            setErrorMsg(
                getErrorMessage(err, 'Mã OTP không chính xác hoặc đã hết hạn.')
            );
        } finally {
            setLoading(false);
        }
    };

    // BƯỚC 3: Đặt mật khẩu mới
    const handleResetPassword = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMsg('');
        setSuccessMsg('');

        if (newPassword.length < 8) {
            setErrorMsg('Mật khẩu mới phải có ít nhất 8 ký tự.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setErrorMsg('Mật khẩu xác nhận không khớp với mật khẩu mới.');
            return;
        }

        setLoading(true);
        try {
            const message = await authService.resetPassword({
                email: email.trim(),
                otpCode,
                newPassword,
                confirmPassword,
            });

            setSuccessMsg(`${message}. Đang chuyển hướng về trang đăng nhập...`);
            window.setTimeout(() => {
                navigate('/login', { replace: true });
            }, 1600);
        } catch (err: unknown) {
            setErrorMsg(
                getErrorMessage(err, 'Đặt lại mật khẩu thất bại. Vui lòng thử lại.')
            );
            setLoading(false);
        }
    };

    return (
        <div className="forgot-page">
            <div className="forgot-orb forgot-orb-1" aria-hidden="true" />
            <div className="forgot-orb forgot-orb-2" aria-hidden="true" />

            <div className="forgot-container">
                {/* CỘT TRÁI: THÔNG TIN QUY TRÌNH KHÔI PHỤC */}
                <aside className="forgot-showcase">
                    <div>
                        <Link to="/" className="forgot-brand">
                            <div className="forgot-logo-box">
                                <img src={libraryLogo} alt="NQV Library Logo" />
                            </div>
                            <span className="forgot-brand-name">
                                NQV <span>Library</span>
                            </span>
                        </Link>
                    </div>

                    <div className="forgot-showcase-middle">
                        <div className="forgot-pill">
                            <Sparkles size={14} />
                            <span>KHÔI PHỤC TÀI KHOẢN</span>
                        </div>

                        <h1>
                            <span>Lấy lại quyền truy cập chỉ trong 3 bước.</span>
                        </h1>

                        <p>
                            Hệ thống bảo mật hai lớp qua email giúp bạn đặt lại mật khẩu an toàn và nhanh chóng.
                        </p>

                        {/* Thanh tiến trình trực quan 3 bước */}
                        <div className="forgot-stepper">
                            <div className={`stepper-item ${step === 'EMAIL' ? 'active' : 'done'}`}>
                                <div className="stepper-circle">
                                    {step === 'EMAIL' ? '1' : <CheckCircle2 size={16} />}
                                </div>
                                <div>
                                    <strong>Nhập Email đăng ký</strong>
                                    <span>Nhận mã xác thực 6 chữ số</span>
                                </div>
                            </div>

                            <div
                                className={`stepper-item ${
                                    step === 'OTP' ? 'active' : step === 'RESET' ? 'done' : ''
                                }`}
                            >
                                <div className="stepper-circle">
                                    {step === 'RESET' ? <CheckCircle2 size={16} /> : '2'}
                                </div>
                                <div>
                                    <strong>Xác thực mã OTP</strong>
                                    <span>Mã có hiệu lực trong 5 phút</span>
                                </div>
                            </div>

                            <div className={`stepper-item ${step === 'RESET' ? 'active' : ''}`}>
                                <div className="stepper-circle">3</div>
                                <div>
                                    <strong>Tạo mật khẩu mới</strong>
                                    <span>Tối thiểu 8 ký tự bảo mật</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="forgot-showcase-bottom">
                        <ShieldCheck size={16} />
                        <span>Bảo vệ thông tin độc giả tuyệt đối</span>
                    </div>
                </aside>

                {/* CỘT PHẢI: BIỂU MẪU THEO TỪNG BƯỚC */}
                <main className="forgot-form-pane">
                    <div className="forgot-form-box">
                        <Link to="/login" className="forgot-back-login">
                            <ArrowLeft size={16} />
                            <span>Quay lại đăng nhập</span>
                        </Link>

                        {/* Header thay đổi theo từng bước */}
                        <header className="forgot-header">
                            <span className="forgot-eyebrow">
                                {step === 'EMAIL' && 'BƯỚC 1 / 3 · XÁC MINH EMAIL'}
                                {step === 'OTP' && 'BƯỚC 2 / 3 · NHẬP MÃ OTP'}
                                {step === 'RESET' && 'BƯỚC 3 / 3 · MẬT KHẨU MỚI'}
                            </span>

                            <h2>
                                {step === 'EMAIL' && 'Quên mật khẩu?'}
                                {step === 'OTP' && 'Kiểm tra hộp thư của bạn'}
                                {step === 'RESET' && 'Đặt lại mật khẩu mới'}
                            </h2>

                            <p>
                                {step === 'EMAIL' &&
                                    'Nhập địa chỉ email liên kết với tài khoản để nhận mã OTP 6 số.'}
                                {step === 'OTP' && (
                                    <>
                                        Chúng tôi đã gửi mã xác thực 6 số tới{' '}
                                        <strong>{email}</strong>
                                    </>
                                )}
                                {step === 'RESET' &&
                                    'Mã OTP đã được xác thực. Vui lòng thiết lập mật khẩu mới cho tài khoản.'}
                            </p>
                        </header>

                        {/* Thông báo lỗi / thành công */}
                        {errorMsg && (
                            <div className="forgot-alert forgot-alert-error" role="alert">
                                <span>⚠️</span>
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        {successMsg && (
                            <div className="forgot-alert forgot-alert-success" role="status">
                                <span>✅</span>
                                <span>{successMsg}</span>
                            </div>
                        )}

                        {/* FORM BƯỚC 1: NHẬP EMAIL */}
                        {step === 'EMAIL' && (
                            <form className="forgot-form" onSubmit={handleSendOtp}>
                                <div className="forgot-field">
                                    <label htmlFor="forgot-email">Địa chỉ Email</label>
                                    <div className="forgot-input-group">
                                        <Mail className="forgot-field-icon" size={18} />
                                        <input
                                            id="forgot-email"
                                            type="email"
                                            placeholder="example@library.com"
                                            autoComplete="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            disabled={loading}
                                            required
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="forgot-submit-btn"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="forgot-spinner" />
                                            <span>Đang gửi mã OTP...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Gửi mã xác thực OTP</span>
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>
                            </form>
                        )}

                        {/* FORM BƯỚC 2: NHẬP & XÁC THỰC MÃ OTP 6 SỐ */}
                        {step === 'OTP' && (
                            <form className="forgot-form" onSubmit={handleVerifyOtp}>
                                <div className="otp-boxes-wrapper">
                                    {otpDigits.map((digit, idx) => (
                                        <input
                                            key={idx}
                                            ref={(el) => {
                                                otpInputsRef.current[idx] = el;
                                            }}
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={1}
                                            className={`otp-digit-input ${digit ? 'filled' : ''}`}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(idx, e.target.value)}
                                            onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                                            onPaste={handleOtpPaste}
                                            disabled={loading}
                                            aria-label={`Chữ số OTP thứ ${idx + 1}`}
                                        />
                                    ))}
                                </div>

                                <div className="otp-meta-bar">
                                    <span
                                        className={`otp-timer ${
                                            secondsLeft <= 60 ? 'expiring' : ''
                                        }`}
                                    >
                                        {secondsLeft > 0
                                            ? `Mã hết hạn sau: ${formatCountdown(secondsLeft)}`
                                            : 'Mã OTP đã hết hạn'}
                                    </span>

                                    <button
                                        type="button"
                                        className="otp-resend-btn"
                                        onClick={handleResendOtp}
                                        disabled={resending || loading}
                                    >
                                        <RefreshCw
                                            size={13}
                                            className={resending ? 'spin-fast' : ''}
                                        />
                                        <span>{resending ? 'Đang gửi...' : 'Gửi lại mã OTP'}</span>
                                    </button>
                                </div>

                                <button
                                    type="submit"
                                    className="forgot-submit-btn"
                                    disabled={loading || otpCode.length !== OTP_LENGTH}
                                >
                                    {loading ? (
                                        <>
                                            <span className="forgot-spinner" />
                                            <span>Đang kiểm tra OTP...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Xác thực mã OTP</span>
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    className="forgot-change-email-btn"
                                    onClick={() => {
                                        setErrorMsg('');
                                        setSuccessMsg('');
                                        setStep('EMAIL');
                                    }}
                                    disabled={loading}
                                >
                                    Đổi địa chỉ email khác
                                </button>
                            </form>
                        )}

                        {/* FORM BƯỚC 3: NHẬP MẬT KHẨU MỚI & XÁC NHẬN */}
                        {step === 'RESET' && (
                            <form className="forgot-form" onSubmit={handleResetPassword}>
                                <div className="forgot-field">
                                    <label htmlFor="new-password">Mật khẩu mới</label>
                                    <div className="forgot-input-group">
                                        <Lock className="forgot-field-icon" size={18} />
                                        <input
                                            id="new-password"
                                            type={showNewPassword ? 'text' : 'password'}
                                            placeholder="Tối thiểu 8 ký tự"
                                            autoComplete="new-password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            disabled={loading}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="forgot-eye-btn"
                                            onClick={() => setShowNewPassword((prev) => !prev)}
                                            aria-label={
                                                showNewPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                                            }
                                        >
                                            {showNewPassword ? (
                                                <EyeOff size={18} />
                                            ) : (
                                                <Eye size={18} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <div className="forgot-field">
                                    <label htmlFor="confirm-password">Xác nhận mật khẩu mới</label>
                                    <div className="forgot-input-group">
                                        <KeyRound className="forgot-field-icon" size={18} />
                                        <input
                                            id="confirm-password"
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            placeholder="Nhập lại mật khẩu mới"
                                            autoComplete="new-password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            disabled={loading}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="forgot-eye-btn"
                                            onClick={() =>
                                                setShowConfirmPassword((prev) => !prev)
                                            }
                                            aria-label={
                                                showConfirmPassword
                                                    ? 'Ẩn mật khẩu'
                                                    : 'Hiện mật khẩu'
                                            }
                                        >
                                            {showConfirmPassword ? (
                                                <EyeOff size={18} />
                                            ) : (
                                                <Eye size={18} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="forgot-submit-btn"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="forgot-spinner" />
                                            <span>Đang cập nhật mật khẩu...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Hoàn tất đặt lại mật khẩu</span>
                                            <CheckCircle2 size={18} />
                                        </>
                                    )}
                                </button>
                            </form>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}