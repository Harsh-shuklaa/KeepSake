import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Heart,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import { ActionLoader } from '../components/ui/KeepsakeLoader';

const FeedbackContext = createContext(null);

const VARIANT_STYLES = {
  success: {
    icon: CheckCircle2,
    iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    toastDot: 'bg-emerald-500',
    buttonBg: 'bg-charcoal hover:bg-charcoal/90 text-white',
  },
  error: {
    icon: XCircle,
    iconBg: 'bg-roseSoft text-roseAccent border-roseAccent/25',
    toastDot: 'bg-roseAccent',
    buttonBg: 'bg-roseAccent hover:bg-[#c85a72] text-white',
  },
  warning: {
    icon: AlertTriangle,
    iconBg: 'bg-stitchGoldSoft text-[#8f6d31] border-stitchGold/35',
    toastDot: 'bg-stitchGold',
    buttonBg: 'bg-charcoal hover:bg-charcoal/90 text-white',
  },
  info: {
    icon: Info,
    iconBg: 'bg-lavenderSoft text-lavenderAccent border-lavenderAccent/25',
    toastDot: 'bg-lavenderAccent',
    buttonBg: 'bg-charcoal hover:bg-charcoal/90 text-white',
  },
  danger: {
    icon: AlertTriangle,
    iconBg: 'bg-roseSoft text-roseAccent border-roseAccent/30',
    toastDot: 'bg-roseAccent',
    buttonBg: 'bg-roseAccent hover:bg-[#c25069] text-white',
  },
  gold: {
    icon: Heart,
    iconBg: 'bg-stitchGoldSoft text-[#8f6d31] border-stitchGold/35',
    toastDot: 'bg-stitchGold',
    buttonBg: 'bg-stitchGold hover:opacity-95 text-charcoal',
  },
  default: {
    icon: Heart,
    iconBg: 'bg-roseSoft text-roseAccent border-roseAccent/25',
    toastDot: 'bg-roseAccent',
    buttonBg: 'bg-charcoal hover:bg-roseAccent text-white',
  },
};

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [loader, setLoader] = useState({ open: false, message: '', subtext: '', progress: null });
  const idCounter = useRef(0);
  const confirmBtnRef = useRef(null);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (type, message, options = {}) => {
      if (!message) return null;
      const id = ++idCounter.current;
      const duration = options.duration ?? (type === 'error' ? 5000 : 3500);
      const title = options.title || '';

      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);

      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  const toast = useMemo(
    () => ({
      success: (message, options) => pushToast('success', message, options),
      error: (message, options) => pushToast('error', message, options),
      warning: (message, options) => pushToast('warning', message, options),
      info: (message, options) => pushToast('info', message, options),
      dismiss: dismissToast,
    }),
    [pushToast, dismissToast]
  );

  const closeDialog = useCallback((result) => {
    setDialog((current) => {
      if (current?.resolve) {
        current.resolve(result);
      }
      return null;
    });
  }, []);

  const confirm = useCallback(
    ({
      title = 'Are you sure?',
      message = '',
      confirmText = 'Confirm',
      cancelText = 'Cancel',
      variant = 'default',
    } = {}) =>
      new Promise((resolve) => {
        setDialog({
          mode: 'confirm',
          title,
          message,
          confirmText,
          cancelText,
          variant,
          resolve,
        });
      }),
    []
  );

  const alert = useCallback(
    ({
      title = 'Notice',
      message = '',
      confirmText = 'Got it',
      variant = 'info',
    } = {}) =>
      new Promise((resolve) => {
        setDialog({
          mode: 'alert',
          title,
          message,
          confirmText,
          cancelText: '',
          variant,
          resolve,
        });
      }),
    []
  );

  const showLoader = useCallback((message = 'Please wait…', subtext = '', progress = null) => {
    setLoader({ open: true, message, subtext, progress });
  }, []);

  const hideLoader = useCallback(() => {
    setLoader((prev) => ({ ...prev, open: false }));
  }, []);

  useEffect(() => {
    if (!dialog) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDialog(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    requestAnimationFrame(() => confirmBtnRef.current?.focus({ preventScroll: true }));

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [dialog, closeDialog]);

  const value = useMemo(
    () => ({ toast, confirm, alert, showLoader, hideLoader }),
    [toast, confirm, alert, showLoader, hideLoader]
  );

  const dialogStyle = VARIANT_STYLES[dialog?.variant] || VARIANT_STYLES.default;
  const DialogIcon = dialogStyle.icon;

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      {/* Non-blocking Toast Stack (top-center mobile, top-right desktop) */}
      <div
        aria-live="polite"
        className="fixed top-4 inset-x-4 sm:inset-x-auto sm:right-5 sm:top-5 z-[190] flex flex-col gap-2.5 sm:w-[360px] pointer-events-none"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const st = VARIANT_STYLES[t.type] || VARIANT_STYLES.info;
            const Icon = st.icon;
            return (
              <motion.div
                key={t.id}
                role={t.type === 'error' ? 'alert' : 'status'}
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-white/95 backdrop-blur-md border border-borderWarm px-4 py-3 shadow-[0_12px_34px_rgba(37,34,31,0.1)]"
              >
                <div className={`mt-0.5 w-7 h-7 rounded-full border flex items-center justify-center shrink-0 ${st.iconBg}`}>
                  <Icon size={14} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  {t.title && (
                    <p className="text-xs font-semibold text-charcoal leading-snug">{t.title}</p>
                  )}
                  <p className="text-[13px] text-mutedInk leading-snug break-words">
                    {t.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  aria-label="Dismiss notification"
                  className="p-1 rounded-full text-mutedInk/70 hover:text-charcoal hover:bg-surfaceLow transition shrink-0"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Branded SweetAlert-style Alert / Confirm Modal */}
      <AnimatePresence>
        {dialog && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ks-feedback-title"
            aria-describedby="ks-feedback-message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => closeDialog(false)}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-charcoal/35 backdrop-blur-[3px] p-5"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 6 }}
              transition={{ type: 'spring', stiffness: 340, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white border border-borderWarm p-6 sm:p-7 shadow-[0_24px_60px_rgba(37,34,31,0.18)] text-center"
            >
              <div className={`mx-auto mb-4 w-12 h-12 rounded-full border flex items-center justify-center ${dialogStyle.iconBg}`}>
                <DialogIcon size={22} aria-hidden="true" />
              </div>

              <h2
                id="ks-feedback-title"
                className="font-serif text-xl sm:text-2xl font-medium text-charcoal leading-snug"
              >
                {dialog.title}
              </h2>

              {dialog.message && (
                <p
                  id="ks-feedback-message"
                  className="mt-2 text-sm text-mutedInk leading-relaxed"
                >
                  {dialog.message}
                </p>
              )}

              <div className={`mt-6 flex flex-col-reverse sm:flex-row gap-2.5 ${dialog.mode === 'alert' ? 'justify-center' : 'justify-center'}`}>
                {dialog.mode === 'confirm' && (
                  <button
                    type="button"
                    onClick={() => closeDialog(false)}
                    className="w-full sm:w-auto sm:min-w-[120px] rounded-full border border-borderWarm bg-white px-5 py-2.5 text-sm font-medium text-charcoal hover:bg-surfaceLow transition"
                  >
                    {dialog.cancelText || 'Cancel'}
                  </button>
                )}
                <button
                  ref={confirmBtnRef}
                  type="button"
                  onClick={() => closeDialog(true)}
                  className={`w-full sm:w-auto sm:min-w-[130px] rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition ${dialogStyle.buttonBg}`}
                >
                  {dialog.confirmText || 'OK'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Blocking Action Loader */}
      <ActionLoader
        open={loader.open}
        message={loader.message}
        subtext={loader.subtext}
        progress={loader.progress}
      />
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useFeedback must be used within FeedbackProvider');
  }
  return ctx;
}
