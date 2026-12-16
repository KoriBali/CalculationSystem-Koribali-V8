import * as yup from "yup";

const numberField = (label) =>
  yup
    .number()
    .transform((_, val) => (val === "" ? undefined : Number(val)))
    .typeError(`${label} must be a number`)
    .required(`${label} is required`)
    .min(0, `${label} must be positive`);

const optionalNumberField = (label) =>
  yup
    .number()
    .transform((_, val) => (val === "" ? undefined : Number(val)))
    .typeError(`${label} must be a number`)
    .min(0, `${label} must be positive`)
    .nullable()
    .optional();

export const EightRibTypeSchema = yup.object({
  bpWidthEW: numberField("Plate Width"),
  bpWidthNS: optionalNumberField("Plate Width (NS)"),
  anchorPitchEW: numberField("Bolt Pitch"),
  anchorPitchNS: optionalNumberField("Bolt Pitch (NS)"),
  anchorDia: numberField("Bolt Diameter"),
  anchorCount: optionalNumberField("Number of Anchor Bolts"),
  anchorCountTension: optionalNumberField(
    "Number of Anchor Bolts on Tension Side",
  ),
  ribAngle: numberField("Rib Angle"),
  bpThickness: numberField("Plate Thickness"),
  ribHeight: numberField("Rib Plate Height"),
  ribScallop: numberField("Rib Plate Scallop"),
  weldLeg: numberField("Welding Length"),
  ribLength: numberField("Rib Plate Length"),
  ribThickness: numberField("Rib Plate Thickness"),
});
