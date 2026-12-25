import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useProjectStorage } from "./useProjectStorage";

import { validateOpening } from "../logic/opening/openingValidation";
import { executeOpeningCalculation } from "../logic/opening/openingCalculation";
import * as Utils from "../utils";
import { scrollToFirstError, firstErrorMessage } from "../utils/scrollToError";
import { notifyCalculationProgressChanged } from "../utils/calculationProgressEvent";
import { computeOpeningFingerprint } from "../utils/calculationFingerprint";
import {
  STANDARD_OPENING_TYPE,
  STANDARD_BOX_TYPE,
  STANDARD_R_TYPE,
  STANDARD_SMART_TYPE,
} from "../constants/standardPoleDefaults";

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

// Maps opening type id to its display label
const TYPE_LABEL_MAP = {
  box: "Box Type",
  r: "R Type",
  smart: "Smart Type",
};

// ─── HOOK ────────────────────────────────────────────────────────────────────

export function useOpeningForm() {
  const { type: paramType, draftId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isProjectTools = location.pathname.startsWith("/project-tools");
  const projectType =
    paramType || sessionStorage.getItem("projectType") || "lighting-project";

  // Read condition from sessionStorage — projectType must be available first
  const condition = (() => {
    try {
      return JSON.parse(
        sessionStorage.getItem(`${projectType}_condition`) || "{}",
      );
    } catch {
      return {};
    }
  })();

  const isStandard = condition?.poleType === "standard";

  // Read workflow flags from sessionStorage
  const workflow = (() => {
    try {
      return JSON.parse(
        sessionStorage.getItem(`${projectType}_workflow`) || "{}"
      ) || {};
    } catch {
      return {};
    }
  })();


  // ── Persisted state ──

  // Opening type selection (box / R) & moment evaluation source
  const [openingType, setOpeningType] = useProjectStorage(
    projectType,
    "openingType",
    isStandard
      ? STANDARD_OPENING_TYPE
      : { type: "", momentSource: "lowest_evaluated_height" },
  );

  // Box type dimension inputs
  const [boxType, setBoxType] = useProjectStorage(
    projectType,
    "boxType",
    isStandard
      ? STANDARD_BOX_TYPE
      : {
          boxWidth: "",
          boxDehaba: "",
          opWidth: "",
          boxHeight: "",
          opSurfaceHeight: "",
          opLength: "",
          openingDirection: "",
        },
  );

  // R type dimension inputs
  const [rType, setRType] = useProjectStorage(
    projectType,
    "rType",
    isStandard
      ? STANDARD_R_TYPE
      : {
          opWidth: "",
          opSurfaceHeight: "",
          opLength: "",
          openingDirection: "",
        },
  );

  // Smart type dimension inputs
  const [smartType, setSmartType] = useProjectStorage(
    projectType,
    "smartType",
    isStandard
      ? STANDARD_SMART_TYPE
      : {
          opWidth: "",
          opSurfaceHeight: "",
          opLength: "",
          flatBarThickness: "",
          flatBarLength: "",
          flatBarDistance: "",
          openingDirection: "",
        },
  );

  // Auto-select Box Type and auto-fill Box/R/Smart defaults for Standard Pole
  useEffect(() => {
    if (isStandard) {
      setOpeningType((prev) => {
        if (!prev?.type) return STANDARD_OPENING_TYPE;
        if (!prev?.momentSource) {
          return {
            ...prev,
            momentSource: STANDARD_OPENING_TYPE.momentSource,
          };
        }
        return prev;
      });
      setBoxType((prev) => {
        if (
          !prev?.boxHeight &&
          !prev?.boxWidth &&
          !prev?.opWidth &&
          !prev?.boxDehaba
        ) {
          return {
            ...prev,
            boxHeight: prev?.boxHeight || STANDARD_BOX_TYPE.boxHeight,
            boxWidth: prev?.boxWidth || STANDARD_BOX_TYPE.boxWidth,
            boxDehaba: prev?.boxDehaba || STANDARD_BOX_TYPE.boxDehaba,
            opWidth: prev?.opWidth || STANDARD_BOX_TYPE.opWidth,
            opSurfaceHeight:
              prev?.opSurfaceHeight || STANDARD_BOX_TYPE.opSurfaceHeight,
            opLength: prev?.opLength || STANDARD_BOX_TYPE.opLength,
          };
        }
        // Backfill boxDehaba for pre-existing Standard sessions saved before boxDehaba existed
        if (prev && prev.boxDehaba === undefined) {
          return {
            ...prev,
            boxDehaba: STANDARD_BOX_TYPE.boxDehaba,
          };
        }
        return prev;
      });
      setRType((prev) => {
        if (!prev?.opWidth && !prev?.opSurfaceHeight && !prev?.opLength) {
          return {
            ...prev,
            opWidth: prev?.opWidth || STANDARD_R_TYPE.opWidth,
            opSurfaceHeight:
              prev?.opSurfaceHeight || STANDARD_R_TYPE.opSurfaceHeight,
            opLength: prev?.opLength || STANDARD_R_TYPE.opLength,
          };
        }
        return prev;
      });
      setSmartType((prev) => {
        if (
          !prev?.opWidth &&
          !prev?.opSurfaceHeight &&
          !prev?.opLength &&
          !prev?.flatBarThickness &&
          !prev?.flatBarLength &&
          !prev?.flatBarDistance
        ) {
          return {
            ...prev,
            flatBarLength:
              prev?.flatBarLength || STANDARD_SMART_TYPE.flatBarLength,
            flatBarDistance:
              prev?.flatBarDistance || STANDARD_SMART_TYPE.flatBarDistance,
            opWidth: prev?.opWidth || STANDARD_SMART_TYPE.opWidth,
            flatBarThickness:
              prev?.flatBarThickness || STANDARD_SMART_TYPE.flatBarThickness,
            opLength: prev?.opLength || STANDARD_SMART_TYPE.opLength,
            opSurfaceHeight:
              prev?.opSurfaceHeight || STANDARD_SMART_TYPE.opSurfaceHeight,
          };
        }
        return prev;
      });
    }
  }, [isStandard, setOpeningType, setBoxType, setRType, setSmartType]);

  // Calculated result — persisted so result survives reload
  const [calculatedOp, setCalculatedOp] = useProjectStorage(
    projectType,
    "calculatedOp",
    null,
  );

  // Controls result table visibility
  const [showResultsOp, setShowResultsOp] = useProjectStorage(
    projectType,
    "showResultsOp",
    false,
  );

  // ── UI state ──

  const [openingTypeErrors, setOpeningTypeErrors] = useState({});
  const [boxTypeErrors, setBoxTypeErrors] = useState({});
  const [rTypeErrors, setRTypeErrors] = useState({});
  const [smartTypeErrors, setSmartTypeErrors] = useState({});
  const [isOpeningExpanded, setIsOpeningExpanded] = useState(true);
  const [isSelectExpanded, setIsSelectExpanded] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isCalculated, setIsCalculated] = useProjectStorage(
    projectType,
    "isCalculatedOp",
    false
  );
  const [toast, setToast] = useState(null);

  // Reconcile isCalculated against the last calculated Opening fingerprint &
  // Structural calculation version. Editing without calculating marks Opening
  // stale without wiping Baseplate or Report snapshots; reverting inputs back
  // to the exact last-calculated values restores isCalculated automatically.
  useEffect(() => {
    const hasStoredResult = Boolean(
      calculatedOp && Object.keys(calculatedOp).length > 0,
    );
    const savedOpFp =
      sessionStorage.getItem(`${projectType}_calculatedOpFingerprint`) || "";
    const savedOpStructVer =
      sessionStorage.getItem(`${projectType}_calculatedOpStructuralVersion`) ||
      "";
    const currentStructVer =
      sessionStorage.getItem(`${projectType}_structuralCalcVersion`) || "";
    const structVersionMatches =
      !currentStructVer || savedOpStructVer === currentStructVer;

    let nextCalculated = false;
    if (hasStoredResult && structVersionMatches) {
      if (savedOpFp) {
        const currentFp = computeOpeningFingerprint({
          openingType,
          boxType,
          rType,
          smartType,
        });
        nextCalculated = currentFp === savedOpFp;
      } else {
        // Legacy session fallback (calculated before fingerprint tracking existed)
        nextCalculated =
          sessionStorage.getItem(`${projectType}_isCalculatedOp`) === "true";
      }
    }

    if (nextCalculated) {
      if (sessionStorage.getItem(`${projectType}_isCalculatedOp`) !== "true") {
        sessionStorage.setItem(`${projectType}_isCalculatedOp`, "true");
      }
      if (!isCalculated) setIsCalculated(true);
    } else {
      if (sessionStorage.getItem(`${projectType}_isCalculatedOp`) !== null) {
        sessionStorage.removeItem(`${projectType}_isCalculatedOp`);
      }
      if (isCalculated) setIsCalculated(false);
    }
    notifyCalculationProgressChanged();
  }, [
    openingType,
    boxType,
    rType,
    smartType,
    calculatedOp,
    projectType,
    isCalculated,
    setIsCalculated,
  ]);

  // ── Navigation ──

  // Determines button label, next step path, and whether this is the last step
  const { buttonLabel, nextStep, prevStep, isLast } = Utils.getStepNavigation(
    condition,
    "opening",
    workflow.withReport
  );

  const isCalculationAndDrawing = workflow.projectMode === "both";

  // ── Helpers ──

  const showToast = (message, type = "error") => setToast({ message, type });

  // ── Update handlers ──

  // Updates opening type selection (reconcile effect handles staleness & revert detection)
  const updateOpeningType = (updates) => {
    Utils.updateOpeningType(openingType, updates, setOpeningType);

    // Hapus error spesifik saat field diupdate
    setOpeningTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // Updates box type fields
  const updateBoxType = (updates) => {
    Utils.updateBoxType(boxType, updates, setBoxType);

    // Hapus error spesifik saat field diupdate
    setBoxTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // Updates R type fields
  const updateRType = (updates) => {
    Utils.updateRType(rType, updates, setRType);

    // Hapus error spesifik saat field diupdate
    setRTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // Updates Smart type fields
  const updateSmartType = (updates) => {
    Utils.updateSmartType(smartType, updates, setSmartType);

    setSmartTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // ── Calculation ──

  // Validates inputs then calls the opening calculation API
  const calculate = async () => {
    const currentFp = computeOpeningFingerprint({
      openingType,
      boxType,
      rType,
      smartType,
    });
    const savedOpFp =
      sessionStorage.getItem(`${projectType}_calculatedOpFingerprint`) || "";
    const savedOpStructVer =
      sessionStorage.getItem(`${projectType}_calculatedOpStructuralVersion`) ||
      "";
    const currentStructVer =
      sessionStorage.getItem(`${projectType}_structuralCalcVersion`) || "";
    const hasStoredResult = Boolean(
      calculatedOp && Object.keys(calculatedOp).length > 0,
    );
    const structVersionMatches =
      !currentStructVer || savedOpStructVer === currentStructVer;

    // Skip redundant API call when inputs & structural version already match last calculation
    if (
      savedOpFp &&
      currentFp === savedOpFp &&
      structVersionMatches &&
      hasStoredResult
    ) {
      setShowResultsOp(true);
      setIsCalculated(true);
      sessionStorage.setItem(`${projectType}_isCalculatedOp`, "true");
      notifyCalculationProgressChanged();
      return true;
    }

    setOpeningTypeErrors({});
    setBoxTypeErrors({});
    setRTypeErrors({});
    setSmartTypeErrors({});

    const validation = await validateOpening({
      openingType,
      boxType,
      rType,
      smartType,
      isCalculationAndDrawing,
    });

    if (!validation.isValid) {
      setOpeningTypeErrors(validation.typeErrors || {});
      setBoxTypeErrors(validation.boxErrors || {});
      setRTypeErrors(validation.rErrors || {});
      setSmartTypeErrors(validation.smartErrors || {});

      const firstErrors =
        validation.typeErrors ||
        validation.boxErrors ||
        validation.rErrors ||
        validation.smartErrors ||
        {};
      showToast(firstErrorMessage(firstErrors) || validation.message);
      scrollToFirstError(firstErrors);
      return false;
    }

    try {
      setLoading(true);

      const data = await executeOpeningCalculation({
        openingType,
        boxType,
        rType,
        smartType,
        projectType,
      });

      // Persist result alongside its opening type for the result table
      setCalculatedOp({
        ...data,
        openingType,
        calculatedAt: Date.now(),
      });
      setShowResultsOp(true);
      setIsCalculated(true);
      sessionStorage.setItem(`${projectType}_isCalculatedOp`, "true");
      sessionStorage.setItem(
        `${projectType}_calculatedOpFingerprint`,
        currentFp,
      );
      sessionStorage.setItem(
        `${projectType}_calculatedOpStructuralVersion`,
        currentStructVer,
      );
      sessionStorage.setItem(
        `${projectType}_openingCalcVersion`,
        String(Date.now()),
      );
      // Opening recalculated with new values -> Report must be regenerated,
      // while Baseplate remains unaffected.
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

  // ── Navigation ──

  // Navigates to next step — returns "OPEN_COVER" signal if this is the last step
  const finish = (force = false) => {
    if (!isCalculated && !force) return;
    if (isLast) return "OPEN_COVER";
    const mappedNext = nextStep === "pole" ? "structural" : nextStep;
    navigate(
      isProjectTools
        ? `/project-tools/${mappedNext}`
        : `/projects/${projectType}/${draftId}/${nextStep}`
    );
  };

  // Navigates back to the previous step (always "pole" for opening)
  const goBack = () => {
    const mappedPrev = prevStep === "pole" ? "structural" : prevStep;
    navigate(
      isProjectTools
        ? `/project-tools/${mappedPrev}`
        : `/projects/${projectType}/${draftId}/${prevStep}`
    );
  };

  // ── Return ──

  return {
    openingType,
    boxType,
    rType,
    smartType,
    calculatedOp,
    showResultsOp,

    openingTypeErrors,
    boxTypeErrors,
    rTypeErrors,
    smartTypeErrors,
    isOpeningExpanded,
    isSelectExpanded,
    isCalculated,
    loading,
    toast,

    typeLabelMap: TYPE_LABEL_MAP,
    buttonLabel,
    isCalculationAndDrawing,

    setToast,
    setIsOpeningExpanded,
    setIsSelectExpanded,

    updateOpeningType,
    updateBoxType,
    updateRType,
    updateSmartType,
    calculate,
    finish,
    goBack,
    showToast,
    nextStep,
    prevStep,
    isLast,
  };
}
