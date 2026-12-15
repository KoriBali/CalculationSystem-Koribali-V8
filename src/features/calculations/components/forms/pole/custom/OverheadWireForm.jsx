import {
  RotateCcw,
  Plus,
  Trash2,
  Copy,
  ClipboardPaste,
  CheckCircle,
  Circle,
} from "lucide-react";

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

/**
 * MAIN COMPONENT
 */
export function OverheadWireForm({
  overheadWires = [],
  wireCountInput,
  setWireCountInput,
  onUpdate,
  errors,
  onAddOhw,
  onCopyOhw,
  onPasteOhw,
  hasClipboard,
  setConfirmDeleteOhw,
  resetCurrentOhw,
  handleAddOhw,
  maxOhw = 8,
}) {
  // Convert input to number for validation
  const ohwValueNumber = Number(wireCountInput);

  // Validate OHW count input (must be 1–maxOhw)
  const isOhwInputValue =
    !wireCountInput ||
    isNaN(wireCountInput) ||
    ohwValueNumber <= 0 ||
    ohwValueNumber > maxOhw;

  return (
    <div className="rounded-b-2xl shadow-sm border border-gray-200 overflow-hidden bg-white hp:rounded-b-xl">
      <div className="px-6 pt-6 pb-3 hp:px-4 hp:pt-4 hp:pb-2">
        <div>
          {/* HEADER OVERHEAD WIRE INPUT */}
          <div className="flex items-center justify-between mb-1">
            <div>
              <h3 className="text-[#0d3b66] flex items-center gap-2 text-xs md:text-sm font-medium hp:text-xs hp:gap-1">
                {/* Decorative line */}
                <div className="w-1 h-5 bg-[#3399cc] rounded-full hp:h-4" />

                {/* Title */}
                <span className="font-semibold">
                  Configure up to {maxOhw} Overhead Wires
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
            {/* Current OHW count display */}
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
                {overheadWires.length}
              </span>
              <span className="text-slate-400">/</span>
              <span className="inline sm:hidden text-slate-600">
                {maxOhw} OHW
              </span>
              <span className="hidden sm:inline text-slate-600">
                {maxOhw} Overhead Wires
              </span>
            </div>

            {/* Input for number of OHW to add */}
            <input
              type="number"
              min={1}
              max={maxOhw}
              placeholder="Input Overhead Wire Number"
              value={wireCountInput}
              onChange={(e) => setWireCountInput(e.target.value)}
              onWheel={(e) => e.target.blur()}
              className="
                w-[233px] px-3.5 py-2 lg:py-2.5 text-center text-sm rounded-md sm:rounded-lg outline-none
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

            {/* Confirm add OHW button */}
            <button
              onClick={onAddOhw}
              disabled={isOhwInputValue}
              className={`
                flex items-center gap-2 px-7 py-2 lg:py-2.5 text-sm font-medium rounded-md sm:rounded-lg
                transition-all border whitespace-nowrap
                hp:px-4
                hp:py-2
                hp:text-xs
                hp:gap-1.5
                hp:flex-shrink-0
                    ${
                      isOhwInputValue
                        ? "bg-gray-50 border-gray-300 text-gray-600 opacity-40 cursor-not-allowed"
                        : "bg-blue-50 border-blue-500 text-blue-700 hover:bg-blue-100"
                    }`}
            >
              {/* Status icon (valid / invalid) */}
              {isOhwInputValue ? (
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
      {overheadWires.length === 0 && (
        <div className="text-center text-gray-400 text-sm py-6 hp:text-xs hp:py-4">
          No Overhead Wire added yet
        </div>
      )}

      {/* LIST OF OHW FORMS */}
      {overheadWires.map((overheadWire, index) => {
        // Get error state for current OHW
        const ohwError = errors?.[overheadWire.idOhw] || {};

        // Check if last item
        const isLast = index === overheadWires.length - 1;

        // Check if multi-purpose-project items exist
        const hasMultiple = overheadWires.length > 1;

        return (
          <div
            key={overheadWire.idOhw}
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
                    Overhead Wire{" "}
                    {overheadWire.name && `: ${overheadWire.name}`}
                  </h4>
                </div>
              </div>

              {/* ACTION BUTTONS (DESKTOP) */}
              <div className="flex items-center gap-3 hp:hidden">
                {/* COPY & PASTE */}
                <div className="flex items-center gap-2 ml-2">
                  {/* Copy OHW */}
                  <button
                    onClick={() => onCopyOhw(overheadWire)}
                    title="Copy this Overhead Wire"
                    className="flex justify-center items-center w-9 h-9 lg:w-10 lg:h-10 rounded-md sm:rounded-lg border bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                  >
                    <Copy className="w-4 lg:w-4.5 h-4 lg:h-4.5" />
                  </button>

                  {/* Paste OHW */}
                  <button
                    onClick={() => onPasteOhw(overheadWire.idOhw)}
                    disabled={!hasClipboard}
                    title={
                      hasClipboard
                        ? "Paste copied Overhead wire"
                        : "No copied Overhead wire"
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
                  onClick={() => resetCurrentOhw(overheadWire.idOhw)}
                  className="flex justify-center items-center gap-2 px-4 py-2 md:px-5 lg:py-2.5 rounded-lg text-sm font-medium bg-white hover:bg-red-50 text-red-500 hover:text-red-600 border border-red-300 transition-colors"
                >
                  <RotateCcw className="w-4 lg:w-4.5 h-4 lg:h-4.5" />
                  Reset
                </button>

                {/* DELETE BUTTON */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmDeleteOhw(overheadWire.idOhw);
                  }}
                  className="flex justify-center items-center gap-2 px-4 py-2 md:px-5 lg:py-2.5 rounded-lg text-sm font-medium bg-red-50 hover:bg-red-100 text-red-600 ring-1 ring-inset ring-red-200 hover:ring-red-300 shadow-sm transition-all"
                >
                  <Trash2 className="w-4 lg:w-4.5 h-4 lg:h-4.5" />
                  Delete OHW
                </button>
              </div>

              {/* ACTION BUTTONS (MOBILE) */}
              <div className="hidden hp:flex items-center justify-between gap-2 w-full">
                {/* LEFT: COPY & PASTE */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onCopyOhw(overheadWire)}
                    title="Copy"
                    className="w-[34px] h-[34px] flex-shrink-0 rounded-md border bg-blue-50 text-blue-600 hover:bg-blue-100 transition flex items-center justify-center"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  {/* Paste OHW */}
                  <button
                    onClick={() => onPasteOhw(overheadWire.idOhw)}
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
                  {/* RESET BUTTON */}
                  <button
                    onClick={() => resetCurrentOhw(overheadWire.idOhw)}
                    title="Reset"
                    className="w-[34px] h-[34px] flex-shrink-0 rounded-md border border-red-300 bg-white text-red-500 hover:bg-red-50 hover:text-red-600 transition flex items-center justify-center"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  {/* DELETE BUTTON */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDeleteOhw(overheadWire.idOhw);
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
                {/* Overhead Wire Name Input */}
                <div className="relative col-span-2 xl:flex-[2] min-w-0 hp:w-full hp:col-span-2">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Overhead Wire Name
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <input
                    id={`ohw-${overheadWire.idOhw}-name`}
                    type="text"
                    value={overheadWire.name}
                    onChange={(e) =>
                      onUpdate(overheadWire.idOhw, { name: e.target.value })
                    }
                    placeholder="e.g., DV2.6-2C"
                    className={`${inputStyle(ohwError.name)} px-3 2xl:px-4`}
                  />
                  <ErrorStyle show={ohwError.name} text={ohwError.name} />
                </div>

                {/* Weight Massa Overhead Wire Input */}
                <div className="relative xl:flex-1 min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Weight
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`ohw-${overheadWire.idOhw}-weight`}
                      type="number"
                      min={0}
                      value={overheadWire.weight}
                      onChange={(e) =>
                        onUpdate(overheadWire.idOhw, {
                          weight: e.target.value,
                        })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(ohwError.weight)} pl-3 2xl:pl-4 pr-10`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      kg/m
                    </span>
                  </div>
                  <ErrorStyle show={ohwError.weight} text={ohwError.weight} />
                </div>

                {/* Diameter Overhead Wire Input */}
                <div className="relative xl:flex-1 min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Diameter
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`ohw-${overheadWire.idOhw}-diameter`}
                      type="number"
                      min={0}
                      value={overheadWire.diameter}
                      onChange={(e) =>
                        onUpdate(overheadWire.idOhw, {
                          diameter: e.target.value,
                        })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(ohwError.diameter)} pl-3 2xl:pl-4 pr-8`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      mm
                    </span>
                  </div>
                  <ErrorStyle
                    show={ohwError.diameter}
                    text={ohwError.diameter}
                  />
                </div>

                {/* Fix Height Overhead Wire Input */}
                <div className="relative xl:flex-1 min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Height
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`ohw-${overheadWire.idOhw}-zHeight`}
                      type="number"
                      step="any"
                      inputMode="decimal"
                      min={0}
                      value={overheadWire.zHeight}
                      onChange={(e) =>
                        onUpdate(overheadWire.idOhw, {
                          zHeight: e.target.value,
                        })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(ohwError.zHeight)} pl-3 2xl:pl-4 pr-8`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      m
                    </span>
                  </div>
                  <ErrorStyle show={ohwError.zHeight} text={ohwError.zHeight} />
                </div>

                {/* Span Overhead Wire Input */}
                <div className="relative xl:flex-1 min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Span
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`ohw-${overheadWire.idOhw}-span`}
                      type="number"
                      step="any"
                      inputMode="decimal"
                      min={0}
                      value={overheadWire.span}
                      onChange={(e) =>
                        onUpdate(overheadWire.idOhw, {
                          span: e.target.value,
                        })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(ohwError.span)} pl-3 2xl:pl-4 pr-8`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      m
                    </span>
                  </div>
                  <ErrorStyle show={ohwError.span} text={ohwError.span} />
                </div>

                {/* Sagging Ratio Overhead Wire Input */}
                <div className="relative xl:flex-[0.8] min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    <span className="xl:hidden 2xl:inline">Sagging Ratio</span>
                    <span className="hidden xl:inline 2xl:hidden">
                      Sag. Ratio
                    </span>
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`ohw-${overheadWire.idOhw}-saggingRatio`}
                      type="number"
                      min={0}
                      value={overheadWire.saggingRatio}
                      onChange={(e) =>
                        onUpdate(overheadWire.idOhw, {
                          saggingRatio: e.target.value,
                        })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(ohwError.saggingRatio)} pl-3 2xl:pl-4 pr-6`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      %
                    </span>
                  </div>
                  <ErrorStyle
                    show={ohwError.saggingRatio}
                    text={ohwError.saggingRatio}
                  />
                </div>

                {/* nnC Overhead Wire Input */}
                <div className="relative xl:flex-[0.8] min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    nnC
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <input
                    id={`ohw-${overheadWire.idOhw}-nnC`}
                    type="number"
                    min={0}
                    value={overheadWire.nnC}
                    onChange={(e) =>
                      onUpdate(overheadWire.idOhw, {
                        nnC: e.target.value,
                      })
                    }
                    onWheel={(e) => e.target.blur()}
                    className={`${inputStyle(ohwError.nnC)} px-3 2xl:px-4`}
                  />
                  <ErrorStyle show={ohwError.nnC} text={ohwError.nnC} />
                </div>

                {/* Fix Angle Overhead Wire Input */}
                <div className="relative xl:flex-1 min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Fix Angle
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`ohw-${overheadWire.idOhw}-fixAngle`}
                      type="number"
                      value={overheadWire.fixAngle}
                      onChange={(e) =>
                        onUpdate(overheadWire.idOhw, {
                          fixAngle: e.target.value,
                        })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(ohwError.fixAngle)} pl-3 2xl:pl-4 pr-8`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      deg
                    </span>
                  </div>
                  <ErrorStyle
                    show={ohwError.fixAngle}
                    text={ohwError.fixAngle}
                  />
                </div>

                {/* Vertical Angle Overhead Wire Input */}
                <div className="relative xl:flex-1 min-w-0 hp:w-full">
                  <label className="block text-sm text-gray-700 mb-2 hp:text-xs hp:mb-1">
                    Vertical Angle
                    <span className="text-red-500 ml-1 font-semibold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id={`ohw-${overheadWire.idOhw}-verticalAngle`}
                      type="number"
                      value={overheadWire.verticalAngle}
                      onChange={(e) =>
                        onUpdate(overheadWire.idOhw, {
                          verticalAngle: e.target.value,
                        })
                      }
                      onWheel={(e) => e.target.blur()}
                      className={`${inputStyle(
                        ohwError.verticalAngle,
                      )} pl-3 2xl:pl-4 pr-8`}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs md:text-sm text-gray-500 pointer-events-none">
                      deg
                    </span>
                  </div>
                  <ErrorStyle
                    show={ohwError.verticalAngle}
                    text={ohwError.verticalAngle}
                  />
                </div>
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
          onClick={handleAddOhw}
          disabled={overheadWires.length >= maxOhw}
          className={`
            w-full py-2 lg:py-2.5 font-medium text-sm rounded-md sm:rounded-lg
            flex items-center justify-center gap-2
            transition-all duration-200
            ${
              overheadWires.length >= maxOhw
                ? "border-2 border-dashed border-gray-300 text-gray-400 cursor-not-allowed opacity-50"
                : "border-2 border-dashed border-[#3399cc] text-[#3399cc] bg-transparent hover:bg-[#3399cc] hover:text-white"
            }

            hp:text-xs
          `}
        >
          <Plus className="w-3.5 sm:w-4 lg:w-4.5 h-3.5 sm:h-4 lg:h-4.5" />
          Add Overhead Wire
        </button>
      </div>
    </div>
  );
}
