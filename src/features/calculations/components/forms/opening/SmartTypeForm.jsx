import { FieldErrorHint } from "../../../../../shared/components/FieldErrorHint";
import { FormSelect } from "../../../../../shared/components/FormSelect";

const OPENING_DIRECTION_OPTIONS = [
  { value: "left", label: "Left" },
  { value: "front", label: "Front" },
  { value: "right", label: "Right" },
  { value: "back", label: "Back" },
];

const inputStyle = (hasError, readOnly = false) =>
  `h-10 w-full px-3 pr-10 rounded-md outline-none transition-all text-xs md:text-sm border
  ${
    readOnly
      ? "border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
      : hasError
        ? "border-red-500 bg-[#fff5f5] ring-1 ring-red-200 text-red-900"
        : "border-gray-300 bg-white text-slate-900 focus:border-[#3399cc] focus:ring-1 focus:ring-[#3399cc]"
  }`;

const SMART_FIELDS = [
  { id: "opLength", label: "Opening Cut Length", unit: "mm" },
  { id: "opSurfaceHeight", label: "Opening Center Height", unit: "m" },
  { id: "opWidth", label: "Cut Width", unit: "mm" },
  { id: "flatBarThickness", label: "Flat Bar Thickness", unit: "mm" },
  { id: "flatBarLength", label: "Flat Bar Length", unit: "mm" },
  { id: "flatBarDistance", label: "Flat Bar Distance", unit: "mm" },
];

/**
 * MAIN COMPONENT: SmartTypeForm
 * Temporary input-only grid while the Smart Type diagram SVG is being prepared.
 */
export function SmartTypeForm({
  smartType,
  onUpdate,
  errors,
  isCalculationAndDrawing = false,
  readOnly = false,
  extraContent = null,
}) {
  return (
    <div className="bg-white rounded border border-gray-200">
      <div className="px-4 md:px-6 py-5 md:py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-5 max-w-3xl">
          {SMART_FIELDS.map((field) => (
            <div key={field.id} className="relative">
              <label
                htmlFor={field.id}
                className="block text-xs md:text-sm text-gray-700 mb-1.5 whitespace-nowrap"
              >
                {field.label}{" "}
                <span className="text-red-500 ml-0.5 font-semibold">*</span>
              </label>
              <div className="relative">
                <input
                  id={field.id}
                  type="number"
                  step="any"
                  inputMode="decimal"
                  min={0}
                  disabled={readOnly}
                  value={smartType?.[field.id] ?? ""}
                  onChange={(e) => {
                    if (readOnly) return;
                    onUpdate({ [field.id]: e.target.value });
                  }}
                  onWheel={(e) => e.target.blur()}
                  title={errors?.[field.id] || undefined}
                  className={inputStyle(errors?.[field.id], readOnly)}
                />
                <FieldErrorHint message={errors?.[field.id]} />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  {field.unit}
                </span>
              </div>
            </div>
          ))}

          {isCalculationAndDrawing && (
            <div className="relative">
              <label
                htmlFor="openingDirection"
                className="block text-xs md:text-sm text-gray-700 mb-1.5 whitespace-nowrap"
              >
                Opening Direction{" "}
                <span className="text-red-500 ml-0.5 font-semibold">*</span>
              </label>
              <div className="relative">
                <FormSelect
                  id="openingDirection"
                  value={smartType?.openingDirection || ""}
                  onChange={(val) =>
                    !readOnly && onUpdate({ openingDirection: val })
                  }
                  options={OPENING_DIRECTION_OPTIONS}
                  hasError={!!errors?.openingDirection}
                  placeholder="Select"
                  disabled={readOnly}
                  className="h-10 !py-0 !rounded-md"
                />
                <FieldErrorHint message={errors?.openingDirection} />
              </div>
            </div>
          )}
        </div>
      </div>

      {extraContent}
    </div>
  );
}

