import { FieldErrorHint } from "../../../../../shared/components/FieldErrorHint";
import { useIsMobileDiagramViewport } from "../../../../../shared/hooks/useMediaQuery";
import { MobileSpecFormLayout } from "../common/MobileSpecFormLayout";

const buildEightRibDiagramViews = (
  topViewImageSrc = "/images/8Rib-TopView (8).svg",
  topViewAspectRatio = "1036 / 882",
) => [
  {
    id: "top-view",
    label: "Top View",
    imageSrc: topViewImageSrc,
    imageAlt: "8 Rib Baseplate Top View",
    aspectRatio: topViewAspectRatio,
    maxWidthClass: "max-w-[340px]",
    pins: [
      { code: "A", fieldKey: "bpWidthEW", label: "Plate Width", unit: "mm", x: 50, y: 11.5 },
      { code: "B", fieldKey: "anchorPitchEW", label: "Bolt Pitch", unit: "mm", x: 49.5, y: 34.5 },
      { code: "C", fieldKey: "anchorDia", label: "Bolt Diameter", unit: "mm", x: 18, y: 77 },
      { code: "D", fieldKey: "ribAngle", label: "Rib Angle (θ)", unit: "deg", x: 86, y: 72.4 },
    ],
  },
  {
    id: "side-view",
    label: "Side View",
    imageSrc: "/images/8Rib-SideView.svg",
    imageAlt: "8 Rib Baseplate Side View",
    aspectRatio: "1227 / 534",
    maxWidthClass: "max-w-[400px]",
    pins: [
      { code: "E", fieldKey: "bpThickness", label: "Plate Thickness", unit: "mm", x: 13, y: 90 },
      { code: "F", fieldKey: "ribHeight", label: "Rib Plate Height", unit: "mm", x: 20, y: 60 },
      { code: "G", fieldKey: "weldLeg", label: "Welding Length", unit: "mm", x: 84, y: 17 },
      { code: "H", fieldKey: "ribScallop", label: "Rib Plate Scallop", unit: "mm", x: 87, y: 42 },
    ],
  },
  {
    id: "rib-detail",
    label: "Rib Details",
    imageSrc: "/images/4Rib-SideView (6).svg",
    imageAlt: "8 Rib Baseplate Rib Plate Details",
    aspectRatio: "264 / 534",
    maxWidthClass: "max-w-[180px]",
    pins: [
      { code: "I", fieldKey: "ribLength", label: "Rib Plate Length", unit: "mm", x: 29, y: 11 },
      { code: "J", fieldKey: "ribThickness", label: "Rib Plate Thickness", unit: "mm", x: 92, y: 34 },
    ],
  },
];

const EIGHT_RIB_MOBILE_SECTIONS = [
  {
    id: "top-view",
    title: "Top View Dimensions",
    diagramViewId: "top-view",
    fields: [
      { id: "bpWidthEW", code: "A", label: "Plate Width", unit: "mm" },
      { id: "anchorPitchEW", code: "B", label: "Bolt Pitch", unit: "mm" },
      { id: "anchorDia", code: "C", label: "Bolt Diameter", unit: "mm" },
      { id: "ribAngle", code: "D", label: "Rib Angle (θ)", unit: "deg" },
    ],
  },
  {
    id: "side-view",
    title: "Side View Dimensions",
    diagramViewId: "side-view",
    fields: [
      { id: "bpThickness", code: "E", label: "Plate Thickness", unit: "mm" },
      { id: "ribHeight", code: "F", label: "Rib Plate Height", unit: "mm" },
      { id: "weldLeg", code: "G", label: "Welding Length", unit: "mm" },
      { id: "ribScallop", code: "H", label: "Rib Plate Scallop", unit: "mm" },
    ],
  },
  {
    id: "rib-detail",
    title: "Rib Plate Details",
    diagramViewId: "rib-detail",
    fields: [
      { id: "ribLength", code: "I", label: "Rib Plate Length", unit: "mm" },
      { id: "ribThickness", code: "J", label: "Rib Plate Thickness", unit: "mm" },
    ],
  },
];

/**
 * HELPER FUNCTIONS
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

/**
 * MAIN COMPONENT: EightRibTypeForm
 */
export function EightRibTypeForm({
  eightRibType,
  onUpdate,
  errors,
  readOnly = false,
  extraContent = null,
  topViewImageSrc = "/images/8Rib-TopView (8).svg",
  mobileTopViewImageSrc = null,
  topViewAspectRatio = "1036 / 882",
}) {
  const isMobile = useIsMobileDiagramViewport();
  const resolvedMobileSrc =
    mobileTopViewImageSrc ||
    (topViewImageSrc === "/images/8Rib-TopView (8).svg"
      ? "/images/8Rib-TopView (9).svg"
      : topViewImageSrc);

  if (isMobile) {
    return (
      <MobileSpecFormLayout
        diagramTitle="8 Rib Baseplate — Reference Diagram"
        diagramViews={buildEightRibDiagramViews(
          topViewImageSrc,
          topViewAspectRatio,
        )}
        sections={EIGHT_RIB_MOBILE_SECTIONS}
        values={eightRibType}
        errors={errors}
        onUpdate={onUpdate}
        readOnly={readOnly}
        extraContent={extraContent}
      />
    );
  }

  // Helper to bind input change
  const handleChange = (field) => (e) => {
    if (readOnly) return;
    onUpdate({ [field]: e.target.value });
  };

  return (
    <div className="bg-white rounded border border-gray-200">
      <div className="p-4 md:p-6 pb-10 overflow-x-auto">
        <div className="flex justify-center items-center pt-3 xl:pt-0 sm:pl-[83px] xl:pl-0 xl:pr-[1px] 2xl:pr-[252px]">
          {/* ================= TOP VIEW : IMAGE + POSITIONED INPUTS ================= */}
          <div className="relative">
            <img
              src={resolvedMobileSrc}
              alt="8 rib baseplate top view"
              className="block sm:hidden w-[290px] h-[380px] object-contain"
            />

            <img
              src={topViewImageSrc}
              alt="8 rib baseplate top view"
              className="hidden sm:block sm:w-full h-[380px] xl:h-[450px] 2xl:h-[450px] object-contain"
            />

            {/* Baseplate Width (EW) — top center */}
            <div className="absolute top-12 sm:top-0 xl:top-2 left-[50%] -translate-x-1/2 w-[90px] sm:w-[120px] xl:w-[140px] flex flex-col items-center">
              <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap text-center">
                Plate Width <span className="text-red-500 ml-1 font-semibold">*</span>
              </label>
              <div className="relative w-full">
                <input
                  type="number"
                  step="any"
                  min={0}
                  id="bpWidthEW"
                  disabled={readOnly}
                  value={eightRibType.bpWidthEW ?? ""}
                  onChange={handleChange("bpWidthEW")}
                  onWheel={(e) => e.target.blur()}
                  title={errors.bpWidthEW || undefined}
                  className={`${inputStyle(errors.bpWidthEW, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-full`}
                />
                <FieldErrorHint message={errors.bpWidthEW} />
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  mm
                </span>
              </div>
            </div>

            {/* Bolt Pitch (EW) — below Baseplate Width (EW) */}
            <div className="absolute top-[110px] sm:top-[23%] xl:top-[24%] left-[50%] sm:left-[49.99%] -translate-x-1/2 w-[90px] sm:w-[120px] xl:w-[140px] flex flex-col items-center">
              <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap text-center">
                Bolt Pitch <span className="text-red-500 ml-1 font-semibold">*</span>
              </label>
              <div className="relative w-full">
                <input
                  type="number"
                  step="any"
                  min={0}
                  id="anchorPitchEW"
                  disabled={readOnly}
                  value={eightRibType.anchorPitchEW ?? ""}
                  onChange={handleChange("anchorPitchEW")}
                  onWheel={(e) => e.target.blur()}
                  title={errors.anchorPitchEW || undefined}
                  className={`${inputStyle(errors.anchorPitchEW, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-full`}
                />
                <FieldErrorHint message={errors.anchorPitchEW} />
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  mm
                </span>
              </div>
            </div>

            {/* Baseplate Width (NS) — middle left edge */}
            <div className="hidden absolute top-[71%] -translate-y-1/2 -left-10 xl:-left-12">
              <label className="block text-xs md:text-sm text-gray-700 mb-1">
                Plate Width (NS)
              </label>
              <div className="relative w-fit">
                <input
                  type="number"
                  min={0}
                  id="bpWidthNS"
                  value={eightRibType.bpWidthNS}
                  onChange={handleChange("bpWidthNS")}
                  onWheel={(e) => e.target.blur()}
                  title={errors.bpWidthNS || undefined}
                  className={`${inputStyle(errors.bpWidthNS)} pr-6 sm:pr-9 xl:pr-9 w-[100px] sm:w-[120px] xl:w-[140px]`}
                />
                <FieldErrorHint message={errors.bpWidthNS} />
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  mm
                </span>
              </div>
            </div>

            {/* Bolt Pitch (NS) — to the right of Baseplate Width (NS) */}
            <div className="hidden absolute top-[71%] -translate-y-1/2 left-[30%] xl:left-[29%] -translate-x-1/2">
              <label className="block text-xs md:text-sm text-gray-700 mb-1">
                Bolt Pitch (NS)
              </label>
              <div className="relative w-fit">
                <input
                  type="number"
                  min={0}
                  id="anchorPitchNS"
                  value={eightRibType.anchorPitchNS}
                  onChange={handleChange("anchorPitchNS")}
                  onWheel={(e) => e.target.blur()}
                  title={errors.anchorPitchNS || undefined}
                  className={`${inputStyle(errors.anchorPitchNS)} pr-6 sm:pr-9 xl:pr-9 w-[100px] sm:w-[120px] xl:w-[140px]`}
                />
                <FieldErrorHint message={errors.anchorPitchNS} />
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  mm
                </span>
              </div>
            </div>

            {/* Bolt Diameter + Number of Anchor Bolts side by side */}
            <div className="absolute top-[62%] sm:top-[72%] xl:top-[73.5%] 2xl:top-[73.5%] -translate-y-1/2 left-[35px] sm:left-[32px] xl:left-[23px] 2xl:left-[23px] -translate-x-1/2 flex flex-col xl:flex-row gap-2 sm:gap-3 xl:gap-2">
              <div className="relative">
                <label className="w-[100px] sm:w-full block text-xs md:text-sm text-gray-700 mb-1">
                  Bolt Diameter <span className="text-red-500 ml-1 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    type="number"
                    step="any"
                    min={0}
                    id="anchorDia"
                    disabled={readOnly}
                    value={eightRibType.anchorDia ?? ""}
                    onChange={handleChange("anchorDia")}
                    onWheel={(e) => e.target.blur()}
                    title={errors.anchorDia || undefined}
                    className={`${inputStyle(errors.anchorDia, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-[90px] sm:w-[120px] xl:w-[140px]`}
                  />
                  <FieldErrorHint message={errors.anchorDia} />
                  <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>

              <div className="hidden relative">
                <label className="w-[90px] sm:w-full block text-xs md:text-sm text-gray-700 mb-1">
                  Number of Anchor Bolts
                </label>
                <div className="relative w-fit">
                  <input
                    type="number"
                    min={0}
                    id="anchorCount"
                    value={eightRibType.anchorCount}
                    onChange={handleChange("anchorCount")}
                    onWheel={(e) => e.target.blur()}
                    title={errors.anchorCount || undefined}
                    className={`${inputStyle(errors.anchorCount)} pr-6 sm:pr-9 xl:pr-9 w-[90px] sm:w-[120px] xl:w-[140px]`}
                  />
                  <FieldErrorHint message={errors.anchorCount} />
                  <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    pcs
                  </span>
                </div>
              </div>
            </div>

            {/* Rib Angle (θ) — bottom right */}
            <div className="absolute top-[245px] sm:top-[72%] xl:top-[72%] 2xl:top-[72%] -translate-y-1/2 -right-[60px] sm:-right-[98px] xl:-right-[112px] -translate-x-1/2">
              <label className="block text-xs md:text-sm text-gray-700 mb-1">
                Rib Angle (θ) <span className="text-red-500 ml-1 font-semibold">*</span>
              </label>
              <div className="relative w-fit">
                <input
                  type="number"
                  step="any"
                  min={0}
                  id="ribAngle"
                  disabled={readOnly}
                  value={eightRibType.ribAngle ?? ""}
                  onChange={handleChange("ribAngle")}
                  onWheel={(e) => e.target.blur()}
                  title={errors.ribAngle || undefined}
                  className={`${inputStyle(errors.ribAngle, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-[90px] sm:w-[120px] xl:w-[140px]`}
                />
                <FieldErrorHint message={errors.ribAngle} />
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  deg
                </span>
              </div>
            </div>

            {/* Number of Anchor Bolts on Tension Side — right aligned */}
            <div className="hidden absolute top-[292px] sm:top-[87%] xl:top-[89%] 2xl:top-[89%] -translate-y-1/2 -right-[60px] sm:-right-[152px] xl:-right-[280px] -translate-x-1/2">
              <label className="w-[90px] sm:w-[170px] xl:w-full block text-xs md:text-sm text-gray-700 mb-1">
                Number of Anchor Bolts on Tension Side
              </label>
              <div className="relative w-fit">
                <input
                  type="number"
                  min={0}
                  id="anchorCountTension"
                  value={eightRibType.anchorCountTension}
                  onChange={handleChange("anchorCountTension")}
                  onWheel={(e) => e.target.blur()}
                  title={errors.anchorCountTension || undefined}
                  className={`${inputStyle(errors.anchorCountTension)} pr-6 sm:pr-9 xl:pr-9 w-[90px] sm:w-[120px] xl:w-[140px]`}
                />
                <FieldErrorHint message={errors.anchorCountTension} />
                <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                  pcs
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main content grid: Side views */}
        <div className="flex justify-center items-center flex-col 2xl:flex-row 2xl:gap-[134px] sm:pl-[19px] xl:pl-0 pr-[40px] sm:pr-0 xl:pr-[75px] 2xl:pr-[75px]">
          {/* ================= SIDE VIEW : IMAGE + POSITIONED INPUTS ================= */}
          <div className="flex justify-center items-center pt-4 sm:pt-16">
            <div className="relative">
              <img
                src="/images/8Rib-SideView.svg"
                alt="8 rib baseplate side view"
                className="w-[300px] sm:w-full h-[185px] sm:h-[215px] xl:h-[250px] 2xl:h-[250px] object-contain"
              />

              {/* Baseplate Thickness */}
              <div className="absolute -bottom-6 sm:-bottom-1 xl:bottom-[4%] left-[3px] sm:-left-[66px] xl:-left-[76px]">
                <label className="block text-xs md:text-sm text-gray-700 mb-1">
                  Plate Thickness <span className="text-red-500 ml-1 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    type="number"
                    step="any"
                    min={0}
                    id="bpThickness"
                    disabled={readOnly}
                    value={eightRibType.bpThickness ?? ""}
                    onChange={handleChange("bpThickness")}
                    onWheel={(e) => e.target.blur()}
                    title={errors.bpThickness || undefined}
                    className={`${inputStyle(errors.bpThickness, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-[90px] sm:w-[120px] xl:w-[140px]`}
                  />
                  <FieldErrorHint message={errors.bpThickness} />
                  <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>

              {/* Rib Plate Height */}
              <div className="absolute top-[41.5%] sm:top-[39%] xl:top-[40%] left-[3px] sm:left-12 2xl:left-12">
                <label className="block text-xs md:text-sm text-gray-700 mb-1">
                  Rib Plate Height <span className="text-red-500 ml-1 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    type="number"
                    step="any"
                    min={0}
                    id="ribHeight"
                    disabled={readOnly}
                    value={eightRibType.ribHeight ?? ""}
                    onChange={handleChange("ribHeight")}
                    onWheel={(e) => e.target.blur()}
                    title={errors.ribHeight || undefined}
                    className={`${inputStyle(errors.ribHeight, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-[90px] sm:w-[120px] xl:w-[140px]`}
                  />
                  <FieldErrorHint message={errors.ribHeight} />
                  <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>

              {/* Weld Leg Length */}
              <div className="absolute top-1 sm:-top-4 xl:-top-1 -right-[38px] sm:-right-[37px] xl:-right-[49px] 2xl:-right-[49px]">
                <label className="block text-xs md:text-sm text-gray-700 mb-1">
                  Welding Length <span className="text-red-500 ml-1 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    type="number"
                    step="any"
                    min={0}
                    id="weldLeg"
                    disabled={readOnly}
                    value={eightRibType.weldLeg ?? ""}
                    onChange={handleChange("weldLeg")}
                    onWheel={(e) => e.target.blur()}
                    title={errors.weldLeg || undefined}
                    className={`${inputStyle(errors.weldLeg, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-[90px] sm:w-[120px] xl:w-[140px]`}
                  />
                  <FieldErrorHint message={errors.weldLeg} />
                  <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>

              {/* Rib Plate Scallop */}
              <div className="absolute top-[70px] sm:top-[26%] xl:top-[31%] -right-[38px] sm:-right-[37px] xl:-right-[49px] 2xl:-right-[49px]">
                <label className="block text-xs md:text-sm text-gray-700 mb-1">
                  Rib Plate Scallop <span className="text-red-500 ml-1 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    type="number"
                    step="any"
                    min={0}
                    id="ribScallop"
                    disabled={readOnly}
                    value={eightRibType.ribScallop ?? ""}
                    onChange={handleChange("ribScallop")}
                    onWheel={(e) => e.target.blur()}
                    title={errors.ribScallop || undefined}
                    className={`${inputStyle(errors.ribScallop, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-[90px] sm:w-[120px] xl:w-[140px]`}
                  />
                  <FieldErrorHint message={errors.ribScallop} />
                  <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ================= SECOND SIDE VIEW (For Rib Plate Length & Thickness) ================= */}
          <div className="flex justify-center items-center pt-24 pr-[18px] sm:pr-0 2xl:pt-[38px] sm:pl-[260px] xl:pl-[301px] 2xl:pl-0">
            <div className="relative">
              <img
                src="/images/4Rib-SideView (6).svg"
                alt="8 rib baseplate side view details"
                className="h-[160px] sm:h-[220px] xl:h-[237px] object-contain"
              />

              {/* Rib Plate Length */}
              <div className="absolute -top-[45px] sm:-top-[50px] -right-[35px] sm:-right-[46px] -translate-x-1/2">
                <label className="block text-xs md:text-sm text-gray-700 mb-1">
                  Rib Plate Length <span className="text-red-500 ml-1 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    type="number"
                    step="any"
                    min={0}
                    id="ribLength"
                    disabled={readOnly}
                    value={eightRibType.ribLength ?? ""}
                    onChange={handleChange("ribLength")}
                    onWheel={(e) => e.target.blur()}
                    title={errors.ribLength || undefined}
                    className={`${inputStyle(errors.ribLength, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-[90px] sm:w-[120px] xl:w-[140px]`}
                  />
                  <FieldErrorHint message={errors.ribLength} />
                  <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>

              {/* Rib Plate Thickness */}
              <div className="absolute top-[10%] sm:top-[23%] xl:top-[16%] -right-[185px] sm:-right-[195px] xl:-right-[215px] -translate-x-1/2">
                <label className="block text-xs md:text-sm text-gray-700 mb-1">
                  Rib Plate Thickness <span className="text-red-500 ml-1 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    type="number"
                    step="any"
                    min={0}
                    id="ribThickness"
                    disabled={readOnly}
                    value={eightRibType.ribThickness ?? ""}
                    onChange={handleChange("ribThickness")}
                    onWheel={(e) => e.target.blur()}
                    title={errors.ribThickness || undefined}
                    className={`${inputStyle(errors.ribThickness, readOnly)} pr-6 sm:pr-9 xl:pr-9 w-[90px] sm:w-[120px] xl:w-[140px]`}
                  />
                  <FieldErrorHint message={errors.ribThickness} />
                  <span className="absolute right-2 sm:right-3 xl:right-4 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                    mm
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {extraContent}
    </div>
  );
}
