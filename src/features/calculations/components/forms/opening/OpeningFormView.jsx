import { Helmet } from "react-helmet";
import {
  useParams,
  useNavigate,
  useLocation,
  Navigate,
} from "react-router-dom";
import {
  Box,
  CheckCircle,
  Circle,
  RotateCcw,
  ArrowRight,
  ChevronLeft,
  Calculator,
  Lock,
  Loader2,
} from "lucide-react";

import { HeaderCalculationPage } from "../../layout/HeaderCalculationPage";
import { OpeningType } from "./OpeningType";
import { BoxTypeForm } from "./BoxTypeForm";
import { RTypeForm } from "./RTypeForm";
import { SmartTypeForm } from "./SmartTypeForm";
import { OpeningResultTable } from "../../tables/opening-result/OpeningResultTable";
import { ToastModal } from "../../modals/ToastModal";
import { FinishCalculationModal } from "../../modals/FinishCalculationModal";
import { ConfirmSaveDatabaseModal } from "../../modals/ConfirmSaveDatabaseModal";
import { CoverFormModal } from "../../modals/CoverFormModal";
import { CalculationRequiredModal } from "../../modals/CalculationRequiredModal";
import { ConfirmResetAllModal } from "../../modals/ConfirmResetAllModal";
import {
  saveWorkingSessionToDraft,
  clearActiveDraftId,
} from "../../../utils/coreLogic";
import { clearCalculationSession } from "../../../utils";
import { useOpeningForm } from "../../../hooks/useOpeningForm";
import { useReport } from "../../../../report/hooks/useReport";
import { ReportLoadingModal } from "../../../../report/components/modals/ReportLoadingModal";
import { ReportErrorModal } from "../../../../report/components/modals/ReportErrorModal";
import { useState, useEffect } from "react";
import {
  activeDraftRequestPath,
  submitCaseForCheck,
} from "../../../utils/requestCases";
import { useReadOnly } from "../../../contexts/ReadOnlyContext";
import { getUser } from "../../../../../utils/auth";
import { NextStepFoundationCard } from "../common/NextStepFoundationCard";
import { notifyCalculationProgressChanged } from "../../../utils/calculationProgressEvent";
import {
  preloadImagesWhenIdle,
  OPENING_DIAGRAM_IMAGES,
  BASEPLATE_DIAGRAM_IMAGES,
  FOUNDATION_DIAGRAM_IMAGES,
} from "../../../utils/preloadImages";

// Main view for the opening calculation step
export default function OpeningFormView() {
  const { type: paramType, draftId } = useParams();
  const projectType =
    paramType || sessionStorage.getItem("projectType") || "lighting-project";

  const navigate = useNavigate();
  const location = useLocation();
  const isProjectTools = location.pathname.startsWith("/project-tools");
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showDbModal, setShowDbModal] = useState(false);
  const [showCoverModal, setShowCoverModal] = useState(false);
  const [showFinishBlockedModal, setShowFinishBlockedModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  // Read condition to know if standard mode and whether baseplate is enabled
  const condition = (() => {
    try {
      return JSON.parse(
        sessionStorage.getItem(`${projectType}_condition`) || "{}",
      );
    } catch {
      return {};
    }
  })();

  const taperPoleStandard = (() => {
    try {
      return JSON.parse(
        sessionStorage.getItem(`${projectType}_taperPoleStandard`) || "null",
      );
    } catch {
      return null;
    }
  })();

  const isStandard = condition?.poleType === "standard";
  const isEmbedment =
    condition?.groundPosition === "embedment" ||
    condition?.installationPole === "embedment" ||
    taperPoleStandard?.groundPosition === "embedment" ||
    taperPoleStandard?.installationPole === "embedment";
  const hasBaseplate = isStandard && !isEmbedment;
  const isFinalStepInStandard = isStandard && !hasBaseplate;

  // ── Hooks ──
  const opening = useOpeningForm();
  const report = useReport(projectType);
  const { isReadOnly } = useReadOnly();

  // Preload SVG Opening + look-ahead 1 step berikutnya (Baseplate, atau Foundation jika Embedment) saat idle
  useEffect(() => {
    const nextStepImages = hasBaseplate
      ? BASEPLATE_DIAGRAM_IMAGES
      : isStandard
        ? FOUNDATION_DIAGRAM_IMAGES
        : [];
    return preloadImagesWhenIdle([
      ...OPENING_DIAGRAM_IMAGES,
      ...nextStepImages,
    ]);
  }, [hasBaseplate, isStandard]);

  // Compute live height previews for the Moment Evaluation Source radio options
  const activeOpeningSpec =
    opening.openingType?.type === "R"
      ? opening.rType
      : opening.openingType?.type === "smart"
        ? opening.smartType
        : opening.boxType;

  const actualOpeningHeightInfo = (() => {
    const rawCenter = activeOpeningSpec?.opSurfaceHeight;
    const rawCutLen = activeOpeningSpec?.opLength;
    if (
      rawCenter === "" ||
      rawCenter == null ||
      rawCutLen === "" ||
      rawCutLen == null
    ) {
      return null;
    }
    const centerM = Number(rawCenter);
    const cutLenMm = Number(rawCutLen);
    if (Number.isNaN(centerM) || Number.isNaN(cutLenMm)) return null;
    const evalM = Number((centerM - cutLenMm / 2000).toFixed(4));
    const evalMm = Number((evalM * 1000).toFixed(2));
    return { mm: evalMm, m: evalM };
  })();

  const lowestEvaluatedHeightInfo = (() => {
    try {
      const lastPayload = JSON.parse(
        sessionStorage.getItem(`${projectType}_lastStructuralPayload`) ||
          "null",
      );
      const positions = lastPayload?.input?.evaluatedPositionsM;
      if (Array.isArray(positions) && positions.length > 0) {
        const numericPos = positions
          .map(Number)
          .filter((n) => !Number.isNaN(n));
        if (numericPos.length > 0) {
          const minM = Number(Math.min(...numericPos).toFixed(4));
          const minMm = Number((minM * 1000).toFixed(2));
          return { mm: minMm, m: minM };
        }
      }
      const poleConfig = JSON.parse(
        sessionStorage.getItem(`${projectType}_poleConfig`) || "{}",
      );
      const lowestM =
        poleConfig?.lowestHeight !== undefined &&
        poleConfig?.lowestHeight !== ""
          ? Number(poleConfig.lowestHeight)
          : 0;
      if (!Number.isNaN(lowestM)) {
        const roundedM = Number(lowestM.toFixed(4));
        return { mm: Number((roundedM * 1000).toFixed(2)), m: roundedM };
      }
    } catch {
      // Fallback to 0 m when sessionStorage is unavailable
    }
    return { mm: 0, m: 0 };
  })();

  const selectedMomentSource =
    opening.openingType?.momentSource || "lowest_evaluated_height";

  const momentSourceOptions = [
    {
      value: "lowest_evaluated_height",
      label: "Lowest Height of Pole",
      heightBadge: `${lowestEvaluatedHeightInfo.m} m`,
    },
    {
      value: "actual_opening_height",
      label: "Lowest Height of Opening",
      heightBadge: actualOpeningHeightInfo
        ? `${actualOpeningHeightInfo.m} m`
        : "—",
    },
  ];

  const momentSourceSelector = (
    <div className="border-t mx-4 md:mx-6 border-gray-200 pt-5 pb-5">
      <label className="block text-xs md:text-sm text-gray-700 mb-2.5">
        Select Moment Evaluation Height{" "}
        <span className="text-red-500 ml-1 font-semibold">*</span>
      </label>
      <div
        role="radiogroup"
        aria-label="Moment Evaluation Height"
        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl"
      >
        {momentSourceOptions.map((opt) => {
          const isSelected = selectedMomentSource === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isReadOnly}
              onClick={() => {
                if (isReadOnly || isSelected) return;
                opening.updateOpeningType({ momentSource: opt.value });
              }}
              className={`w-full text-left px-3 sm:px-4 py-2 sm:py-2.5 rounded border text-xs md:text-sm flex items-center justify-between gap-2 transition-colors ${
                isReadOnly
                  ? "cursor-not-allowed opacity-70 border-gray-200 bg-gray-50 text-gray-500"
                  : isSelected
                    ? "border-blue-500 bg-blue-50/50 text-blue-900 font-reguler cursor-pointer"
                    : "border-gray-200 hover:border-gray-400 text-gray-700 bg-white cursor-pointer"
              }`}
            >
              <span className="leading-tight truncate">{opt.label}</span>
              <span className="flex items-center gap-2 shrink-0">
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isSelected ? "text-blue-700" : "text-gray-400"
                  }`}
                >
                  {opt.heightBadge}
                </span>
                {isSelected ? (
                  <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500 shrink-0" />
                ) : (
                  <Circle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-300 shrink-0" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  // Check whether Structural calculation has been completed (required before Opening in Project Tools)
  const hasStructuralResults = (() => {
    try {
      const rawResults = JSON.parse(
        sessionStorage.getItem(`${projectType}_results`) || "[]",
      );
      const isCalcPole = JSON.parse(
        sessionStorage.getItem(`${projectType}_isCalculatedPole`) || "false",
      );
      return (
        Array.isArray(rawResults) &&
        rawResults.length > 0 &&
        (Boolean(isCalcPole) || isReadOnly)
      );
    } catch {
      return false;
    }
  })();

  if (isProjectTools && (!isStandard || !hasStructuralResults)) {
    return <Navigate to="/project-tools/structural" replace />;
  }

  const handleBack = () => {
    if (isProjectTools) {
      navigate("/project-tools/structural");
      return;
    }
    opening.goBack();
  };

  const hasOpeningResults = Boolean(
    opening.showResultsOp &&
      opening.calculatedOp &&
      Object.keys(opening.calculatedOp).length > 0,
  );
  const needsRecalculate =
    hasOpeningResults && !opening.loading && !opening.isCalculated;

  const handleCalculate = async () => {
    const ok = await opening.calculate();
    if (ok) {
      setTimeout(() => {
        document
          .getElementById("results-op")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  };

  // Opens cover modal if this is the last step, otherwise navigates to next.
  const handleNextStep = () => {
    if (isProjectTools) {
      // Baseplate and Foundation depend only on Structural (parallel to Opening),
      // so allow moving to the next sibling tab freely — matching the unlocked tab bar.
      if (hasBaseplate) {
        navigate("/project-tools/baseplate");
        return;
      }
      if (isStandard) {
        navigate("/project-tools/foundation");
        return;
      }
      if (!isReadOnly && !opening.isCalculated) {
        setShowFinishBlockedModal(true);
        return;
      }
      navigate("/project-tools/result", {
        state: { justCalculated: true, calcTimestamp: Date.now() },
      });
      return;
    }
    if (isReadOnly) {
      const result = opening.finish(true);
      if (result === "OPEN_COVER") {
        navigate(`/projects/${projectType}/${draftId}/report`);
      }
      return;
    }
    if (!opening.isCalculated) {
      opening.showToast('Click "Calculate" first', "error");
      return;
    }
    const result = opening.finish();
    if (result === "OPEN_COVER") {
      setShowFinishModal(true);
    }
  };

  const handleConfirmCover = async (overrideCover) => {
    const success = await report.makeReport({
      isCalculated: opening.isCalculated,
      showToast: opening.showToast,
      coverOverride: overrideCover,
      draftIdOverride: draftId,
    });
    if (success) {
      setShowCoverModal(false);
    }
  };

  const handleGenerateReportClick = async () => {
    setShowFinishModal(false);
    if (isProjectTools) {
      await report.makeReport({
        isCalculated: opening.isCalculated,
        showToast: opening.showToast,
      });
      return;
    }
    if (draftId) {
      saveWorkingSessionToDraft(projectType, draftId);
    }
    handleConfirmCover();
  };

  const handleResetInputs = () => {
    if (isReadOnly) return;
    if (opening.openingType?.type === "box") {
      opening.updateBoxType({
        boxWidth: "",
        boxDehaba: "",
        opWidth: "",
        boxHeight: "",
        opSurfaceHeight: "",
        opLength: "",
        openingDirection: "",
      });
    } else if (opening.openingType?.type === "R") {
      opening.updateRType({
        opWidth: "",
        opSurfaceHeight: "",
        opLength: "",
        openingDirection: "",
      });
    } else if (opening.openingType?.type === "smart") {
      opening.updateSmartType({
        opWidth: "",
        opSurfaceHeight: "",
        opLength: "",
        flatBarThickness: "",
        flatBarLength: "",
        flatBarDistance: "",
        openingDirection: "",
      });
    }
  };

  const actionButtonLabel = isProjectTools
    ? hasBaseplate
      ? "Next: Baseplate"
      : isStandard
        ? "Next: Foundation"
        : "Next: Result"
    : opening.buttonLabel;
  const hideActionNextButton = isProjectTools ? false : isFinalStepInStandard;

  const handleSaveDraft = () => {
    saveWorkingSessionToDraft(projectType, draftId);
    opening.showToast("Draft successfully saved!", "success");
    setShowFinishModal(false);
  };

  const handleSaveDatabaseClick = () => {
    setShowFinishModal(false);
    setShowDbModal(true);
  };

  const handleConfirmSaveDb = () => {
    saveWorkingSessionToDraft(projectType, draftId);
    submitCaseForCheck(draftId, getUser());
    opening.showToast("Case saved and submitted for checking!", "success");
    setShowDbModal(false);
    // Back to the case's request — read before the session is cleared.
    const backPath = activeDraftRequestPath(projectType);
    setTimeout(() => {
      clearCalculationSession(projectType);
      clearActiveDraftId(projectType);
      navigate(backPath);
    }, 2000);
  };

  return (
    <>
      <div className="flex flex-col h-full">
        <Helmet>
          <title>Calculation Opening - KORI BALI</title>
          <meta
            name="calculation"
            content="Calculation System CV. KORI BALI membantu Anda menghitung dan menganalisis struktur pole dengan mudah."
          />
        </Helmet>

        <div
          className={
            isProjectTools
              ? "w-full"
              : "flex-1 rounded-t-2xl hp:rounded-t-xl bg-gray-50"
          }
        >
          {!isProjectTools && <HeaderCalculationPage />}

          <div className="w-full max-w-[1440px] mx-auto pt-0 pb-24 sm:pb-8">
            {/* ── Opening configuration (Opening Type + Detail) ── */}
            <div className="border border-gray-300 rounded bg-white overflow-hidden">
              <div className="p-5 space-y-6">
                {/* ── Opening Type selector ── */}
                <div>
                  <h3 className="text-[#0d3b66] mb-3 flex items-center gap-1.5 md:gap-2 text-xs md:text-sm font-medium">
                    <span className="w-1 h-4 md:h-5 bg-[#3399cc] rounded-full inline-block shrink-0" />
                    <span>
                      Select Opening Type{" "}
                      <span className="text-red-500 font-semibold">*</span>
                    </span>
                  </h3>
                  <OpeningType
                    openingType={opening.openingType}
                    onUpdate={opening.updateOpeningType}
                    errors={opening.openingTypeErrors}
                    readOnly={isReadOnly}
                  />
                </div>

                {/* ── Opening detail section ── */}
                <div>
                  <h3 className="text-[#0d3b66] mb-3 flex items-center gap-1.5 md:gap-2 text-xs md:text-sm font-medium">
                    <span className="w-1 h-4 md:h-5 bg-[#3399cc] rounded-full inline-block shrink-0" />
                    Opening Specifications{" "}
                    <span className="text-red-500 font-semibold">*</span>
                  </h3>

                  {/* Empty state — prompt user to select type first */}
                  {!opening.openingType.type && (
                    <div className="bg-white rounded border border-gray-200">
                      <div className="flex flex-col items-center justify-center text-center py-10">
                        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                          <Box className="w-6 h-6 text-gray-400" />
                        </div>
                        <p className="text-gray-500 text-sm">
                          Please select opening type first
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          Choose the type above to configure parameters
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Box type form */}
                  {opening.openingType.type === "box" && (
                    <BoxTypeForm
                      boxType={opening.boxType}
                      onUpdate={opening.updateBoxType}
                      errors={opening.boxTypeErrors}
                      isCalculationAndDrawing={opening.isCalculationAndDrawing}
                      readOnly={isReadOnly}
                      extraContent={momentSourceSelector}
                    />
                  )}

                  {/* R type form */}
                  {opening.openingType.type === "R" && (
                    <RTypeForm
                      rType={opening.rType}
                      onUpdate={opening.updateRType}
                      errors={opening.rTypeErrors}
                      isCalculationAndDrawing={opening.isCalculationAndDrawing}
                      readOnly={isReadOnly}
                      extraContent={momentSourceSelector}
                    />
                  )}

                  {/* Smart type form */}
                  {opening.openingType.type === "smart" && (
                    <SmartTypeForm
                      smartType={opening.smartType}
                      onUpdate={opening.updateSmartType}
                      errors={opening.smartTypeErrors}
                      isCalculationAndDrawing={opening.isCalculationAndDrawing}
                      readOnly={isReadOnly}
                      extraContent={momentSourceSelector}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* ── Action buttons (outside white card — matches Structural page layout) ── */}
            {opening.openingType.type && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pt-[30px] border-t border-gray-200">
                {/* Left group: Back + Reset */}
                <div className="flex items-center gap-3 hp:gap-2">
                  <button
                    type="button"
                    onClick={handleBack}
                    title="Back"
                    className="flex justify-center items-center gap-2 px-5 py-2.5 hp:px-3 hp:py-2 md:px-6
                      rounded font-medium bg-[#eef2f6] hover:bg-[#e2e8f0] text-[#0d3b66] text-xs md:text-sm
                      ring-1 ring-inset ring-[#d0d7e2] hover:ring-[#b8c2d1] shadow-sm transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hp:hidden">Back</span>
                  </button>

                  {!isReadOnly && (
                    <>
                      <span
                        aria-hidden="true"
                        className="h-6 w-px bg-gray-300 mx-1 hp:mx-0.5"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetModal(true)}
                        title="Reset"
                        className="flex justify-center items-center gap-2 px-5 py-2.5 hp:px-3 hp:py-2 md:px-6
                          rounded font-medium bg-white hover:bg-red-50 text-red-500 hover:text-red-600 text-xs md:text-sm
                          border border-red-300 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span className="hp:hidden">Reset</span>
                      </button>
                    </>
                  )}
                </div>

                {/* Right group: Calculate Results + Finish */}
                <div className="flex items-center gap-3 hp:gap-2">
                  {isReadOnly ? (
                    <button
                      type="button"
                      disabled
                      title="Calculations are locked in Read-Only mode"
                      className="flex justify-center items-center gap-2 px-5 py-2.5 hp:px-4 hp:py-2 md:px-6 rounded font-medium text-xs md:text-sm bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none"
                    >
                      <Lock className="w-4 h-4" />
                      <span className="hp:text-[11px] whitespace-nowrap">
                        {opening.isCalculated
                          ? "Results Locked"
                          : "Calculation Locked"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCalculate}
                      disabled={opening.loading}
                      title={
                        needsRecalculate
                          ? "Input values have changed. Click to recalculate results."
                          : "Calculate opening results"
                      }
                      className={`flex justify-center items-center gap-2 px-5 py-2.5 hp:px-4 hp:py-2 md:px-6
                        rounded font-medium text-xs md:text-sm transition-colors
                        ${
                          opening.loading
                            ? "bg-[#0d3b66] text-white opacity-60 cursor-not-allowed shadow-sm"
                            : opening.isCalculated
                              ? "bg-[#eef2f6] hover:bg-[#e2e8f0] text-[#0d3b66] ring-1 ring-inset ring-[#d0d7e2] hover:ring-[#b8c2d1] shadow-sm cursor-pointer"
                              : "bg-[#0d3b66] hover:bg-[#0a2e50] text-white shadow-sm cursor-pointer"
                        }`}
                    >
                      {opening.loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="hp:text-[11px] whitespace-nowrap">
                            {hasOpeningResults
                              ? "Recalculating..."
                              : "Calculating..."}
                          </span>
                        </>
                      ) : needsRecalculate ? (
                        <>
                          <RotateCcw className="w-4 h-4" />
                          <span className="hp:text-[11px] whitespace-nowrap">
                            Recalculate
                          </span>
                        </>
                      ) : (
                        <>
                          <Calculator className="w-4 h-4" />
                          <span className="hp:text-[11px] whitespace-nowrap">
                            Calculate
                          </span>
                        </>
                      )}
                    </button>
                  )}

                  {!hideActionNextButton &&
                    (isReadOnly ? (
                      <button
                        type="button"
                        onClick={handleNextStep}
                        title={actionButtonLabel}
                        className="flex justify-center items-center gap-2 px-5 py-2.5 hp:px-3 hp:py-2 md:px-6
                          rounded font-medium transition-colors text-xs md:text-sm bg-[#0d3b66] hover:bg-[#0a2e50] text-white shadow-sm cursor-pointer"
                      >
                        <span className="hp:hidden">{actionButtonLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNextStep}
                        disabled={opening.loading}
                        aria-disabled={
                          !(isProjectTools && isStandard) &&
                          !opening.isCalculated
                        }
                        title={
                          !(isProjectTools && isStandard) &&
                          !opening.isCalculated
                            ? 'Click "Calculate" first'
                            : actionButtonLabel
                        }
                        className={`flex justify-center items-center gap-2 px-5 py-2.5 hp:px-3 hp:py-2 md:px-6
                          rounded font-medium transition-colors text-xs md:text-sm
                          ${
                            opening.loading
                              ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none"
                              : isProjectTools && isStandard && !opening.isCalculated
                                ? "bg-[#eef2f6] hover:bg-[#e2e8f0] text-[#0d3b66] ring-1 ring-inset ring-[#d0d7e2] hover:ring-[#b8c2d1] shadow-sm cursor-pointer"
                                : !opening.isCalculated
                                  ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none"
                                  : "bg-[#0d3b66] hover:bg-[#0a2e50] text-white shadow-sm cursor-pointer"
                          }`}
                      >
                        <span className="hp:hidden">{actionButtonLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* ── Next Step Card (When Opening is the last tab in Standard Embedment mode) ── */}
            {!isProjectTools && isFinalStepInStandard && (
              <NextStepFoundationCard
                parentType="opening"
                projectType={projectType}
                isCalculated={opening.isCalculated}
                isReadOnly={isReadOnly}
                initialOption={
                  condition?.foundationEnabled ? "foundation" : null
                }
                onProceedToFoundation={() => {
                  sessionStorage.setItem(
                    `${projectType}_foundation_step_choice`,
                    "foundation",
                  );
                  const raw = sessionStorage.getItem(
                    `${projectType}_condition`,
                  );
                  const prev = raw ? JSON.parse(raw) : {};
                  const next = { ...prev, foundationEnabled: true };
                  sessionStorage.setItem(
                    `${projectType}_condition`,
                    JSON.stringify(next),
                  );

                  const rawConfig = sessionStorage.getItem(
                    `${projectType}_calculation_config`,
                  );
                  const prevConfig = rawConfig ? JSON.parse(rawConfig) : {};
                  sessionStorage.setItem(
                    `${projectType}_calculation_config`,
                    JSON.stringify({ ...prevConfig, foundation: true }),
                  );
                  notifyCalculationProgressChanged();
                  navigate(
                    isProjectTools
                      ? `/project-tools/foundation`
                      : `/projects/${projectType}/${draftId}/foundation`,
                  );
                }}
                onFinishWithoutFoundation={() => {
                  sessionStorage.setItem(
                    `${projectType}_foundation_step_choice`,
                    "finish",
                  );
                  const raw = sessionStorage.getItem(
                    `${projectType}_condition`,
                  );
                  const prev = raw ? JSON.parse(raw) : {};
                  const next = { ...prev, foundationEnabled: false };
                  sessionStorage.setItem(
                    `${projectType}_condition`,
                    JSON.stringify(next),
                  );

                  const rawConfig = sessionStorage.getItem(
                    `${projectType}_calculation_config`,
                  );
                  const prevConfig = rawConfig ? JSON.parse(rawConfig) : {};
                  sessionStorage.setItem(
                    `${projectType}_calculation_config`,
                    JSON.stringify({ ...prevConfig, foundation: false }),
                  );
                  notifyCalculationProgressChanged();
                  handleGenerateReportClick();
                }}
              />
            )}

            {/* ── Result table ── */}
            <div id="results-op" className="scroll-mt-6">
              {opening.showResultsOp && (
                <OpeningResultTable
                  openingType={opening.calculatedOp?.openingType}
                  calculatedOp={opening.calculatedOp}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Toast notification ── */}
      <FinishCalculationModal
        open={showFinishModal}
        onClose={() => setShowFinishModal(false)}
        onSaveDraft={handleSaveDraft}
        onSaveDatabase={handleSaveDatabaseClick}
        onGenerateReport={handleGenerateReportClick}
      />
      <ConfirmSaveDatabaseModal
        open={showDbModal}
        onClose={() => setShowDbModal(false)}
        onConfirm={handleConfirmSaveDb}
      />
      <ToastModal
        toast={opening.toast}
        onClose={() => opening.setToast(null)}
      />
      <CoverFormModal
        open={showCoverModal}
        onClose={() => {
          setShowCoverModal(false);
          setShowFinishModal(true);
        }}
        projectType={projectType}
        draftId={draftId}
        onConfirm={handleConfirmCover}
      />

      {/* ── Calculation Required Modal (Opening -> Baseplate/Result) ── */}
      <CalculationRequiredModal
        open={showFinishBlockedModal}
        onClose={() => setShowFinishBlockedModal(false)}
        title="Calculation Notice"
        message={
          hasBaseplate
            ? 'Please click "Calculate" on this Opening page first before proceeding to the Baseplate page.'
            : 'Please click "Calculate" on this Opening page first before proceeding to the Result page.'
        }
      />

      {/* ── Reset Confirmation Modal ── */}
      <ConfirmResetAllModal
        open={showResetModal}
        onClose={() => setShowResetModal(false)}
        onReset={handleResetInputs}
        title="Reset all inputs on this section?"
        description="This will clear all inputs entered in this section. This action cannot be undone."
      />

      {/* ── Report Generation Loading & Error Modals ── */}
      <ReportLoadingModal open={report.isGeneratingReport} />
      <ReportErrorModal
        open={Boolean(report.reportError)}
        onClose={report.clearReportError}
        title={report.reportError?.title}
        message={report.reportError?.message}
        details={report.reportError?.details}
        status={report.reportError?.status}
        onRetry={() => {
          report.clearReportError();
          handleConfirmCover();
        }}
        onBackToCalculation={report.clearReportError}
      />
    </>
  );
}
