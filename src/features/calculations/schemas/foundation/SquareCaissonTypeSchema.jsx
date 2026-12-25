import * as yup from "yup";

const requiredNumberField = (label) =>
  yup
    .number()
    .transform((_, val) => (val === "" ? undefined : Number(val)))
    .typeError(`${label} must be a number`)
    .required(`${label} is required`)
    .min(0, `${label} must be positive`);

const optionalNumberField = (label) =>
  yup
    .number()
    .transform((_, val) =>
      val === "" || val === null || val === undefined ? undefined : Number(val),
    )
    .typeError(`${label} must be a number`)
    .min(0, `${label} must be positive`)
    .optional();

export const SquareCaissonTypeSchema = yup.object({
  foundationWidthX: optionalNumberField("Foundation Width (X)"),
  foundationWidthY: optionalNumberField("Foundation Width (Y)"),
  embedmentDepth: optionalNumberField("Embedment Depth"),
  nValue: requiredNumberField("N Value"),
  yValue: requiredNumberField("γ Value"),
  ycValue: requiredNumberField("γc Value"),
  alphaValue: requiredNumberField("α Value"),
});
