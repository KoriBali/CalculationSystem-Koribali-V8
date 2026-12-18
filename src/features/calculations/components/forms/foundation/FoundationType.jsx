import React from "react";
import { CheckCircle, Circle } from "lucide-react";

const FOUNDATION_TYPE_OPTIONS = [
  { value: "square-caisson", label: "Square Caisson Type" },
  { value: "round-caisson", label: "Round Caisson Type" },
];

/**
 * MAIN COMPONENT: FoundationType
 * Matches OpeningType & BaseplateType radio-card selector style.
 */
export function FoundationType({
  foundationType,
  onUpdate,
  errors,
  readOnly = false,
}) {
  return (
    <div
      id="type"
      className="bg-white rounded border border-gray-200 px-4 md:px-6 py-4 relative"
    >
      <div
        role="radiogroup"
        aria-label="Foundation Type"
        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl"
      >
        {FOUNDATION_TYPE_OPTIONS.map((opt) => {
          const isSelected = foundationType?.type === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={readOnly}
              onClick={() => {
                if (readOnly || isSelected) return;
                onUpdate({ type: opt.value });
              }}
              className={`w-full text-left px-3 sm:px-4 py-2 sm:py-2.5 rounded border text-xs md:text-sm flex items-center justify-between gap-2 transition-colors ${
                readOnly
                  ? "cursor-not-allowed opacity-70 border-gray-200 bg-gray-50 text-gray-500"
                  : isSelected
                    ? "border-blue-500 bg-blue-50/50 text-blue-900 cursor-pointer"
                    : errors?.type
                      ? "border-red-400 hover:border-red-500 text-gray-700 bg-[#fff5f5] cursor-pointer"
                      : "border-gray-200 hover:border-gray-400 text-gray-700 bg-white cursor-pointer"
              }`}
            >
              <span className="leading-tight truncate">{opt.label}</span>
              {isSelected ? (
                <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500 shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-300 shrink-0" />
              )}
            </button>
          );
        })}
      </div>
      {errors?.type && (
        <p className="mt-1.5 text-[10px] md:text-xs text-red-500">
          *{errors.type}
        </p>
      )}
    </div>
  );
}
