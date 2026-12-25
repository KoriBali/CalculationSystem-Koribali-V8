import { Helmet } from "react-helmet";
import {
  useParams,
  useNavigate,
  useLocation,
  Navigate,
} from "react-router-dom";
import {
  Box,
  RotateCcw,
  ArrowRight,
  ChevronLeft,
  Calculator,
  Lock,
  Loader2,
  CheckCircle,
  Circle,
} from "lucide-react";

import { HeaderCalculationPage } from "../../layout/HeaderCalculationPage";
import { BaseplateType } from "./BaseplateType";
import { FourRibTypeForm } from "./FourRibTypeForm";
import { EightRibTypeForm } from "./EightRibTypeForm";
import { RoundFourRibTypeForm } from "./RoundFourRibTypeForm";
import { BaseplateResultTable } from "../../tables/baseplate-result/BaseplateResultTable";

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

import { useBaseplateForm } from "../../../hooks/useBaseplateForm";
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
import { getCalculationProgress } from "../../../utils/calculationFingerprint";
import {
  preloadImagesWhenIdle,
  BASEPLATE_DIAGRAM_IMAGES,
  FOUNDATION_DIAGRAM_IMAGES,
} from "../../../utils/preloadImages";

// Main view component for baseplate calculation form (matches OpeningFormView layout & UX)
export default function BaseplateFormView() {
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
  const [finishBlockedConfig, setFinishBlockedConfig] = useState({
    message:
      'Please click "Calculate" on this Baseplate page first before proceeding to the Result page.',
    actionLabel: null,
    targetPath: null,
  });
  const [showResetModal, setShowResetModal] = useState(false);

  // Read condition & taperPoleStandard to check Standard + non-Embedment eligibility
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

  // ── Hooks ──
  const {
    baseplateType,
    fourRibType,
    eightRibFourBoltType,
    eightRibType,
    roundFourRibFourBoltType,
    baseplateTypeErrors,
    fourRibTypeErrors,
    eightRibFourBoltTypeErrors,
    eightRibTypeErrors,
    roundFourRibFourBoltTypeErrors,
    isCalculated,
    showResultsBaseplate,
    calculatedBaseplate,
    buttonLabel,
    toast,
    loading,

    handleBaseplateTypeUpdate,
    handleFourRibTypeUpdate,
    handleEightRibFourBoltTypeUpdate,
    handleEightRibTypeUpdate,
    handleRoundFourRibFourBoltTypeUpdate,
    handleCalculate: runBaseplateCalculate,
    handleFinish,
    handleBack: goBackStep,
    setToast,
    showToast,
  } = useBaseplateForm();

  const report = useReport(projectType);
  const { isReadOnly } = useReadOnly();

  // Preload SVG Baseplate + Foundation (step berikutnya) saat idle
  useEffect(() => {
    const nextStepImages = isStandard ? FOUNDATION_DIAGRAM_IMAGES : [];
    return preloadImagesWhenIdle([
      ...BASEPLATE_DIAGRAM_IMAGES,
      ...nextStepImages,
    ]);
  }, [isStandard]);

  const selectedConcreteStrength = String(
    baseplateType?.concreteStrength || "18",
  );
  const concreteStrengthOptions = [
    { value: "18", label: "18" },
    { value: "21", label: "21" },
    { value: "24", label: "24" },
  ];

  const concreteStrengthSelector = (
    <div
      id="concreteStrength"
      className="border-t mx-4 md:mx-6 border-gray-200 pt-5 pb-5"
    >
      <label className="block text-xs md:text-sm text-gray-700 mb-2.5">
        Select Concrete Strength{" "}
        <span className="text-red-500 ml-1 font-semibold">*</span>
      </label>
      <div
        role="radiogroup"
        aria-label="Concrete Strength"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-xl"
      >
        {concreteStrengthOptions.map((opt) => {
          const isSelected = selectedConcreteStrength === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isReadOnly}
              onClick={() => {
                if (isReadOnly || isSelected) return;
                handleBaseplateTypeUpdate({ concreteStrength: opt.value });
              }}
              className={`w-full text-left px-3 sm:px-4 py-2 sm:py-2.5 rounded border text-xs md:text-sm flex items-center justify-between gap-2 transition-colors ${isReadOnly
                ? "cursor-not-allowed opacity-70 border-gray-200 bg-gray-50 text-gray-500"
                : isSelected
                  ? "border-blue-500 bg-blue-50/50 text-blue-900 font-reguler cursor-pointer"
                  : "border-gray-200 hover:border-gray-400 text-gray-700 bg-white cursor-pointer"
                }`}
            >
              <span className="leading-tight font-mono tabular-nums">
                {opt.label}{" "}
                <span
                  className={`font-sans text-xs ${isSelected ? "text-blue-700" : "text-gray-400"
                    }`}
                >
                  N/mm<sup>2</sup>
                </span>
              </span>
              {isSelected ? (
                <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500 shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-300 shrink-0" />
              )}
            </button>
          );
        })}
      </div>
      {baseplateTypeErrors?.concreteStrength && (
        <p className="mt-1.5 text-xs text-red-500">
          *{baseplateTypeErrors.concreteStrength}
        </p>
      )}
    </div>
  );

  // Check live calculation progress (Baseplate only requires Structural to be accessible;
  // proceeding to Result requires both Opening and Baseplate to be calculated)
  const progress = getCalculationProgress(projectType);
  const hasStructuralResults =
    progress.isStructuralCalculated || (progress.hasPoleResults && isReadOnly);
  const isOpeningCalculated = progress.isOpeningCalculated;
  const canProceedToResult =
    isReadOnly || (isCalculated && (!isStandard || isOpeningCalculated));

  if (isProjectTools && (!isStandard || !hasBaseplate || !hasStructuralResults)) {
    return <Navigate to="/project-tools/structural" replace />;
  }

  const handleBack = () => {
    if (isProjectTools) {
      navigate("/project-tools/opening");
      return;
    }
    goBackStep();
  };

  const hasBaseplateResults = Boolean(
    showResultsBaseplate &&
      calculatedBaseplate &&
      Object.keys(calculatedBaseplate).length > 0,
  );
  const needsRecalculate =
    hasBaseplateResults && !loading && !isCalculated;

  const handleCalculate = async () => {
    const ok = await runBaseplateCalculate();
    if (ok) {
      setTimeout(() => {
        document
          .getElementById("results-baseplate")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  };

  // Handle navigation to next step or create report
  const handleNextStep = () => {
    if (isProjectTools) {
      // Foundation depends only on Structural (parallel to Baseplate), so allow
      // moving to Foundation freely — matching the unlocked Foundation tab.
      if (isStandard) {
        navigate("/project-tools/foundation");
        return;
      }
      if (!isReadOnly && !isCalculated) {
        setFinishBlockedConfig({
          message:
            'Please click "Calculate" on this Baseplate page first before proceeding to the Result page.',
          actionLabel: null,
          targetPath: null,
        });
        setShowFinishBlockedModal(true);
        return;
      }
      navigate("/project-tools/result", {
        state: { justCalculated: true, calcTimestamp: Date.now() },
      });
      return;
    }
    if (isReadOnly) {
      const result = handleFinish(true);
      if (result === "OPEN_COVER") {
        navigate(`/projects/${projectType}/${draftId}/report`);
      }
      return;
    }
    if (!isCalculated) {
      showToast('Click "Calculate" first', "error");
      return;
    }
    const result = handleFinish();
    if (result === "OPEN_COVER") {
      setShowFinishModal(true);
    }
  };

  const handleResetInputs = () => {
    if (isReadOnly) return;
    if (baseplateType?.type === "4rib") {
      const emptyState = Object.keys(fourRibType).reduce((acc, key) => {
        acc[key] = "";
        return acc;
      }, {});
      handleFourRibTypeUpdate(emptyState);
    } else if (baseplateType?.type === "8rib4bolt") {
      const emptyState = Object.keys(eightRibFourBoltType).reduce((acc, key) => {
        acc[key] = "";
        return acc;
      }, {});
      handleEightRibFourBoltTypeUpdate(emptyState);
    } else if (baseplateType?.type === "8rib") {
      const emptyState = Object.keys(eightRibType).reduce((acc, key) => {
        acc[key] = "";
        return acc;
      }, {});
      handleEightRibTypeUpdate(emptyState);
    } else if (baseplateType?.type === "round4rib4bolt") {
      const emptyState = Object.keys(roundFourRibFourBoltType).reduce(
        (acc, key) => {
          acc[key] = "";
          return acc;
        },
        {},
      );
      handleRoundFourRibFourBoltTypeUpdate(emptyState);
    }
  };

  const actionButtonLabel = isProjectTools
    ? isStandard
      ? "Next: Foundation"
      : "Next: Result"
    : buttonLabel;
  const hideActionNextButton = isProjectTools ? false : isStandard;

  const handleConfirmCover = async (overrideCover) => {
    const success = await report.makeReport({
      isCalculated,
      showToast,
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
        isCalculated,
        showToast,
      });
      return;
    }
    if (draftId) {
      saveWorkingSessionToDraft(projectType, draftId);
    }
    handleConfirmCover();
  };

  const handleSaveDraft = () => {
    saveWorkingSessionToDraft(projectType, draftId);
    showToast("Draft successfully saved!", "success");
    setShowFinishModal(false);
  };

  const handleSaveDatabaseClick = () => {
    setShowFinishModal(false);
    setShowDbModal(true);
  };

  const handleConfirmSaveDb = () => {
    saveWorkingSessionToDraft(projectType, draftId);
    submitCaseForCheck(draftId, getUser());
    showToast("Case saved and submitted for checking!", "success");
    setShowDbModal(false);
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
          <title>Calculation Baseplate - KORI BALI</title>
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
            {/* ── Baseplate configuration (Baseplate Type + Detail) ── */}
            <div className="border border-gray-300 rounded bg-white overflow-hidden">
              <div className="p-5 space-y-6">
                {/* ── Baseplate Type selector ── */}
                <div>
                  <h3 className="text-[#0d3b66] mb-3 flex items-center gap-1.5 md:gap-2 text-xs md:text-sm font-medium">
                    <span className="w-1 h-4 md:h-5 bg-[#3399cc] rounded-full inline-block shrink-0" />
                    <span>
                      Select Baseplate Type{" "}
                      <span className="text-red-500 font-semibold">*</span>
                    </span>
                  </h3>
                  <BaseplateType
                    baseplateType={baseplateType}
                    onUpdate={handleBaseplateTypeUpdate}
                    errors={baseplateTypeErrors}
                    readOnly={isReadOnly}
                  />
                </div>

                {/* ── Baseplate detail section ── */}
                <div>
                  <h3 className="text-[#0d3b66] mb-3 flex items-center gap-1.5 md:gap-2 text-xs md:text-sm font-medium">
                    <span className="w-1 h-4 md:h-5 bg-[#3399cc] rounded-full inline-block shrink-0" />
                    Baseplate Specifications{" "}
                    <span className="text-red-500 font-semibold">*</span>
                  </h3>

                  {/* Empty state — prompt user to select type first */}
                  {!baseplateType?.type && (
                    <div className="bg-white rounded border border-gray-200">
                      <div className="flex flex-col items-center justify-center text-center py-10">
                        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                          <Box className="w-6 h-6 text-gray-400" />
                        </div>
                        <p className="text-gray-500 text-sm">
                          Please select baseplate type first
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          Choose the type above to configure parameters
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 4 Rib type form */}
                  {baseplateType?.type === "4rib" && (
                    <FourRibTypeForm
                      fourRibType={fourRibType}
                      onUpdate={handleFourRibTypeUpdate}
                      errors={fourRibTypeErrors}
                      readOnly={isReadOnly}
                      extraContent={concreteStrengthSelector}
                    />
                  )}

                  {/* 8-Rib 4-Bolt type form (independent state, uses Square 8-Rib 4-Bolt top-view diagram) */}
                  {baseplateType?.type === "8rib4bolt" && (
                    <EightRibTypeForm
                      eightRibType={eightRibFourBoltType}
                      onUpdate={handleEightRibFourBoltTypeUpdate}
                      errors={eightRibFourBoltTypeErrors}
                      readOnly={isReadOnly}
                      extraContent={concreteStrengthSelector}
                      topViewImageSrc="/images/Baseplate-Square-8Rib-4Bolt.svg"
                      topViewAspectRatio="1088 / 926"
                    />
                  )}

                  {/* 8-Rib 8-Bolt type form */}
                  {baseplateType?.type === "8rib" && (
                    <EightRibTypeForm
                      eightRibType={eightRibType}
                      onUpdate={handleEightRibTypeUpdate}
                      errors={eightRibTypeErrors}
                      readOnly={isReadOnly}
                      extraContent={concreteStrengthSelector}
                    />
                  )}

                  {/* Round 4-Rib 4-Bolt type form */}
                  {baseplateType?.type === "round4rib4bolt" && (
                    <RoundFourRibTypeForm
                      roundFourRibType={roundFourRibFourBoltType}
                      onUpdate={handleRoundFourRibFourBoltTypeUpdate}
                      errors={roundFourRibFourBoltTypeErrors}
                      readOnly={isReadOnly}
                      extraContent={concreteStrengthSelector}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* ── Action buttons (outside white card — matches Opening & Structural layout) ── */}
            {baseplateType?.type && (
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

                {/* Right group: Calculate + Next: Result */}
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
                        {isCalculated ? "Results Locked" : "Calculation Locked"}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCalculate}
                      disabled={loading}
                      title={
                        needsRecalculate
                          ? "Input values have changed. Click to recalculate results."
                          : "Calculate baseplate results"
                      }
                      className={`flex justify-center items-center gap-2 px-5 py-2.5 hp:px-4 hp:py-2 md:px-6
                        rounded font-medium text-xs md:text-sm transition-colors
                        ${loading
                          ? "bg-[#0d3b66] text-white opacity-60 cursor-not-allowed shadow-sm"
                          : isCalculated
                            ? "bg-[#eef2f6] hover:bg-[#e2e8f0] text-[#0d3b66] ring-1 ring-inset ring-[#d0d7e2] hover:ring-[#b8c2d1] shadow-sm cursor-pointer"
                            : "bg-[#0d3b66] hover:bg-[#0a2e50] text-white shadow-sm cursor-pointer"
                        }`}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="hp:text-[11px] whitespace-nowrap">
                            {hasBaseplateResults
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
                        disabled={loading}
                        aria-disabled={
                          !(isProjectTools && isStandard) && !canProceedToResult
                        }
                        title={
                          !(isProjectTools && isStandard) && !isCalculated
                            ? 'Click "Calculate" first'
                            : !(isProjectTools && isStandard) &&
                                isStandard &&
                                !isOpeningCalculated
                              ? 'Calculate "Opening" first'
                              : actionButtonLabel
                        }
                        className={`flex justify-center items-center gap-2 px-5 py-2.5 hp:px-3 hp:py-2 md:px-6
                          rounded font-medium transition-colors text-xs md:text-sm
                          ${
                            loading
                              ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none"
                              : isProjectTools && isStandard && !isCalculated
                                ? "bg-[#eef2f6] hover:bg-[#e2e8f0] text-[#0d3b66] ring-1 ring-inset ring-[#d0d7e2] hover:ring-[#b8c2d1] shadow-sm cursor-pointer"
                                : !isProjectTools && !canProceedToResult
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

            {/* ── Next Step Card (legacy non-Project-Tools Standard flow only) ── */}
            {!isProjectTools && isStandard && (
              <NextStepFoundationCard
                parentType="baseplate"
                projectType={projectType}
                isCalculated={isCalculated}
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
                  navigate(`/projects/${projectType}/${draftId}/foundation`);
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
            <div id="results-baseplate" className="scroll-mt-6">
              {showResultsBaseplate && (
                <BaseplateResultTable
                  baseplateType={calculatedBaseplate?.baseplateType}
                  data={calculatedBaseplate}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Modals ── */}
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
      <ToastModal toast={toast} onClose={() => setToast(null)} />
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

      {/* ── Calculation Required Modal (Baseplate -> Result) ── */}
      <CalculationRequiredModal
        open={showFinishBlockedModal}
        onClose={() => setShowFinishBlockedModal(false)}
        title="Calculation Notice"
        message={finishBlockedConfig.message}
        actionLabel={finishBlockedConfig.actionLabel}
        onAction={
          finishBlockedConfig.targetPath
            ? () => navigate(finishBlockedConfig.targetPath)
            : null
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
