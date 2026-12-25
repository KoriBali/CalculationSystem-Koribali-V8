import { validateWithYup } from "../../utils";
import { FoundationTypeSchema } from "../../schemas/foundation/FoundationTypeSchema";
import { SquareCaissonTypeSchema } from "../../schemas/foundation/SquareCaissonTypeSchema";
import { RoundCaissonTypeSchema } from "../../schemas/foundation/RoundCaissonTypeSchema";

const isFilled = (val) =>
  val !== undefined && val !== null && String(val).trim() !== "";

// Require all manual dimension fields for the active caisson type
function validateRequiredManualFields(values, fields) {
  const missingErrors = {};
  fields.forEach((f) => {
    if (!isFilled(values?.[f.key])) {
      missingErrors[f.key] = `${f.label} is required`;
    }
  });
  return Object.keys(missingErrors).length > 0 ? missingErrors : null;
}

/**
 * Validate all foundation inputs:
 * Foundation Type + Soil Conditions (N, γ, γc, α) + Manual Input Size fields.
 */
export async function validateFoundation({
  foundationType,
  squareCaisson,
  roundCaisson,
}) {
  const { isValid: isTypeValid, errors: typeErrors } = await validateWithYup(
    FoundationTypeSchema,
    foundationType,
  );

  if (!isTypeValid) {
    return {
      isValid: false,
      typeErrors,
      message: "Please select the foundation type first.",
    };
  }

  if (foundationType.type === "square-caisson") {
    const { isValid, errors } = await validateWithYup(
      SquareCaissonTypeSchema,
      squareCaisson,
    );
    const manualErrors = validateRequiredManualFields(squareCaisson, [
      { key: "foundationWidthX", label: "Foundation Width (X)" },
      { key: "foundationWidthY", label: "Foundation Width (Y)" },
      { key: "embedmentDepth", label: "Embedment Depth" },
    ]);

    if (!isValid || manualErrors) {
      return {
        isValid: false,
        squareCaissonErrors: { ...(errors || {}), ...(manualErrors || {}) },
        message: manualErrors
          ? "Please fill all Manual Input Size fields and Foundation Conditions."
          : "Please correct the errors in Square Caisson Type fields.",
      };
    }
  }

  if (foundationType.type === "round-caisson") {
    const { isValid, errors } = await validateWithYup(
      RoundCaissonTypeSchema,
      roundCaisson,
    );
    const manualErrors = validateRequiredManualFields(roundCaisson, [
      { key: "foundationWidthY", label: "Foundation Diameter" },
      { key: "embedmentDepth", label: "Embedment Depth" },
    ]);

    if (!isValid || manualErrors) {
      return {
        isValid: false,
        roundCaissonErrors: { ...(errors || {}), ...(manualErrors || {}) },
        message: manualErrors
          ? "Please fill all Manual Input Size fields and Foundation Conditions."
          : "Please correct the errors in Round Caisson Type fields.",
      };
    }
  }

  return { isValid: true };
}
