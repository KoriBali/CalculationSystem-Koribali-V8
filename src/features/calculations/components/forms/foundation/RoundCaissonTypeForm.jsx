import { FieldErrorHint } from "../../../../../shared/components/FieldErrorHint";
import { useIsMobileDiagramViewport } from "../../../../../shared/hooks/useMediaQuery";
import { MobileSpecFormLayout } from "../common/MobileSpecFormLayout";
import { FoundationSourceCardFooter } from "./FoundationSourceCardFooter";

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
        label: "Foundation Diameter",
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
    title: "Manual Input Size — Top View",
    diagramViewId: "top-view",
    fields: [
      {
        id: "foundationWidthY",
        code: "A",
        label: "Foundation Diameter",
        unit: "mm",
      },
    ],
  },
  {
    id: "side-view",
    title: "Manual Input Size — Side View",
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
];

const inputStyle = (hasError, disabled = false) =>
  `h-10 px-2 sm:px-3 xl:px-4 rounded-md outline-none transition-all text-xs md:text-sm border tabular-nums
  ${
    disabled
      ? "border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
      : hasError
        ? "border-red-500 bg-[#fff5f5] ring-1 ring-red-200 text-red-900"
        : "border-gray-300 bg-white text-slate-900 focus:border-[#3399cc] focus:ring-1 focus:ring-[#3399cc]"
  }`;

const isFilled = (val) =>
  val !== undefined && val !== null && String(val).trim() !== "";

/**
 * Reusable stacked SVG diagram panel (Top View above Side View with aligned centerlines)
 * used for both Manual Input Size and Recommended Size cards.
 */
function RoundCaissonDiagramCard({
  title,
  values = {},
  errors = {},
  onChangeField,
  isRec = false,
  isActive = false,
  isRequired = false,
  readOnly = false,
  headerAction = null,
  footer = null,
}) {
  const fieldDisabled = isRec || readOnly;
  const idPrefix = isRec ? "rec_" : "";

  return (
    <div
      className={`bg-white rounded border transition-colors flex flex-col overflow-hidden ${
        isActive ? "border-blue-500 ring-1 ring-blue-100" : "border-gray-200"
      }`}
    >
      {/* Card Header */}
      <div className="px-4 py-2.5 min-h-[48px] border-b border-gray-100 flex items-center justify-between gap-2">
        <span className="text-xs md:text-sm font-medium text-gray-800">
          {title}
        </span>
        {headerAction}
      </div>

      {/* Stacked SVG Views (Top View above Side View) */}
      <div className="p-4 pt-2 pb-6 overflow-x-auto flex-1 flex flex-col items-center justify-center">
        <div className="flex flex-col items-center gap-6 px-[68px] sm:px-[76px] xl:px-[64px] 2xl:px-[76px]">
          {/* ================= TOP VIEW SVG ================= */}
          <div className="relative w-fit -translate-x-[13.34%]">
            <img
              src="/images/RoundCaisson-TopView (2).svg"
              alt={`Round Caisson Top View (${isRec ? "Recommended" : "Manual"})`}
              className="w-auto h-[175px] sm:h-[200px] xl:h-[175px] 2xl:h-[200px] block select-none"
            />

            {/* Foundation Diameter — left of blue arrow, label right-aligned */}
            <div className="absolute top-[61%] left-[-12%] -translate-x-1/2 -translate-y-1/2 w-[120px] xl:w-[126px] 2xl:w-[140px] flex flex-col items-end">
              <label
                htmlFor={`${idPrefix}foundationWidthY`}
                className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap text-right"
              >
                Foundation Diameter
                {!isRec && isRequired && (
                  <span className="text-red-500 ml-1 font-semibold">*</span>
                )}
              </label>
              <div className="relative w-full">
                <input
                  id={`${idPrefix}foundationWidthY`}
                  type="number"
                  step="any"
                  min={0}
                  disabled={fieldDisabled}
                  readOnly={isRec}
                  placeholder={isRec ? "-" : ""}
                  value={values.foundationWidthY ?? ""}
                  onChange={
                    isRec ? undefined : onChangeField("foundationWidthY")
                  }
                  onWheel={(e) => e.target.blur()}
                  title={
                    !isRec ? errors.foundationWidthY || undefined : undefined
                  }
                  className={`${inputStyle(!isRec && errors.foundationWidthY, fieldDisabled)} pr-6 sm:pr-9 xl:pr-9 w-full`}
                />
                {!isRec && <FieldErrorHint message={errors.foundationWidthY} />}
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  mm
                </span>
              </div>
            </div>
          </div>

          {/* ================= SIDE VIEW SVG ================= */}
          <div className="relative w-fit translate-x-[10.02%]">
            <img
              src="/images/RoundCaisson-SideView (1).svg"
              alt={`Round Caisson Side View (${isRec ? "Recommended" : "Manual"})`}
              className="w-auto h-[155px] sm:h-[175px] xl:h-[155px] 2xl:h-[175px] block select-none"
            />

            {/* Embedment Depth — right of blue arrow, label left-aligned */}
            <div className="absolute top-[64%] left-[115%] -translate-x-1/2 -translate-y-1/2 w-[120px] xl:w-[126px] 2xl:w-[140px] flex flex-col items-start">
              <label
                htmlFor={`${idPrefix}embedmentDepth`}
                className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap text-left"
              >
                Embedment Depth
                {!isRec && isRequired && (
                  <span className="text-red-500 ml-1 font-semibold">*</span>
                )}
              </label>
              <div className="relative w-full">
                <input
                  id={`${idPrefix}embedmentDepth`}
                  type="number"
                  step="any"
                  min={0}
                  disabled={fieldDisabled}
                  readOnly={isRec}
                  placeholder={isRec ? "-" : ""}
                  value={values.embedmentDepth ?? ""}
                  onChange={isRec ? undefined : onChangeField("embedmentDepth")}
                  onWheel={(e) => e.target.blur()}
                  title={
                    !isRec ? errors.embedmentDepth || undefined : undefined
                  }
                  className={`${inputStyle(!isRec && errors.embedmentDepth, fieldDisabled)} pr-6 sm:pr-9 xl:pr-9 w-full`}
                />
                {!isRec && <FieldErrorHint message={errors.embedmentDepth} />}
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  mm
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {footer}
    </div>
  );
}

/**
 * MAIN COMPONENT: RoundCaissonTypeForm
 * Side-by-side Manual Input Size (required) & Recommended Size SVG cards on xl+,
 * stacked vertically on smaller screens. Only Manual Input Size has a Calculate button;
 * Recommended Size values and result populate from the API `recommendation` object.
 */
export function RoundCaissonTypeForm({
  foundationType,
  roundCaisson,
  recommendedInputs = {},
  manualResult = null,
  recommendedResult = null,
  hasManualResults = false,
  hasRecommendedResults = false,
  isManualCalculated = false,
  isRecommendedCalculated = false,
  loading = false,
  onCalculate,
  activeSource = null,
  onUpdate,
  errors,
  readOnly = false,
  extraContent = null,
}) {
  const isMobile = useIsMobileDiagramViewport();

  if (isMobile) {
    const mobileSections = ROUND_CAISSON_MOBILE_SECTIONS.map((sec) => ({
      ...sec,
      fields: sec.fields.map((f) => ({
        ...f,
        required: true,
      })),
    }));
    return (
      <div className="space-y-4">
        <MobileSpecFormLayout
          diagramTitle="Round Caisson Foundation — Reference Diagram"
          diagramViews={ROUND_CAISSON_DIAGRAM_VIEWS}
          sections={mobileSections}
          values={roundCaisson}
          errors={errors}
          onUpdate={onUpdate}
          readOnly={readOnly}
          extraContent={
            <div className="mt-4 rounded border border-gray-200 overflow-hidden bg-white">
              <FoundationSourceCardFooter
                foundationType={foundationType}
                resultData={manualResult}
                isCalculated={isManualCalculated}
                showResults={hasManualResults}
                loading={loading}
                onCalculate={onCalculate}
                readOnly={readOnly}
                showCalculateButton
                resultId="results-foundation-manual"
              />
            </div>
          }
        />

        {/* Recommended Size read-only card on mobile */}
        <div
          className={`bg-white rounded border overflow-hidden ${
            activeSource === "recommendation"
              ? "border-blue-500 ring-1 ring-blue-100"
              : "border-gray-200"
          }`}
        >
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-medium text-gray-800">
                Recommended Size
              </h4>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                {
                  label: "Foundation Diameter",
                  val: recommendedInputs.foundationWidthY,
                },
                {
                  label: "Embedment Depth",
                  val: recommendedInputs.embedmentDepth,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded border border-gray-200 bg-gray-50 px-2.5 py-2"
                >
                  <div className="text-[10px] text-gray-500">{item.label}</div>
                  <div className="font-medium text-gray-700 tabular-nums mt-0.5">
                    {isFilled(item.val) ? `${item.val} mm` : "-"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <FoundationSourceCardFooter
            foundationType={foundationType}
            resultData={recommendedResult}
            isCalculated={isRecommendedCalculated}
            showResults={hasRecommendedResults}
            readOnly={readOnly}
            showCalculateButton={false}
            hasAttemptedCalculation={hasManualResults}
            emptyMessage="No recommended size available from system."
            resultId="results-foundation-recommended"
          />
        </div>

        {extraContent}
      </div>
    );
  }

  const handleChange = (field) => (e) => {
    if (readOnly) return;
    onUpdate({ [field]: e.target.value });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
        {/* Left Card: Manual Input Size (required) */}
        <RoundCaissonDiagramCard
          title="Manual Input Size"
          values={roundCaisson}
          errors={errors}
          onChangeField={handleChange}
          isRec={false}
          isActive={activeSource === "manual"}
          isRequired
          readOnly={readOnly}
          footer={
            <FoundationSourceCardFooter
              foundationType={foundationType}
              resultData={manualResult}
              isCalculated={isManualCalculated}
              showResults={hasManualResults}
              loading={loading}
              onCalculate={onCalculate}
              readOnly={readOnly}
              showCalculateButton
              resultId="results-foundation-manual"
            />
          }
        />

        {/* Right Card: Recommended Size (read-only, populated from API response) */}
        <RoundCaissonDiagramCard
          title="Recommended Size"
          values={recommendedInputs}
          isRec
          isActive={activeSource === "recommendation"}
          readOnly={readOnly}
          footer={
            <FoundationSourceCardFooter
              foundationType={foundationType}
              resultData={recommendedResult}
              isCalculated={isRecommendedCalculated}
              showResults={hasRecommendedResults}
              readOnly={readOnly}
              showCalculateButton={false}
              hasAttemptedCalculation={hasManualResults}
              emptyMessage="No recommended size available from system."
              resultId="results-foundation-recommended"
            />
          }
        />
      </div>

      {extraContent}
    </div>
  );
}
