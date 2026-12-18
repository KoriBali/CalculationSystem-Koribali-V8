import { useState } from "react";
import { Compass } from "lucide-react";
import { FormSelect } from "../../../../../shared/components/FormSelect";
import { ReferenceDiagramModal } from "./ReferenceDiagramModal";

const inputClass = (hasError, readOnly) =>
  `h-10 w-full px-3 rounded-md outline-none transition-all text-xs border ${
    readOnly
      ? "border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
      : hasError
        ? "border-red-500 bg-[#fff5f5] ring-1 ring-red-200 text-red-900"
        : "border-gray-300 bg-white text-slate-900 focus:border-[#3399cc] focus:ring-1 focus:ring-[#3399cc]"
  }`;

/**
 * Clean mobile form layout for diagram-heavy engineering forms (Opening & Baseplate).
 * Replaces absolute-positioned inputs over SVGs on small screens with a structured
 * field grid plus an on-demand Reference Diagram modal with matching code badges.
 */
export function MobileSpecFormLayout({
  diagramTitle,
  diagramViews = [],
  sections = [],
  values = {},
  errors = {},
  onUpdate,
  readOnly = false,
  extraContent = null,
}) {
  const [diagramOpen, setDiagramOpen] = useState(false);
  const [initialViewId, setInitialViewId] = useState(
    () => diagramViews[0]?.id || null,
  );

  const openDiagram = (viewId = null) => {
    setInitialViewId(viewId || diagramViews[0]?.id || null);
    setDiagramOpen(true);
  };

  return (
    <div className="bg-white rounded border border-gray-200">
      {/* Top Action Strip: Reference Diagram Trigger */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-50/80 border-b border-gray-200">
        <p className="text-xs text-gray-600 leading-snug">
          Match badges <span className="font-semibold text-[#0d3b66]">(A, B, ...)</span>{" "}
          with the diagram
        </p>
        <button
          type="button"
          onClick={() => openDiagram()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white text-[#0d3b66] border border-[#3399cc]/45 hover:bg-[#eef6fb] active:scale-[0.98] transition-all shadow-2xs shrink-0 cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5 text-[#3399cc]" />
          <span>View Diagram</span>
        </button>
      </div>

      {/* Grouped Form Sections */}
      <div className="px-4 py-5 space-y-6">
        {sections.map((section) => (
          <div key={section.id} className="space-y-3">
            {/* Section Header */}
            {(section.title || section.diagramViewId) && (
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-gray-100">
                <span className="text-xs font-semibold text-[#0d3b66] tracking-tight">
                  {section.title}
                </span>
                {section.diagramViewId && (
                  <button
                    type="button"
                    onClick={() => openDiagram(section.diagramViewId)}
                    className="text-[11px] font-medium text-[#3399cc] hover:text-[#0d3b66] transition-colors cursor-pointer"
                  >
                    See guide
                  </button>
                )}
              </div>
            )}

            {/* Responsive Input Grid: 1 col on phones, 2 cols on sm (640px-767px) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
              {section.fields.map((field) => {
                const fieldError = errors?.[field.id];
                const isSelect = field.type === "select";
                const unitPadClass =
                  field.unit && field.unit.length >= 4
                    ? "pr-14"
                    : field.unit && field.unit.length > 2
                      ? "pr-11"
                      : "pr-10";

                return (
                  <div key={field.id} className="min-w-0">
                    <label
                      htmlFor={field.id}
                      className="flex items-center gap-1.5 text-xs text-gray-700 mb-1.5"
                    >
                      {field.code && (
                        <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#eef6fb] text-[#0d3b66] border border-[#3399cc]/35 text-[10px] font-bold shrink-0">
                          {field.code}
                        </span>
                      )}
                      <span className="leading-snug">
                        {field.label}
                        <span className="text-red-500 ml-0.5 font-semibold">
                          *
                        </span>
                      </span>
                    </label>

                    {isSelect ? (
                      <FormSelect
                        id={field.id}
                        value={values?.[field.id] || ""}
                        onChange={(val) =>
                          !readOnly && onUpdate({ [field.id]: val })
                        }
                        options={field.options || []}
                        hasError={!!fieldError}
                        placeholder={field.placeholder || "Select"}
                        disabled={readOnly}
                        className="h-10 !py-0 !rounded-md"
                      />
                    ) : (
                      <div className="relative">
                        <input
                          id={field.id}
                          type="number"
                          inputMode="decimal"
                          step="any"
                          min={0}
                          disabled={readOnly}
                          value={values?.[field.id] ?? ""}
                          onChange={(e) => {
                            if (readOnly) return;
                            onUpdate({ [field.id]: e.target.value });
                          }}
                          onWheel={(e) => e.target.blur()}
                          className={`${inputClass(fieldError, readOnly)} ${
                            field.unit ? unitPadClass : ""
                          }`}
                        />
                        {field.unit && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 pointer-events-none">
                            {field.unit}
                          </span>
                        )}
                      </div>
                    )}

                    {fieldError && (
                      <p className="mt-1 text-[11px] text-red-500 leading-snug">
                        *{fieldError}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {extraContent}

      <ReferenceDiagramModal
        open={diagramOpen}
        onClose={() => setDiagramOpen(false)}
        title={diagramTitle}
        views={diagramViews}
        values={values}
        initialViewId={initialViewId}
      />
    </div>
  );
}
