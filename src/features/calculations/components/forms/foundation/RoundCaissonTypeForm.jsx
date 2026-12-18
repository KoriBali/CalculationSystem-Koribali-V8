import { FieldErrorHint } from "../../../../../shared/components/FieldErrorHint";
import { useIsMobileDiagramViewport } from "../../../../../shared/hooks/useMediaQuery";
import { MobileSpecFormLayout } from "../common/MobileSpecFormLayout";

const ROUND_CAISSON_DIAGRAM_VIEWS = [
  {
    id: "top-view",
    label: "Top View",
    imageSrc: "/images/RoundCaisson-TopView (2).svg",
    imageAlt: "Round Caisson Top View",
    aspectRatio: "1106 / 1060",
    maxWidthClass: "max-w-[320px]",
    pins: [
      {
        code: "A",
        fieldKey: "foundationWidthY",
        label: "Foundation Width",
        unit: "mm",
        x: 12,
        y: 61,
      },
    ],
  },
  {
    id: "side-view",
    label: "Side View",
    imageSrc: "/images/RoundCaisson-SideView (1).svg",
    imageAlt: "Round Caisson Side View",
    aspectRatio: "1058 / 827",
    maxWidthClass: "max-w-[340px]",
    pins: [
      {
        code: "B",
        fieldKey: "embedmentDepth",
        label: "Embedment Depth",
        unit: "mm",
        x: 88,
        y: 62,
      },
    ],
  },
];

const ROUND_CAISSON_MOBILE_SECTIONS = [
  {
    id: "top-view",
    title: "Top View Dimensions",
    diagramViewId: "top-view",
    fields: [
      {
        id: "foundationWidthY",
        code: "A",
        label: "Foundation Width",
        unit: "mm",
      },
    ],
  },
  {
    id: "side-view",
    title: "Side View Dimensions",
    diagramViewId: "side-view",
    fields: [
      {
        id: "embedmentDepth",
        code: "B",
        label: "Embedment Depth",
        unit: "mm",
      },
    ],
  },
  {
    id: "soil-parameters",
    title: "",
    fields: [
      { id: "nValue", label: "N Value", unit: "" },
      { id: "yValue", label: "γ", unit: "kN/m³" },
      { id: "ycValue", label: "γc", unit: "kN/m³" },
      { id: "alphaValue", label: "α", unit: "" },
    ],
  },
];

/**
 * HELPER FUNCTIONS
 */
const inputStyle = (hasError, readOnly = false) =>
  `h-10 px-2 sm:px-3 xl:px-4 rounded-md outline-none transition-all text-xs md:text-sm border
  ${readOnly
    ? "border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
    : hasError
      ? "border-red-500 bg-[#fff5f5] ring-1 ring-red-200 text-red-900"
      : "border-gray-300 bg-white text-slate-900 focus:border-[#3399cc] focus:ring-1 focus:ring-[#3399cc]"
  }`;

/**
 * MAIN COMPONENT: RoundCaissonTypeForm
 * Matches Opening & Baseplate form styling (clean card, no internal footer buttons, mobile diagram modal).
 */
export function RoundCaissonTypeForm({
  roundCaisson,
  onUpdate,
  errors,
  readOnly = false,
  extraContent = null,
}) {
  const isMobile = useIsMobileDiagramViewport();

  if (isMobile) {
    return (
      <MobileSpecFormLayout
        diagramTitle="Round Caisson Foundation — Reference Diagram"
        diagramViews={ROUND_CAISSON_DIAGRAM_VIEWS}
        sections={ROUND_CAISSON_MOBILE_SECTIONS}
        values={roundCaisson}
        errors={errors}
        onUpdate={onUpdate}
        readOnly={readOnly}
        extraContent={extraContent}
      />
    );
  }

  const handleChange = (field) => (e) => {
    if (readOnly) return;
    onUpdate({ [field]: e.target.value });
  };

  return (
    <div className="bg-white rounded border border-gray-200">
      {/* ================= DIMENSION INPUT ================= */}
      <div className="p-4 md:p-6 pb-8 overflow-x-auto">
        <div className="flex justify-center pt-4 xl:pt-6 pb-4 px-[116px] xl:px-0">
          <div className="flex flex-col items-center gap-7 xl:gap-12 xl:flex-row xl:items-center 2xl:gap-16">
            {/* ================= TOP VIEW SVG + POSITIONED INPUT ================= */}
            <div className="flex justify-center items-center xl:pl-[104px]">
              <div className="relative w-fit -translate-x-[13.34%] xl:translate-x-0">
                <img
                  src="/images/RoundCaisson-TopView (2).svg"
                  alt="Round Caisson Top View"
                  className="w-auto h-[250px] xl:h-[270px] 2xl:h-[290px] block select-none"
                />

                {/* Foundation Width — shifted slightly left of blue arrow, label right-aligned to input */}
                <div className="absolute top-[61%] left-[-2%] -translate-x-1/2 -translate-y-1/2 w-[120px] xl:w-[140px] flex flex-col items-end">
                  <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap text-right">
                    Foundation Width{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative w-full">
                    <input
                      id="foundationWidthY"
                      type="number"
                      step="any"
                      min={0}
                      disabled={readOnly}
                      value={roundCaisson.foundationWidthY ?? ""}
                      onChange={handleChange("foundationWidthY")}
                      onWheel={(e) => e.target.blur()}
                      title={errors.foundationWidthY || undefined}
                      className={`${inputStyle(errors.foundationWidthY, readOnly)} pr-9 w-full`}
                    />
                    <FieldErrorHint message={errors.foundationWidthY} />
                    <span className="absolute right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      mm
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ================= SIDE VIEW SVG + POSITIONED INPUT ================= */}
            <div className="flex justify-center items-center xl:pr-[116px]">
              <div className="relative w-fit translate-x-[10.02%] xl:translate-x-0">
                <img
                  src="/images/RoundCaisson-SideView (1).svg"
                  alt="Round Caisson Side View"
                  className="w-auto h-[230px] xl:h-[250px] 2xl:h-[270px] block select-none"
                />

                {/* Embedment Depth — shifted slightly right of blue arrow so input & label have clean gap from block */}
                <div className="absolute top-[64%] 2xl:top-[64.1%] left-[105%] -translate-x-1/2 -translate-y-1/2 w-[120px] xl:w-[140px] flex flex-col items-start">
                  <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap text-left">
                    Embedment Depth{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative w-full">
                    <input
                      id="embedmentDepth"
                      type="number"
                      step="any"
                      min={0}
                      disabled={readOnly}
                      value={roundCaisson.embedmentDepth ?? ""}
                      onChange={handleChange("embedmentDepth")}
                      onWheel={(e) => e.target.blur()}
                      title={errors.embedmentDepth || undefined}
                      className={`${inputStyle(errors.embedmentDepth, readOnly)} pr-9 w-full`}
                    />
                    <FieldErrorHint message={errors.embedmentDepth} />
                    <span className="absolute right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      mm
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= SOIL PARAMETERS ================= */}
      <div className="border-t mx-4 md:mx-6 border-gray-200 pt-5 pb-6">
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
                value={roundCaisson.nValue ?? ""}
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
                value={roundCaisson.yValue ?? ""}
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
                value={roundCaisson.ycValue ?? ""}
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
                value={roundCaisson.alphaValue ?? ""}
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

      {extraContent}
    </div>
  );
}
