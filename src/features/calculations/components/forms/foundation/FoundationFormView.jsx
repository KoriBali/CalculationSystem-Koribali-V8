import { useState } from "react";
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
} from "lucide-react";

import { HeaderCalculationPage } from "../../layout/HeaderCalculationPage";
import { FoundationType } from "./FoundationType";
import { RoundCaissonTypeForm } from "./RoundCaissonTypeForm";
import { SquareCaissonTypeForm } from "./SquareCaissonTypeForm";
import { FoundationResultTable } from "../../tables/foundation-result/FoundationResultTable";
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

import { useFoundationForm } from "../../../hooks/useFoundationForm";
import { useReport } from "../../../../report/hooks/useReport";
import { ReportLoadingModal } from "../../../../report/components/modals/ReportLoadingModal";
import { ReportErrorModal } from "../../../../report/components/modals/ReportErrorModal";
import {
  activeDraftRequestPath,
  submitCaseForCheck,
} from "../../../utils/requestCases";
import { useReadOnly } from "../../../contexts/ReadOnlyContext";
import { getUser } from "../../../../../utils/auth";
import { getCalculationProgress } from "../../../utils/calculationFingerprint";

// Main view component for foundation calculation form (matches OpeningFormView & BaseplateFormView layout & UX)
export default function FoundationFormView() {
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
      'Please click "Calculate" on this Foundation page first before proceeding to the Result page.',
    actionLabel: null,
    targetPath: null,
  });
  const [showResetModal, setShowResetModal] = useState(false);

  // Read condition & taperPoleStandard to check Standard & Embedment eligibility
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

  // ================= FOUNDATION FORM HOOK =================
  const {
    foundationType,
    squareCaisson,
    roundCaisson,
    foundationTypeErrors,
    squareCaissonErrors,
    roundCaissonErrors,
    isCalculated,
    showResultsFoundation,
    calculatedFoundation,
    buttonLabel,
    toast,
    loading,

    handleFoundationTypeUpdate,
    handleSquareCaissonUpdate,
    handleRoundCaissonUpdate,
    handleCalculate: runFoundationCalculate,
    handleFinish,
    handleBack: goBackStep,
    setToast,
    showToast,
  } = useFoundationForm();

  // ================= REPORT HOOK =================
  const report = useReport(projectType);
  const { isReadOnly } = useReadOnly();

  // Check live calculation progress (Foundation only requires Structural to be accessible;
  // proceeding to Result requires Structural + Opening + [Baseplate if non-embedment] + Foundation)
  const progress = getCalculationProgress(projectType);
  const hasStructuralResults =
    progress.isStructuralCalculated || (progress.hasPoleResults && isReadOnly);
  const isOpeningCalculated = progress.isOpeningCalculated;
  const isBaseplateCalculated = progress.isBaseplateCalculated;
  const canProceedToResult =
    isReadOnly ||
    (isCalculated &&
      (!isStandard || isOpeningCalculated) &&
      (!hasBaseplate || isBaseplateCalculated));

  if (isProjectTools && (!isStandard || !hasStructuralResults)) {
    return <Navigate to="/project-tools/structural" replace />;
  }

  const handleBack = () => {
    if (isProjectTools) {
      navigate(
        hasBaseplate ? "/project-tools/baseplate" : "/project-tools/opening",
      );
      return;
    }
    goBackStep();
  };

  const handleCalculate = async () => {
    const ok = await runFoundationCalculate();
    if (ok) {
      setTimeout(() => {
        document
          .getElementById("results-foundation")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  };

  // Handle navigation to next step or create report
  const handleNextStep = () => {
    if (isProjectTools) {
      if (!isReadOnly && !isCalculated) {
        setFinishBlockedConfig({
          message:
            'Please click "Calculate" on this Foundation page first before proceeding to the Result page.',
          actionLabel: null,
          targetPath: null,
        });
        setShowFinishBlockedModal(true);
        return;
      }
      if (!isReadOnly && isStandard && !isOpeningCalculated) {
        setFinishBlockedConfig({
          message:
            "Please complete and calculate Opening first before proceeding to the Result page.",
          actionLabel: "Go to Opening",
          targetPath: "/project-tools/opening",
        });
        setShowFinishBlockedModal(true);
        return;
      }
      if (!isReadOnly && hasBaseplate && !isBaseplateCalculated) {
        setFinishBlockedConfig({
          message:
            "Please complete and calculate Baseplate first before proceeding to the Result page.",
          actionLabel: "Go to Baseplate",
          targetPath: "/project-tools/baseplate",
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
    if (foundationType?.type === "square-caisson") {
      handleSquareCaissonUpdate({
        foundationWidthX: "",
        foundationWidthY: "",
        embedmentDepth: "",
        nValue: "",
        yValue: "",
        ycValue: "",
        alphaValue: "",
      });
    } else if (foundationType?.type === "round-caisson") {
      handleRoundCaissonUpdate({
        foundationWidthX: "",
        foundationWidthY: "",
        embedmentDepth: "",
        nValue: "",
        yValue: "",
        ycValue: "",
        alphaValue: "",
      });
    }
  };

  const actionButtonLabel = isProjectTools ? "Next: Result" : buttonLabel;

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
          <title>Calculation Foundation - KORI BALI</title>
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
            {/* ── Foundation configuration (Foundation Type + Detail) ── */}
            <div className="border border-gray-300 rounded bg-white overflow-hidden">
              <div className="p-5 space-y-6">
                {/* ── Foundation Type selector ── */}
                <div>
                  <h3 className="text-[#0d3b66] mb-3 flex items-center gap-1.5 md:gap-2 text-xs md:text-sm font-medium">
                    <span className="w-1 h-4 md:h-5 bg-[#3399cc] rounded-full inline-block shrink-0" />
                    <span>
                      Select Foundation Type{" "}
                      <span className="text-red-500 font-semibold">*</span>
                    </span>
                  </h3>
                  <FoundationType
                    foundationType={foundationType}
                    onUpdate={handleFoundationTypeUpdate}
                    errors={foundationTypeErrors}
                    readOnly={isReadOnly}
                  />
                </div>

                {/* ── Foundation detail section ── */}
                <div>
                  <h3 className="text-[#0d3b66] mb-3 flex items-center gap-1.5 md:gap-2 text-xs md:text-sm font-medium">
                    <span className="w-1 h-4 md:h-5 bg-[#3399cc] rounded-full inline-block shrink-0" />
                    Foundation Specifications{" "}
                    <span className="text-red-500 font-semibold">*</span>
                  </h3>

                  {/* Empty state when no type selected */}
                  {!foundationType?.type && (
                    <div className="bg-white rounded border border-gray-200">
                      <div className="flex flex-col items-center justify-center text-center py-10">
                        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                          <Box className="w-6 h-6 text-gray-400" />
                        </div>
                        <p className="text-gray-500 text-sm">
                          Please select foundation type first
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          Choose the type above to configure parameters
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Square Caisson Type form */}
                  {foundationType?.type === "square-caisson" && (
                    <SquareCaissonTypeForm
                      squareCaisson={squareCaisson}
                      onUpdate={handleSquareCaissonUpdate}
                      errors={squareCaissonErrors}
                      readOnly={isReadOnly}
                    />
                  )}

                  {/* Round Caisson Type form */}
                  {foundationType?.type === "round-caisson" && (
                    <RoundCaissonTypeForm
                      roundCaisson={roundCaisson}
                      onUpdate={handleRoundCaissonUpdate}
                      errors={roundCaissonErrors}
                      readOnly={isReadOnly}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* ── Action buttons (outside white card — matches Opening & Baseplate layout) ── */}
            {foundationType?.type && (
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
                      className={`flex justify-center items-center gap-2 px-5 py-2.5 hp:px-4 hp:py-2 md:px-6
                        rounded font-medium text-xs md:text-sm transition-colors
                        ${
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
                          <span className="hp:text-[11px] whitespace-nowrap">
                            Calculating...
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

                  {isReadOnly ? (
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
                      aria-disabled={!canProceedToResult}
                      title={
                        !isCalculated
                          ? 'Click "Calculate" first'
                          : isStandard && !isOpeningCalculated
                            ? 'Calculate "Opening" first'
                            : hasBaseplate && !isBaseplateCalculated
                              ? 'Calculate "Baseplate" first'
                              : actionButtonLabel
                      }
                      className={`flex justify-center items-center gap-2 px-5 py-2.5 hp:px-3 hp:py-2 md:px-6
                        rounded font-medium transition-colors text-xs md:text-sm
                        ${
                          !canProceedToResult || loading
                            ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none"
                            : "bg-[#0d3b66] hover:bg-[#0a2e50] text-white shadow-sm cursor-pointer"
                        }`}
                    >
                      <span className="hp:hidden">{actionButtonLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ── Result table ── */}
            <div id="results-foundation" className="scroll-mt-6">
              {showResultsFoundation && (
                <FoundationResultTable
                  foundationType={calculatedFoundation?.foundationType}
                  data={calculatedFoundation}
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

      {/* ── Calculation Required Modal (Foundation -> Result) ── */}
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
