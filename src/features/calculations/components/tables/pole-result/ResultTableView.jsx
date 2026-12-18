// src/features/calculations/components/tables/pole-result/ResultTableView.jsx
import React from "react";
import PropTypes from "prop-types";
import { FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { SummaryResultTable } from "./SummaryResultTable";
import { OpeningSummaryTable } from "../opening-result/OpeningResultTable";
import { BaseplateSummaryTable } from "../baseplate-result/BaseplateResultTable";
import { FoundationSummaryTable } from "../foundation-result/FoundationResultTable";

export function ResultsTableView({
  results = [],
  display = null,
  calculationKey = 0,
  openingResult = null,
  baseplateResult = null,
  foundationResult = null,
  title = "Summary",
}) {
  const hasResults = Array.isArray(results) && results.length > 0;
  const hasOpeningResult = Boolean(
    openingResult &&
      ((Array.isArray(openingResult.items) && openingResult.items.length > 0) ||
        openingResult.governing ||
        openingResult.openingType?.type ||
        openingResult.status ||
        openingResult.utilizationRatio !== undefined ||
        openingResult.safetyFactor !== undefined),
  );
  const hasBaseplateResult = Boolean(
    baseplateResult &&
      ((Array.isArray(baseplateResult.checks) &&
        baseplateResult.checks.length > 0) ||
        (Array.isArray(baseplateResult.items) &&
          baseplateResult.items.length > 0) ||
        baseplateResult.governing ||
        baseplateResult.status),
  );
  const hasFoundationResult = Boolean(
    foundationResult &&
      (foundationResult.type ||
        foundationResult.foundationType?.type ||
        foundationResult.status ||
        foundationResult.safetyFactor !== undefined ||
        foundationResult.utilizationRatio !== undefined),
  );
  const hasExtraSections =
    hasOpeningResult || hasBaseplateResult || hasFoundationResult;

  return (
    <div className="bg-white rounded border border-gray-300 overflow-hidden">
      {/* ── Header ── */}
      <div className="px-6 py-4 hp:px-4 hp:py-3 flex items-center gap-3 hp:gap-2 border-b border-gray-200">
        <div className="bg-blue-50 p-2 hp:p-1.5 rounded shrink-0 border border-blue-200 ">
          <CheckCircle2 className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-gray-900 text-sm hp:text-xs font-semibold mb-0.5">
            {title}
          </h2>
        </div>
      </div>

      {/* ── Evaluation Summary Tables ── */}
      {hasResults ? (
        hasExtraSections ? (
          <div className="divide-y divide-gray-200">
            <div>
              <div className="px-4 sm:px-6 pt-4 pb-0 flex items-center gap-2">
                <div className="w-1 h-4 bg-[#3399cc] rounded-full" />
                <h3 className="text-[#0d3b66] text-xs md:text-sm font-semibold">
                  Structural
                </h3>
              </div>
              <SummaryResultTable
                resultPole={results}
                display={display}
                calculationKey={calculationKey}
              />
            </div>

            {hasOpeningResult && (
              <div>
                <div className="px-4 sm:px-6 pt-5 pb-0 flex items-center gap-2">
                  <div className="w-1 h-4 bg-[#3399cc] rounded-full" />
                  <h3 className="text-[#0d3b66] text-xs md:text-sm font-semibold">
                    Opening
                  </h3>
                </div>
                <div className="p-4 sm:p-6">
                  <OpeningSummaryTable
                    openingType={openingResult?.openingType}
                    calculatedOp={openingResult}
                  />
                </div>
              </div>
            )}

            {hasBaseplateResult && (
              <div>
                <div className="px-4 sm:px-6 pt-5 pb-0 flex items-center gap-2">
                  <div className="w-1 h-4 bg-[#3399cc] rounded-full" />
                  <h3 className="text-[#0d3b66] text-xs md:text-sm font-semibold">
                    Baseplate
                  </h3>
                </div>
                <div className="p-4 sm:p-6">
                  <BaseplateSummaryTable data={baseplateResult} />
                </div>
              </div>
            )}

            {hasFoundationResult && (
              <div>
                <div className="px-4 sm:px-6 pt-5 pb-0 flex items-center gap-2">
                  <div className="w-1 h-4 bg-[#3399cc] rounded-full" />
                  <h3 className="text-[#0d3b66] text-xs md:text-sm font-semibold">
                    Foundation
                  </h3>
                </div>
                <div className="p-4 sm:p-6">
                  <FoundationSummaryTable
                    foundationType={foundationResult?.foundationType}
                    data={foundationResult}
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <SummaryResultTable
            resultPole={results}
            display={display}
            calculationKey={calculationKey}
          />
        )
      ) : (
        <div className="p-12 text-center">
          <FileSpreadsheet className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-xs md:text-sm">
            No calculation results yet. Please input pole data and click
            Calculate Results.
          </p>
        </div>
      )}
    </div>
  );
}

ResultsTableView.propTypes = {
  results: PropTypes.arrayOf(PropTypes.object),
  display: PropTypes.object,
  calculationKey: PropTypes.number,
  openingResult: PropTypes.object,
  baseplateResult: PropTypes.object,
  foundationResult: PropTypes.object,
  title: PropTypes.string,
};
