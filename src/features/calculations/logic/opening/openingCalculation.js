import { calculateProjectToolsPole } from "../../services/requestService";
import {
  buildProjectToolsCalculationPayload,
  formatCalculationError,
  transformBackendCalculationResult,
} from "../pole/poleCalculation";

const readSessionJson = (key, fallback = null) => {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const computeEvaluationHeightM = (centerHeightMm, cutLengthMm) => {
  const center = Number(centerHeightMm);
  const cutLength = Number(cutLengthMm);
  if (Number.isNaN(center)) return 0;
  const effectiveCutLength = Number.isNaN(cutLength) ? 0 : cutLength;
  const evalHeightMm = center - effectiveCutLength / 2;
  return Number((evalHeightMm / 1000).toFixed(6));
};

/**
 * Merges opening `evaluationHeightM` values into pole `evaluatedPositionsM`
 * ONLY for opening parts using `momentSource === "actual_opening_height"`.
 * Deduplicates (within 1e-6 m) and sorts descending (high -> low), e.g. [0.45, 0].
 */
export function mergeEvaluatedPositionsWithOpening(
  basePositions = [],
  openingParts = [],
) {
  const merged = (Array.isArray(basePositions) ? basePositions : [])
    .map(Number)
    .filter((n) => !Number.isNaN(n));

  const parts = Array.isArray(openingParts) ? openingParts : [];
  for (const part of parts) {
    if (part?.momentSource !== "actual_opening_height") continue;
    const evalH = Number(part?.evaluationHeightM);
    if (Number.isNaN(evalH)) continue;
    const exists = merged.some((pos) => Math.abs(pos - evalH) < 1e-6);
    if (!exists) {
      merged.push(evalH);
    }
  }

  return merged.sort((a, b) => b - a);
}

/**
 * Builds the `openingParts` array payload for the backend pole calculation endpoint.
 */
export function buildOpeningPartsPayload({
  openingType,
  boxType,
  rType,
  smartType,
}) {
  const rawType = String(openingType?.type || "").trim();
  const normalizedType = rawType.toLowerCase();

  if (!normalizedType) {
    throw new Error("Opening type is required");
  }

  const momentSource =
    openingType?.momentSource === "actual_opening_height"
      ? "actual_opening_height"
      : "lowest_evaluated_height";

  if (normalizedType === "box") {
    return [
      {
        name: "BOX",
        openingType: "box",
        evaluationHeightM: computeEvaluationHeightM(
          boxType?.opSurfaceHeight,
          boxType?.opLength,
        ),
        momentSource,
        openingWidthMm: Number(boxType?.opWidth),
        boxWidthMm: Number(boxType?.boxWidth),
        boxDehabaMm: Number(boxType?.boxDehaba),
        boxThicknessMm: Number(boxType?.boxHeight),
      },
    ];
  }

  if (normalizedType === "r" || normalizedType === "r_type") {
    return [
      {
        name: "R TYPE",
        openingType: "r_type",
        evaluationHeightM: computeEvaluationHeightM(
          rType?.opSurfaceHeight,
          rType?.opLength,
        ),
        momentSource,
        openingWidthMm: Number(rType?.opWidth),
      },
    ];
  }

  if (normalizedType === "smart") {
    return [
      {
        name: "SMART",
        openingType: "smart",
        evaluationHeightM: computeEvaluationHeightM(
          smartType?.opSurfaceHeight,
          smartType?.opLength,
        ),
        momentSource,
        openingWidthMm: Number(smartType?.opWidth),
        flatBarThicknessMm: Number(smartType?.flatBarThickness),
        flatBarLengthMm: Number(smartType?.flatBarLength),
        flatBarDistanceMm: Number(smartType?.flatBarDistance),
      },
    ];
  }

  throw new Error("Invalid opening type");
}

/**
 * Parses the `opening` section returned by POST /api/project-tools/calculation/pole/calculate.
 */
function parseOpeningBackendResponse(res, openingParts, structuralParsed = null) {
  const openingRes = res?.display?.opening || res?.opening || null;

  const rawItems =
    Array.isArray(openingRes?.items) && openingRes.items.length > 0
      ? openingRes.items
      : openingRes?.governing
        ? [openingRes.governing]
        : [];

  const items = rawItems.map((item, idx) => {
    const rawRatio =
      item?.utilizationRatio ??
      item?.utilization_ratio ??
      item?.safetyFactor ??
      item?.safety_factor ??
      null;
    const utilizationRatio =
      rawRatio != null && !Number.isNaN(Number(rawRatio))
        ? Number(Number(rawRatio).toFixed(3))
        : null;
    const limit = item?.limit ?? item?.allowableRatio ?? 1.0;
    const rawStatus =
      item?.status ||
      (utilizationRatio != null
        ? utilizationRatio < limit
          ? "OK"
          : "NG"
        : null);

    return {
      ...item,
      name: item?.name || `Opening-${idx + 1}`,
      openingType: item?.openingType || openingParts?.[idx]?.openingType || "box",
      evaluationHeightM:
        item?.evaluationHeightM ?? openingParts?.[idx]?.evaluationHeightM ?? null,
      utilizationRatio,
      safetyFactor: utilizationRatio,
      limit,
      status: rawStatus ? String(rawStatus).toUpperCase() : null,
    };
  });

  const governing = openingRes?.governing || items[0] || null;
  const governingRatio =
    governing?.utilizationRatio ??
    governing?.safetyFactor ??
    items[0]?.utilizationRatio ??
    null;

  const topStatus =
    openingRes?.status ||
    governing?.status ||
    items[0]?.status ||
    (governingRatio != null
      ? Number(governingRatio) < 1.0
        ? "OK"
        : "NG"
      : null);

  return {
    status: topStatus ? String(topStatus).toUpperCase() : null,
    governing: governing
      ? {
          ...governing,
          utilizationRatio:
            governingRatio != null && !Number.isNaN(Number(governingRatio))
              ? Number(Number(governingRatio).toFixed(3))
              : null,
        }
      : null,
    items,
    utilizationRatio:
      governingRatio != null && !Number.isNaN(Number(governingRatio))
        ? Number(Number(governingRatio).toFixed(3))
        : null,
    safetyFactor:
      governingRatio != null && !Number.isNaN(Number(governingRatio))
        ? Number(Number(governingRatio).toFixed(3))
        : null,
    openingParts,
    momentSource: openingParts?.[0]?.momentSource || "lowest_evaluated_height",
    structuralResults: structuralParsed?.results || null,
    structuralDisplay: structuralParsed?.display || null,
  };
}

/**
 * Prepares the combined Structural + Opening payload and calls the same
 * backend endpoint used on the Structural page:
 *   POST /api/project-tools/calculation/pole/calculate
 */
export async function executeOpeningCalculation({
  openingType,
  boxType,
  rType,
  smartType,
  projectType = null,
}) {
  const openingParts = buildOpeningPartsPayload({
    openingType,
    boxType,
    rType,
    smartType,
  });

  const resolvedProjectType =
    projectType || sessionStorage.getItem("projectType") || "lighting-project";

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

  // Reuse the exact structural payload from the last Structural calculation;
  // fall back to building it live from sessionStorage if unavailable.
  let basePayload = readSessionJson(
    `${resolvedProjectType}_lastStructuralPayload`,
    null,
  );

  if (!basePayload?.conditions || !basePayload?.input) {
    const condition = readSessionJson(`${resolvedProjectType}_condition`, {});
    const poleConfig = readSessionJson(`${resolvedProjectType}_poleConfig`, {});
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

  const mergedEvaluatedPositionsM = mergeEvaluatedPositionsWithOpening(
    basePayload.input?.evaluatedPositionsM,
    openingParts,
  );

  const combinedPayload = {
    conditions: basePayload.conditions,
    input: {
      ...basePayload.input,
      evaluatedPositionsM: mergedEvaluatedPositionsM,
      openingParts,
    },
  };

  try {
    const res = await calculateProjectToolsPole(combinedPayload);
    const structuralParsed = transformBackendCalculationResult(
      res,
      poles,
      directObjects,
      overheadWires,
      arms,
    );
    return {
      ...parseOpeningBackendResponse(res, openingParts, structuralParsed),
      evaluatedPositionsM: mergedEvaluatedPositionsM,
    };
  } catch (apiErr) {
    throw formatCalculationError(apiErr);
  }
}
