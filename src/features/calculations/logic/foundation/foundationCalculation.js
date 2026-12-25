import { calculateProjectToolsPole } from "../../services/requestService";
import {
  buildProjectToolsCalculationPayload,
  formatCalculationError,
} from "../pole/poleCalculation";

const readSessionJson = (key, fallback = null) => {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const toRoundedRatio = (val) => {
  if (val == null || val === "") return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : Number(num.toFixed(3));
};

const toOptionalNumber = (val) => {
  if (val == null || val === "") return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : num;
};

const toInputString = (val) => {
  if (val == null || val === "") return "";
  const num = Number(val);
  return Number.isNaN(num) ? String(val) : String(num);
};

// Empty placeholder inputs displayed in Recommended Size before manual calculation runs
export function getEmptyRecommendedInputs() {
  return {
    foundationWidthX: "",
    foundationWidthY: "",
    embedmentDepth: "",
  };
}

/**
 * Builds the `foundationCaissons` 1-item array payload for
 * POST /api/project-tools/calculation/pole/calculate and `/report`.
 * For `round`, both `widthAMm` and `widthBMm` are populated from the single width input.
 */
export function buildFoundationCaissonsPayload({
  foundationType,
  squareCaisson,
  roundCaisson,
  overrideInputs = null,
}) {
  if (!foundationType?.type) {
    throw new Error("Foundation type is required");
  }

  const normalizedType = String(foundationType.type).trim();
  if (
    normalizedType !== "square-caisson" &&
    normalizedType !== "round-caisson"
  ) {
    throw new Error("Invalid foundation type");
  }

  const raw =
    normalizedType === "round-caisson"
      ? { ...roundCaisson }
      : { ...squareCaisson };

  const inputs = overrideInputs || {
    foundationWidthX:
      normalizedType === "square-caisson" ? (raw.foundationWidthX ?? "") : "",
    foundationWidthY: raw.foundationWidthY ?? "",
    embedmentDepth: raw.embedmentDepth ?? "",
  };

  const soilFields = {
    soilNValue: Number(raw.nValue),
    soilUnitWeightKnM3: Number(raw.yValue),
    foundationUnitWeightKnM3: Number(raw.ycValue),
    groundReactionCoefficientFactor: Number(raw.alphaValue),
  };

  if (normalizedType === "round-caisson") {
    const widthMm = Number(inputs.foundationWidthY ?? inputs.foundationWidthX);
    return [
      {
        name: "Round Caisson",
        caissonType: "round",
        widthAMm: widthMm,
        widthBMm: widthMm,
        depthMm: Number(inputs.embedmentDepth),
        ...soilFields,
      },
    ];
  }

  return [
    {
      name: "Square Caisson",
      caissonType: "square",
      widthAMm: Number(inputs.foundationWidthX),
      widthBMm: Number(inputs.foundationWidthY),
      depthMm: Number(inputs.embedmentDepth),
      ...soilFields,
    },
  ];
}

function buildRecommendedEntry({
  rawRecommendation,
  normalizedType,
  foundationType,
  squareCaisson,
  roundCaisson,
  baseName,
  baseCaissonType,
  limit,
  calculatedAt,
}) {
  if (!rawRecommendation || typeof rawRecommendation !== "object") {
    return null;
  }

  const widthAMm = toOptionalNumber(rawRecommendation.widthAMm);
  const widthBMm = toOptionalNumber(rawRecommendation.widthBMm) ?? widthAMm;
  const depthMm = toOptionalNumber(rawRecommendation.depthMm);
  const utilizationRatio = toRoundedRatio(rawRecommendation.utilizationRatio);
  const targetRatio = toOptionalNumber(rawRecommendation.targetRatio);

  if (widthAMm == null && depthMm == null && utilizationRatio == null) {
    return null;
  }

  const recInputs =
    normalizedType === "round-caisson"
      ? {
          foundationWidthX: "",
          foundationWidthY: toInputString(widthAMm ?? widthBMm),
          embedmentDepth: toInputString(depthMm),
        }
      : {
          foundationWidthX: toInputString(widthAMm),
          foundationWidthY: toInputString(widthBMm),
          embedmentDepth: toInputString(depthMm),
        };

  let recCaissons = [];
  if (widthAMm != null && depthMm != null) {
    recCaissons = buildFoundationCaissonsPayload({
      foundationType,
      squareCaisson,
      roundCaisson,
      overrideInputs: recInputs,
    });
  }

  const recLimit =
    toOptionalNumber(rawRecommendation.limit ?? rawRecommendation.allowableRatio) ??
    limit;
  const rawStatus =
    rawRecommendation.status ||
    (utilizationRatio != null
      ? utilizationRatio < recLimit
        ? "OK"
        : "NG"
      : null);
  const status = rawStatus ? String(rawStatus).toUpperCase() : null;
  const name =
    rawRecommendation.name ||
    recCaissons[0]?.name ||
    baseName ||
    (normalizedType === "round-caisson" ? "Round Caisson" : "Square Caisson");
  const caissonType =
    rawRecommendation.caissonType ||
    recCaissons[0]?.caissonType ||
    baseCaissonType ||
    (normalizedType === "round-caisson" ? "round" : "square");

  const recItem = {
    name,
    caissonType,
    calculationMethod: rawRecommendation.calculationMethod || null,
    utilizationRatio,
    safetyFactor: utilizationRatio,
    targetRatio,
    limit: recLimit,
    status,
  };

  return {
    inputs: recInputs,
    foundationCaissons: recCaissons,
    items: [recItem],
    governing: {
      name,
      utilizationRatio,
    },
    calculationMethod: recItem.calculationMethod,
    targetRatio,
    safetyFactor: utilizationRatio,
    utilizationRatio,
    limit: recLimit,
    status,
    calculatedAt,
  };
}

/**
 * Parses `foundationCaisson` returned by POST /api/project-tools/calculation/pole/calculate.
 * Extracts both the Manual calculation result and the backend-returned `recommendation` object
 * from `items[0].recommendation`.
 */
export function parseFoundationBackendResponse(
  res,
  {
    normalizedType,
    foundationType,
    squareCaisson,
    roundCaisson,
    inputs,
    soilConditions,
    foundationCaissons,
  },
) {
  const fdRes =
    res?.foundationCaisson ||
    res?.data?.foundationCaisson ||
    res?.display?.foundationCaisson ||
    null;

  const rawItems =
    Array.isArray(fdRes?.items) && fdRes.items.length > 0
      ? fdRes.items
      : fdRes?.governing
        ? [fdRes.governing]
        : [];

  const limit = 1.0;
  const calculatedAt = Date.now();

  const items = rawItems.map((item, idx) => {
    const itemLimit = item?.limit ?? item?.allowableRatio ?? limit;
    const utilizationRatio = toRoundedRatio(
      item?.utilizationRatio ?? item?.safetyFactor,
    );
    const rawItemStatus =
      item?.status ||
      (utilizationRatio != null
        ? utilizationRatio < itemLimit
          ? "OK"
          : "NG"
        : null);

    return {
      ...item,
      name:
        item?.name ||
        foundationCaissons?.[idx]?.name ||
        (normalizedType === "round-caisson"
          ? "Round Caisson"
          : "Square Caisson"),
      caissonType:
        item?.caissonType ||
        foundationCaissons?.[idx]?.caissonType ||
        (normalizedType === "round-caisson" ? "round" : "square"),
      calculationMethod: item?.calculationMethod || null,
      utilizationRatio,
      safetyFactor: utilizationRatio,
      limit: itemLimit,
      status: rawItemStatus ? String(rawItemStatus).toUpperCase() : null,
    };
  });

  const governingRaw = fdRes?.governing || items[0] || null;
  const governingRatio = toRoundedRatio(
    governingRaw?.utilizationRatio ?? items[0]?.utilizationRatio,
  );
  const governing = governingRaw
    ? {
        ...governingRaw,
        utilizationRatio: governingRatio,
      }
    : null;

  const rawTopStatus =
    fdRes?.status ||
    items[0]?.status ||
    (governingRatio != null ? (governingRatio < limit ? "OK" : "NG") : null);

  const manual = {
    inputs,
    foundationCaissons,
    items,
    governing,
    calculationMethod: items[0]?.calculationMethod || null,
    safetyFactor: governingRatio,
    utilizationRatio: governingRatio,
    limit,
    status: rawTopStatus ? String(rawTopStatus).toUpperCase() : null,
    calculatedAt,
  };

  const recommended = buildRecommendedEntry({
    rawRecommendation: rawItems[0]?.recommendation ?? fdRes?.recommendation,
    normalizedType,
    foundationType,
    squareCaisson,
    roundCaisson,
    baseName: items[0]?.name,
    baseCaissonType: items[0]?.caissonType,
    limit,
    calculatedAt,
  });

  return {
    type: normalizedType,
    soilConditions,
    manual,
    recommended,
  };
}

/**
 * Prepares the combined Structural + Manual Foundation Caisson payload and calls:
 *   POST /api/project-tools/calculation/pole/calculate
 * Returns both the Manual result and system-calculated Recommended Size + result.
 */
export async function executeFoundationCalculation({
  foundationType,
  squareCaisson,
  roundCaisson,
  projectType = null,
}) {
  if (!foundationType?.type) {
    throw new Error("Foundation type is required");
  }

  const normalizedType = String(foundationType.type).trim();
  if (
    normalizedType !== "square-caisson" &&
    normalizedType !== "round-caisson"
  ) {
    throw new Error("Invalid foundation type");
  }

  const raw =
    normalizedType === "round-caisson"
      ? { ...roundCaisson }
      : { ...squareCaisson };

  const soilConditions = {
    nValue: raw.nValue ?? "",
    yValue: raw.yValue ?? "",
    ycValue: raw.ycValue ?? "",
    alphaValue: raw.alphaValue ?? "",
  };

  const inputs = {
    foundationWidthX:
      normalizedType === "square-caisson" ? (raw.foundationWidthX ?? "") : "",
    foundationWidthY: raw.foundationWidthY ?? "",
    embedmentDepth: raw.embedmentDepth ?? "",
  };

  const foundationCaissons = buildFoundationCaissonsPayload({
    foundationType,
    squareCaisson,
    roundCaisson,
  });

  const resolvedProjectType =
    projectType || sessionStorage.getItem("projectType") || "lighting-project";

  // Reuse the exact structural payload from the last Structural calculation;
  // fall back to building it live from sessionStorage if unavailable.
  let basePayload = readSessionJson(
    `${resolvedProjectType}_lastStructuralPayload`,
    null,
  );

  if (!basePayload?.conditions || !basePayload?.input) {
    const condition = readSessionJson(`${resolvedProjectType}_condition`, {});
    const poleConfig = readSessionJson(`${resolvedProjectType}_poleConfig`, {});
    const poles = readSessionJson(`${resolvedProjectType}_poles`, []);
    const directObjects = readSessionJson(
      `${resolvedProjectType}_directObjects`,
      [],
    );
    const overheadWires = readSessionJson(
      `${resolvedProjectType}_overheadWires`,
      [],
    );
    const arms = readSessionJson(`${resolvedProjectType}_arms`, []);
    const taperPoleStandard = readSessionJson(
      `${resolvedProjectType}_taperPoleStandard`,
      null,
    );
    const straightPoleStandard = readSessionJson(
      `${resolvedProjectType}_straightPoleStandard`,
      null,
    );

    basePayload = await buildProjectToolsCalculationPayload({
      condition,
      poleConfig,
      poles,
      directObjects,
      overheadWires,
      arms,
      taperPoleStandard,
      straightPoleStandard,
    });
  }

  const combinedPayload = {
    conditions: basePayload.conditions,
    input: {
      ...basePayload.input,
      foundationCaissons,
    },
  };

  try {
    const res = await calculateProjectToolsPole(combinedPayload);
    return parseFoundationBackendResponse(res, {
      normalizedType,
      foundationType,
      squareCaisson,
      roundCaisson,
      inputs,
      soilConditions,
      foundationCaissons,
    });
  } catch (apiErr) {
    throw formatCalculationError(apiErr);
  }
}
