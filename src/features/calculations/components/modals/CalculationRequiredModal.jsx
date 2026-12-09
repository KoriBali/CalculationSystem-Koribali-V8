import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle } from "lucide-react";

/**
 * Notice modal shown when a user tries to navigate to the next calculation step
 * before completing the current page's calculation.
 * Matches ToastModal's Calculation Notice layout with a single OK button.
 */
export function CalculationRequiredModal({
  open,
  onClose,
  title = "Calculation Notice",
  message = 'Please click "Calculate Results" on this page first before proceeding to the next step.',
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm cursor-pointer"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 8 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="relative w-full max-w-[420px] bg-white rounded-md p-6 sm:p-7 shadow-[0_24px_50px_-12px_rgba(15,23,42,0.18)] border border-slate-100/80"
          >
            {/* Header with Icon and Title */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 flex items-center justify-center w-11 h-11 rounded shadow-xs bg-rose-50 text-rose-600 border border-rose-200/70">
                <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-slate-900 font-bold text-sm sm:text-base tracking-tight mb-1">
                  {title}
                </h4>
                <p className="text-slate-600 font-normal leading-relaxed text-xs sm:text-sm">
                  {message}
                </p>
              </div>
            </div>

            {/* Footer Action — single OK button */}
            <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-end">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto min-w-[96px] px-6 py-2.5 rounded text-xs sm:text-sm font-semibold transition-all shadow-xs active:scale-98 bg-[#0d3b66] text-white hover:bg-[#0a2e50] cursor-pointer"
              >
                OK
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
