import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="no-print fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isSuccess = toast.type === 'success';
        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl ${
              isError
                ? 'border-[#FF6B81]/40'
                : isSuccess
                  ? 'border-[#65C9D7]/60'
                  : 'border-[#7655E8]/30'
            }`}
          >
            {isError ? (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF6B81]" />
            ) : isSuccess ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F7C8C]" />
            ) : (
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#7655E8]" />
            )}
            <div className="min-w-0 flex-1 text-sm text-[#211D35]">
              {toast.title && <p className="font-semibold">{toast.title}</p>}
              <p className="text-xs leading-relaxed text-[#211D35]/75">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-[#211D35]/40 hover:bg-[#F8F7FF] hover:text-[#211D35]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
