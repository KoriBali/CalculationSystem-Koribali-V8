import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useProjectStorage } from "./useProjectStorage";

import { validateFoundation } from "../logic/foundation/foundationValidation";
import { executeFoundationCalculation } from "../logic/foundation/foundationCalculation";
import { scrollToFirstError, firstErrorMessage } from "../utils/scrollToError";
import { notifyCalculationProgressChanged } from "../utils/calculationProgressEvent";
import {
  computeFoundationFingerprint,
  computeFoundationManualFingerprint,
} from "../utils/calculationFingerprint";
import {
  STANDARD_FOUNDATION_TYPE,
  STANDARD_SQUARE_CAISSON,
  STANDARD_ROUND_CAISSON,
} from "../constants/standardPoleDefaults";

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
    STANDARD_SQUARE_CAISSON,
  );

  // Round Caisson type input state
  const [roundCaisson, setRoundCaisson] = useProjectStorage(
    projectType,
    "roundCaisson",
    STANDARD_ROUND_CAISSON,
  );

  // Backfill default values on mount if any caisson state is missing dimensions
  useEffect(() => {
    const mergeDefaultsWhenEmpty = (prev, defaults, dimKeys) => {
      const hasAnyDim = dimKeys.some(
        (key) => prev?.[key] !== undefined && prev?.[key] !== null && String(prev[key]).trim() !== "",
      );
      if (hasAnyDim) return prev;
      const merged = { ...(prev || {}) };
      Object.keys(defaults).forEach((key) => {
        if (merged[key] === undefined || merged[key] === null || merged[key] === "") {
          merged[key] = defaults[key];
        }
      });
      return merged;
    };

    setSquareCaisson((prev) =>
      mergeDefaultsWhenEmpty(prev, STANDARD_SQUARE_CAISSON, [
        "foundationWidthX",
        "foundationWidthY",
        "embedmentDepth",
      ]),
    );
    setRoundCaisson((prev) =>
      mergeDefaultsWhenEmpty(prev, STANDARD_ROUND_CAISSON, [
        "foundationWidthY",
        "embedmentDepth",
      ]),
    );
  }, [isStandard, setSquareCaisson, setRoundCaisson]);

  // Calculated result state
  const [calculatedFoundation, setCalculatedFoundation] = useProjectStorage(
    projectType,
    "calculatedFoundation",
    null,
  );

  // Validation error states for each section
  const [foundationTypeErrors, setFoundationTypeErrors] = useState({});
  const [squareCaissonErrors, setSquareCaissonErrors] = useState({});
  const [roundCaissonErrors, setRoundCaissonErrors] = useState({});

  // UI expand/collapse states
  const [isFoundationExpanded, setIsFoundationExpanded] = useState(true);
  const [isSelectExpanded, setIsSelectExpanded] = useState(true);

  // Single loading state for Manual Input Size calculation (returns both Manual & Recommended)
  const [loading, setLoading] = useState(false);

  const [isCalculated, setIsCalculated] = useProjectStorage(
    projectType,
    "isCalculatedFd",
    false,
  );

  // Live fingerprint covering active Foundation Type + Soil Conditions + Manual Size
  const currentManualFp = computeFoundationManualFingerprint({
    foundationType,
    squareCaisson,
    roundCaisson,
  });
  const currentStructVer =
    sessionStorage.getItem(`${projectType}_structuralCalcVersion`) || "";

  const hasBackendResult = (entry) =>
    Boolean(
      entry &&
        ((Array.isArray(entry.items) && entry.items.length > 0) ||
          entry.status != null ||
          entry.utilizationRatio != null),
    );

  const currentTypeMatchesCalc =
    !foundationType?.type ||
    !calculatedFoundation?.type ||
    calculatedFoundation.type === foundationType.type;

  const hasManualResults = Boolean(
    currentTypeMatchesCalc && hasBackendResult(calculatedFoundation?.manual),
  );

  const hasRecommendedResults = Boolean(
    currentTypeMatchesCalc &&
      hasBackendResult(calculatedFoundation?.recommended),
  );

  const isManualCalculated = Boolean(
    hasManualResults &&
      calculatedFoundation.manual.fingerprint === currentManualFp &&
      (!currentStructVer ||
        calculatedFoundation.manual.structuralVersion === currentStructVer),
  );

  const isRecommendedCalculated = Boolean(
    hasRecommendedResults &&
      calculatedFoundation.recommended.fingerprint === currentManualFp &&
      (!currentStructVer ||
        calculatedFoundation.recommended.structuralVersion === currentStructVer),
  );

  const rawSelectedSource = calculatedFoundation?.selectedSource || null;
  const activeSelectedSource =
    (rawSelectedSource === "manual" && isManualCalculated) ||
    (rawSelectedSource === "recommendation" && isRecommendedCalculated)
      ? rawSelectedSource
      : null;

  // Reconcile isCalculated against the active selected source's fingerprint & Structural version
  useEffect(() => {
    const hasStoredResult = Boolean(
      calculatedFoundation && Object.keys(calculatedFoundation).length > 0,
    );
    const savedFdFp =
      sessionStorage.getItem(`${projectType}_calculatedFdFingerprint`) || "";
    const savedFdStructVer =
      sessionStorage.getItem(`${projectType}_calculatedFdStructuralVersion`) ||
      "";
    const structVersionMatches =
      !currentStructVer || savedFdStructVer === currentStructVer;

    let nextCalculated = false;
    if (hasStoredResult && structVersionMatches && activeSelectedSource) {
      if (savedFdFp) {
        const currentFp = computeFoundationFingerprint({
          foundationType,
          squareCaisson,
          roundCaisson,
          selectedSource: activeSelectedSource,
        });
        nextCalculated = Boolean(currentFp) && currentFp === savedFdFp;
      } else {
        nextCalculated = true;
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
    activeSelectedSource,
    currentStructVer,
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

  const omitByType = (fdObj) => {
    if (!fdObj || typeof fdObj !== "object") return fdObj;
    const { byType: _byType, ...rest } = fdObj;
    return rest;
  };

  const getByTypeMap = (fdState) => {
    if (!fdState || typeof fdState !== "object") return {};
    if (fdState.byType && typeof fdState.byType === "object") {
      return fdState.byType;
    }
    if (fdState.type && fdState.manual) {
      return { [fdState.type]: omitByType(fdState) };
    }
    return {};
  };

  const createEmptyTypeSnapshot = (typeKey) => ({
    type: typeKey,
    foundationType: { ...foundationType, type: typeKey },
    soilConditions: null,
    selectedSource: null,
    selectedFingerprint: "",
    structuralVersion: currentStructVer,
    manual: null,
    recommended: null,
    hasManual: false,
    inputs: {},
    foundationCaissons: [],
    items: [],
    governing: null,
    calculationMethod: null,
    targetRatio: null,
    safetyFactor: null,
    utilizationRatio: null,
    limit: 1.0,
    status: null,
    calculatedAt: null,
  });

  // Update foundation type without wiping previously calculated results for other types
  const handleFoundationTypeUpdate = (updates) => {
    const nextType = updates?.type;
    if (nextType && nextType !== foundationType?.type) {
      const prevByType = getByTypeMap(calculatedFoundation);
      const currType = foundationType?.type;
      const mergedByType =
        currType && calculatedFoundation?.manual
          ? {
              ...prevByType,
              [currType]: {
                ...(prevByType[currType] || {}),
                ...omitByType(calculatedFoundation),
                type: currType,
              },
            }
          : prevByType;

      const targetCached = mergedByType[nextType] || null;
      if (targetCached) {
        const cleanSnapshot = omitByType(targetCached);
        setCalculatedFoundation({
          ...cleanSnapshot,
          byType: mergedByType,
        });

        const liveTargetFp = cleanSnapshot.selectedSource
          ? computeFoundationFingerprint({
              foundationType: { ...foundationType, type: nextType },
              squareCaisson,
              roundCaisson,
              selectedSource: cleanSnapshot.selectedSource,
            })
          : "";
        const cachedSelectedFp =
          cleanSnapshot.selectedFingerprint || liveTargetFp;
        const structOk =
          !currentStructVer ||
          cleanSnapshot.structuralVersion === currentStructVer;

        // Always restore the cached type's last fingerprint & version keys so
        // Report comparisons stay synced to the active type and reverting dirty edits works.
        if (cachedSelectedFp) {
          sessionStorage.setItem(
            `${projectType}_calculatedFdFingerprint`,
            cachedSelectedFp,
          );
        } else {
          sessionStorage.removeItem(`${projectType}_calculatedFdFingerprint`);
        }

        if (cleanSnapshot.structuralVersion) {
          sessionStorage.setItem(
            `${projectType}_calculatedFdStructuralVersion`,
            cleanSnapshot.structuralVersion,
          );
        } else {
          sessionStorage.removeItem(
            `${projectType}_calculatedFdStructuralVersion`,
          );
        }

        if (cleanSnapshot.foundationCalcVersion) {
          sessionStorage.setItem(
            `${projectType}_foundationCalcVersion`,
            cleanSnapshot.foundationCalcVersion,
          );
        } else {
          sessionStorage.removeItem(`${projectType}_foundationCalcVersion`);
        }

        if (
          cleanSnapshot.selectedSource &&
          cachedSelectedFp &&
          liveTargetFp === cachedSelectedFp &&
          structOk
        ) {
          sessionStorage.setItem(`${projectType}_isCalculatedFd`, "true");
        } else {
          sessionStorage.removeItem(`${projectType}_isCalculatedFd`);
        }
      } else {
        setCalculatedFoundation({
          ...createEmptyTypeSnapshot(nextType),
          byType: mergedByType,
        });
        sessionStorage.removeItem(`${projectType}_calculatedFdFingerprint`);
        sessionStorage.removeItem(
          `${projectType}_calculatedFdStructuralVersion`,
        );
        sessionStorage.removeItem(`${projectType}_foundationCalcVersion`);
        sessionStorage.removeItem(`${projectType}_isCalculatedFd`);
      }

      // Preserve hasReport & reportCalcVersions on type switch (matching Opening & Baseplate):
      // getCalculationProgress locks Report while active type/version != reportCalcVersions.foundation
      // and automatically unlocks Report if user switches back to the unchanged reported type.
      Utils.updateFoundationType(foundationType, updates, setFoundationType);
      notifyCalculationProgressChanged();
    } else {
      Utils.updateFoundationType(foundationType, updates, setFoundationType);
    }

    setFoundationTypeErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // Update Square Caisson Type inputs and clear related errors.
  // Keep calculated snapshots & previous result tables visible while reconcile effect marks them stale.
  const handleSquareCaissonUpdate = (updates) => {
    Utils.updateSquareCaisson(squareCaisson, updates, setSquareCaisson);

    setSquareCaissonErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // Update Round Caisson Type inputs and clear related errors.
  // Keep calculated snapshots & previous result tables visible while reconcile effect marks them stale.
  const handleRoundCaissonUpdate = (updates) => {
    Utils.updateRoundCaisson(roundCaisson, updates, setRoundCaisson);

    setRoundCaissonErrors((prev) => {
      const cleared = { ...prev };
      Object.keys(updates).forEach((key) => delete cleared[key]);
      return cleared;
    });
  };

  // Calculate Manual Input Size (which also returns system-calculated Recommended Size)
  const handleCalculate = async () => {
    if (isManualCalculated) {
      return true;
    }

    setFoundationTypeErrors({});
    setSquareCaissonErrors({});
    setRoundCaissonErrors({});

    const validation = await validateFoundation({
      foundationType,
      squareCaisson,
      roundCaisson,
    });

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
        projectType,
      });

      const calcTimestamp = String(Date.now());
      const manualEntry = {
        ...data.manual,
        fingerprint: currentManualFp,
        structuralVersion: currentStructVer,
        calcVersion: `${calcTimestamp}_manual`,
      };
      const recommendedEntry = data.recommended
        ? {
            ...data.recommended,
            fingerprint: currentManualFp,
            structuralVersion: currentStructVer,
            calcVersion: `${calcTimestamp}_recommendation`,
          }
        : null;

      const prevByType = getByTypeMap(calculatedFoundation);
      const snapshot = {
        ...createEmptyTypeSnapshot(data.type),
        soilConditions: data.soilConditions,
        manual: manualEntry,
        recommended: recommendedEntry,
        hasManual: true,
        inputs: { ...data.soilConditions },
        calculatedAt: manualEntry.calculatedAt,
      };

      // Reset explicit choice after recalculating while preserving cached snapshots per type
      setCalculatedFoundation({
        ...snapshot,
        byType: {
          ...prevByType,
          [data.type]: snapshot,
        },
      });

      sessionStorage.removeItem(`${projectType}_calculatedFdFingerprint`);
      sessionStorage.removeItem(`${projectType}_calculatedFdStructuralVersion`);
      sessionStorage.removeItem(`${projectType}_foundationCalcVersion`);
      sessionStorage.removeItem(`${projectType}_isCalculatedFd`);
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

  // Validate & select active size source ("manual" | "recommendation") on user click
  const handleSelectSource = async (source) => {
    const normalizedSource =
      source === "manual" ? "manual" : "recommendation";

    if (!isManualCalculated) {
      const validation = await validateFoundation({
        foundationType,
        squareCaisson,
        roundCaisson,
      });
      if (!validation.isValid) {
        setFoundationTypeErrors(validation.typeErrors || {});
        setSquareCaissonErrors(validation.squareCaissonErrors || {});
        setRoundCaissonErrors(validation.roundCaissonErrors || {});
        showToast(
          "Please fill all Manual Input Size fields and click Calculate first.",
          "error",
        );
        const firstErrors =
          validation.typeErrors ||
          validation.squareCaissonErrors ||
          validation.roundCaissonErrors ||
          {};
        scrollToFirstError(firstErrors);
      } else {
        showToast(
          "Please click Calculate on Manual Input Size first.",
          "error",
        );
      }
      return false;
    }

    if (normalizedSource === "recommendation" && !isRecommendedCalculated) {
      showToast(
        "No recommended size is available from the system for this calculation.",
        "error",
      );
      return false;
    }

    const activeResult =
      normalizedSource === "manual"
        ? calculatedFoundation?.manual
        : calculatedFoundation?.recommended;
    if (!activeResult) return false;

    const selectedFp = computeFoundationFingerprint({
      foundationType,
      squareCaisson,
      roundCaisson,
      selectedSource: normalizedSource,
    });

    const prevByType = getByTypeMap(calculatedFoundation);
    const activeTypeKey =
      foundationType?.type || calculatedFoundation?.type || "square-caisson";
    // Reuse a stable per-source calcVersion bound to this calculation run so
    // switching Manual <-> Recommended locks Report only while on the unreported option
    // and auto-unlocks if the user switches back without recalculating.
    const calcVersion =
      activeResult.calcVersion ||
      `${calculatedFoundation?.calculatedAt || Date.now()}_${normalizedSource}`;
    const updatedSourceEntry = activeResult.calcVersion
      ? activeResult
      : { ...activeResult, calcVersion };

    const selectedSnapshot = omitByType({
      ...calculatedFoundation,
      ...(normalizedSource === "manual"
        ? { manual: updatedSourceEntry }
        : { recommended: updatedSourceEntry }),
      selectedSource: normalizedSource,
      selectedFingerprint: selectedFp,
      structuralVersion: currentStructVer,
      foundationCalcVersion: calcVersion,
      inputs: {
        ...(calculatedFoundation.soilConditions || {}),
        ...(activeResult.inputs || {}),
      },
      foundationCaissons: activeResult.foundationCaissons || [],
      items: activeResult.items || [],
      governing: activeResult.governing || null,
      calculationMethod: activeResult.calculationMethod || null,
      targetRatio:
        normalizedSource === "recommendation"
          ? (activeResult.targetRatio ?? null)
          : null,
      safetyFactor: activeResult.safetyFactor ?? null,
      utilizationRatio: activeResult.utilizationRatio ?? null,
      limit: activeResult.limit ?? 1.0,
      status: activeResult.status ?? null,
    });

    setCalculatedFoundation({
      ...selectedSnapshot,
      byType: {
        ...prevByType,
        [activeTypeKey]: selectedSnapshot,
      },
    });
    sessionStorage.setItem(
      `${projectType}_calculatedFdFingerprint`,
      selectedFp,
    );
    sessionStorage.setItem(
      `${projectType}_calculatedFdStructuralVersion`,
      currentStructVer,
    );
    sessionStorage.setItem(
      `${projectType}_foundationCalcVersion`,
      calcVersion,
    );
    sessionStorage.setItem(`${projectType}_isCalculatedFd`, "true");
    notifyCalculationProgressChanged();
    return true;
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
    hasManualResults,
    hasRecommendedResults,
    isManualCalculated,
    isRecommendedCalculated,
    activeSelectedSource,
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
    handleSelectSource,
    handleCalculate,
    handleFinish,
    handleBack,
    setToast,
    showToast,
  };
}
