import { Calculator, Loader2, Lock, RotateCcw } from "lucide-react";
import { FoundationSummaryTable } from "../../tables/foundation-result/FoundationResultTable";

/**
 * Footer for Manual Input Size and Recommended Size cards:
 * - Manual card (`showCalculateButton = true`): renders the single Calculate / Recalculate button + compact result table.
 * - Recommended card (`showCalculateButton = false`): displays status info & compact result table from API response.
 */
export function FoundationSourceCardFooter({
  foundationType,
  resultData = null,
  isCalculated = false,
  showResults = isCalculated,
  loading = false,
  onCalculate,
  readOnly = false,
  showCalculateButton = true,
  hasAttemptedCalculation = false,
  emptyMessage = null,
  resultId = undefined,
}) {
  const hasResults = Boolean(showResults && resultData);
  const needsRecalculate = hasResults && !loading && !isCalculated;

  if (!showCalculateButton && !showResults && !hasAttemptedCalculation) {
    return (
      <div className="border-t border-gray-100 px-4 py-6 bg-gray-50/40">
        <div className="min-h-[40px] flex items-center">
          <p className="text-sm text-gray-500">
            Recommended size will be filled automatically after calculating
            Manual Input Size.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-gray-100 px-4 py-6 bg-gray-50/40">
      {showCalculateButton ? (
        <div className="flex justify-end">
          {readOnly ? (
            <button
              type="button"
              disabled
              title="Calculations are locked in Read-Only mode"
              className="flex justify-center items-center gap-2 px-5 py-2.5 hp:px-3 hp:py-2 md:px-6 rounded font-medium text-xs md:text-sm bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none"
            >
              <Lock className="w-4 h-4" />
              <span className="whitespace-nowrap">
                {isCalculated ? "Results Locked" : "Calculation Locked"}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onCalculate}
              disabled={loading}
              title={
                needsRecalculate
                  ? "Input values have changed. Click to recalculate results."
                  : "Calculate foundation results"
              }
              className={`flex justify-center items-center gap-2 px-5 py-2.5 hp:px-3 hp:py-2 md:px-6 rounded font-medium text-xs md:text-sm transition-colors ${
                loading
                  ? "bg-[#0d3b66] text-white opacity-60 cursor-not-allowed shadow-sm"
                  : isCalculated
                    ? "bg-[#eef2f6] hover:bg-[#e2e8f0] text-[#0d3b66] ring-1 ring-inset ring-[#d0d7e2] hover:ring-[#b8c2d1] shadow-sm cursor-pointer"
                    : "bg-[#0d3b66] hover:bg-[#0a2e50] text-white shadow-sm cursor-pointer"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="whitespace-nowrap">
                    {hasResults ? "Recalculating..." : "Calculating..."}
                  </span>
                </>
              ) : needsRecalculate ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span className="whitespace-nowrap">Recalculate</span>
                </>
              ) : (
                <>
                  <Calculator className="w-4 h-4" />
                  <span className="whitespace-nowrap">Calculate</span>
                </>
              )}
            </button>
          )}
        </div>
      ) : (
        <div className="min-h-[40px] flex items-center justify-between gap-2">
          <span className="text-sm text-gray-500">
            Calculated automatically from system recommendation
          </span>
        </div>
      )}

      {showResults && resultData ? (
        <div id={resultId} className="pt-6">
          <FoundationSummaryTable
            foundationType={foundationType}
            data={resultData}
          />
        </div>
      ) : !showCalculateButton && hasAttemptedCalculation && emptyMessage ? (
        <div className="pt-4">
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-3 py-2 w-fit">
            {emptyMessage}
          </p>
        </div>
      ) : null}
    </div>
  );
}
