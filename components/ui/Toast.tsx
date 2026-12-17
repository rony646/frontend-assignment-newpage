'use client';

import { useEffect } from 'react';

import { FOCUS_RING } from './focus';

export type ToastTone = 'success' | 'error';

export type ToastMessage = {
  message: string;
  tone: ToastTone;
};

type ToastProps = {
  toast: ToastMessage | null;
  onDismiss: () => void;
};

export const TOAST_DURATION_MS = 5000;

const TONE_CLASSES: Record<ToastTone, string> = {
  success: 'border-l-on-track',
  error: 'border-l-off-track',
};

export function Toast({ toast, onDismiss }: ToastProps) {
  const message = toast?.message;

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  return (
    <div role="status" className="fixed right-6 bottom-6 z-50 flex flex-col items-end">
      {toast ? (
        <div
          className={`flex max-w-sm items-start gap-3 rounded-control border border-l-4 border-line bg-card px-4 py-3 shadow-card transition-[opacity,translate] starting:translate-y-2 starting:opacity-0 ${TONE_CLASSES[toast.tone]}`}
        >
          <p className="pt-0.5">{toast.message}</p>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={onDismiss}
            className={`rounded-cell px-1 text-muted transition-colors hover:text-ink ${FOCUS_RING}`}
          >
            <span aria-hidden>×</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
