import { FieldErrorHint } from "../../../../../shared/components/FieldErrorHint";
import { useIsMobileDiagramViewport } from "../../../../../shared/hooks/useMediaQuery";
import { MobileSpecFormLayout } from "../common/MobileSpecFormLayout";

const FOUR_RIB_DIAGRAM_VIEWS = [
  {
    id: "top-view",
    label: "Top View",
    imageSrc: "/images/4Rib-TopView (22).svg",
    imageAlt: "4 Rib Baseplate Top View",
    aspectRatio: "1027 / 882",
    maxWidthClass: "max-w-[340px]",
    pins: [
      { code: "A", fieldKey: "bpWidthEW", label: "Plate Width", unit: "mm", x: 50, y: 11.5 },
      { code: "B", fieldKey: "anchorPitchEW", label: "Bolt Pitch", unit: "mm", x: 49, y: 34.5 },
      { code: "C", fieldKey: "anchorDia", label: "Bolt Diameter", unit: "mm", x: 17, y: 77 },
    ],
  },
  {
    id: "side-view",
    label: "Side View",
    imageSrc: "/images/4Rib-SideView (3).svg",
    imageAlt: "4 Rib Baseplate Side View",
    aspectRatio: "1227 / 534",
    maxWidthClass: "max-w-[400px]",
    pins: [
      { code: "D", fieldKey: "bpThickness", label: "Plate Thickness", unit: "mm", x: 13, y: 90 },
      { code: "E", fieldKey: "ribHeight", label: "Rib Plate Height", unit: "mm", x: 20, y: 58 },
      { code: "F", fieldKey: "weldLeg", label: "Welding Length", unit: "mm", x: 87, y: 16 },
      { code: "G", fieldKey: "ribScallop", label: "Rib Plate Scallop", unit: "mm", x: 91, y: 42 },
    ],
  },
  {
    id: "rib-detail",
    label: "Rib Details",
    imageSrc: "/images/4Rib-SideView (6).svg",
    imageAlt: "4 Rib Baseplate Rib Plate Details",
    aspectRatio: "264 / 534",
    maxWidthClass: "max-w-[180px]",
    pins: [
      { code: "H", fieldKey: "ribLength", label: "Rib Plate Length", unit: "mm", x: 29, y: 11 },
      { code: "I", fieldKey: "ribThickness", label: "Rib Plate Thickness", unit: "mm", x: 92, y: 34 },
    ],
  },
];

const FOUR_RIB_MOBILE_SECTIONS = [
  {
    id: "top-view",
    title: "Top View Dimensions",
    diagramViewId: "top-view",
    fields: [
      { id: "bpWidthEW", code: "A", label: "Plate Width", unit: "mm" },
      { id: "anchorPitchEW", code: "B", label: "Bolt Pitch", unit: "mm" },
      { id: "anchorDia", code: "C", label: "Bolt Diameter", unit: "mm" },
    ],
  },
  {
    id: "side-view",
    title: "Side View Dimensions",
    diagramViewId: "side-view",
    fields: [
      { id: "bpThickness", code: "D", label: "Plate Thickness", unit: "mm" },
      { id: "ribHeight", code: "E", label: "Rib Plate Height", unit: "mm" },
      { id: "weldLeg", code: "F", label: "Welding Length", unit: "mm" },
      { id: "ribScallop", code: "G", label: "Rib Plate Scallop", unit: "mm" },
    ],
  },
  {
    id: "rib-detail",
    title: "Rib Plate Details",
    diagramViewId: "rib-detail",
    fields: [
      { id: "ribLength", code: "H", label: "Rib Plate Length", unit: "mm" },
      { id: "ribThickness", code: "I", label: "Rib Plate Thickness", unit: "mm" },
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
 * MAIN COMPONENT: FourRibTypeForm
 */
export function FourRibTypeForm({
  fourRibType,
  onUpdate,
  errors,
  readOnly = false,
  extraContent = null,
}) {
  const isMobile = useIsMobileDiagramViewport();

  if (isMobile) {
    return (
      <MobileSpecFormLayout
        diagramTitle="4 Rib Baseplate — Reference Diagram"
        diagramViews={FOUR_RIB_DIAGRAM_VIEWS}
        sections={FOUR_RIB_MOBILE_SECTIONS}
        values={fourRibType}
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
        <div className="flex justify-center items-center pt-3 sm:pl-[93px] xl:pl-0 xl:pt-0 xl:pr-0 2xl:pr-[245px]">
          {/* ================= TOP VIEW : SVG + POSITIONED INPUTS ================= */}
          <div className="relative">
            <img
              src="/images/4Rib-TopView (22).svg"
              alt="4 rib baseplate top view"
              className="w-[290px] sm:w-full h-[380px] xl:h-[450px] 2xl:h-[450px] object-contain"
            />

            {/* Baseplate Width (EW) — top center */}
            <div className="absolute top-12 sm:top-0 xl:top-2 left-[49.6%] -translate-x-1/2 w-[100px] sm:w-[120px] xl:w-[140px] flex flex-col items-center">
              <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap text-center">
                Plate Width <span className="text-red-500 ml-1 font-semibold">*</span>
              </label>
              <div className="relative w-full">
                <input
                  id="bpWidthEW"
                  type="number"
                  step="any"
                  min={0}
                  disabled={readOnly}
                  value={fourRibType.bpWidthEW ?? ""}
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
            <div className="absolute top-[110px] sm:top-[23%] xl:top-[24%] left-[49.6%] -translate-x-1/2 w-[100px] sm:w-[120px] xl:w-[140px] flex flex-col items-center">
              <label className="block text-xs md:text-sm text-gray-700 mb-1 whitespace-nowrap text-center">
                Bolt Pitch <span className="text-red-500 ml-1 font-semibold">*</span>
              </label>
              <div className="relative w-full">
                <input
                  id="anchorPitchEW"
                  type="number"
                  step="any"
                  min={0}
                  disabled={readOnly}
                  value={fourRibType.anchorPitchEW ?? ""}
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
                  value={fourRibType.bpWidthNS}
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
            <div className="hidden absolute top-[71%] -translate-y-1/2 left-[20%] xl:left-[29%] -translate-x-1/2">
              <label className="block text-xs md:text-sm text-gray-700 mb-1">
                Bolt Pitch (NS)
              </label>
              <div className="relative w-fit">
                <input
                  type="number"
                  min={0}
                  id="anchorPitchNS"
                  value={fourRibType.anchorPitchNS}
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
            <div className="absolute top-[63%] sm:top-[73%] xl:top-[73.5%] 2xl:top-[73.5%] -translate-y-1/2 left-[35px] sm:left-[28px] xl:left-[18px] -translate-x-1/2 flex flex-col xl:flex-row gap-2 sm:gap-3 xl:gap-2">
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
                    value={fourRibType.anchorDia ?? ""}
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
                    value={fourRibType.anchorCount}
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

            {/* Number of Anchor Bolts on Tension Side — left aligned */}
            <div className="hidden absolute top-[232px] sm:top-[72%] xl:top-[72%] 2xl:top-[72%] -translate-y-1/2 -right-[59px] sm:-right-[148px] xl:-right-[300px] -translate-x-1/2">
              <label className="w-[90px] sm:w-[170px] xl:w-full block text-xs md:text-sm text-gray-700 mb-1">
                Number of Anchor Bolts on Tension Side
              </label>
              <div className="relative w-fit">
                <input
                  type="number"
                  min={0}
                  id="anchorCountTension"
                  value={fourRibType.anchorCountTension}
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

        {/* Main content grid: Inputs on the left, Diagrams on the right */}
        <div className="flex justify-center items-center flex-col 2xl:flex-row 2xl:gap-36 sm:pl-[12px] xl:pl-0 xl:pr-[96px] pr-[40px] sm:pr-0 2xl:pr-[75px]">
          {/* ================= SIDE VIEW : SVG/IMAGE + POSITIONED INPUTS ================= */}
          <div className="flex justify-center items-center pt-4 sm:pt-12">
            <div className="relative">
              <img
                src="/images/4Rib-SideView (3).svg"
                alt="4 rib baseplate side view"
                className="w-[300px] sm:w-full h-[180px] sm:h-[210px] xl:h-[250px] 2xl:h-[250px] object-contain"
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
                    value={fourRibType.bpThickness ?? ""}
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
                    value={fourRibType.ribHeight ?? ""}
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
              <div className="absolute top-2 sm:-top-3 xl:-top-1 -right-[38px] sm:-right-[52px] xl:-right-[65px] 2xl:-right-[65px]">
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
                    value={fourRibType.weldLeg ?? ""}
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
              <div className="absolute top-[74px] sm:top-[30%] xl:top-[34%] -right-[38px] sm:-right-[52px] xl:-right-[65px] 2xl:-right-[65px]">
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
                    value={fourRibType.ribScallop ?? ""}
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
          <div className="flex justify-center items-center pt-24 pr-[18px] sm:pr-0 sm:pl-[290px] xl:pl-[345px] 2xl:pl-0 2xl:pt-2">
            <div className="relative">
              <img
                src="/images/4Rib-SideView (6).svg"
                alt="4 rib baseplate side view details"
                className="h-[160px] sm:h-[220px] xl:h-[250px] object-contain"
              />

              {/* Rib Plate Length */}
              <div className="absolute -top-[45px] sm:-top-[50px] -right-[35px] sm:-right-[46px] xl:-right-[52px] -translate-x-1/2">
                <label className="block text-xs md:text-sm text-gray-700 mb-1">
                  Rib Plate Length <span className="text-red-500 ml-1 font-semibold">*</span>
                </label>
                <div className="relative w-fit">
                  <input
                    id="ribLength"
                    type="number"
                    step="any"
                    min={0}
                    disabled={readOnly}
                    value={fourRibType.ribLength ?? ""}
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
                    id="ribThickness"
                    type="number"
                    step="any"
                    min={0}
                    disabled={readOnly}
                    value={fourRibType.ribThickness ?? ""}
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
