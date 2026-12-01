import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useLms } from '../context/LmsContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useLms();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-label="Action notifications"
      className="fixed top-4 right-4 z-[70] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isSuccess = toast.type === 'success';
        const Icon = isError ? AlertCircle : isSuccess ? CheckCircle2 : Info;

        const containerClasses = isError
          ? 'bg-white dark:bg-slate-900 border-red-300 dark:border-red-800/80'
          : isSuccess
          ? 'bg-white dark:bg-slate-900 border-emerald-300 dark:border-emerald-800/80'
          : 'bg-white dark:bg-slate-900 border-blue-300 dark:border-blue-800/80';

        const iconWrapClasses = isError
          ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400'
          : isSuccess
          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
          : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400';

        const statusLabel = isError ? 'Error' : isSuccess ? 'Success' : 'Notice';

        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            aria-live={isError ? 'assertive' : 'polite'}
            className={`pointer-events-auto border rounded-xl shadow-lg p-3.5 flex items-start gap-3 transition-all duration-200 ${containerClasses}`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconWrapClasses}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {toast.title}
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400 shrink-0">
                  {statusLabel}
                </span>
              </div>
              {toast.message && (
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed break-words">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
