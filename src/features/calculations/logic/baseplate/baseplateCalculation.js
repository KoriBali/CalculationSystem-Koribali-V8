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

/**
 * Builds the `baseplates` array payload (camelCase) for the backend pole calculation endpoint.
 * Only fields required by the calculation engine are sent; other UI inputs remain validated locally.
 */
export function buildBaseplatesPayload({
  baseplateType,
  fourRibType,
  eightRibFourBoltType,
  eightRibType,
  roundFourRibFourBoltType,
}) {
  const rawType = String(baseplateType?.type || "").trim().toLowerCase();
  if (!rawType) {
    throw new Error("Baseplate type is required");
  }

  const concreteStrengthNMm2 = Number(baseplateType?.concreteStrength || 18);

  if (rawType === "4rib") {
    return [
      {
        name: "Baseplate",
        baseplateType: "square_4_rib_4_bolt",
        widthMm: Number(fourRibType?.bpWidthEW),
        boltPitchMm: Number(fourRibType?.anchorPitchEW),
        plateThicknessMm: Number(fourRibType?.bpThickness),
        boltDiameterMm: Number(fourRibType?.anchorDia),
        concreteStrengthNMm2,
      },
    ];
  }

  if (rawType === "8rib4bolt") {
    const spec = eightRibFourBoltType || eightRibType;
    return [
      {
        name: "Baseplate",
        baseplateType: "square_8_rib_4_bolt",
        widthMm: Number(spec?.bpWidthEW),
        boltPitchMm: Number(spec?.anchorPitchEW),
        plateThicknessMm: Number(spec?.bpThickness),
        boltDiameterMm: Number(spec?.anchorDia),
        concreteStrengthNMm2,
        ribAngleDeg: Number(spec?.ribAngle),
      },
    ];
  }

  if (rawType === "8rib") {
    return [
      {
        name: "Baseplate",
        baseplateType: "square_8_rib_8_bolt",
        widthMm: Number(eightRibType?.bpWidthEW),
        boltPitchMm: Number(eightRibType?.anchorPitchEW),
        plateThicknessMm: Number(eightRibType?.bpThickness),
        boltDiameterMm: Number(eightRibType?.anchorDia),
        concreteStrengthNMm2,
        ribAngleDeg: Number(eightRibType?.ribAngle),
      },
    ];
  }

  if (rawType === "round4rib4bolt") {
    return [
      {
        name: "Baseplate",
        baseplateType: "round_4_rib_4_bolt",
        diameterMm: Number(roundFourRibFourBoltType?.bpDiameter),
        pitchCircleDiameterMm: Number(roundFourRibFourBoltType?.anchorPitchEW),
        plateThicknessMm: Number(roundFourRibFourBoltType?.bpThickness),
        boltDiameterMm: Number(roundFourRibFourBoltType?.anchorDia),
        concreteStrengthNMm2,
      },
    ];
  }

  throw new Error("Invalid baseplate type");
}

const toRoundedRatio = (val) => {
  if (val == null || val === "") return null;
  const num = Number(val);
  return Number.isNaN(num) ? null : Number(num.toFixed(3));
};

/**
 * Formats snake_case check keys into Title Case display labels.
 * Example: "anchor_tension" -> "Anchor Tension", "plate_bending" -> "Plate Bending"
 */
export const formatBaseplateCheckLabel = (checkKey) =>
  String(checkKey || "")
    .trim()
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

/**
 * Parses `baseplate` from POST /api/project-tools/calculation/pole/calculate:
 * {
 *   status: "ok",
 *   governing: { name, check, utilizationRatio },
 *   items: [{ name, baseplateType, status, checks: [{ check, utilizationRatio, status }] }]
 * }
 */
function parseBaseplateBackendResponse(
  res,
  { baseplateType, inputs, baseplates },
) {
  const bpRes =
    res?.baseplate ||
    res?.data?.baseplate ||
    res?.display?.baseplate ||
    null;

  const rawItems = Array.isArray(bpRes?.items) ? bpRes.items : [];

  const checks = rawItems.flatMap((item) => {
    const itemChecks = Array.isArray(item?.checks) ? item.checks : [];
    return itemChecks.map((c) => {
      const utilizationRatio = toRoundedRatio(c?.utilizationRatio);
      const limit = c?.limit ?? c?.allowableRatio ?? 1.0;
      const status = c?.status
        ? String(c.status).toUpperCase()
        : utilizationRatio != null
          ? utilizationRatio < limit
            ? "OK"
            : "NG"
          : null;

      return {
        check: c?.check || "",
        description: formatBaseplateCheckLabel(c?.check) || item?.name || "Baseplate",
        utilizationRatio,
        limit,
        status,
        itemName: item?.name || "Baseplate",
        baseplateType: item?.baseplateType || null,
      };
    });
  });

  const governingRaw = bpRes?.governing || null;
  const governingRatio = toRoundedRatio(governingRaw?.utilizationRatio);
  const governing = governingRaw
    ? {
        ...governingRaw,
        description: formatBaseplateCheckLabel(governingRaw.check),
        utilizationRatio: governingRatio,
      }
    : null;

  const limit = 1.0;
  const rawStatus =
    bpRes?.status ||
    (checks.length > 0
      ? checks.some((c) => c.status === "NG")
        ? "NG"
        : "OK"
      : governingRatio != null
        ? governingRatio < limit
          ? "OK"
          : "NG"
        : null);

  return {
    type: baseplateType.type,
    baseplateType,
    inputs,
    baseplates,
    items: rawItems,
    checks,
    governing,
    utilizationRatio: governingRatio,
    safetyFactor: governingRatio,
    limit,
    status: rawStatus ? String(rawStatus).toUpperCase() : null,
    calculatedAt: Date.now(),
  };
}

/**
 * Prepares the combined Structural + Baseplate payload and calls:
 *   POST /api/project-tools/calculation/pole/calculate
 */
export async function executeBaseplateCalculation({
  baseplateType,
  fourRibType,
  eightRibFourBoltType,
  eightRibType,
  roundFourRibFourBoltType,
  projectType = null,
}) {
  const baseplates = buildBaseplatesPayload({
    baseplateType,
    fourRibType,
    eightRibFourBoltType,
    eightRibType,
    roundFourRibFourBoltType,
  });

  const inputs =
    baseplateType?.type === "8rib4bolt"
      ? { ...eightRibFourBoltType }
      : baseplateType?.type === "8rib"
        ? { ...eightRibType }
        : baseplateType?.type === "round4rib4bolt"
          ? { ...roundFourRibFourBoltType }
          : { ...fourRibType };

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
      baseplates,
    },
  };

  try {
    const res = await calculateProjectToolsPole(combinedPayload);
    return parseBaseplateBackendResponse(res, {
      baseplateType,
      inputs,
      baseplates,
    });
  } catch (apiErr) {
    throw formatCalculationError(apiErr);
  }
}
