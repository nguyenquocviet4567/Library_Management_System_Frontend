import type { ReactNode } from 'react';
import './ConfirmDialog.css';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description: ReactNode;
    confirmLabel: string;
    icon?: string;
    variant?: 'danger' | 'success' | 'primary';
    processing?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel,
    icon = '❓',
    variant = 'primary',
    processing = false,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    if (!open) return null;

    return (
        <div
            className="app-dialog-overlay"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !processing) {
                    onCancel();
                }
            }}
        >
            <div
                className="app-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="app-dialog-title"
            >
                <div className="app-dialog-header">
                    <div className={`app-dialog-icon ${variant}`} aria-hidden="true">
                        {icon}
                    </div>
                    <div>
                        <h3 className="app-dialog-title" id="app-dialog-title">
                            {title}
                        </h3>
                        <p className="app-dialog-description">{description}</p>
                    </div>
                </div>

                <div className="app-dialog-footer">
                    <button
                        type="button"
                        className="app-dialog-btn"
                        onClick={onCancel}
                        disabled={processing}
                    >
                        Hủy
                    </button>
                    <button
                        type="button"
                        className={`app-dialog-btn confirm ${variant}`}
                        onClick={onConfirm}
                        disabled={processing}
                    >
                        {processing ? 'Đang xử lý...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
