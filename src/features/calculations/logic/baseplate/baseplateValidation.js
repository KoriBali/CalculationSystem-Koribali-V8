import { validateWithYup } from "../../utils";
import { BaseplateTypeSchema } from "../../schemas/baseplate/BaseplateTypeSchema";
import { FourRibTypeSchema } from "../../schemas/baseplate/FourRibTypeSchema";
import { EightRibTypeSchema } from "../../schemas/baseplate/EightRibTypeSchema";
import { RoundFourRibTypeSchema } from "../../schemas/baseplate/RoundFourRibTypeSchema";

// Validate all baseplate inputs (type + specific detail)
export async function validateBaseplate({
  baseplateType,
  fourRibType,
  eightRibFourBoltType,
  eightRibType,
  roundFourRibFourBoltType,
}) {
  // Validate the main baseplate type first
  const { isValid: isTypeValid, errors: typeErrors } = await validateWithYup(
    BaseplateTypeSchema,
    baseplateType,
  );

  // Return early if baseplate type is invalid
  if (!isTypeValid) {
    return {
      isValid: false,
      typeErrors,
      message: "Please select the baseplate type first.",
    };
  }

  // Validate 4 Rib Type fields when selected type is "4rib"
  if (baseplateType.type === "4rib") {
    const { isValid, errors } = await validateWithYup(
      FourRibTypeSchema,
      fourRibType,
    );

    // Return early if 4 Rib Type validation fails
    if (!isValid) {
      return {
        isValid: false,
        fourRibTypeErrors: errors,
        message: "Please correct the errors in Square 4-Rib 4-Bolt Type Specifications fields.",
      };
    }
  }

  // Validate 8-Rib 4-Bolt Type fields when selected type is "8rib4bolt"
  if (baseplateType.type === "8rib4bolt") {
    const { isValid, errors } = await validateWithYup(
      EightRibTypeSchema,
      eightRibFourBoltType,
    );

    if (!isValid) {
      return {
        isValid: false,
        eightRibFourBoltTypeErrors: errors,
        message: "Please correct the errors in Square 8-Rib 4-Bolt Type Specifications fields.",
      };
    }
  }

  // Validate 8-Rib 8-Bolt Type fields when selected type is "8rib"
  if (baseplateType.type === "8rib") {
    const { isValid, errors } = await validateWithYup(
      EightRibTypeSchema,
      eightRibType,
    );

    if (!isValid) {
      return {
        isValid: false,
        eightRibTypeErrors: errors,
        message: "Please correct the errors in Square 8-Rib 8-Bolt Type Specifications fields.",
      };
    }
  }

  // Validate Round 4-Rib 4-Bolt Type fields when selected type is "round4rib4bolt"
  if (baseplateType.type === "round4rib4bolt") {
    const { isValid, errors } = await validateWithYup(
      RoundFourRibTypeSchema,
      roundFourRibFourBoltType,
    );

    if (!isValid) {
      return {
        isValid: false,
        roundFourRibFourBoltTypeErrors: errors,
        message: "Please correct the errors in Round 4-Rib 4-Bolt Type Specifications fields.",
      };
    }
  }

  // Return success when all validations pass
  return { isValid: true };
}
