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

export const STANDARD_R_TYPE = {
  opWidth: "130", // Cut Width = 130 (mm)
  opSurfaceHeight: "0.75", // Opening Center Height = 0.75 (m)
  opLength: "600", // Opening Cut Length = 600 (mm)
  openingDirection: "",
};

export const STANDARD_SMART_TYPE = {
  flatBarLength: "60", // Flat Bar Length = 60 (mm)
  flatBarDistance: "155", // Flat Bar Distance = 155 (mm)
  opWidth: "130", // Cut Width = 130 (mm)
  flatBarThickness: "6", // Flat Bar Thickness = 6 (mm)
  opLength: "600", // Opening Cut Length = 600 (mm)
  opSurfaceHeight: "0.75", // Opening Center Height = 0.75 (m)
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
  weldLeg: "5", // Welding Length = 5
  ribScallop: "25", // Rib Plate Scallop = 25
  ribLength: "75", // Rib Plate Length = 75
  ribThickness: "12", // Rib Plate Thickness = 12
};

export const STANDARD_EIGHT_RIB_FOUR_BOLT_TYPE = {
  bpWidthEW: "350", // Plate Width = 350
  bpWidthNS: "350",
  anchorPitchEW: "250", // Bolt Pitch = 250
  anchorPitchNS: "250",
  anchorDia: "24", // Bolt Diameter = 24
  anchorCount: "4",
  anchorCountTension: "2",
  ribAngle: "45", // Rib Angle (θ) = 45
  ribHeight: "180", // Rib Plate Height = 180
  bpThickness: "25", // Plate Thickness = 25
  weldLeg: "5", // Welding Length = 5
  ribScallop: "25", // Rib Plate Scallop = 25
  ribLength: "75", // Rib Plate Length = 75
  ribThickness: "12", // Rib Plate Thickness = 12
};

export const STANDARD_EIGHT_RIB_TYPE = {
  bpWidthEW: "400", // Plate Width = 400
  bpWidthNS: "400",
  anchorPitchEW: "300", // Bolt Pitch = 300
  anchorPitchNS: "300",
  anchorDia: "24", // Bolt Diameter = 24
  anchorCount: "8",
  anchorCountTension: "3",
  ribAngle: "45", // Rib Angle (θ) = 45
  ribHeight: "200", // Rib Plate Height = 200
  bpThickness: "28", // Plate Thickness = 28
  weldLeg: "5", // Welding Length = 5
  ribScallop: "25", // Rib Plate Scallop = 25
  ribLength: "90", // Rib Plate Length = 90
  ribThickness: "12", // Rib Plate Thickness = 12
};

export const STANDARD_ROUND_FOUR_RIB_TYPE = {
  bpDiameter: "450", // Plate Diameter = 450
  anchorPitchEW: "350", // Pitch Circle Diameter = 350
  anchorPitchNS: "350",
  anchorDia: "24", // Bolt Diameter = 24
  anchorCount: "4",
  anchorCountTension: "2",
  ribHeight: "180", // Rib Plate Height = 180
  bpThickness: "25", // Plate Thickness = 25
  weldLeg: "5", // Welding Length = 5
  ribScallop: "25", // Rib Plate Scallop = 25
  ribLength: "100", // Rib Plate Length = 100
  ribThickness: "12", // Rib Plate Thickness = 12
};

export const STANDARD_FOUNDATION_TYPE = {
  type: "square-caisson",
};

export const STANDARD_SQUARE_CAISSON = {
  foundationWidthX: "500",
  foundationWidthY: "500",
  embedmentDepth: "1000",
  nValue: "10",
  yValue: "17",
  ycValue: "23",
  alphaValue: "1",
};

export const STANDARD_ROUND_CAISSON = {
  foundationWidthX: "",
  foundationWidthY: "500",
  embedmentDepth: "1000",
  nValue: "10",
  yValue: "17",
  ycValue: "23",
  alphaValue: "1",
};
