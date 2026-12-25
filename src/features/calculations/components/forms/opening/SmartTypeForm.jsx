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

const SMART_DIAGRAM_VIEWS = [
  {
    id: "top-view",
    label: "Top View",
    imageSrc: "/images/SmartOPTopView.svg",
    imageAlt: "Smart Type Opening Top View",
    aspectRatio: "1110 / 692",
    maxWidthClass: "max-w-[380px]",
    pins: [
      { code: "A", fieldKey: "flatBarLength", label: "Flat Bar Length", unit: "mm", x: 52, y: 2 },
      { code: "B", fieldKey: "flatBarDistance", label: "Flat Bar Distance", unit: "mm", x: 2, y: 46 },
      { code: "C", fieldKey: "opWidth", label: "Cut Width", unit: "mm", x: 35, y: 46 },
      { code: "D", fieldKey: "flatBarThickness", label: "Flat Bar Thickness", unit: "mm", x: 35, y: 85 },
    ],
  },
  {
    id: "side-view",
    label: "Side View",
    imageSrc: "/images/op-side-view-v2.svg",
    imageAlt: "Smart Type Opening Side View",
    aspectRatio: "217 / 508",
    maxWidthClass: "max-w-[165px]",
    pins: [
      { code: "E", fieldKey: "opLength", label: "Opening Cut Length", unit: "mm", x: 5, y: 52 },
      { code: "F", fieldKey: "opSurfaceHeight", label: "Opening Center Height", unit: "m", x: 95, y: 74 },
    ],
  },
];

const inputStyle = (hasError, readOnly = false) =>
  `h-10 px-2 sm:px-3 xl:px-4 rounded-md outline-none transition-all text-xs md:text-sm border
  ${readOnly
    ? "border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
    : hasError
      ? "border-red-500 bg-[#fff5f5] ring-1 ring-red-200 text-red-900"
      : "border-gray-300 bg-white text-slate-900 focus:border-[#3399cc] focus:ring-1 focus:ring-[#3399cc]"
  }`;

function SmartNumericInput({
  id,
  value,
  error,
  unit,
  readOnly,
  onChange,
  inputClassName,
  containerClassName = "relative w-fit",
  unitClassName = "right-2 sm:right-2.5 xl:right-3",
}) {
  return (
    <div className={containerClassName}>
      <input
        id={id}
        type="number"
        step="any"
        inputMode="decimal"
        min={0}
        disabled={readOnly}
        value={value ?? ""}
        onChange={(e) => !readOnly && onChange(e.target.value)}
        onWheel={(e) => e.target.blur()}
        title={error || undefined}
        className={`${inputStyle(error, readOnly)} ${inputClassName}`}
      />
      <FieldErrorHint message={error} />
      <span
        className={`absolute ${unitClassName} top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none`}
      >
        {unit}
      </span>
    </div>
  );
}

/**
 * MAIN COMPONENT: SmartTypeForm
 */
export function SmartTypeForm({
  smartType,
  onUpdate,
  errors = {},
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
          { id: "flatBarLength", code: "A", label: "Flat Bar Length", unit: "mm" },
          { id: "flatBarDistance", code: "B", label: "Flat Bar Distance", unit: "mm" },
          { id: "opWidth", code: "C", label: "Cut Width", unit: "mm" },
          { id: "flatBarThickness", code: "D", label: "Flat Bar Thickness", unit: "mm" },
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
        diagramTitle="Smart Type — Reference Diagram"
        diagramViews={SMART_DIAGRAM_VIEWS}
        sections={mobileSections}
        values={smartType}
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
      <div className="flex justify-center pb-10 pt-6 sm:pt-8 xl:pt-10 px-4 sm:px-6 overflow-x-auto">
        <div className="flex flex-col items-center gap-12 2xl:flex-row 2xl:items-center 2xl:gap-6">
          {/* ================= TOP SECTION ================= */}
          <div className="flex justify-center pt-[72px] pb-2 pl-[68px] md:pl-[76px] xl:pl-[84px] pr-4">
            <div className="relative inline-block shrink-0">
              <img
                src="/images/SmartOPTopView.svg"
                alt="Top View"
                className="h-[330px] lg:h-[350px] xl:h-[370px] w-auto select-none"
              />

              {/* Flat Bar Length — di atas garis panah horizontal atas (x=486..658, y=10) */}
              <div className="absolute left-[51.5%] bottom-full mb-0.5 -translate-x-1/2 flex flex-col items-center">
                <label
                  htmlFor="flatBarLength"
                  className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap bg-white/95 px-0.5 rounded-xs w-fit"
                >
                  Flat Bar Length{" "}
                  <span className="text-red-500 ml-0.5 font-semibold">*</span>
                </label>
                <SmartNumericInput
                  id="flatBarLength"
                  value={smartType?.flatBarLength}
                  error={errors.flatBarLength}
                  unit="mm"
                  readOnly={readOnly}
                  onChange={(val) => onUpdate({ flatBarLength: val })}
                  inputClassName="pr-7 sm:pr-8 xl:pr-9 w-[104px] md:w-[116px] xl:w-[128px] 2xl:w-[136px]"
                />
              </div>

              {/* Flat Bar Distance — di tengah gap panah vertikal luar kiri (x=25) */}
              <div className="absolute left-[2.3%] top-[45.7%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <label
                  htmlFor="flatBarDistance"
                  className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap bg-white/95 px-0.5 rounded-xs w-fit"
                >
                  Flat Bar Distance{" "}
                  <span className="text-red-500 ml-0.5 font-semibold">*</span>
                </label>
                <SmartNumericInput
                  id="flatBarDistance"
                  value={smartType?.flatBarDistance}
                  error={errors.flatBarDistance}
                  unit="mm"
                  readOnly={readOnly}
                  onChange={(val) => onUpdate({ flatBarDistance: val })}
                  inputClassName="pr-7 sm:pr-8 xl:pr-9 w-[104px] md:w-[116px] xl:w-[128px] 2xl:w-[136px]"
                />
              </div>

              {/* Cut Width — di tengah gap panah vertikal dalam (x=390) */}
              <div className="absolute left-[35.1%] top-[45.7%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <label
                  htmlFor="opWidth"
                  className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap bg-white/95 px-0.5 rounded-xs w-fit"
                >
                  Cut Width{" "}
                  <span className="text-red-500 ml-0.5 font-semibold">*</span>
                </label>
                <SmartNumericInput
                  id="opWidth"
                  value={smartType?.opWidth}
                  error={errors.opWidth}
                  unit="mm"
                  readOnly={readOnly}
                  onChange={(val) => onUpdate({ opWidth: val })}
                  inputClassName="pr-7 sm:pr-8 xl:pr-9 w-[104px] md:w-[116px] xl:w-[128px] 2xl:w-[136px]"
                />
              </div>

              {/* Flat Bar Thickness — di gap bawah panah ketebalan flat bar bawah (x=390) */}
              <div className="absolute left-[35.1%] top-[85.5%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <label
                  htmlFor="flatBarThickness"
                  className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap bg-white/95 px-0.5 rounded-xs w-fit"
                >
                  Flat Bar Thickness{" "}
                  <span className="text-red-500 ml-0.5 font-semibold">*</span>
                </label>
                <SmartNumericInput
                  id="flatBarThickness"
                  value={smartType?.flatBarThickness}
                  error={errors.flatBarThickness}
                  unit="mm"
                  readOnly={readOnly}
                  onChange={(val) => onUpdate({ flatBarThickness: val })}
                  inputClassName="pr-7 sm:pr-8 xl:pr-9 w-[104px] md:w-[116px] xl:w-[128px] 2xl:w-[136px]"
                />
              </div>
            </div>
          </div>

          {/* ================= BOTTOM SECTION (Side View sama seperti Box Type) ================= */}
          <div className="flex flex-row gap-1 justify-center items-center px-0 xl:px-4">
            {/* Left Side Inputs Container */}
            <div className="flex flex-col gap-4 sm:gap-6 w-[100px] sm:w-[120px] xl:w-[140px]">
              {/* 1. Opening Cut Length Input */}
              <div className="relative">
                <label
                  htmlFor="opLength"
                  className="block text-xs md:text-sm text-gray-700 mb-1"
                >
                  Opening Cut{" "}
                  <span className="whitespace-nowrap">
                    Length
                    <span className="text-red-500 ml-0.5 font-semibold">*</span>
                  </span>
                </label>
                <SmartNumericInput
                  id="opLength"
                  value={smartType?.opLength}
                  error={errors.opLength}
                  unit="mm"
                  readOnly={readOnly}
                  onChange={(val) => onUpdate({ opLength: val })}
                  containerClassName="relative"
                  inputClassName="pr-6 sm:pr-9 xl:pr-9 w-full"
                  unitClassName="right-2 sm:right-3 xl:right-4"
                />
              </div>

              {/* Opening Direction (only in Calculation & Drawing mode) */}
              {isCalculationAndDrawing && (
                <div className="relative">
                  <label
                    htmlFor="openingDirection"
                    className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap"
                  >
                    Opening Direction{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <FormSelect
                      id="openingDirection"
                      value={smartType?.openingDirection || ""}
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

            {/* 2. Diagram: Side View (sama seperti form Opening Box) */}
            <div className="flex items-center justify-center">
              <img
                src="/images/op-side-view-v2.svg"
                alt="Side View"
                className="h-[250px] sm:h-[320px] 2xl:h-[350px] object-contain"
              />
            </div>

            {/* 3. Opening Center Height Input */}
            <div className="relative mt-[150px] w-[100px] sm:w-[120px] xl:w-[140px]">
              <label
                htmlFor="opSurfaceHeight"
                className="block text-xs md:text-sm text-gray-700 mb-1"
              >
                Opening Center{" "}
                <span className="whitespace-nowrap">
                  Height
                  <span className="text-red-500 ml-0.5 font-semibold">*</span>
                </span>
              </label>
              <SmartNumericInput
                id="opSurfaceHeight"
                value={smartType?.opSurfaceHeight}
                error={errors.opSurfaceHeight}
                unit="m"
                readOnly={readOnly}
                onChange={(val) => onUpdate({ opSurfaceHeight: val })}
                containerClassName="relative"
                inputClassName="pr-6 sm:pr-9 xl:pr-9 w-[100px] sm:w-[120px] xl:w-[140px]"
                unitClassName="right-2 sm:right-3 xl:right-4"
              />
            </div>
          </div>
        </div>
      </div>

      {extraContent}
    </div>
  );
}
