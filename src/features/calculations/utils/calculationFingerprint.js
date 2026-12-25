// Shared calculation input fingerprinting & versioned dependency progress helper.
//
// Dependency graph:
//   Structural
//     ├── Opening    (depends ONLY on Structural)
//     ├── Baseplate  (depends ONLY on Structural; non-embedment Standard only)
//     └── Foundation (depends ONLY on Structural; all Standard modes)
//            └── Result (requires Structural + Opening [if standard] + Baseplate [if non-embedment standard] + Foundation [if standard])
//                   └── Report (requires Result + report generated for the CURRENT calculation versions)
//
// Editing an input without clicking Calculate never destroys downstream snapshots;
// reverting inputs back to the exact last-calculated values restores full progress
// (including Result & Report) automatically without requiring recalculation.

export const normalizeForFingerprint = (val) => {
  if (val === null || val === undefined) return "";
  if (Array.isArray(val)) return val.map(normalizeForFingerprint);
  if (typeof val === "object") {
    const sorted = {};
    for (const key of Object.keys(val).sort()) {
      sorted[key] = normalizeForFingerprint(val[key]);
    }
    return sorted;
  }
  if (typeof val === "number") return Number.isFinite(val) ? String(val) : "";
  if (typeof val === "string") return val.trim();
  return val;
};

const readSessionJson = (key, fallback = null) => {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function computeOpeningFingerprint({
  openingType,
  boxType,
  rType,
  smartType,
}) {
  const type = String(openingType?.type || "").trim();
  const momentSource =
    openingType?.momentSource === "actual_opening_height"
      ? "actual_opening_height"
      : "lowest_evaluated_height";

  let activeSpec = {};
  if (type === "box") {
    activeSpec = {
      boxWidth: boxType?.boxWidth ?? "",
      boxDehaba: boxType?.boxDehaba ?? "",
      opWidth: boxType?.opWidth ?? "",
      boxHeight: boxType?.boxHeight ?? "",
      opLength: boxType?.opLength ?? "",
      opSurfaceHeight: boxType?.opSurfaceHeight ?? "",
      openingDirection: boxType?.openingDirection ?? "",
    };
  } else if (type === "R") {
    activeSpec = {
      opWidth: rType?.opWidth ?? "",
      opLength: rType?.opLength ?? "",
      opSurfaceHeight: rType?.opSurfaceHeight ?? "",
      openingDirection: rType?.openingDirection ?? "",
    };
  } else if (type === "smart") {
    activeSpec = {
      opWidth: smartType?.opWidth ?? "",
      opLength: smartType?.opLength ?? "",
      opSurfaceHeight: smartType?.opSurfaceHeight ?? "",
      flatBarThickness: smartType?.flatBarThickness ?? "",
      flatBarLength: smartType?.flatBarLength ?? "",
      flatBarDistance: smartType?.flatBarDistance ?? "",
      openingDirection: smartType?.openingDirection ?? "",
    };
  }

  try {
    return JSON.stringify(
      normalizeForFingerprint({ type, momentSource, spec: activeSpec }),
    );
  } catch {
    return "";
  }
}

export function computeBaseplateFingerprint({
  baseplateType,
  fourRibType,
  eightRibFourBoltType,
  eightRibType,
  roundFourRibFourBoltType,
}) {
  const type = String(baseplateType?.type || "").trim();
  const concreteStrength = String(baseplateType?.concreteStrength ?? "18").trim();

  let activeSpec = {};
  if (type === "4rib") {
    activeSpec = {
      bpWidthEW: fourRibType?.bpWidthEW ?? "",
      anchorPitchEW: fourRibType?.anchorPitchEW ?? "",
      anchorDia: fourRibType?.anchorDia ?? "",
      bpThickness: fourRibType?.bpThickness ?? "",
      ribHeight: fourRibType?.ribHeight ?? "",
      weldLeg: fourRibType?.weldLeg ?? "",
      ribScallop: fourRibType?.ribScallop ?? "",
      ribLength: fourRibType?.ribLength ?? "",
      ribThickness: fourRibType?.ribThickness ?? "",
    };
  } else if (type === "8rib4bolt") {
    const spec = eightRibFourBoltType || {};
    activeSpec = {
      bpWidthEW: spec?.bpWidthEW ?? "",
      anchorPitchEW: spec?.anchorPitchEW ?? "",
      anchorDia: spec?.anchorDia ?? "",
      ribAngle: spec?.ribAngle ?? "",
      bpThickness: spec?.bpThickness ?? "",
      ribHeight: spec?.ribHeight ?? "",
      weldLeg: spec?.weldLeg ?? "",
      ribScallop: spec?.ribScallop ?? "",
      ribLength: spec?.ribLength ?? "",
      ribThickness: spec?.ribThickness ?? "",
    };
  } else if (type === "8rib") {
    activeSpec = {
      bpWidthEW: eightRibType?.bpWidthEW ?? "",
      anchorPitchEW: eightRibType?.anchorPitchEW ?? "",
      anchorDia: eightRibType?.anchorDia ?? "",
      ribAngle: eightRibType?.ribAngle ?? "",
      bpThickness: eightRibType?.bpThickness ?? "",
      ribHeight: eightRibType?.ribHeight ?? "",
      weldLeg: eightRibType?.weldLeg ?? "",
      ribScallop: eightRibType?.ribScallop ?? "",
      ribLength: eightRibType?.ribLength ?? "",
      ribThickness: eightRibType?.ribThickness ?? "",
    };
  } else if (type === "round4rib4bolt") {
    const spec = roundFourRibFourBoltType || {};
    activeSpec = {
      bpDiameter: spec?.bpDiameter ?? "",
      anchorPitchEW: spec?.anchorPitchEW ?? "",
      anchorDia: spec?.anchorDia ?? "",
      bpThickness: spec?.bpThickness ?? "",
      ribHeight: spec?.ribHeight ?? "",
      weldLeg: spec?.weldLeg ?? "",
      ribScallop: spec?.ribScallop ?? "",
      ribLength: spec?.ribLength ?? "",
      ribThickness: spec?.ribThickness ?? "",
    };
  }

  try {
    return JSON.stringify(
      normalizeForFingerprint({ type, concreteStrength, spec: activeSpec }),
    );
  } catch {
    return "";
  }
}

export function computeFoundationSoilFingerprint({
  foundationType,
  squareCaisson,
  roundCaisson,
}) {
  const type = String(foundationType?.type || "").trim();
  const src = type === "round-caisson" ? roundCaisson : squareCaisson;
  const soilSpec =
    type === "square-caisson" || type === "round-caisson"
      ? {
          nValue: src?.nValue ?? "",
          yValue: src?.yValue ?? "",
          ycValue: src?.ycValue ?? "",
          alphaValue: src?.alphaValue ?? "",
        }
      : {};
  try {
    return JSON.stringify(
      normalizeForFingerprint({ type, soilSpec }),
    );
  } catch {
    return "";
  }
}

export function computeFoundationManualFingerprint({
  foundationType,
  squareCaisson,
  roundCaisson,
}) {
  const type = String(foundationType?.type || "").trim();

  let activeSpec = {};
  if (type === "square-caisson") {
    activeSpec = {
      foundationWidthX: squareCaisson?.foundationWidthX ?? "",
      foundationWidthY: squareCaisson?.foundationWidthY ?? "",
      embedmentDepth: squareCaisson?.embedmentDepth ?? "",
      nValue: squareCaisson?.nValue ?? "",
      yValue: squareCaisson?.yValue ?? "",
      ycValue: squareCaisson?.ycValue ?? "",
      alphaValue: squareCaisson?.alphaValue ?? "",
    };
  } else if (type === "round-caisson") {
    activeSpec = {
      foundationWidthY: roundCaisson?.foundationWidthY ?? "",
      embedmentDepth: roundCaisson?.embedmentDepth ?? "",
      nValue: roundCaisson?.nValue ?? "",
      yValue: roundCaisson?.yValue ?? "",
      ycValue: roundCaisson?.ycValue ?? "",
      alphaValue: roundCaisson?.alphaValue ?? "",
    };
  }

  try {
    return JSON.stringify(
      normalizeForFingerprint({ type, spec: activeSpec }),
    );
  } catch {
    return "";
  }
}

export function computeFoundationFingerprint({
  foundationType,
  squareCaisson,
  roundCaisson,
  selectedSource = null,
}) {
  // Both manual and system recommendation depend on the same manual + soil payload
  const manualFp = computeFoundationManualFingerprint({
    foundationType,
    squareCaisson,
    roundCaisson,
  });
  if (!manualFp) return "";
  if (selectedSource === "recommendation") {
    return `recommendation:${manualFp}`;
  }
  if (selectedSource === "manual") {
    return `manual:${manualFp}`;
  }
  return "";
}

export function clearVersionedProgressKeys(projectType) {
  const pt = projectType || "lighting-project";
  try {
    sessionStorage.removeItem(`${pt}_structuralCalcVersion`);
    sessionStorage.removeItem(`${pt}_openingCalcVersion`);
    sessionStorage.removeItem(`${pt}_baseplateCalcVersion`);
    sessionStorage.removeItem(`${pt}_foundationCalcVersion`);
    sessionStorage.removeItem(`${pt}_calculatedOpFingerprint`);
    sessionStorage.removeItem(`${pt}_calculatedOpStructuralVersion`);
    sessionStorage.removeItem(`${pt}_calculatedBpFingerprint`);
    sessionStorage.removeItem(`${pt}_calculatedBpStructuralVersion`);
    sessionStorage.removeItem(`${pt}_calculatedFdFingerprint`);
    sessionStorage.removeItem(`${pt}_calculatedFdStructuralVersion`);
    sessionStorage.removeItem(`${pt}_reportCalcVersions`);
  } catch {}
}

/**
 * Computes live calculation & tab-unlock progress directly from sessionStorage.
 * Used by Layout, CalculationResultPage, OpeningFormView, BaseplateFormView, and useReport.
 */
export function getCalculationProgress(projectType) {
  const pt =
    projectType || sessionStorage.getItem("projectType") || "lighting-project";

  const cond = readSessionJson(`${pt}_condition`, {}) || {};
  const taperStd = readSessionJson(`${pt}_taperPoleStandard`, null);
  const isStandardMode = cond?.poleType === "standard";
  const isEmbedment =
    cond?.groundPosition === "embedment" ||
    cond?.installationPole === "embedment" ||
    taperStd?.groundPosition === "embedment" ||
    taperStd?.installationPole === "embedment";
  const hasBaseplate = isStandardMode && !isEmbedment;
  const hasFoundation = isStandardMode;
  const isSavedToDb = Boolean(
    readSessionJson(`${pt}_projectToolsSelection`, null)?.savedToDb ||
      sessionStorage.getItem(`${pt}_salesforceProjectSaved`) === "true",
  );

  // ── 1. Structural ──
  const poleResults = readSessionJson(`${pt}_results`, []);
  const hasPoleResults = Array.isArray(poleResults) && poleResults.length > 0;
  const isCalculatedPoleFlag =
    sessionStorage.getItem(`${pt}_isCalculatedPole`) === "true";
  const isStructuralCalculated =
    hasPoleResults && (isCalculatedPoleFlag || isSavedToDb);
  const structuralCalcVersion =
    sessionStorage.getItem(`${pt}_structuralCalcVersion`) || "";

  // ── 2. Opening (depends ONLY on Structural) ──
  const calculatedOp = readSessionJson(`${pt}_calculatedOp`, null);
  const hasOpResults = Boolean(
    calculatedOp && Object.keys(calculatedOp).length > 0,
  );
  const savedOpFp =
    sessionStorage.getItem(`${pt}_calculatedOpFingerprint`) || "";
  const savedOpStructVer =
    sessionStorage.getItem(`${pt}_calculatedOpStructuralVersion`) || "";
  const openingCalcVersion =
    sessionStorage.getItem(`${pt}_openingCalcVersion`) || "";
  const isCalculatedOpFlag =
    sessionStorage.getItem(`${pt}_isCalculatedOp`) === "true";

  let isOpeningUpToDate = false;
  if (isSavedToDb && hasOpResults) {
    isOpeningUpToDate = true;
  } else if (isStructuralCalculated && hasOpResults) {
    if (savedOpFp) {
      const liveOpFp = computeOpeningFingerprint({
        openingType: readSessionJson(`${pt}_openingType`, {}),
        boxType: readSessionJson(`${pt}_boxType`, {}),
        rType: readSessionJson(`${pt}_rType`, {}),
        smartType: readSessionJson(`${pt}_smartType`, {}),
      });
      const structVersionMatches =
        !structuralCalcVersion || savedOpStructVer === structuralCalcVersion;
      isOpeningUpToDate = liveOpFp === savedOpFp && structVersionMatches;
    } else {
      isOpeningUpToDate = isCalculatedOpFlag;
    }
  }
  const isOpeningCalculated = isOpeningUpToDate;

  // ── 3. Baseplate (depends ONLY on Structural — independent of Opening) ──
  const calculatedBp = readSessionJson(`${pt}_calculatedBaseplate`, null);
  const hasBpResults = Boolean(
    calculatedBp && Object.keys(calculatedBp).length > 0,
  );
  const savedBpFp =
    sessionStorage.getItem(`${pt}_calculatedBpFingerprint`) || "";
  const savedBpStructVer =
    sessionStorage.getItem(`${pt}_calculatedBpStructuralVersion`) || "";
  const baseplateCalcVersion =
    sessionStorage.getItem(`${pt}_baseplateCalcVersion`) || "";
  const isCalculatedBpFlag =
    sessionStorage.getItem(`${pt}_isCalculatedBp`) === "true";

  let isBaseplateUpToDate = false;
  if (isSavedToDb && hasBpResults) {
    isBaseplateUpToDate = true;
  } else if (isStructuralCalculated && hasBpResults) {
    if (savedBpFp) {
      const liveBpFp = computeBaseplateFingerprint({
        baseplateType: readSessionJson(`${pt}_baseplateType`, {}),
        fourRibType: readSessionJson(`${pt}_fourRibType`, {}),
        eightRibFourBoltType: readSessionJson(`${pt}_eightRibFourBoltType`, {}),
        eightRibType: readSessionJson(`${pt}_eightRibType`, {}),
        roundFourRibFourBoltType: readSessionJson(
          `${pt}_roundFourRibFourBoltType`,
          {},
        ),
      });
      const structVersionMatches =
        !structuralCalcVersion || savedBpStructVer === structuralCalcVersion;
      isBaseplateUpToDate = liveBpFp === savedBpFp && structVersionMatches;
    } else {
      isBaseplateUpToDate = isCalculatedBpFlag;
    }
  }
  const isBaseplateCalculated = isBaseplateUpToDate;

  // ── 4. Foundation (depends ONLY on Structural — independent of Opening & Baseplate) ──
  const calculatedFd = readSessionJson(`${pt}_calculatedFoundation`, null);
  const hasFdResults = Boolean(
    calculatedFd && Object.keys(calculatedFd).length > 0,
  );
  const savedFdFp =
    sessionStorage.getItem(`${pt}_calculatedFdFingerprint`) || "";
  const savedFdStructVer =
    sessionStorage.getItem(`${pt}_calculatedFdStructuralVersion`) || "";
  const foundationCalcVersion =
    sessionStorage.getItem(`${pt}_foundationCalcVersion`) || "";
  const isCalculatedFdFlag =
    sessionStorage.getItem(`${pt}_isCalculatedFd`) === "true";

  let isFoundationUpToDate = false;
  if (isSavedToDb && hasFdResults) {
    isFoundationUpToDate = true;
  } else if (
    isStructuralCalculated &&
    hasFdResults &&
    (calculatedFd?.selectedSource === "manual" ||
      calculatedFd?.selectedSource === "recommendation")
  ) {
    if (savedFdFp) {
      const liveFdFp = computeFoundationFingerprint({
        foundationType: readSessionJson(`${pt}_foundationType`, {}),
        squareCaisson: readSessionJson(`${pt}_squareCaisson`, {}),
        roundCaisson: readSessionJson(`${pt}_roundCaisson`, {}),
        selectedSource: calculatedFd.selectedSource,
      });
      const structVersionMatches =
        !structuralCalcVersion || savedFdStructVer === structuralCalcVersion;
      isFoundationUpToDate =
        Boolean(liveFdFp) && liveFdFp === savedFdFp && structVersionMatches;
    } else {
      isFoundationUpToDate = isCalculatedFdFlag;
    }
  }
  const isFoundationCalculated = isFoundationUpToDate;

  // ── 5. Tab Unlocking & Result ──
  const isOpeningUnlocked = isStructuralCalculated;
  const isBaseplateUnlocked = isStructuralCalculated;
  const isFoundationUnlocked = isStructuralCalculated;
  const isResultEnabled = isStandardMode
    ? hasBaseplate
      ? isStructuralCalculated &&
        isOpeningCalculated &&
        isBaseplateCalculated &&
        isFoundationCalculated
      : isStructuralCalculated &&
        isOpeningCalculated &&
        isFoundationCalculated
    : isStructuralCalculated;

  // ── 6. Report ──
  const hasReportFlag = sessionStorage.getItem(`${pt}_hasReport`) === "true";
  const hasReportSnapshot = Boolean(
    sessionStorage.getItem(`${pt}_reportSnapshot`),
  );
  const reportVersions = readSessionJson(`${pt}_reportCalcVersions`, null);

  let isReportUpToDate = false;
  if (isResultEnabled && hasReportSnapshot) {
    if (isSavedToDb) {
      isReportUpToDate = true;
    } else if (hasReportFlag) {
      if (reportVersions && typeof reportVersions === "object") {
        const structOk =
          (!reportVersions.structural && !structuralCalcVersion) ||
          reportVersions.structural === structuralCalcVersion;
        const opOk =
          !isStandardMode ||
          (!reportVersions.opening && !openingCalcVersion) ||
          reportVersions.opening === openingCalcVersion;
        const bpOk =
          !hasBaseplate ||
          (!reportVersions.baseplate && !baseplateCalcVersion) ||
          reportVersions.baseplate === baseplateCalcVersion;
        const fdOk =
          !hasFoundation ||
          (!reportVersions.foundation && !foundationCalcVersion) ||
          reportVersions.foundation === foundationCalcVersion;
        isReportUpToDate = structOk && opOk && bpOk && fdOk;
      } else {
        isReportUpToDate = true;
      }
    }
  }

  return {
    isStandardMode,
    isEmbedment,
    hasBaseplate,
    hasFoundation,
    isSavedToDb,
    hasPoleResults,
    isStructuralCalculated,
    structuralCalcVersion,
    hasOpResults,
    isOpeningUnlocked,
    isOpeningCalculated,
    openingCalcVersion,
    hasBpResults,
    isBaseplateUnlocked,
    isBaseplateCalculated,
    baseplateCalcVersion,
    hasFdResults,
    isFoundationUnlocked,
    isFoundationCalculated,
    foundationCalcVersion,
    isResultEnabled,
    isReportEnabled: isReportUpToDate,
  };
}

