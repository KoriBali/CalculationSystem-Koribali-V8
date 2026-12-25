import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useProjectStorage } from "./useProjectStorage";

import { validateBaseplate } from "../logic/baseplate/baseplateValidation";
import { executeBaseplateCalculation } from "../logic/baseplate/baseplateCalculation";
import { scrollToFirstError, firstErrorMessage } from "../utils/scrollToError";
import { notifyCalculationProgressChanged } from "../utils/calculationProgressEvent";
import { computeBaseplateFingerprint } from "../utils/calculationFingerprint";
import {
  STANDARD_BASEPLATE_TYPE,
  STANDARD_FOUR_RIB_TYPE,
  STANDARD_EIGHT_RIB_FOUR_BOLT_TYPE,
  STANDARD_EIGHT_RIB_TYPE,
  STANDARD_ROUND_FOUR_RIB_TYPE,
} from "../constants/standardPoleDefaults";

import * as Utils from "../utils";

// Main custom hook to manage baseplate form state and workflow
export function useBaseplateForm() {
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
      return JSON.parse(
        sessionStorage.getItem(`${projectType}_workflow`) || "{}"
      ) || {};
    } catch {
      return {};
    }
  })();


  // ================= STATE =================

  // Baseplate type state (4 rib / 8 rib) + Concrete Strength (default 18 N/mm²)
  const [baseplateType, setBaseplateType] = useProjectStorage(
    projectType,
    "baseplateType",
    isStandard ? STANDARD_BASEPLATE_TYPE : { type: "", concreteStrength: "18" },
  );

  // 4 Rib type input state
  const [fourRibType, setFourRibType] = useProjectStorage(
    projectType,
    "fourRibType",
    isStandard
      ? STANDARD_FOUR_RIB_TYPE
      : {
        bpWidthEW: "",
        bpWidthNS: "",
        anchorPitchEW: "",
        anchorPitchNS: "",
        anchorDia: "",
        anchorCount: "",
        anchorCountTension: "",
        bpThickness: "",
        ribHeight: "",
        ribScallop: "",
        weldLeg: "",
        ribLength: "",
        ribThickness: "",
      },
  );

  // 8 Rib 4 Bolt type input state (independent from 8 Rib 8 Bolt)
  const [eightRibFourBoltType, setEightRibFourBoltType] = useProjectStorage(
    projectType,
    "eightRibFourBoltType",
    isStandard
      ? STANDARD_EIGHT_RIB_FOUR_BOLT_TYPE
      : {
          bpWidthEW: "",
          bpWidthNS: "",
          anchorPitchEW: "",
          anchorPitchNS: "",
          anchorDia: "",
          anchorCount: "",
          anchorCountTension: "",
          ribAngle: "",
          bpThickness: "",
          ribHeight: "",
          ribScallop: "",
          weldLeg: "",
          ribLength: "",
          ribThickness: "",
        },
  );

  // 8 Rib 8 Bolt type input state
  const [eightRibType, setEightRibType] = useProjectStorage(
    projectType,
    "eightRibType",
    isStandard
      ? STANDARD_EIGHT_RIB_TYPE
      : {
          bpWidthEW: "",
          bpWidthNS: "",
          anchorPitchEW: "",
          anchorPitchNS: "",
          anchorDia: "",
          anchorCount: "",
          anchorCountTension: "",
          ribAngle: "",
          bpThickness: "",
          ribHeight: "",
          ribScallop: "",
          weldLeg: "",
          ribLength: "",
          ribThickness: "",
        },
  );

  // Round 4 Rib 4 Bolt type input state
  const [roundFourRibFourBoltType, setRoundFourRibFourBoltType] =
    useProjectStorage(
      projectType,
      "roundFourRibFourBoltType",
      isStandard
        ? STANDARD_ROUND_FOUR_RIB_TYPE
        : {
            bpDiameter: "",
            anchorPitchEW: "",
            anchorPitchNS: "",
            anchorDia: "",
            anchorCount: "",
            anchorCountTension: "",
            bpThickness: "",
            ribHeight: "",
            ribScallop: "",
            weldLeg: "",
            ribLength: "",
            ribThickness: "",
          },
    );

  // Auto-select 4 Rib, default Concrete Strength (18), and auto-fill defaults for Standard Pole
  useEffect(() => {
    setBaseplateType((prev) => {
      if (isStandard && !prev?.type) {
        return {
          ...STANDARD_BASEPLATE_TYPE,
          concreteStrength:
            prev?.concreteStrength || STANDARD_BASEPLATE_TYPE.concreteStrength,
        };
      }
      if (prev && !prev.concreteStrength) {
        return {
          ...prev,
          concreteStrength: STANDARD_BASEPLATE_TYPE.concreteStrength,
        };
      }
      return prev;
    });
    if (isStandard) {
      const backfillWhenEmpty = (prev, defaults, primaryKey = "bpWidthEW") => {
        if (!prev?.[primaryKey] && !prev?.anchorPitchEW) {
          const merged = { ...(prev || {}) };
          Object.keys(defaults).forEach((key) => {
            if (!merged[key]) {
              merged[key] = defaults[key];
            }
          });
          return merged;
        }
        return prev;
      };
      setFourRibType((prev) =>
        backfillWhenEmpty(prev, STANDARD_FOUR_RIB_TYPE),
      );
      setEightRibFourBoltType((prev) =>
        backfillWhenEmpty(prev, STANDARD_EIGHT_RIB_FOUR_BOLT_TYPE),
      );
      setEightRibType((prev) =>
        backfillWhenEmpty(prev, STANDARD_EIGHT_RIB_TYPE),
      );
      setRoundFourRibFourBoltType((prev) =>
        backfillWhenEmpty(prev, STANDARD_ROUND_FOUR_RIB_TYPE, "bpDiameter"),
      );
    }
  }, [
    isStandard,
    setBaseplateType,
    setFourRibType,
    setEightRibFourBoltType,
    setEightRibType,
    setRoundFourRibFourBoltType,
  ]);

  // Calculated result state
  const [calculatedBaseplate, setCalculatedBaseplate] = useProjectStorage(
    projectType,
    "calculatedBaseplate",
    null,
  );

  // Toggle to show/hide results
  const [showResultsBaseplate, setShowResultsBaseplate] = useProjectStorage(
    projectType,
    "showResultsBaseplate",
    false,
  );

  // Validation error states for each section  // ── UI state ──

  const [baseplateTypeErrors, setBaseplateTypeErrors] = useState({});
  const [fourRibTypeErrors, setFourRibTypeErrors] = useState({});
  const [eightRibFourBoltTypeErrors, setEightRibFourBoltTypeErrors] = useState({});
  const [eightRibTypeErrors, setEightRibTypeErrors] = useState({});
  const [roundFourRibFourBoltTypeErrors, setRoundFourRibFourBoltTypeErrors] =
    useState({});
  const [isBaseplateExpanded, setIsBaseplateExpanded] = useState(true);
  const [isSelectExpanded, setIsSelectExpanded] = useState(true);

  // Loading and calculation status
  const [loading, setLoading] = useState(false);
  const [isCalculated, setIsCalculated] = useProjectStorage(
    projectType,
    "isCalculatedBp",
    false
  );

  // Reconcile isCalculated against the last calculated Baseplate fingerprint &
  // Structural calculation version. Editing without calculating marks Baseplate
  // stale without wiping Opening or Report snapshots; reverting inputs back
  // to the exact last-calculated values restores isCalculated automatically.
  useEffect(() => {
    const hasStoredResult = Boolean(
      calculatedBaseplate && Object.keys(calculatedBaseplate).length > 0,
    );
    const savedBpFp =
      sessionStorage.getItem(`${projectType}_calculatedBpFingerprint`) || "";
    const savedBpStructVer =
      sessionStorage.getItem(`${projectType}_calculatedBpStructuralVersion`) ||
      "";
    const currentStructVer =
      sessionStorage.getItem(`${projectType}_structuralCalcVersion`) || "";
    const structVersionMatches =
      !currentStructVer || savedBpStructVer === currentStructVer;

    let nextCalculated = false;
    if (hasStoredResult && structVersionMatches) {
      if (savedBpFp) {
        const currentFp = computeBaseplateFingerprint({
          baseplateType,
          fourRibType,
          eightRibFourBoltType,
          eightRibType,
          roundFourRibFourBoltType,
        });
        nextCalculated = currentFp === savedBpFp;
      } else {
        // Legacy session fallback
        nextCalculated =
          sessionStorage.getItem(`${projectType}_isCalculatedBp`) === "true";
      }
    }

    if (nextCalculated) {
      if (sessionStorage.getItem(`${projectType}_isCalculatedBp`) !== "true") {
        sessionStorage.setItem(`${projectType}_isCalculatedBp`, "true");
      }
      if (!isCalculated) setIsCalculated(true);
    } else {
      if (sessionStorage.getItem(`${projectType}_isCalculatedBp`) !== null) {
        sessionStorage.removeItem(`${projectType}_isCalculatedBp`);
      }
      if (isCalculated) setIsCalculated(false);
    }
    notifyCalculationProgressChanged();
  }, [
    baseplateType,
    fourRibType,
    eightRibFourBoltType,
    eightRibType,
    roundFourRibFourBoltType,
    calculatedBaseplate,
    projectType,
    isCalculated,
    setIsCalculated,
  ]);

  // Toast notification state
  const [toast, setToast] = useState(null);

  // ── Navigation ──

  // Determines button label, next step path, and whether this is the last step
  const { buttonLabel, nextStep, prevStep, isLast } = Utils.getStepNavigation(
    condition,
    "baseplate",
    workflow.withReport
  );

  // ── Helpers ──

  // Displays a toast notification
  const showToast = (message, type = "error") => setToast({ message, type });

  // ── Update handlers ──

  const handleBaseplateTypeUpdate = (updates) => {
    Utils.updateBaseplateType(baseplateType, updates, setBaseplateType);
    setBaseplateTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  const handleFourRibTypeUpdate = (updates) => {
    Utils.updateFourRibType(fourRibType, updates, setFourRibType);
    setFourRibTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  const handleEightRibFourBoltTypeUpdate = (updates) => {
    Utils.updateEightRibType(
      eightRibFourBoltType,
      updates,
      setEightRibFourBoltType,
    );
    setEightRibFourBoltTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  const handleEightRibTypeUpdate = (updates) => {
    Utils.updateEightRibType(eightRibType, updates, setEightRibType);
    setEightRibTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  const handleRoundFourRibFourBoltTypeUpdate = (updates) => {
    Utils.updateRoundFourRibType(
      roundFourRibFourBoltType,
      updates,
      setRoundFourRibFourBoltType,
    );
    setRoundFourRibFourBoltTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // ── Calculation ──

  // Validates inputs then saves local baseplate calculation state
  const handleCalculate = async () => {
    const currentFp = computeBaseplateFingerprint({
      baseplateType,
      fourRibType,
      eightRibFourBoltType,
      eightRibType,
      roundFourRibFourBoltType,
    });
    const savedBpFp =
      sessionStorage.getItem(`${projectType}_calculatedBpFingerprint`) || "";
    const savedBpStructVer =
      sessionStorage.getItem(`${projectType}_calculatedBpStructuralVersion`) ||
      "";
    const currentStructVer =
      sessionStorage.getItem(`${projectType}_structuralCalcVersion`) || "";
    const hasStoredResult = Boolean(
      calculatedBaseplate && Object.keys(calculatedBaseplate).length > 0,
    );
    const structVersionMatches =
      !currentStructVer || savedBpStructVer === currentStructVer;

    // Skip redundant calculation when inputs & structural version match last calculation
    if (
      savedBpFp &&
      currentFp === savedBpFp &&
      structVersionMatches &&
      hasStoredResult
    ) {
      setShowResultsBaseplate(true);
      setIsCalculated(true);
      sessionStorage.setItem(`${projectType}_isCalculatedBp`, "true");
      notifyCalculationProgressChanged();
      return true;
    }

    // Reset any previous errors
    setBaseplateTypeErrors({});
    setFourRibTypeErrors({});
    setEightRibFourBoltTypeErrors({});
    setEightRibTypeErrors({});
    setRoundFourRibFourBoltTypeErrors({});

    const validation = await validateBaseplate({
      baseplateType,
      fourRibType,
      eightRibFourBoltType,
      eightRibType,
      roundFourRibFourBoltType,
    });

    if (!validation.isValid) {
      setBaseplateTypeErrors(validation.typeErrors || {});
      setFourRibTypeErrors(validation.fourRibTypeErrors || {});
      setEightRibFourBoltTypeErrors(
        validation.eightRibFourBoltTypeErrors || {},
      );
      setEightRibTypeErrors(validation.eightRibTypeErrors || {});
      setRoundFourRibFourBoltTypeErrors(
        validation.roundFourRibFourBoltTypeErrors || {},
      );

      const firstErrors =
        validation.typeErrors ||
        validation.fourRibTypeErrors ||
        validation.eightRibFourBoltTypeErrors ||
        validation.eightRibTypeErrors ||
        validation.roundFourRibFourBoltTypeErrors ||
        {};
      showToast(firstErrorMessage(firstErrors) || validation.message);
      scrollToFirstError(firstErrors);
      return false;
    }

    try {
      setLoading(true);

      const data = await executeBaseplateCalculation({
        baseplateType,
        fourRibType,
        eightRibFourBoltType,
        eightRibType,
        roundFourRibFourBoltType,
        projectType,
      });

      // Persist result alongside its baseplate type for the result table
      setCalculatedBaseplate({
        ...data,
        baseplateType,
        calculatedAt: data?.calculatedAt || Date.now(),
      });

      // Update UI state after success
      setShowResultsBaseplate(true);
      setIsCalculated(true);
      sessionStorage.setItem(`${projectType}_isCalculatedBp`, "true");
      sessionStorage.setItem(
        `${projectType}_calculatedBpFingerprint`,
        currentFp,
      );
      sessionStorage.setItem(
        `${projectType}_calculatedBpStructuralVersion`,
        currentStructVer,
      );
      sessionStorage.setItem(
        `${projectType}_baseplateCalcVersion`,
        String(Date.now()),
      );
      // Baseplate recalculated with new values -> Report must be regenerated,
      // while Opening remains unaffected.
      sessionStorage.removeItem(`${projectType}_hasReport`);
      sessionStorage.removeItem(`${projectType}_reportCalcVersions`);
      notifyCalculationProgressChanged();
      return true;
    } catch (err) {
      showToast(err?.message || "Something went wrong");
      return false;
    } finally {
      // Stop loading state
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
        : `/projects/${projectType}/${draftId}/${nextStep}`
    );
  };

  // Navigates back to the previous step (pole, or opening if enabled)
  const handleBack = () => {
    const mappedPrev = prevStep === "pole" ? "structural" : prevStep;
    navigate(
      isProjectTools
        ? `/project-tools/${mappedPrev}`
        : `/projects/${projectType}/${draftId}/${prevStep}`
    );
  };

  // Mapping for UI labels
  const typeLabelMap = {
    "4rib": "Square 4-Rib 4-Bolt Type",
    "8rib4bolt": "Square 8-Rib 4-Bolt Type",
    "8rib": "Square 8-Rib 8-Bolt Type",
    round4rib4bolt: "Round 4-Rib 4-Bolt Type",
  };

  // ================= RETURN =================

  return {
    // State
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
    isBaseplateExpanded,
    isSelectExpanded,
    isCalculated,
    showResultsBaseplate, // PERBAIKAN: Sinkronisasi nama (tambah s) agar sesuai dengan state dan view
    calculatedBaseplate,
    buttonLabel,
    toast,
    typeLabelMap,
    loading,
    nextStep,
    prevStep,
    isLast,

    // Actions
    setIsBaseplateExpanded,
    setIsSelectExpanded,
    handleBaseplateTypeUpdate,
    handleFourRibTypeUpdate,
    handleEightRibFourBoltTypeUpdate,
    handleEightRibTypeUpdate,
    handleRoundFourRibFourBoltTypeUpdate,
    handleCalculate,
    handleFinish,
    handleBack,
    setToast,
    showToast,
  };
}
