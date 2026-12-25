import { FieldErrorHint } from "../../../../../shared/components/FieldErrorHint";

const inputStyle = (hasError, readOnly = false) =>
  `h-10 px-2 sm:px-3 xl:px-4 rounded-md outline-none transition-all text-xs md:text-sm border
  ${
    readOnly
      ? "border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
      : hasError
        ? "border-red-500 bg-[#fff5f5] ring-1 ring-red-200 text-red-900"
        : "border-gray-300 bg-white text-slate-900 focus:border-[#3399cc] focus:ring-1 focus:ring-[#3399cc]"
  }`;

/**
 * Shared Soil Conditions card (N Value, γ, γc, α) placed above Foundation Specifications.
 */
export function SoilConditionsForm({
  values = {},
  errors = {},
  onUpdate,
  readOnly = false,
}) {
  const handleChange = (field) => (e) => {
    if (readOnly) return;
    onUpdate({ [field]: e.target.value });
  };

  return (
    <div className="bg-white rounded border border-gray-200 px-4 md:px-6 py-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl">
        {/* N Value */}
        <div className="relative">
          <label
            htmlFor="nValue"
            className="block text-xs md:text-sm text-gray-700 mb-1.5"
          >
            N Value <span className="text-red-500 ml-0.5 font-semibold">*</span>
          </label>
          <div className="relative">
            <input
              id="nValue"
              type="number"
              step="any"
              min={0}
              disabled={readOnly}
              value={values.nValue ?? ""}
              onChange={handleChange("nValue")}
              onWheel={(e) => e.target.blur()}
              title={errors.nValue || undefined}
              className={`${inputStyle(errors.nValue, readOnly)} w-full`}
            />
            <FieldErrorHint message={errors.nValue} />
          </div>
        </div>

        {/* γ */}
        <div className="relative">
          <label
            htmlFor="yValue"
            className="block text-xs md:text-sm text-gray-700 mb-1.5"
          >
            γ <span className="text-red-500 ml-0.5 font-semibold">*</span>
          </label>
          <div className="relative">
            <input
              id="yValue"
              type="number"
              step="any"
              min={0}
              disabled={readOnly}
              value={values.yValue ?? ""}
              onChange={handleChange("yValue")}
              onWheel={(e) => e.target.blur()}
              title={errors.yValue || undefined}
              className={`${inputStyle(errors.yValue, readOnly)} w-full !pr-12 sm:!pr-14`}
            />
            <FieldErrorHint message={errors.yValue} />
            <span className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 pointer-events-none">
              kN/m<sup>3</sup>
            </span>
          </div>
        </div>

        {/* γc */}
        <div className="relative">
          <label
            htmlFor="ycValue"
            className="block text-xs md:text-sm text-gray-700 mb-1.5"
          >
            γc <span className="text-red-500 ml-0.5 font-semibold">*</span>
          </label>
          <div className="relative">
            <input
              id="ycValue"
              type="number"
              step="any"
              min={0}
              disabled={readOnly}
              value={values.ycValue ?? ""}
              onChange={handleChange("ycValue")}
              onWheel={(e) => e.target.blur()}
              title={errors.ycValue || undefined}
              className={`${inputStyle(errors.ycValue, readOnly)} w-full !pr-12 sm:!pr-14`}
            />
            <FieldErrorHint message={errors.ycValue} />
            <span className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 pointer-events-none">
              kN/m<sup>3</sup>
            </span>
          </div>
        </div>

        {/* α */}
        <div className="relative">
          <label
            htmlFor="alphaValue"
            className="block text-xs md:text-sm text-gray-700 mb-1.5"
          >
            α <span className="text-red-500 ml-0.5 font-semibold">*</span>
          </label>
          <div className="relative">
            <input
              id="alphaValue"
              type="number"
              step="any"
              min={0}
              disabled={readOnly}
              value={values.alphaValue ?? ""}
              onChange={handleChange("alphaValue")}
              onWheel={(e) => e.target.blur()}
              title={errors.alphaValue || undefined}
              className={`${inputStyle(errors.alphaValue, readOnly)} w-full`}
            />
            <FieldErrorHint message={errors.alphaValue} />
          </div>
        </div>
      </div>
    </div>
  );
}

