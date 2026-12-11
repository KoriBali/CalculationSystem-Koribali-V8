// Prepare local baseplate calculation state (backend endpoint not available yet)
export async function executeBaseplateCalculation({
  baseplateType,
  fourRibType,
  eightRibType,
}) {
  if (!baseplateType?.type) {
    throw new Error("Baseplate type is required");
  }

  let inputs;
  switch (baseplateType.type) {
    case "4rib":
      inputs = { ...fourRibType };
      break;

    case "8rib":
      inputs = { ...eightRibType };
      break;

    default:
      throw new Error("Invalid baseplate type");
  }

  // Temporary local result while Baseplate backend endpoint is not yet available.
  // No HTTP request is sent to the backend.
  return {
    type: baseplateType.type,
    baseplateType,
    inputs,
    pendingBackend: true,
    status: "pending",
    calculatedAt: Date.now(),
  };
}
