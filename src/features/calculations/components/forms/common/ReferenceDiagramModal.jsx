import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { X, ZoomIn, ZoomOut, Compass } from "lucide-react";

function ReferenceDiagramDialog({
  onClose,
  title,
  views,
  values,
  initialViewId,
}) {
  const [activeViewId, setActiveViewId] = useState(() =>
    initialViewId && views.some((v) => v.id === initialViewId)
      ? initialViewId
      : views[0]?.id || "",
  );
  const [selectedCode, setSelectedCode] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);

  // Close on Escape and lock body scroll while mounted
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const activeView = views.find((v) => v.id === activeViewId) || views[0];
  if (!activeView) return null;

  const formatValue = (pin) => {
    const raw = values?.[pin.fieldKey];
    if (raw === undefined || raw === null || raw === "") return "—";
    return pin.unit ? `${raw} ${pin.unit}` : String(raw);
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center sm:p-4">
      {/* Backdrop */}
      <Motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Bottom-sheet on phones, centered modal on wider mobile/tablets */}
      <Motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ type: "spring", damping: 28, stiffness: 360 }}
        className="relative w-full sm:max-w-[540px] max-h-[90vh] bg-white rounded-t-2xl sm:rounded-xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-md bg-[#eef6fb] text-[#0d3b66] border border-[#3399cc]/25 flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-[#0d3b66] truncate">
                {title}
              </h4>
              <p className="text-[11px] text-gray-500 truncate">
                Tap a badge to highlight its dimension
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsZoomed((z) => !z)}
              title={isZoomed ? "Reset zoom" : "Zoom in diagram"}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                isZoomed
                  ? "bg-[#0d3b66] text-white border-[#0d3b66]"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {isZoomed ? (
                <>
                  <ZoomOut className="w-3.5 h-3.5" />
                  <span>1x</span>
                </>
              ) : (
                <>
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Zoom</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close diagram"
              className="p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* View Tabs (when multiple views exist) */}
        {views.length > 1 && (
          <div className="px-4 pt-3 pb-2 bg-gray-50/70 border-b border-gray-100 shrink-0">
            <div
              role="tablist"
              className="grid gap-1.5 bg-gray-200/70 p-1 rounded-lg"
              style={{
                gridTemplateColumns: `repeat(${views.length}, minmax(0, 1fr))`,
              }}
            >
              {views.map((view) => {
                const isActive = view.id === activeView.id;
                return (
                  <button
                    key={view.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveViewId(view.id);
                      setSelectedCode(null);
                      setIsZoomed(false);
                    }}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-all truncate cursor-pointer ${
                      isActive
                        ? "bg-white text-[#0d3b66] shadow-xs"
                        : "text-gray-600 hover:text-gray-800"
                    }`}
                  >
                    {view.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Scrollable Body: Diagram + Legend */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Diagram Canvas */}
          <div
            className={`rounded-lg border border-gray-200 bg-slate-50/60 p-5 ${
              isZoomed ? "overflow-auto" : "overflow-hidden"
            }`}
          >
            <div
              className={`mx-auto flex items-center justify-center transition-all ${
                isZoomed ? "min-w-[520px] py-2" : "w-full"
              }`}
            >
              {/* Aspect-locked stage so percentage pin coordinates stay exact */}
              <div
                className={`relative w-full ${
                  isZoomed ? "" : activeView.maxWidthClass || "max-w-[360px]"
                }`}
                style={{ aspectRatio: activeView.aspectRatio }}
              >
                <img
                  src={activeView.imageSrc}
                  alt={activeView.imageAlt || activeView.label}
                  className="w-full h-full object-contain select-none pointer-events-none"
                />

                {/* Callout Pins */}
                {(activeView.pins || []).map((pin) => {
                  const isSelected = selectedCode === pin.code;
                  return (
                    <button
                      key={pin.code}
                      type="button"
                      onClick={() =>
                        setSelectedCode((prev) =>
                          prev === pin.code ? null : pin.code,
                        )
                      }
                      aria-label={`${pin.code}: ${pin.label}`}
                      style={{
                        left: `${pin.x}%`,
                        top: `${pin.y}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full font-bold text-[11px] leading-none transition-all cursor-pointer select-none shadow-md ${
                        isSelected
                          ? "w-7 h-7 bg-[#0d3b66] text-white ring-4 ring-[#3399cc]/40 scale-110 z-20"
                          : "w-6 h-6 bg-[#3399cc] text-white ring-2 ring-white hover:bg-[#0d3b66] z-10"
                      }`}
                    >
                      {pin.code}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dimension Legend (with live values) */}
          {activeView.pins?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
                Dimensions ({activeView.label})
              </p>
              <div className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white overflow-hidden">
                {activeView.pins.map((pin) => {
                  const isSelected = selectedCode === pin.code;
                  const formatted = formatValue(pin);
                  const hasVal = formatted !== "—";
                  return (
                    <button
                      key={pin.code}
                      type="button"
                      onClick={() =>
                        setSelectedCode((prev) =>
                          prev === pin.code ? null : pin.code,
                        )
                      }
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        isSelected ? "bg-[#eef6fb]" : "hover:bg-gray-50"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-full text-[11px] font-bold inline-flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? "bg-[#0d3b66] text-white"
                              : "bg-[#eef6fb] text-[#0d3b66] border border-[#3399cc]/30"
                          }`}
                        >
                          {pin.code}
                        </span>
                        <span
                          className={`text-xs truncate ${
                            isSelected
                              ? "font-semibold text-[#0d3b66]"
                              : "text-gray-700"
                          }`}
                        >
                          {pin.label}
                        </span>
                      </span>
                      <span
                        className={`text-xs font-mono tabular-nums shrink-0 ${
                          hasVal
                            ? "text-[#0d3b66] font-medium"
                            : "text-gray-400"
                        }`}
                      >
                        {formatted}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-md text-xs font-semibold bg-[#0d3b66] hover:bg-[#0a2e50] text-white transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </Motion.div>
    </div>
  );
}

/**
 * Modal viewer for technical reference diagrams on mobile viewports.
 * Renders the SVG diagram with aspect-ratio-locked callout pins (A, B, C...)
 * paired with an interactive legend that also reflects the user's live inputs.
 */
export function ReferenceDiagramModal({
  open,
  onClose,
  title = "Reference Diagram",
  views = [],
  values = {},
  initialViewId = null,
}) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && views.length > 0 && (
        <ReferenceDiagramDialog
          key={initialViewId || views[0]?.id || "diagram"}
          onClose={onClose}
          title={title}
          views={views}
          values={values}
          initialViewId={initialViewId}
        />
      )}
    </AnimatePresence>,
    document.body,
  );
}
