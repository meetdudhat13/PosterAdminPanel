import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import React from 'react';
import type { useToastContainer } from '../../hooks/useStudioScreens';
import { Button } from './Button';
import { Dialog } from './Dialog';

export const ToastContainer: React.FC<ReturnType<typeof useToastContainer>> = ({
  toasts,
  dismissToast,
  confirmModal,
  closeConfirm,
}) => {
  return (
    <>
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => {
          const icon =
            toast.variant === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#27845B] shrink-0" />
            ) : toast.variant === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-[#D49A36] shrink-0" />
            ) : toast.variant === 'error' ? (
              <XCircle className="w-4 h-4 text-[#C94C4C] shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-[#862C43] shrink-0" />
            );

          return (
            <div
              key={toast.id}
              className="pointer-events-auto flex items-start gap-2.5 bg-white border border-[#E8E5E0] rounded-md shadow-lg px-3.5 py-2.5 text-xs"
            >
              <div className="mt-0.5">{icon}</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-[#252333]">{toast.title}</p>
                {toast.description && (
                  <p className="text-[#777481] mt-0.5 leading-snug">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#777481] hover:text-[#252333] p-0.5"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      <Dialog
        open={Boolean(confirmModal)}
        onClose={closeConfirm}
        title={confirmModal?.title ?? ''}
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={closeConfirm}>
              Cancel
            </Button>
            <Button
              variant={confirmModal?.danger ? 'danger' : 'primary'}
              size="sm"
              onClick={() => {
                confirmModal?.onConfirm();
                closeConfirm();
              }}
            >
              {confirmModal?.confirmLabel ?? 'Confirm'}
            </Button>
          </>
        }
      >
        <p className="text-[13px] text-[#575461] leading-relaxed">{confirmModal?.message}</p>
      </Dialog>
    </>
  );
};
