// Default specifications for Standard Pole additional components (Opening & Baseplate)
export const STANDARD_OPENING_TYPE = {
  type: "box",
  momentSource: "lowest_evaluated_height",
};

export const STANDARD_BOX_TYPE = {
  boxHeight: "4.5", // Box Thickness = 4.5
  boxWidth: "150", // Box Width = 150
  boxDehaba: "15", // Box Dehaba = 15
  opWidth: "130", // Cut Width = 130 (mm)
  opSurfaceHeight: "0.75", // Opening Center Height = 0.75 (m)
  opLength: "600", // Opening Cut Length = 600 (mm)
  openingDirection: "",
};

export const STANDARD_BASEPLATE_TYPE = {
  type: "4rib",
  concreteStrength: "18",
};

export const STANDARD_FOUR_RIB_TYPE = {
  bpWidthEW: "350", // Baseplate Width = 350
  bpWidthNS: "350", // Baseplate Width = 350
  anchorPitchEW: "250", // Anchor Pitch = 250
  anchorPitchNS: "250", // Anchor Pitch = 250
  anchorDia: "24", // Anchor Bolt Diameter = 24
  anchorCount: "4",
  anchorCountTension: "2",
  ribHeight: "180", // Rib Plate Height = 180
  bpThickness: "25", // Baseplate Thickness = 25
  weldLeg: "6", // Welding Length = 6
  ribScallop: "25", // Rib Plate Scallop = 25
  ribLength: "120", // Rib Plate Length = 120
  ribThickness: "12", // Rib Plate Thickness = 12
};

export const STANDARD_FOUNDATION_TYPE = {
  type: "square-caisson",
};

export const STANDARD_SQUARE_CAISSON = {
  foundationWidthX: "500",
  foundationWidthY: "500",
  embedmentDepth: "2000",
  nValue: "10",
  yValue: "17",
  ycValue: "23",
  alphaValue: "1",
};

export const STANDARD_ROUND_CAISSON = {
  foundationWidthX: "",
  foundationWidthY: "500",
  embedmentDepth: "2000",
  nValue: "10",
  yValue: "17",
  ycValue: "23",
  alphaValue: "1",
};
