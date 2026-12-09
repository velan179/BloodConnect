import { BellRing, X } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';

export default function NotificationToast() {
  const { toastNotification, dismissToast } = useSocket();

  if (!toastNotification) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-fade-in rounded-2xl border border-red-200 bg-white p-4 shadow-soft">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-medical-red">
          <BellRing className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-900">{toastNotification.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{toastNotification.message}</p>
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
