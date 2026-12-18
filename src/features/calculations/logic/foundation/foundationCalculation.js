/**
 * Local placeholder calculation for Foundation while the backend calculation
 * and report endpoints are not yet available.
 * Returns a valid calculated record with null safetyFactor/status so the UI
 * renders the "No Data" badge cleanly (matching the additional step flow).
 */
export async function executeFoundationCalculation({
  foundationType,
  squareCaisson,
  roundCaisson,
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

  const inputs =
    normalizedType === "round-caisson"
      ? { ...roundCaisson }
      : { ...squareCaisson };

  return {
    type: normalizedType,
    foundationType: { ...foundationType, type: normalizedType },
    inputs,
    safetyFactor: null,
    utilizationRatio: null,
    limit: 1.0,
    status: null,
    calculatedAt: Date.now(),
  };
}
