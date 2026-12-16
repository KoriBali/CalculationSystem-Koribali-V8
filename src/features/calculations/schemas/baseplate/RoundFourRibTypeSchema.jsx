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

export const RoundFourRibTypeSchema = yup.object({
  bpDiameter: numberField("Plate Diameter"),
  anchorPitchEW: numberField("Pitch Circle Diameter"),
  anchorPitchNS: optionalNumberField("Pitch Circle Diameter (NS)"),
  anchorDia: numberField("Bolt Diameter"),
  anchorCount: optionalNumberField("Number of Anchor Bolts"),
  anchorCountTension: optionalNumberField(
    "Number of Anchor Bolts on Tension Side",
  ),
  bpThickness: numberField("Plate Thickness"),
  ribHeight: numberField("Rib Plate Height"),
  ribScallop: numberField("Rib Plate Scallop"),
  weldLeg: numberField("Welding Length"),
  ribLength: numberField("Rib Plate Length"),
  ribThickness: numberField("Rib Plate Thickness"),
});

