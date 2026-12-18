import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useProjectStorage } from "./useProjectStorage";

import { validateFoundation } from "../logic/foundation/foundationValidation";
import { executeFoundationCalculation } from "../logic/foundation/foundationCalculation";
import { scrollToFirstError, firstErrorMessage } from "../utils/scrollToError";
import { notifyCalculationProgressChanged } from "../utils/calculationProgressEvent";
import { computeFoundationFingerprint } from "../utils/calculationFingerprint";
import { STANDARD_FOUNDATION_TYPE } from "../constants/standardPoleDefaults";

import * as Utils from "../utils";

// Main custom hook to manage foundation form state and workflow
export function useFoundationForm() {
  const { type: paramType, draftId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isProjectTools = location.pathname.startsWith("/project-tools");
  const projectType =
    paramType || sessionStorage.getItem("projectType") || "lighting-project";

  // Safely retrieve condition data from session storage
  const getCondition = () => {
    try {
      return JSON.parse(
        sessionStorage.getItem(`${projectType}_condition`) || "{}",
      );
    } catch {
      return {};
    }
  };

  const condition = getCondition();
  const isStandard = condition?.poleType === "standard";

  // Read workflow flags from sessionStorage
  const workflow = (() => {
    try {
      return (
        JSON.parse(sessionStorage.getItem(`${projectType}_workflow`) || "{}") ||
        {}
      );
    } catch {
      return {};
    }
  })();

  // ================= STATE =================

  // Foundation type state (square-caisson / round-caisson)
  const [foundationType, setFoundationType] = useProjectStorage(
    projectType,
    "foundationType",
    isStandard ? STANDARD_FOUNDATION_TYPE : { type: "" },
  );

  // Auto-select Square Caisson default in Standard mode when type is empty
  useEffect(() => {
    if (isStandard && !foundationType?.type) {
      setFoundationType(STANDARD_FOUNDATION_TYPE);
    }
  }, [isStandard, foundationType?.type, setFoundationType]);

  // Square Caisson type input state
  const [squareCaisson, setSquareCaisson] = useProjectStorage(
    projectType,
    "squareCaisson",
    {
      foundationWidthX: "",
      foundationWidthY: "",
      embedmentDepth: "",
      nValue: "",
      yValue: "",
      ycValue: "",
      alphaValue: "",
    },
  );

  // Round Caisson type input state
  const [roundCaisson, setRoundCaisson] = useProjectStorage(
    projectType,
    "roundCaisson",
    {
      foundationWidthX: "",
      foundationWidthY: "",
      embedmentDepth: "",
      nValue: "",
      yValue: "",
      ycValue: "",
      alphaValue: "",
    },
  );

  // Calculated result state
  const [calculatedFoundation, setCalculatedFoundation] = useProjectStorage(
    projectType,
    "calculatedFoundation",
    null,
  );

  // Toggle to show/hide results
  const [showResultsFoundation, setShowResultsFoundation] = useProjectStorage(
    projectType,
    "showResultsFoundation",
    false,
  );

  // Validation error states for each section
  const [foundationTypeErrors, setFoundationTypeErrors] = useState({});
  const [squareCaissonErrors, setSquareCaissonErrors] = useState({});
  const [roundCaissonErrors, setRoundCaissonErrors] = useState({});

  // UI expand/collapse states
  const [isFoundationExpanded, setIsFoundationExpanded] = useState(true);
  const [isSelectExpanded, setIsSelectExpanded] = useState(true);

  // Loading and calculation status
  const [loading, setLoading] = useState(false);
  const [isCalculated, setIsCalculated] = useProjectStorage(
    projectType,
    "isCalculatedFd",
    false,
  );

  // Reconcile isCalculated against the last calculated Foundation fingerprint &
  // Structural calculation version. Editing without calculating marks Foundation
  // stale without wiping Opening, Baseplate, or Report snapshots; reverting inputs
  // back to the exact last-calculated values restores isCalculated automatically.
  useEffect(() => {
    const hasStoredResult = Boolean(
      calculatedFoundation && Object.keys(calculatedFoundation).length > 0,
    );
    const savedFdFp =
      sessionStorage.getItem(`${projectType}_calculatedFdFingerprint`) || "";
    const savedFdStructVer =
      sessionStorage.getItem(`${projectType}_calculatedFdStructuralVersion`) ||
      "";
    const currentStructVer =
      sessionStorage.getItem(`${projectType}_structuralCalcVersion`) || "";
    const structVersionMatches =
      !currentStructVer || savedFdStructVer === currentStructVer;

    let nextCalculated = false;
    if (hasStoredResult && structVersionMatches) {
      if (savedFdFp) {
        const currentFp = computeFoundationFingerprint({
          foundationType,
          squareCaisson,
          roundCaisson,
        });
        nextCalculated = currentFp === savedFdFp;
      } else {
        // Legacy session fallback
        nextCalculated =
          sessionStorage.getItem(`${projectType}_isCalculatedFd`) === "true";
      }
    }

    if (nextCalculated) {
      if (sessionStorage.getItem(`${projectType}_isCalculatedFd`) !== "true") {
        sessionStorage.setItem(`${projectType}_isCalculatedFd`, "true");
      }
      if (!isCalculated) setIsCalculated(true);
    } else {
      if (sessionStorage.getItem(`${projectType}_isCalculatedFd`) !== null) {
        sessionStorage.removeItem(`${projectType}_isCalculatedFd`);
      }
      if (isCalculated) setIsCalculated(false);
    }
    notifyCalculationProgressChanged();
  }, [
    foundationType,
    squareCaisson,
    roundCaisson,
    calculatedFoundation,
    projectType,
    isCalculated,
    setIsCalculated,
  ]);

  // Toast notification state
  const [toast, setToast] = useState(null);

  // Helper to show toast messages
  const showToast = (message, type = "error") => {
    setToast({ message, type });
  };

  // Navigation helper for multi-step flow
  const { buttonLabel, nextStep, prevStep, isLast } = Utils.getStepNavigation(
    condition,
    "foundation",
    workflow.withReport,
  );

  // ================= HANDLERS =================

  // Update foundation type
  const handleFoundationTypeUpdate = (updates) => {
    Utils.updateFoundationType(foundationType, updates, setFoundationType);

    setFoundationTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // Update Square Caisson Type inputs and clear related errors
  const handleSquareCaissonUpdate = (updates) => {
    Utils.updateSquareCaisson(squareCaisson, updates, setSquareCaisson);

    setSquareCaissonErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // Update Round Caisson Type inputs and clear related errors
  const handleRoundCaissonUpdate = (updates) => {
    Utils.updateRoundCaisson(roundCaisson, updates, setRoundCaisson);

    setRoundCaissonErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // Handle calculation flow (validation + local No Data calculation placeholder)
  const handleCalculate = async () => {
    const currentFp = computeFoundationFingerprint({
      foundationType,
      squareCaisson,
      roundCaisson,
    });
    const savedFdFp =
      sessionStorage.getItem(`${projectType}_calculatedFdFingerprint`) || "";
    const savedFdStructVer =
      sessionStorage.getItem(`${projectType}_calculatedFdStructuralVersion`) ||
      "";
    const currentStructVer =
      sessionStorage.getItem(`${projectType}_structuralCalcVersion`) || "";
    const hasStoredResult = Boolean(
      calculatedFoundation && Object.keys(calculatedFoundation).length > 0,
    );
    const structVersionMatches =
      !currentStructVer || savedFdStructVer === currentStructVer;

    // Skip redundant calculation when inputs & structural version match last calculation
    if (
      savedFdFp &&
      currentFp === savedFdFp &&
      structVersionMatches &&
      hasStoredResult
    ) {
      setShowResultsFoundation(true);
      setIsCalculated(true);
      sessionStorage.setItem(`${projectType}_isCalculatedFd`, "true");
      notifyCalculationProgressChanged();
      return true;
    }

    // Reset all error states before validation
    setFoundationTypeErrors({});
    setSquareCaissonErrors({});
    setRoundCaissonErrors({});

    // Run validation logic
    const validation = await validateFoundation({
      foundationType,
      squareCaisson,
      roundCaisson,
    });

    // Handle validation failure
    if (!validation.isValid) {
      setFoundationTypeErrors(validation.typeErrors || {});
      setSquareCaissonErrors(validation.squareCaissonErrors || {});
      setRoundCaissonErrors(validation.roundCaissonErrors || {});

      const firstErrors =
        validation.typeErrors ||
        validation.squareCaissonErrors ||
        validation.roundCaissonErrors ||
        {};
      showToast(firstErrorMessage(firstErrors) || validation.message);
      scrollToFirstError(firstErrors);
      return false;
    }

    try {
      setLoading(true);

      const data = await executeFoundationCalculation({
        foundationType,
        squareCaisson,
        roundCaisson,
      });

      setCalculatedFoundation({
        ...data,
        foundationType,
        calculatedAt: data?.calculatedAt || Date.now(),
      });

      setShowResultsFoundation(true);
      setIsCalculated(true);
      sessionStorage.setItem(`${projectType}_isCalculatedFd`, "true");
      sessionStorage.setItem(
        `${projectType}_calculatedFdFingerprint`,
        currentFp,
      );
      sessionStorage.setItem(
        `${projectType}_calculatedFdStructuralVersion`,
        currentStructVer,
      );
      sessionStorage.setItem(
        `${projectType}_foundationCalcVersion`,
        String(Date.now()),
      );
      // Foundation recalculated -> Report should be regenerated
      sessionStorage.removeItem(`${projectType}_hasReport`);
      sessionStorage.removeItem(`${projectType}_reportCalcVersions`);
      notifyCalculationProgressChanged();
      return true;
    } catch (err) {
      showToast(err?.message || "Something went wrong");
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Handle navigation to next step or finish flow
  const handleFinish = (force = false) => {
    if (!isCalculated && !force) return;

    if (isLast) {
      return "OPEN_COVER";
    }

    const mappedNext = nextStep === "pole" ? "structural" : nextStep;
    navigate(
      isProjectTools
        ? `/project-tools/${mappedNext}`
        : `/projects/${projectType}/${draftId}/${nextStep}`,
    );
  };

  // Navigates back to the previous step (pole, opening, or baseplate — whichever is enabled)
  const handleBack = () => {
    const mappedPrev = prevStep === "pole" ? "structural" : prevStep;
    navigate(
      isProjectTools
        ? `/project-tools/${mappedPrev}`
        : `/projects/${projectType}/${draftId}/${prevStep}`,
    );
  };

  // Mapping for UI labels
  const typeLabelMap = {
    "square-caisson": "Square Caisson Type",
    "round-caisson": "Round Caisson Type",
  };

  // ================= RETURN =================

  return {
    // State
    foundationType,
    squareCaisson,
    roundCaisson,
    foundationTypeErrors,
    squareCaissonErrors,
    roundCaissonErrors,
    isFoundationExpanded,
    isSelectExpanded,
    isCalculated,
    showResultsFoundation,
    calculatedFoundation,
    buttonLabel,
    toast,
    typeLabelMap,
    loading,
    nextStep,
    prevStep,
    isLast,

    // Actions
    setIsFoundationExpanded,
    setIsSelectExpanded,
    handleFoundationTypeUpdate,
    handleSquareCaissonUpdate,
    handleRoundCaissonUpdate,
    handleCalculate,
    handleFinish,
    handleBack,
    setToast,
    showToast,
  };
}
