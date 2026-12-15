import { useMemo } from "react";
import {
  RotateCcw,
  Plus,
  Trash2,
  Copy,
  ClipboardPaste,
  CheckCircle,
  Circle,
} from "lucide-react";
import { useMasterData } from "../../../../hooks/useMasterData";
import { FormSelect } from "../../../../../../shared/components/FormSelect";

/**
 * HELPER COMPONENTS & FUNCTIONS
 */

// Generate dynamic input style based on validation state
const inputStyle = (hasError) =>
  `w-full py-2 lg:py-2.5 rounded-lg hp:rounded-md outline-none transition-all text-xs md:text-sm border
  ${
    hasError
      ? "border-red-500 bg-[#fff5f5] ring-1 ring-red-200"
      : "border-gray-300 bg-white focus:border-[#3399cc] focus:ring-1 focus:ring-[#3399cc]"
  }`;

// Display small validation error text under input
const ErrorStyle = ({ show, text }) =>
  show ? (
    <div className="absolute left-0 -bottom-4 md:-bottom-5 flex items-center gap-1 text-[9px] md:text-[11px] text-red-500">
      <span>*{text}</span>
    </div>
  ) : null;

// Look up display label for a type value from master data options.
// Falls back to the raw value if not found (e.g. still loading or unmatched).
const getTypeLabel = (options, value) =>
  options.find((opt) => opt.value === value)?.label || value;

/**
 * MAIN COMPONENT
 */
export function DirectObjectForm({
  directObjects = [],
  doCountInput,
  setDoCountInput,
  onUpdate,
  errors,
  onAddDo,
  onCopyDo,
  onPasteDo,
  hasClipboard,
  setConfirmDeleteDo,
  resetCurrentDo,
  handleAddDo,
  readOnly = false,
  isOldJil = false,
}) {
  const {
    objectTypeOptions,
    loading: objectTypesLoading,
    error: objectTypesError,
    refetch: refetchObjectTypes,
  } = useMasterData();
  const objectTypesFailed =
    objectTypesError && objectTypeOptions.length === 0 && !objectTypesLoading;

  const availableTypeOptions = useMemo(() => {
    if (isOldJil) {
      return [{ value: "omni", label: "Omni" }];
    }
    return objectTypeOptions;
  }, [isOldJil, objectTypeOptions]);

  // Convert input to number for validation
  const doValueNumber = Number(doCountInput);

  // Validate object count input (must be 1–10)
  const isDoInputValue =
    !doCountInput ||
    isNaN(doCountInput) ||
    doValueNumber <= 0 ||
    doValueNumber > 10;

  return (
    <div className="rounded-b-2xl shadow-sm border border-gray-200 overflow-hidden bg-white hp:rounded-b-xl">
      <div className="px-6 pt-6 pb-3 hp:px-4 hp:pt-4 hp:pb-2">
        <div>
          {/* HEADER DIRECT OBJECT INPUT */}
          <div className="flex items-center justify-between mb-1">
            <div>
              <h3 className="text-[#0d3b66] flex items-center gap-2 text-xs md:text-sm font-medium hp:text-xs hp:gap-1">
                <div className="w-1 h-5 bg-[#3399cc] rounded-full hp:h-4" />

                {/* Title */}
                <span className="font-semibold">
                  Configure up to 10 Direct Objects
                </span>

                {/* Subtitle (hidden on small screen) */}
                <span className="hp:hidden">with detailed specifications</span>
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* INPUT CONTROL SECTION */}
      <div className="border-b border-gray-200">
        <div
          className="
            flex items-center justify-start
            px-6 pt-3 pb-6
            hp:flex-col
            hp:items-stretch
            hp:gap-3
            hp:px-3
            hp:pt-2
            hp:pb-4
          "
        >
          {/* INPUT + ACTION BUTTON */}
          <div
            className="
              flex items-center gap-3
              hp:flex-row
              hp:items-center
              hp:gap-2
              hp:w-full
            "
          >
            {/* Current object count display */}
            <div
              className="
                flex items-center gap-2 px-5 py-2 lg:py-2.5 text-sm rounded-md sm:rounded-lg
                bg-slate-50 border border-slate-200 text-slate-700 font-medium
                whitespace-nowrap
                hp:px-3
                hp:py-2
                hp:text-xs
                hp:justify-center
                hp:flex-shrink-0
              "
            >
              <span className="text-[#0d3b66] font-semibold">
                {directObjects.length}
              </span>
              <span className="text-slate-400">/</span>
              <span className="text-slate-600">10 Objects</span>
            </div>

            {/* Input for number of object to add */}
            <input
              type="number"
              min={1}
              max={10}
              placeholder="Input Object Number"
              value={doCountInput}
              onChange={(e) => setDoCountInput(e.target.value)}
              onWheel={(e) => e.target.blur()}
              className="
                w-[180px] px-3.5 py-2 lg:py-2.5 text-center text-sm rounded-md sm:rounded-lg outline-none
                transition-all border border-slate-300 bg-white
                focus:border-[#3399cc] focus:ring-1 focus:ring-[#3399cc]
                hp:flex-1
                hp:min-w-0
                hp:w-auto
                hp:px-2
                hp:py-2
                hp:text-xs
              "
            />

            {/* Confirm add object button */}
            <button
              onClick={onAddDo}
              disabled={isDoInputValue}
              className={`
                flex items-center gap-2 px-7 py-2 lg:py-2.5 text-sm font-medium rounded-md sm:rounded-lg
                transition-all border whitespace-nowrap
                hp:px-4
                hp:py-2
                hp:text-xs
                hp:gap-1.5
                hp:flex-shrink-0
                ${
                  isDoInputValue
                    ? "bg-gray-50 border-gray-300 text-gray-600 opacity-40 cursor-not-allowed"
                    : "bg-blue-50 border-blue-500 text-blue-700 hover:bg-blue-100"
                }
              `}
            >
              {isDoInputValue ? (
                <Circle className="w-4 h-4 text-gray-400 hp:w-3.5 hp:h-3.5" />
              ) : (
                <CheckCircle className="w-4 h-4 text-blue-500 hp:w-3.5 hp:h-3.5" />
              )}
              OK
            </button>
          </div>
        </div>
      </div>

      {/* EMPTY STATE */}
      {directObjects.length === 0 && (
        <div className="text-center text-gray-500 text-sm py-6 hp:text-xs hp:py-4">
          No Direct Object added yet
        </div>
      )}

      {/* LIST OF DIRECT OBJECT FORMS */}
      {directObjects.map((directObject, index) => {
        // Get error state for current object
        const doError = errors?.[directObject.idDo] || {};

        // Check if last item
        const isLast = index === directObjects.length - 1;

        // Check if multi-purpose-project items exist
        const hasMultiple = directObjects.length > 1;

        return (
          <div
            key={directObject.idDo}
            className={`hover:bg-blue-50 p-6 
            ${hasMultiple && !isLast ? "border-b border-gray-200" : ""} hp:px-4 hp:pb-6 hp:pt-4`}
          >
            {/* Header pole title */}
            <div
              className="
                flex items-center justify-between
                mb-4 pb-4 border-b border-gray-200
                hp:flex-col
                hp:items-start
                hp:gap-3
              "
            >
              {/* TITLE + INDEX */}
              <div className="flex items-center gap-3">
                {/* Index badge */}
                <div className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-lg bg-[#0d3b66] text-white font-semibold text-xs md:text-sm shrink-0">
                  {index + 1}
                </div>

                {/* Title */}
                <div className="min-w-0">
                  <h4 className="text-sm font-medium text-[#0d3b66] leading-snug hp:text-xs truncate">
                    Direct Object
                    {directObject.name && ` : ${directObject.name}`}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {getTypeLabel(objectTypeOptions, directObject.type)} Type
                  </p>
                </div>
              </div>

              {/* ACTION BUTTONS (DESKTOP) */}
              <div className="flex items-center gap-3 hp:hidden">
                {/* COPY & PASTE */}
                <div className="flex items-center gap-2 ml-2">
                  <button
                    onClick={() => onCopyDo(directObject)}
                    title="Copy this Direct Object"
                    className="flex justify-center items-center w-9 h-9 lg:w-10 lg:h-10 rounded-md sm:rounded-lg border bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                  >
                    <Copy className="w-4 lg:w-4.5 h-4 lg:h-4.5" />
                  </button>

                  <button
                    onClick={() => onPasteDo(directObject.idDo)}
                    disabled={!hasClipboard}
                    title={
                      hasClipboard
                        ? "Paste copied Direct Object"
                        : "No copied Direct Object"
                    }
                    className={`flex justify-center items-center w-9 h-9 lg:w-10 lg:h-10 rounded-md sm:rounded-lg border transition ${
                      hasClipboard
                        ? "bg-green-50 text-green-600 hover:bg-green-100"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    <ClipboardPaste className="w-4 lg:w-4.5 h-4 lg:h-4.5" />
                  </button>
                </div>

                {/* DIVIDER */}
                <div className="h-8 w-px bg-gray-300 opacity-70" />

                {/* RESET BUTTON */}
                <button
                  onClick={() => resetCurrentDo(directObject.idDo)}
                  className="flex justify-center items-center gap-2 px-4 py-2 md:px-5 lg:py-2.5 rounded-lg text-sm font-medium bg-white hover:bg-red-50 text-red-500 hover:text-red-600 border border-red-300 transition-colors"
                >
                  <RotateCcw className="w-4 lg:w-4.5 h-4 lg:h-4.5" />
                  Reset
                </button>

                {/* DELETE BUTTON */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmDeleteDo(directObject.idDo);
                  }}
                  className="flex justify-center items-center gap-2 px-4 py-2 md:px-5 lg:py-2.5 rounded-lg text-sm font-medium bg-red-50 hover:bg-red-100 text-red-600 ring-1 ring-inset ring-red-200 hover:ring-red-300 shadow-sm transition-all"
                >
                  <Trash2 className="w-4 lg:w-4.5 h-4 lg:h-4.5" />
                  Delete Object
                </button>
              </div>

              {/* ACTION BUTTONS (MOBILE / hp) */}
              <div className="hidden hp:flex items-center justify-between gap-2 w-full">
                {/* LEFT: COPY & PASTE */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onCopyDo(directObject)}
                    title="Copy"
                    className="w-[34px] h-[34px] flex-shrink-0 rounded-md border bg-blue-50 text-blue-600 hover:bg-blue-100 transition flex items-center justify-center"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onPasteDo(directObject.idDo)}
                    disabled={!hasClipboard}
                    title="Paste"
                    className={`w-[34px] h-[34px] flex-shrink-0 rounded-md border transition flex items-center justify-center ${
                      hasClipboard
                        ? "bg-green-50 text-green-600 hover:bg-green-100"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* RIGHT: RESET & DELETE */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => resetCurrentDo(directObject.idDo)}
                    title="Reset"
                    className="w-[34px] h-[34px] flex-shrink-0 rounded-md border border-red-300 bg-white text-red-500 hover:bg-red-50 hover:text-red-600 transition flex items-center justify-center"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDeleteDo(directObject.idDo);
                    }}
                    title="Delete"
                    className="w-[34px] h-[34px] flex-shrink-0 rounded-md border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 transition flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* FORM INPUT WRAPPER */}
            <div>
              <div
                className="
                  grid grid-cols-5 gap-x-3 gap-y-6
                  xl:flex xl:flex-row xl:flex-nowrap xl:items-start xl:gap-x-2 2xl:gap-x-3
                  hp:grid hp:grid-cols-2 hp:gap-3 hp:gap-y-6
                "
              >
                {/* Direct Object Name Input */}
                <div className="relative col-span-2 xl:flex-[2] min-w-0 hp:w-full hp:col-span-2">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Object Name{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <input
                    id={`do-${directObject.idDo}-name`}
                    type="text"
                    value={directObject.name}
                    onChange={(e) =>
                      onUpdate(directObject.idDo, { name: e.target.value })
                    }
                    placeholder="e.g., 灯具"
                    className={`${inputStyle(doError.name)} px-3 2xl:px-4`}
                  />
                  <ErrorStyle show={doError.name} text={doError.name} />
                </div>

                {/* Type of Direct Object Selector */}
                <div className="relative xl:w-[130px] xl:flex-none min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Object Type{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                    {isOldJil && !readOnly && (
                      <span className="ml-1 text-[13px] text-gray-400 font-normal">
                        (Omni only)
                      </span>
                    )}
                  </label>
                  <FormSelect
                    id={`do-${directObject.idDo}-type`}
                    value={isOldJil ? "omni" : directObject.type || "omni"}
                    onChange={(val) => {
                      if (!isOldJil) {
                        onUpdate(directObject.idDo, { type: val });
                      }
                    }}
                    options={availableTypeOptions}
                    loading={objectTypesLoading}
                    disabled={readOnly || isOldJil || objectTypesFailed}
                    hasError={
                      !isOldJil && !!(doError.type || objectTypesFailed)
                    }
                    placeholder={
                      objectTypesFailed ? "Failed to load" : "Select Type"
                    }
                  />
                  {objectTypesFailed ? (
                    <div className="absolute left-0 -bottom-4 md:-bottom-5 flex items-center gap-1 text-[9px] md:text-[11px] text-red-500">
                      <span>Failed to load.</span>
                      <button
                        type="button"
                        onClick={refetchObjectTypes}
                        className="underline hover:text-red-600"
                      >
                        Retry
                      </button>
                    </div>
                  ) : (
                    <ErrorStyle show={doError.type} text={doError.type} />
                  )}
                </div>

                {/* Front Area Direct Object Input */}
                <div className="relative xl:flex-1 min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Front Area{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`do-${directObject.idDo}-frontArea`}
                      type="number"
                      min={0}
                      value={directObject.frontArea}
                      onChange={(e) =>
                        onUpdate(directObject.idDo, {
                          frontArea: e.target.value,
                        })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(doError.frontArea)} pl-3 2xl:pl-4 pr-6`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      m<sup>2</sup>
                    </span>
                  </div>
                  <ErrorStyle
                    show={doError.frontArea}
                    text={doError.frontArea}
                  />
                </div>

                {/* Side Area Direct Object Input */}
                {directObject.type === "directional" && (
                  <div className="relative xl:flex-1 min-w-0 hp:w-full">
                    <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                      Side Area{" "}
                      <span className="text-red-500 ml-1 font-semibold">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id={`do-${directObject.idDo}-sideArea`}
                        type="number"
                        min={0}
                        value={directObject.sideArea}
                        onChange={(e) =>
                          onUpdate(directObject.idDo, {
                            sideArea: e.target.value,
                          })
                        }
                        onWheel={(e) => e.target.blur()}
                        className={`${inputStyle(doError.sideArea)} pl-3 2xl:pl-4 pr-6`}
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                        m<sup>2</sup>
                      </span>
                    </div>
                    <ErrorStyle
                      show={doError.sideArea}
                      text={doError.sideArea}
                    />
                  </div>
                )}

                {/* Weight Direct Object Input */}
                <div className="relative xl:flex-1 min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Weight{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`do-${directObject.idDo}-weight`}
                      type="number"
                      min={0}
                      value={directObject.weight}
                      onChange={(e) =>
                        onUpdate(directObject.idDo, { weight: e.target.value })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(doError.weight)} pl-3 2xl:pl-4 pr-5`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      kg
                    </span>
                  </div>
                  <ErrorStyle show={doError.weight} text={doError.weight} />
                </div>

                {/* Height Direct Object Input */}
                <div className="relative xl:flex-1 min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Height{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`do-${directObject.idDo}-zHeight`}
                      type="number"
                      step="any"
                      inputMode="decimal"
                      min={0}
                      value={directObject.zHeight}
                      onChange={(e) =>
                        onUpdate(directObject.idDo, { zHeight: e.target.value })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(doError.zHeight)} pl-3 2xl:pl-4 pr-7`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      m
                    </span>
                  </div>
                  <ErrorStyle show={doError.zHeight} text={doError.zHeight} />
                </div>

                {/* nnC Direct Object Input */}
                <div className="relative xl:flex-[0.8] min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    nnC{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <input
                    id={`do-${directObject.idDo}-nnC`}
                    type="number"
                    min={0}
                    value={directObject.nnC}
                    onChange={(e) =>
                      onUpdate(directObject.idDo, { nnC: e.target.value })
                    }
                    onWheel={(e) => e.target.blur()}
                    className={`${inputStyle(doError.nnC)} px-3 2xl:px-4`}
                  />
                  <ErrorStyle show={doError.nnC} text={doError.nnC} />
                </div>

                {/* Quantity Direct Object Input */}
                <div className="relative xl:flex-[0.8] min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Quantity{" "}
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`do-${directObject.idDo}-quantity`}
                      type="number"
                      min={0}
                      value={directObject.quantity}
                      onChange={(e) =>
                        onUpdate(directObject.idDo, {
                          quantity: e.target.value,
                        })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(doError.quantity)} pl-3 2xl:pl-4 pr-7`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      pcs
                    </span>
                  </div>
                  <ErrorStyle show={doError.quantity} text={doError.quantity} />
                </div>

                {/* Fix Angle Direct Object Input */}
                {directObject.type === "directional" && (
                  <div className="relative xl:flex-1 min-w-0 hp:w-full">
                    <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                      Fix Angle{" "}
                      <span className="text-red-500 ml-1 font-semibold">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id={`do-${directObject.idDo}-fixAngle`}
                        type="number"
                        value={directObject.fixAngle}
                        onChange={(e) =>
                          onUpdate(directObject.idDo, {
                            fixAngle: e.target.value,
                          })
                        }
                        onWheel={(e) => e.target.blur()}
                        className={`${inputStyle(doError.fixAngle)}  pl-3 2xl:pl-4 pr-7`}
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                        deg
                      </span>
                    </div>
                    <ErrorStyle
                      show={doError.fixAngle}
                      text={doError.fixAngle}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
      {/* Divider */}
      <div className="border-t border-gray-200"></div>

      {/* FOOTER: LEFT (Reset Button) & RIGHT (Next Input) */}
      <div className="flex justify-center items-center p-6 hp:p-4">
        {/* Add Button */}
        <button
          onClick={handleAddDo}
          disabled={directObjects.length >= 10}
          className={`
            w-full py-2 lg:py-2.5 font-medium text-sm rounded-md sm:rounded-lg
            flex items-center justify-center gap-2
            transition-all duration-200

            ${
              directObjects.length >= 10
                ? "border-2 border-dashed border-gray-300 text-gray-400 cursor-not-allowed opacity-50"
                : "border-2 border-dashed border-[#3399cc] text-[#3399cc] bg-transparent hover:bg-[#3399cc] hover:text-white"
            }

            hp:text-xs
          `}
        >
          <Plus className="w-3.5 sm:w-4 lg:w-4.5 h-3.5 sm:h-4 lg:h-4.5" />
          Add Object
        </button>
      </div>
    </div>
  );
}
