import * as yup from "yup";

// Reusable schema factory for a required, non-negative number field.
const numberField = (label) =>
  yup
    .number()
    .transform((_, val) => (val === "" ? undefined : Number(val)))
    .typeError(`${label} must be a number`)
    .required(`${label} is required`)
    .min(0, `${label} must be positive`);

// `requireDirection` — true when this project also produces a drawing
// (projectMode "both"), since Opening Direction only feeds the drawing output.
export const BoxTypeSchema = (requireDirection) =>
  yup.object({
    boxWidth: numberField("Box Width"),
    boxDehaba: numberField("Box Dehaba"),
    opWidth: numberField("Cut Width"),
    boxHeight: numberField("Box Thickness"),
    opLength: numberField("Opening Cut Length"),
    opSurfaceHeight: numberField("Opening Center Height"),
    openingDirection: requireDirection
      ? yup.string().required("Opening Direction is required")
      : yup.string(),
  });
