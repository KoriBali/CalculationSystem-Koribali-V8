import { FieldErrorHint } from "../../../../../shared/components/FieldErrorHint";
import { FormSelect } from "../../../../../shared/components/FormSelect";
import { useIsMobileDiagramViewport } from "../../../../../shared/hooks/useMediaQuery";
import { MobileSpecFormLayout } from "../common/MobileSpecFormLayout";

const OPENING_DIRECTION_OPTIONS = [
  { value: "left", label: "Left" },
  { value: "front", label: "Front" },
  { value: "right", label: "Right" },
  { value: "back", label: "Back" },
];

const BOX_DIAGRAM_VIEWS = [
  {
    id: "top-view",
    label: "Top View",
    imageSrc: "/images/box-op-top-view-v2 (13).svg",
    imageAlt: "Box Type Opening Top View",
    aspectRatio: "920 / 655",
    maxWidthClass: "max-w-[360px]",
    pins: [
      { code: "A", fieldKey: "boxWidth", label: "Box Width", unit: "mm", x: 2, y: 54 },
      { code: "B", fieldKey: "opWidth", label: "Cut Width", unit: "mm", x: 30, y: 55 },
      { code: "C", fieldKey: "boxHeight", label: "Box Thickness", unit: "mm", x: 58, y: 15 },
      { code: "D", fieldKey: "boxDehaba", label: "Box Dehaba", unit: "mm", x: 38, y: 94 },
    ],
  },
  {
    id: "side-view",
    label: "Side View",
    imageSrc: "/images/op-side-view-v2.svg",
    imageAlt: "Box Type Opening Side View",
    aspectRatio: "217 / 508",
    maxWidthClass: "max-w-[165px]",
    pins: [
      { code: "E", fieldKey: "opLength", label: "Opening Cut Length", unit: "mm", x: 5, y: 52 },
      { code: "F", fieldKey: "opSurfaceHeight", label: "Opening Center Height", unit: "m", x: 95, y: 74 },
    ],
  },
];

/**
 * HELPER COMPONENTS & FUNCTIONS
 */
const inputStyle = (hasError, readOnly = false) =>
  `h-10 px-2 sm:px-3 xl:px-4 rounded-md outline-none transition-all text-xs md:text-sm border
  ${
    readOnly
      ? "border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
      : hasError
        ? "border-red-500 bg-[#fff5f5] ring-1 ring-red-200 text-red-900"
        : "border-gray-300 bg-white text-slate-900 focus:border-[#3399cc] focus:ring-1 focus:ring-[#3399cc]"
  }`;

// Renders a red error message below an invalid field
const ErrorStyle = ({ show, text }) =>
  show ? (
    <div className="absolute left-0 -bottom-4 md:-bottom-5 flex items-center gap-1 text-[9px] md:text-[11px] text-red-500">
      <span>*{text}</span>
    </div>
  ) : null;

/**
 * MAIN COMPONENT: BoxTypeForm
 */
export function BoxTypeForm({
  boxType,
  onUpdate,
  errors,
  isCalculationAndDrawing = false,
  readOnly = false,
  extraContent = null,
}) {
  const isMobile = useIsMobileDiagramViewport();

  if (isMobile) {
    const mobileSections = [
      {
        id: "top-view",
        title: "Top View Dimensions",
        diagramViewId: "top-view",
        fields: [
          { id: "boxWidth", code: "A", label: "Box Width", unit: "mm" },
          { id: "opWidth", code: "B", label: "Cut Width", unit: "mm" },
          { id: "boxHeight", code: "C", label: "Box Thickness", unit: "mm" },
          { id: "boxDehaba", code: "D", label: "Box Dehaba", unit: "mm" },
        ],
      },
      {
        id: "side-view",
        title: "Side View Dimensions",
        diagramViewId: "side-view",
        fields: [
          { id: "opLength", code: "E", label: "Opening Cut Length", unit: "mm" },
          { id: "opSurfaceHeight", code: "F", label: "Opening Center Height", unit: "m" },
          ...(isCalculationAndDrawing
            ? [
                {
                  id: "openingDirection",
                  label: "Opening Direction",
                  type: "select",
                  options: OPENING_DIRECTION_OPTIONS,
                  placeholder: "Select",
                },
              ]
            : []),
        ],
      },
    ];

    return (
      <MobileSpecFormLayout
        diagramTitle="Box Type — Reference Diagram"
        diagramViews={BOX_DIAGRAM_VIEWS}
        sections={mobileSections}
        values={boxType}
        errors={errors}
        onUpdate={onUpdate}
        readOnly={readOnly}
        extraContent={extraContent}
      />
    );
  }

  return (
    <div className="bg-white rounded border border-gray-200">
      {/* Wrapper TOP + BOTTOM jadi satu row di 2xl */}
      <div className="flex justify-center pb-10 pt-12 sm:pt-8 xl:pt-10 px-4 sm:px-6 overflow-x-auto">
        <div className="flex flex-col items-center gap-12 2xl:flex-row 2xl:items-center 2xl:gap-12">
          {/* ================= TOP SECTION ================= */}
          <div className="flex justify-center pt-8 sm:pt-2 pb-4 sm:pb-10 pl-8 pr-4 sm:pl-[68px] md:pl-[76px] xl:pl-[84px] sm:pr-4">
            <div className="relative inline-block shrink-0">
              {/* Di bawah sm pakai gambar (14), sm ke atas pakai (13) */}
              <img
                src="/images/box-op-top-view-v2 (14).svg"
                alt="Top View"
                className="block sm:hidden h-[460px] w-auto select-none"
              />
              <img
                src="/images/box-op-top-view-v2 (13).svg"
                alt="Top View"
                className="hidden sm:block h-[310px] md:h-[340px] xl:h-[370px] 2xl:h-[395px] w-auto select-none"
              />

              {/* Box Thickness — kanan pada mobile (14), tengah atas pada sm+ (13) */}
              <div className="absolute left-[84.5%] top-[56.5%] sm:left-[57.9%] sm:top-[13.5%] -translate-x-1/2 -translate-y-1/2">
                <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap">
                  Box Thickness{" "}
                  <span className="text-red-500 ml-0.5 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    id="boxHeight"
                    type="number"
                    step="any"
                    min={0}
                    disabled={readOnly}
                    value={boxType.boxHeight ?? ""}
                    onChange={(e) =>
                      !readOnly && onUpdate({ boxHeight: e.target.value })
                    }
                    onWheel={(e) => e.target.blur()}
                    title={errors.boxHeight || undefined}
                    className={`${inputStyle(errors.boxHeight, readOnly)} pr-7 sm:pr-8 xl:pr-9 w-[96px] sm:w-[104px] md:w-[116px] xl:w-[128px] 2xl:w-[136px]`}
                  />
                  <FieldErrorHint message={errors.boxHeight} />
                  <span className="absolute right-2 sm:right-2.5 xl:right-3 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>

              {/* Box Width — atas pada mobile (14), tengah kiri pada sm+ (13) */}
              <div className="absolute left-[42%] top-[1.5%] sm:left-[1.6%] sm:top-[51.2%] -translate-x-1/2 -translate-y-1/2">
                <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap">
                  Box Width{" "}
                  <span className="text-red-500 ml-0.5 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    id="boxWidth"
                    type="number"
                    step="any"
                    min={0}
                    disabled={readOnly}
                    value={boxType.boxWidth ?? ""}
                    onChange={(e) =>
                      !readOnly && onUpdate({ boxWidth: e.target.value })
                    }
                    onWheel={(e) => e.target.blur()}
                    title={errors.boxWidth || undefined}
                    className={`${inputStyle(errors.boxWidth, readOnly)} pr-7 sm:pr-8 xl:pr-9 w-[96px] sm:w-[104px] md:w-[116px] xl:w-[128px] 2xl:w-[136px]`}
                  />
                  <FieldErrorHint message={errors.boxWidth} />
                  <span className="absolute right-2 sm:right-2.5 xl:right-3 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>

              {/* Cut Width — tengah atas pada mobile (14), tengah pada sm+ (13) */}
              <div className="absolute left-[46%] top-[28.5%] sm:left-[29.9%] sm:top-[51.2%] -translate-x-1/2 -translate-y-1/2">
                <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap">
                  Cut Width{" "}
                  <span className="text-red-500 ml-0.5 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    id="opWidth"
                    type="number"
                    step="any"
                    min={0}
                    disabled={readOnly}
                    value={boxType.opWidth ?? ""}
                    onChange={(e) =>
                      !readOnly && onUpdate({ opWidth: e.target.value })
                    }
                    onWheel={(e) => e.target.blur()}
                    title={errors.opWidth || undefined}
                    className={`${inputStyle(errors.opWidth, readOnly)} pr-7 sm:pr-8 xl:pr-9 w-[96px] sm:w-[104px] md:w-[116px] xl:w-[128px] 2xl:w-[136px]`}
                  />
                  <FieldErrorHint message={errors.opWidth} />
                  <span className="absolute right-2 sm:right-2.5 xl:right-3 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>

              {/* Box Dehaba — kiri pada mobile (14), bawah pada sm+ (13) */}
              <div className="absolute left-[9%] top-[41.5%] sm:left-[31%] sm:top-[93.5%] -translate-x-1/2 -translate-y-1/2">
                <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap bg-white/95 px-0.5 rounded-xs w-fit">
                  Box Dehaba{" "}
                  <span className="text-red-500 ml-0.5 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    id="boxDehaba"
                    type="number"
                    step="any"
                    min={0}
                    disabled={readOnly}
                    value={boxType.boxDehaba ?? ""}
                    onChange={(e) =>
                      !readOnly && onUpdate({ boxDehaba: e.target.value })
                    }
                    onWheel={(e) => e.target.blur()}
                    title={errors.boxDehaba || undefined}
                    className={`${inputStyle(errors.boxDehaba, readOnly)} pr-7 sm:pr-8 xl:pr-9 w-[96px] sm:w-[104px] md:w-[116px] xl:w-[128px] 2xl:w-[136px]`}
                  />
                  <FieldErrorHint message={errors.boxDehaba} />
                  <span className="absolute right-2 sm:right-2.5 xl:right-3 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= BOTTOM SECTION ================= */}
          <div className="flex flex-row gap-1 justify-center items-center px-0 xl:px-4">
            {/* Left Side Inputs Container */}
            <div className="flex flex-col gap-4 sm:gap-6 w-[100px] sm:w-[120px] xl:w-[140px]">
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
                    disabled={readOnly}
                    value={boxType.opLength ?? ""}
                    onChange={(e) =>
                      !readOnly && onUpdate({ opLength: e.target.value })
                    }
                    onWheel={(e) => e.target.blur()}
                    title={errors.opLength || undefined}
                    className={`${inputStyle(errors.opLength, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-full`}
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
                    Opening Direction{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <FormSelect
                      id="openingDirection"
                      value={boxType.openingDirection || ""}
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
                src="/images/op-side-view-v2.svg"
                alt="Side View"
                className="h-[250px] sm:h-[320px] 2xl:h-[350px] object-contain"
              />
            </div>

            {/* 3. Opening Center Height Input */}
            <div className="relative mt-[150px] w-[100px] sm:w-[120px] xl:w-[140px]">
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
                  inputMode="decimal"
                  min={0}
                  disabled={readOnly}
                  value={boxType.opSurfaceHeight ?? ""}
                  onChange={(e) =>
                    !readOnly && onUpdate({ opSurfaceHeight: e.target.value })
                  }
                  onWheel={(e) => e.target.blur()}
                  title={errors.opSurfaceHeight || undefined}
                  className={`${inputStyle(errors.opSurfaceHeight, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-[100px] sm:w-[120px] xl:w-[140px]`}
                />
                <FieldErrorHint message={errors.opSurfaceHeight} />
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  m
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
