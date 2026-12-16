import * as yup from "yup";

export const CONCRETE_STRENGTH_OPTIONS = [18, 21, 24];

export const BaseplateTypeSchema = yup.object({
  type: yup.string().required("Required field"),
  concreteStrength: yup
    .number()
    .transform((_, val) => (val === "" || val == null ? undefined : Number(val)))
    .typeError("Concrete Strength is required")
    .required("Concrete Strength is required")
    .oneOf(
      CONCRETE_STRENGTH_OPTIONS,
      "Concrete Strength must be 18, 21, or 24 N/mm²",
    ),
});
