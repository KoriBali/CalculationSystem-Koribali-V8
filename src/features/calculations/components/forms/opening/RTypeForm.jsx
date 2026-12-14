import { FieldErrorHint } from "../../../../../shared/components/FieldErrorHint";
import { FormSelect } from "../../../../../shared/components/FormSelect";

const OPENING_DIRECTION_OPTIONS = [
  { value: "left", label: "Left" },
  { value: "front", label: "Front" },
  { value: "right", label: "Right" },
  { value: "back", label: "Back" },
];

/**
 * HELPER COMPONENTS & FUNCTIONS
 */
const inputStyle = (hasError) =>
  `h-10 px-2 sm:px-3 xl:px-4 rounded-md outline-none transition-all text-xs md:text-sm border
  ${hasError
    ? "border-red-500 bg-[#fff5f5] ring-1 ring-red-200 text-red-900"
    : "border-gray-300 bg-white text-slate-900 focus:border-[#3399cc] focus:ring-1 focus:ring-[#3399cc]"
  }`;

const ErrorStyle = ({ show, text }) =>
  show ? (
    <div className="absolute left-0 -bottom-4 md:-bottom-5 flex items-center gap-1 text-[9px] md:text-[11px] text-red-500">
      <span>*{text}</span>
    </div>
  ) : null;

/**
 * MAIN COMPONENT: RTypeForm
 */
export function RTypeForm({
  rType,
  onUpdate,
  errors,
  isCalculationAndDrawing = false,
  readOnly = false,
  extraContent = null,
}) {
  return (
    <div className="bg-white rounded border border-gray-200">
      {/* Wrapper TOP + BOTTOM jadi satu row di 2xl */}
      <div className="flex justify-center pb-8 pt-8 xl:pt-12">
        <div className="flex flex-col gap-8 2xl:flex-row 2xl:items-center 2xl:gap-8">
          {/* ================= TOP SECTION ================= */}
          <div className="flex sm:pr-[146px] 2xl:pr-0 justify-start sm:justify-end relative">
            <img
              src="/images/RType-TopView (8).svg"
              alt="Top View"
              className="w-full h-[180px] sm:h-[260px]"
            />

            {/* Opening Width — tengah tengah */}
            <div className="absolute top-[50%] left-[20%] sm:left-[9%] 2xl:left-[14%] -translate-x-1/2 -translate-y-1/2">
              <label className="block text-xs md:text-sm text-gray-700 mb-1">
                Cut Width <span className="text-red-500 ml-1 font-semibold">*</span>
              </label>
              <div className="relative w-fit">
                <input
                  id="opWidth"
                  type="number"
                  step="any"
                  min={0}
                  value={rType.opWidth}
                  onChange={(e) => onUpdate({ opWidth: e.target.value })}
                  onWheel={(e) => e.target.blur()}
                  title={errors.opWidth || undefined}
                  className={`${inputStyle(errors.opWidth)} pr-6 sm:pr-9 xl:pr-9 w-[100px] sm:w-[120px] xl:w-[140px]`}
                />
                <FieldErrorHint message={errors.opWidth} />
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  mm
                </span>
              </div>
            </div>
          </div>

          {/* ================= BOTTOM SECTION ================= */}
          <div className="flex flex-row gap-1 sm:ml-[21px] 2xl:ml-0 justify-center items-center px-4 md:px-6">
            {/* Left Side Inputs Container */}
            <div className="flex flex-col gap-4 sm:gap-6 mb-[10px] sm:mb-[20px] w-[100px] sm:w-[120px] xl:w-[140px]">
              {/* 1. Opening Cut Length Input */}
              <div className="relative">
                <label className="block text-xs md:text-sm text-gray-700 mb-1">
                  Opening Cut{" "}
                  <span className="whitespace-nowrap">
                    Length
                    <span className="text-red-500 ml-0.5 font-semibold">*</span>
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="opLength"
                    type="number"
                    step="any"
                    min={0}
                    value={rType.opLength}
                    onChange={(e) => onUpdate({ opLength: e.target.value })}
                    onWheel={(e) => e.target.blur()}
                    title={errors.opLength || undefined}
                    className={`${inputStyle(errors.opLength)} pr-6 sm:pr-9 xl:pr-9 w-full`}
                  />
                  <FieldErrorHint message={errors.opLength} />
                  <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>

              {/* Opening Direction (only in Calculation & Drawing mode) */}
              {isCalculationAndDrawing && (
                <div className="relative">
                  <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap">
                    Opening Direction <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <FormSelect
                      id="openingDirection"
                      value={rType.openingDirection || ""}
                      onChange={(val) =>
                        !readOnly && onUpdate({ openingDirection: val })
                      }
                      options={OPENING_DIRECTION_OPTIONS}
                      hasError={!!errors.openingDirection}
                      placeholder="Select"
                      disabled={readOnly}
                      className="h-10 !py-0 !rounded-md"
                    />
                    <FieldErrorHint message={errors.openingDirection} />
                  </div>
                </div>
              )}
            </div>

            {/* 2. Diagram: Side View */}
            <div className="flex items-center justify-center">
              <img
                src="/images/RType-SideView (1).svg"
                alt="Side View"
                className="h-full w-full sm:h-[330px] 2xl:h-[350px] object-contain"
              />
            </div>

            {/* 3. Opening Center Height Input */}
            <div className="relative mt-[80px] sm:mt-[150px] w-[100px] sm:w-[120px] xl:w-[140px]">
              <label className="block text-xs md:text-sm text-gray-700 mb-1">
                Opening Center{" "}
                <span className="whitespace-nowrap">
                  Height
                  <span className="text-red-500 ml-0.5 font-semibold">*</span>
                </span>
              </label>
              <div className="relative">
                <input
                  id="opSurfaceHeight"
                  type="number"
                  step="any"
                  min={0}
                  value={rType.opSurfaceHeight}
                  onChange={(e) =>
                    onUpdate({ opSurfaceHeight: e.target.value })
                  }
                  onWheel={(e) => e.target.blur()}
                  title={errors.opSurfaceHeight || undefined}
                  className={`${inputStyle(errors.opSurfaceHeight)} pr-6 sm:pr-9 xl:pr-9 w-[100px] sm:w-[120px] xl:w-[140px]`}
                />
                <FieldErrorHint message={errors.opSurfaceHeight} />
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  mm
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {extraContent}
    </div>
  );
}
