import React from "react";
import { CheckCircle, Circle } from "lucide-react";

const BASEPLATE_TYPE_OPTIONS = [
  { value: "4rib", label: "Square 4-Rib 4-Bolt Type" },
  { value: "8rib4bolt", label: "Square 8-Rib 4-Bolt Type" },
  { value: "8rib", label: "Square 8-Rib 8-Bolt Type" },
  { value: "round4rib4bolt", label: "Round 4-Rib 4-Bolt Type" },
];

/**
 * MAIN COMPONENT: BaseplateType
 */
export function BaseplateType({
  baseplateType,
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
        aria-label="Baseplate Type"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 max-w-4xl xl:max-w-none"
      >
        {BASEPLATE_TYPE_OPTIONS.map((opt) => {
          const isSelected = baseplateType?.type === opt.value;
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
              className={`w-full text-left px-3 2xl:px-4 py-2 sm:py-2.5 rounded border text-xs md:text-sm flex items-center justify-between gap-2 transition-colors ${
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
