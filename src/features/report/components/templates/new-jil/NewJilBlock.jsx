import React from "react";

const renderTimesSign = (className = "mx-[3px]") => (
  <span
    className={`inline-block align-baseline shrink-0 ${className}`}
    role="img"
    aria-label="×"
  >
    <svg
      viewBox="0 0 12 12"
      className="inline-block align-baseline"
      style={{ width: "0.74em", height: "0.74em" }}
      aria-hidden="true"
    >
      <line
        x1="1.3"
        y1="1.3"
        x2="10.7"
        y2="10.7"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinecap="butt"
      />
      <line
        x1="10.7"
        y1="1.3"
        x2="1.3"
        y2="10.7"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeLinecap="butt"
      />
    </svg>
  </span>
);

const toNumFixed = (val, digits = 1) => {
  if (val === undefined || val === null || val === "" || isNaN(Number(val)))
    return "";
  const n = Number(val);
  return n.toFixed(digits);
};

const formatSpecNum = (val, maxDecimals = 1) => {
  if (val === undefined || val === null || val === "" || isNaN(Number(val)))
    return "";
  const num = Number(val);
  if (Math.abs(num - Math.round(num)) < 0.0001) {
    return String(Math.round(num));
  }
  return Number(num.toFixed(maxDecimals)).toString();
};

const formatAoArea = (val, defaultDecimals = 3) => {
  if (val === undefined || val === null || val === "" || isNaN(Number(val)))
    return "";
  const num = Number(val);
  if (num === 0) return "0";
  if (num < 0.1) return num.toFixed(4);
  return num.toFixed(defaultDecimals);
};

const formatAoWeight = (val, defaultDecimals = 1) => {
  if (val === undefined || val === null || val === "" || isNaN(Number(val)))
    return "";
  const num = Number(val);
  if (num === 0) return "0";
  if (defaultDecimals === 1) {
    return num.toFixed(1);
  }
  return Number(num.toFixed(2)).toString();
};

const formatAoDist = (val) => {
  if (val === undefined || val === null || val === "" || isNaN(Number(val)))
    return "";
  return Math.round(Number(val)).toString();
};

const renderJpText = (str) => {
  if (!str) return "";
  const parts = String(str).split(/([()（）])/g);
  return parts.map((part, idx) =>
    part === "(" || part === ")" || part === "（" || part === "）" ? (
      <span key={idx} className="jp">
        {part}
      </span>
    ) : (
      part
    ),
  );
};

const hasJapaneseChar = (str) =>
  /[\u3000-\u303f\u3040-\u309f\u30a0-\u30ff\uff00-\uff9f\u4e00-\u9faf]/.test(
    str,
  );

const getPoleTypeDesc = (p, index = 0, totalPoles = 1) => {
  // Excel logic: =IF(Data!B30="Straight","","t"&Data!F30&Data!T30)
  const typeStr = String(p?.poleType || p?.typeofTaper || p?.type || "")
    .trim()
    .toLowerCase();

  // If pole is Straight, return empty string ""
  if (typeStr === "straight") {
    return "";
  }

  const thick = toNumFixed(p?.lowerThickness ?? p?.thickness ?? 4, 0);
  const tPrefix = thick ? `t${thick} ` : "";

  // 1. If typeofTaper or name already contains Japanese text (e.g. "温間スピニングテーパー柱", "1/100テーパー柱")
  if (p?.typeofTaper && hasJapaneseChar(p.typeofTaper)) {
    return `${tPrefix}${p.typeofTaper}`;
  }
  if (
    p?.name &&
    hasJapaneseChar(p.name) &&
    (p.name.includes("スピニング") ||
      p.name.includes("温間") ||
      p.name.includes("テーパー"))
  ) {
    return `${tPrefix}${p.name}`;
  }

  // 2. Check if 1/100 taper explicitly
  const taperStr = String(p?.taperRatio || p?.typeofTaper || "");
  if (taperStr.includes("1/100")) {
    return `${tPrefix}1/100テーパー柱`;
  }

  // 3. Multi-pole stepped system bottom pole check (e.g. Pole 2 in 2-pole system with diameter >= 200)
  if (
    totalPoles > 1 &&
    index === totalPoles - 1 &&
    Number(p?.lowerDiameter || 0) >= 200
  ) {
    return `${tPrefix}1/100テーパー柱`;
  }

  // Default for Taper: 温間スピニングテーパー柱
  return `${tPrefix}温間スピニングテーパー柱`;
};

const getPoleSpecs = (p) => {
  const dia = Number(p?.lowerDiameter ?? 197);
  const thick = Number(p?.lowerThickness ?? p?.thickness ?? 4);
  const material = p?.material || "STK400";
  const L = Number(
    p?.length ?? p?.heightSection ?? (p?.zHeight ? Number(p.zHeight) : 3500),
  );

  const d = Math.max(0, dia - 2 * thick);
  const calcA = ((Math.PI / 4) * (dia * dia - d * d)) / 100;
  const A = p?.crossSectionArea ?? p?.sectionArea ?? calcA;

  const calcImm4 = (Math.PI / 64) * (Math.pow(dia, 4) - Math.pow(d, 4));
  let I = p?.momentInertia ?? p?.I;
  if (!I || I <= 0) {
    I = calcImm4;
  } else if (I < 100000) {
    I = I * 10000;
  }

  const calcZmm3 = calcImm4 / (dia / 2);
  let Z = p?.sectionModulus ?? p?.Z;
  if (!Z || Z <= 0) {
    Z = calcZmm3;
  } else if (Z < 10000) {
    Z = Z * 1000;
  }

  const calcIcm = Math.sqrt((dia * dia + d * d) / 16) / 10;
  const i = p?.radiusGyration ?? p?.i ?? calcIcm;

  const calcW_Nm = Number(A) * 0.785 * 9.80665;
  const w = p?.fixLoadM ?? p?.w ?? calcW_Nm;
  const W = p?.fixLoad ?? p?.W ?? Number(w) * (L / 1000);

  const upperDia = Number(p?.upperDiameter ?? dia);
  const avgDia = (dia + upperDia) / 2;
  const calcAp = (avgDia / 1000) * (L / 1000);
  const Ap = p?.frontArea ?? p?.windLoadAreaFront ?? p?.Ap ?? calcAp;

  return {
    dia,
    thick,
    material,
    L,
    w,
    W,
    A,
    I,
    Z,
    i,
    Ap,
  };
};

const getArmSpecs = (arm, index) => {
  const dia = Number(arm?.diameter ?? 101.6);
  const thick = Number(arm?.thickness ?? 4.2);
  const material = arm?.material || "STK400";
  const L = Number(arm?.length ?? 4000);
  const H = Number(arm?.zHeight ?? arm?.height ?? 6000);

  const d = Math.max(0, dia - 2 * thick);
  const calcA = ((Math.PI / 4) * (dia * dia - d * d)) / 100;
  const A = arm?.sectionArea ?? arm?.crossSectionArea ?? arm?.A ?? calcA;

  const calcImm4 = (Math.PI / 64) * (Math.pow(dia, 4) - Math.pow(d, 4));
  let I = arm?.momentInertia ?? arm?.I;
  if (!I || I <= 0) {
    I = calcImm4;
  } else if (I < 100000) {
    I = I * 10000;
  }

  const calcZmm3 = calcImm4 / (dia / 2);
  let Z = arm?.sectionModulus ?? arm?.Z;
  if (!Z || Z <= 0) {
    Z = calcZmm3;
  } else if (Z < 10000) {
    Z = Z * 1000;
  }

  const calcIcm = Math.sqrt((dia * dia + d * d) / 16) / 10;
  const i = arm?.radiusGyration ?? arm?.i ?? calcIcm;

  const calcW_Nm = Number(A) * 0.785 * 9.80665;
  const w = arm?.fixLoadM ?? arm?.w ?? calcW_Nm;
  const W = arm?.fixLoad ?? arm?.weight ?? arm?.W ?? Number(w) * (L / 1000);

  const calcAf = (dia / 1000) * (L / 1000);
  const Af = arm?.frontArea ?? arm?.Af ?? calcAf;

  return {
    name: arm?.name || `アーム${index + 1}`,
    dia,
    thick,
    material,
    L,
    H,
    w,
    W,
    A,
    I,
    Z,
    i,
    Af,
  };
};

export const createBlocks = (
  results = [],
  resultsDo = [],
  poleConfig = {},
  resultsArm = [],
  _condition = {},
  resultsOhw = [],
  officialReport = null,
) => {
  const blocks = [];

  const normalizeMm = (val) => {
    if (val === undefined || val === null || val === "" || isNaN(Number(val)))
      return 0;
    const num = Number(val);
    return num > 0 && num <= 100 ? Math.round(num * 1000) : Math.round(num);
  };

  // ── 0. Filter poles only (exclude arm rows from specifications) & enrich geometry height ──
  const stepPolesGeom = Array.isArray(officialReport?.geometry?.stepPoles)
    ? officialReport.geometry.stepPoles
    : [];
  const fallbackConfigPoles = Array.isArray(poleConfig?.poles)
    ? poleConfig.poles
    : [];
  const poleResults = (Array.isArray(results) ? results : [])
    .filter(
      (r) =>
        r &&
        String(r.kind || "").toLowerCase() !== "arm" &&
        String(r.component || "").toLowerCase() !== "arm",
    )
    .map((p, idx) => {
      const geomMatch =
        stepPolesGeom.find((sp) => sp?.name && sp.name === p.name) ||
        stepPolesGeom[idx] ||
        null;
      const cfgMatch =
        fallbackConfigPoles.find((cp) => cp?.name && cp.name === p.name) ||
        fallbackConfigPoles[idx] ||
        null;
      const hasZHeight =
        p?.zHeight !== undefined && p?.zHeight !== null && p?.zHeight !== "";
      const hasUpperDia =
        p?.upperDiameter !== undefined &&
        p?.upperDiameter !== null &&
        p?.upperDiameter !== "";
      return {
        ...p,
        zHeight: hasZHeight
          ? p.zHeight
          : (geomMatch?.topElevationM ?? cfgMatch?.zHeight ?? p?.zHeight),
        upperDiameter: hasUpperDia
          ? p.upperDiameter
          : (geomMatch?.diameterUpperMm ??
            cfgMatch?.upperDiameter ??
            p?.upperDiameter),
        poleType: p?.poleType ?? geomMatch?.poleType ?? cfgMatch?.poleType,
      };
    });

  // ── 1. Resolve arms list ──
  let effectiveArms =
    Array.isArray(resultsArm) && resultsArm.length > 0 ? resultsArm : [];
  if (
    effectiveArms.length === 0 &&
    Array.isArray(poleConfig?.arms) &&
    poleConfig.arms.length > 0
  ) {
    effectiveArms = poleConfig.arms;
  }
  if (effectiveArms.length === 0) {
    try {
      const savedArms = JSON.parse(
        sessionStorage.getItem("lighting-project_arms") ||
        sessionStorage.getItem("arms") ||
        "[]",
      );
      if (Array.isArray(savedArms) && savedArms.length > 0) {
        effectiveArms = savedArms;
      }
    } catch (e) {
      void e;
    }
  }

  // ── 1.2 Resolve direct objects list ──
  // Note: For standard taper pole types LA, LS, TA, TS, all objects belong to the arm (Arm Objects).
  // Only types IA and IS have Direct Objects mounted directly to the pole.
  let standardPoleType = "";
  try {
    const std = JSON.parse(
      sessionStorage.getItem("lighting-project_taperPoleStandard") ||
      sessionStorage.getItem("taperPoleStandard") ||
      "null",
    );
    if (std?.poleType) standardPoleType = String(std.poleType).toUpperCase();
  } catch (e) {
    void e;
  }
  if (!standardPoleType && _condition?.standardPoleType) {
    standardPoleType = String(_condition.standardPoleType).toUpperCase();
  }
  if (!standardPoleType && _condition?.taperPoleStandard?.poleType) {
    standardPoleType = String(
      _condition.taperPoleStandard.poleType,
    ).toUpperCase();
  }
  if (!standardPoleType && poleConfig?.standardPoleType) {
    standardPoleType = String(poleConfig.standardPoleType).toUpperCase();
  }
  if (!standardPoleType && poleConfig?.taperPoleStandard?.poleType) {
    standardPoleType = String(
      poleConfig.taperPoleStandard.poleType,
    ).toUpperCase();
  }
  const stdId = String(
    _condition?.standardId || poleConfig?.standardId || "",
  ).toUpperCase();
  if (!standardPoleType && stdId) {
    const match = stdId.match(/^(LA|LS|TA|TS|IA|IS)/);
    if (match) standardPoleType = match[1];
  }
  if (
    !standardPoleType &&
    typeof window !== "undefined" &&
    window.sessionStorage
  ) {
    try {
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i);
        if (k && k.endsWith("taperPoleStandard")) {
          const val = JSON.parse(sessionStorage.getItem(k) || "null");
          if (val?.poleType) {
            standardPoleType = String(val.poleType).toUpperCase();
            break;
          }
        }
      }
    } catch {
      // ignore
    }
  }

  const filterDirectOnly = (arr) =>
    (arr || []).filter(
      (d) =>
        d &&
        d.sourceType !== "arm" &&
        String(d.kind || d.component || "").toLowerCase() !== "arm_object",
    );

  const mapOfficialDirectObjects = (arr) =>
    (arr || []).map((d) => ({
      ...d,
      name: d?.name || "灯具",
      frontArea: d?.frontAreaM2 ?? d?.frontArea ?? 0,
      sideArea: d?.sideAreaM2 ?? d?.sideArea ?? 0,
      weight: d?.massPerUnitKg ?? d?.weight ?? 0,
      fixLoad: d?.fixLoad ?? d?.massPerUnitKg ?? d?.weight ?? 0,
      zHeight: d?.elevationM ?? d?.zHeight ?? 0,
      cf: d?.baseWindCoefficient ?? d?.cf ?? 1.0,
      quantity: d?.quantity ?? 1,
    }));

  let effectiveDirectObjects = [];
  if (Array.isArray(resultsDo) && resultsDo.length > 0) {
    effectiveDirectObjects = filterDirectOnly(resultsDo);
  } else if (Array.isArray(officialReport?.geometry?.directObjects)) {
    effectiveDirectObjects = filterDirectOnly(
      mapOfficialDirectObjects(officialReport.geometry.directObjects),
    );
  } else if (
    Array.isArray(poleConfig?.directObjects) &&
    poleConfig.directObjects.length > 0
  ) {
    effectiveDirectObjects = filterDirectOnly(poleConfig.directObjects);
  } else {
    try {
      const savedDo = JSON.parse(
        sessionStorage.getItem("lighting-project_directObjects") ||
        sessionStorage.getItem("directObjects") ||
        "[]",
      );
      if (Array.isArray(savedDo) && savedDo.length > 0) {
        effectiveDirectObjects = filterDirectOnly(savedDo);
      }
    } catch (e) {
      void e;
    }
  }

  // ── 1.3 Resolve overhead wires list ──
  // Prioritize officialReport.geometry.overheadWires when present so stale
  // sessionStorage OHW entries do not leak into a calculation without OHW.
  let effectiveOverheadWires = [];
  if (Array.isArray(officialReport?.geometry?.overheadWires)) {
    effectiveOverheadWires =
      officialReport.geometry.overheadWires.length > 0 &&
      Array.isArray(resultsOhw) &&
      resultsOhw.length > 0
        ? resultsOhw
        : officialReport.geometry.overheadWires;
  } else {
    effectiveOverheadWires =
      Array.isArray(resultsOhw) && resultsOhw.length > 0 ? resultsOhw : [];
    if (
      effectiveOverheadWires.length === 0 &&
      Array.isArray(poleConfig?.overheadWires) &&
      poleConfig.overheadWires.length > 0
    ) {
      effectiveOverheadWires = poleConfig.overheadWires;
    }
    if (effectiveOverheadWires.length === 0) {
      try {
        const savedOhw = JSON.parse(
          sessionStorage.getItem("lighting-project_overheadWires") ||
            sessionStorage.getItem("overheadWires") ||
            "[]",
        );
        if (Array.isArray(savedOhw) && savedOhw.length > 0) {
          effectiveOverheadWires = savedOhw;
        }
      } catch (e) {
        void e;
      }
    }
  }
  const hasOhw = effectiveOverheadWires.length > 0;

  // Dynamic counter for sub-sections under 3. 構造概要
  let subCounter = 2;
  const armSubNumber = effectiveArms.length > 0 ? subCounter++ : null;
  const aoSubNumber = effectiveArms.length > 0 ? subCounter++ : null;
  const doSubNumber = effectiveDirectObjects.length > 0 ? subCounter++ : null;
  const ohwSubNumber = hasOhw ? subCounter++ : null;

  // ── 2. Block: 3. 構造概要 - (1). 支持柱の仕様 (1 blok per Pole agar tidak terpotong) ──
  const overviewPoleHeading = (
    <>
      {/* Main Title: 3. 構造概要 */}
      <h2 className="page1-title mb-[2px]">
        <span className="page1-number">3.</span>
        <span className="page1-text tracking-[0.05em] jp">構造概要</span>
      </h2>

      {/* Sub Title: (1). 支持柱の仕様 */}
      <div className="flex justify-start ml-[22px] mb-[4px]">
        <span className="page1-number">
          <span className="jp">(</span>1<span className="jp">)</span>.
        </span>
        <span className="page1-text tracking-[0.05em] jp ml-1">
          支持柱の仕様
        </span>
      </div>
    </>
  );

  if (poleResults.length === 0) {
    blocks.push({
      id: "overview-pole-0",
      ptValue: 40,
      node: <section className="pt-[40px]">{overviewPoleHeading}</section>,
    });
  } else {
    poleResults.forEach((pole, index) => {
      const spec = getPoleSpecs(pole, index, poleResults);
      const desc = getPoleTypeDesc(pole, index, poleResults.length || 1);
      const isFirst = index === 0;
      const poleEntry = (
        <div className="ml-[66px]">
          {/* Line 1: Pole{N} (支柱) : {desc} */}
          <div className="flex items-baseline text-[9.5pt]">
            <span className="w-[80px] inline-block tracking-[0.05em]">
              Pole{index + 1} <span className="jp">(支柱)</span>
            </span>
            <span className="ml-2 mr-4 jp">:</span>
            {desc ? (
              <span className="tracking-[0.05em] jp">{desc}</span>
            ) : null}
          </div>

          {/* Line 2: φ{dia} × t{thick} (material) */}
          <div className="ml-[24px] text-[9.5pt] mb-1">
            <span className="jp">φ</span>
            {toNumFixed(spec.dia, 0)}
            {renderTimesSign("mx-[3px]")}
            <span className="jp">t</span>
            {toNumFixed(spec.thick, 0)}
            <span className="ml-1 jp">(</span>
            {spec.material}
            <span className="jp">)</span>
          </div>

          {/* 3 Columns Grid for Pole Parameters */}
          <div className="grid grid-cols-[165px_165px_165px] gap-x-6 text-[9.5pt] ml-[24px] leading-relaxed">
            {/* Row 1 */}
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">w</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.w, 0)} N/m
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">A</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.A, 0)} cm<sup>2</sup>
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-[24px] inline-block">W</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.W, 0)} N
              </span>
            </div>

            {/* Row 2 */}
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">I</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.I, 0)} m<sup>4</sup>
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">Z</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.Z, 0)} m<sup>3</sup>
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-[24px] inline-block">Ap</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.Ap, 3)} m<sup>2</sup>
              </span>
            </div>

            {/* Row 3 */}
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">i</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {toNumFixed(spec.i, 2)} cm
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">L</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.L, 0)} mm
              </span>
            </div>
            <div></div>
          </div>
        </div>
      );

      blocks.push({
        id: `overview-pole-${index}`,
        ptValue: isFirst ? 40 : 18,
        node: (
          <section className={isFirst ? "pt-[40px]" : "pt-[18px]"}>
            {isFirst && overviewPoleHeading}
            {poleEntry}
          </section>
        ),
      });
    });
  }

  // ── 3. Block: ({armSubNumber}). アームの仕様 (1 blok per Arm agar mengisi sisa halaman & tidak terpotong) ──
  if (effectiveArms.length > 0) {
    effectiveArms.forEach((arm, index) => {
      const spec = getArmSpecs(arm, index);
      const isFirst = index === 0;
      const armEntry = (
        <div className="ml-[66px]">
          {/* Line 1: Arm{N} (name) : φD × tT (material) */}
          <div className="flex items-baseline text-[9.5pt] mb-1">
            <span className="min-w-[158px] inline-block tracking-[0.05em]">
              Arm{index + 1} <span className="jp">({spec.name})</span>
            </span>
            <span className="ml-2 mr-4 jp">:</span>
            <span className="tracking-[0.05em]">
              <span className="jp">φ</span>
              {toNumFixed(spec.dia, 1)}
              {renderTimesSign("mx-[3px]")}
              <span className="jp">t</span>
              {toNumFixed(spec.thick, 1)}
              <span className="ml-1 jp">(</span>
              {spec.material}
              <span className="jp">)</span>
            </span>
          </div>

          {/* 3 Columns Grid for Arm Parameters */}
          <div className="grid grid-cols-[165px_165px_165px] gap-x-6 text-[9.5pt] ml-[24px] leading-relaxed">
            {/* Row 1 */}
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">w</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.w, 1)} N/m
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">Z</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.Z, 0)} m<sup>3</sup>
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-[24px] inline-block">Af</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.Af, 4)} m<sup>2</sup>
              </span>
            </div>

            {/* Row 2 */}
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">I</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.I, 0)} cm<sup>4</sup>
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">L</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.L, 0)} mm
              </span>
            </div>
            <div></div>

            {/* Row 3 */}
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">i</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {toNumFixed(spec.i, 2)} cm
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">H</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.H, 0)} mm
              </span>
            </div>
            <div></div>

            {/* Row 4 */}
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">A</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.A, 1)} cm<sup>2</sup>
              </span>
            </div>
            <div className="flex items-baseline">
              <span className="w-[18px] inline-block">W</span>
              <span className="mx-1.5">=</span>
              <span className="tabular-nums">
                {formatSpecNum(spec.W, 1)} N
              </span>
            </div>
            <div></div>
          </div>
        </div>
      );

      blocks.push({
        id: `overview-arm-${index}`,
        ptValue: 18,
        node: (
          <section className="pt-[18px]">
            {isFirst && (
              <div className="flex justify-start ml-[22px] mb-[4px]">
                <span className="page1-number">
                  <span className="jp">(</span>
                  {armSubNumber}
                  <span className="jp">)</span>.
                </span>
                <span className="page1-text tracking-[0.05em] jp ml-1">
                  アームの仕様
                </span>
              </div>
            )}
            {armEntry}
          </section>
        ),
      });
    });

    // ── 3.5 Block: ({aoSubNumber}). Arm Object (AO) (Option B: 1 blok per baris item; header Arm menempel ke baris pertama) ──
    effectiveArms.forEach((arm, aIdx) => {
      const armSpec = getArmSpecs(arm, aIdx);
      const armName = arm?.name || `アーム${aIdx + 1}`;
      const armDia = Number(arm?.diameter || armSpec?.dia || 0);
      const armLen = Number(arm?.length || armSpec?.L || 0);
      const armCalcAf = (armDia / 1000) * (armLen / 1000);
      const armFrontArea =
        arm?.frontArea ?? arm?.Af ?? (armDia && armLen ? armCalcAf : null);
      const armSideArea = arm?.sideArea ?? 0;
      const armWeight =
        arm?.massa ??
        arm?.weight ??
        (armSpec?.W ? Number(armSpec.W) / 9.80665 : null);
      const armHdist = arm?.hDistance ?? (armLen ? armLen / 2 : null);

      const armObjs =
        Array.isArray(arm?.armObjects) && arm.armObjects.length > 0
          ? arm.armObjects
          : Array.isArray(poleConfig?.arms?.[aIdx]?.armObjects) &&
              poleConfig.arms[aIdx].armObjects.length > 0
            ? poleConfig.arms[aIdx].armObjects
            : [];

      const items = [
        {
          name: armName,
          frontArea: formatAoArea(armFrontArea, 3),
          sideArea: formatAoArea(armSideArea, 0),
          weight: formatAoWeight(armWeight, 1),
          hDistance: formatAoDist(armHdist),
          isArm: true,
        },
      ];

      armObjs.forEach((ao, oIdx) => {
        const slotNum = oIdx + 2;
        const defaultName = `AO${slotNum}`;
        items.push({
          name: ao?.name || defaultName,
          frontArea: formatAoArea(ao?.frontArea, 4),
          sideArea: formatAoArea(ao?.sideArea, 4),
          weight: formatAoWeight(ao?.weight, 2),
          hDistance: formatAoDist(ao?.hDistance ?? ao?.zHeight),
          isArm: false,
        });
      });

      const isFirstArm = aIdx === 0;
      items.forEach((item, iIdx) => {
        const isFirstItemInArm = iIdx === 0;
        const isVeryFirst = isFirstArm && isFirstItemInArm;
        const ptValue = isFirstItemInArm ? 18 : 12;

        blocks.push({
          id: `overview-ao-${aIdx}-${iIdx}`,
          ptValue,
          node: (
            <section className={isFirstItemInArm ? "pt-[18px]" : "pt-[12px]"}>
              {isVeryFirst && (
                <div className="flex justify-start ml-[22px] mb-[4px]">
                  <span className="page1-number">
                    <span className="jp">(</span>
                    {aoSubNumber}
                    <span className="jp">)</span>.
                  </span>
                  <span className="page1-text tracking-[0.05em] ml-1">
                    Arm Object <span className="jp">(</span>AO
                    <span className="jp">)</span>
                  </span>
                </div>
              )}

              <div className="ml-[66px]">
                {isFirstItemInArm && (
                  <div className="font-bold text-[9.5pt] mb-[4px]">
                    Arm{aIdx + 1}
                  </div>
                )}

                <div className="flex items-start text-[9.5pt] leading-tight">
                  {/* Col 1: Name */}
                  <div className="w-[185px] tracking-[0.05em] jp shrink-0">
                    {renderJpText(item.name)}
                  </div>

                  {/* Col 2: Front Area & Side Area */}
                  <div className="w-[195px] shrink-0">
                    <div className="flex items-baseline">
                      <span className="w-[72px] inline-block jp shrink-0">
                        正面面積：
                      </span>
                      <span className="w-[58px] inline-block tabular-nums shrink-0">
                        {item.frontArea}
                      </span>
                      <span>
                        m<sup>2</sup>
                      </span>
                    </div>
                    <div className="flex items-baseline">
                      <span className="w-[72px] inline-block jp shrink-0">
                        側面面積：
                      </span>
                      <span className="w-[58px] inline-block tabular-nums shrink-0">
                        {item.sideArea}
                      </span>
                      <span>
                        m<sup>2</sup>
                      </span>
                    </div>
                  </div>

                  {/* Col 3: Weight & H-dist */}
                  <div className="w-[180px] shrink-0">
                    <div className="flex items-baseline">
                      <span className="w-[56px] inline-block jp shrink-0">
                        重量：
                      </span>
                      <span className="w-[50px] inline-block tabular-nums shrink-0">
                        {item.weight}
                      </span>
                      <span>kg</span>
                    </div>
                    <div className="flex items-baseline">
                      <span className="w-[56px] inline-block shrink-0">
                        H-dist.
                      </span>
                      <span className="w-[50px] inline-block tabular-nums shrink-0">
                        {item.hDistance}
                      </span>
                      <span>mm</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ),
        });
      });
    });
  }

  // ── 3.6 Block: ({doSubNumber}). Direct Object (DO) (1 blok per item) ──
  if (effectiveDirectObjects.length > 0) {
    effectiveDirectObjects.forEach((doItem, doIdx) => {
      const isFirst = doIdx === 0;
      blocks.push({
        id: `overview-do-${doIdx}`,
        ptValue: isFirst ? 18 : 12,
        node: (
          <section className={isFirst ? "pt-[18px]" : "pt-[12px]"}>
            {isFirst && (
              <div className="flex justify-start ml-[22px] mb-[4px]">
                <span className="page1-number">
                  <span className="jp">(</span>
                  {doSubNumber}
                  <span className="jp">)</span>.
                </span>
                <span className="page1-text tracking-[0.05em] ml-1">
                  Direct Object <span className="jp">(</span>DO
                  <span className="jp">)</span>
                </span>
              </div>
            )}

            <div className="flex items-start text-[9.5pt] leading-tight ml-[66px]">
              {/* Col 1: Name */}
              <div className="w-[185px] tracking-[0.05em] jp shrink-0">
                {renderJpText(doItem?.name || "灯具")}
              </div>

              {/* Col 2: Front Area & Side Area */}
              <div className="w-[195px] shrink-0">
                <div className="flex items-baseline">
                  <span className="w-[72px] inline-block jp shrink-0">
                    正面面積：
                  </span>
                  <span className="w-[58px] inline-block tabular-nums shrink-0">
                    {formatAoArea(doItem?.frontArea, 3)}
                  </span>
                  <span>
                    m<sup>2</sup>
                  </span>
                </div>
                <div className="flex items-baseline">
                  <span className="w-[72px] inline-block jp shrink-0">
                    側面面積：
                  </span>
                  <span className="w-[58px] inline-block tabular-nums shrink-0">
                    {formatAoArea(doItem?.sideArea, 3)}
                  </span>
                  <span>
                    m<sup>2</sup>
                  </span>
                </div>
              </div>

              {/* Col 3: Weight & Height */}
              <div className="w-[180px] shrink-0">
                <div className="flex items-baseline">
                  <span className="w-[56px] inline-block jp shrink-0">
                    重量：
                  </span>
                  <span className="w-[50px] inline-block tabular-nums shrink-0">
                    {formatAoWeight(doItem?.weight, 1)}
                  </span>
                  <span>kg</span>
                </div>
                <div className="flex items-baseline">
                  <span className="w-[56px] inline-block shrink-0">
                    Height:
                  </span>
                  <span className="w-[50px] inline-block tabular-nums shrink-0">
                    {doItem?.zHeight !== undefined &&
                    doItem?.zHeight !== null &&
                    doItem?.zHeight !== ""
                      ? formatAoDist(normalizeMm(doItem.zHeight))
                      : ""}
                  </span>
                  <span>mm</span>
                </div>
              </div>
            </div>
          </section>
        ),
      });
    });
  }

  // ── 3.7 Block: ({ohwSubNumber}). 架空線の仕様 (1 blok per item) ──
  if (effectiveOverheadWires.length > 0) {
    effectiveOverheadWires.forEach((wire, wIdx) => {
      const spanVal =
        wire?.span !== undefined &&
        wire?.span !== null &&
        wire?.span !== ""
          ? formatSpecNum(wire.span, 2)
          : "";
      const unitWeightVal =
        wire?.weight !== undefined &&
        wire?.weight !== null &&
        wire?.weight !== ""
          ? formatSpecNum(wire.weight, 3)
          : wire?.unitWeight !== undefined &&
              wire?.unitWeight !== null &&
              wire?.unitWeight !== ""
            ? formatSpecNum(wire.unitWeight, 3)
            : "";
      const diaVal =
        wire?.diameter !== undefined &&
        wire?.diameter !== null &&
        wire?.diameter !== ""
          ? formatSpecNum(wire.diameter, 1)
          : wire?.calcDia !== undefined &&
              wire?.calcDia !== null &&
              wire?.calcDia !== ""
            ? formatSpecNum(wire.calcDia, 1)
            : "";
      const zVal =
        wire?.zHeight !== undefined &&
        wire?.zHeight !== null &&
        wire?.zHeight !== ""
          ? formatSpecNum(normalizeMm(wire.zHeight), 0)
          : wire?.Z !== undefined && wire?.Z !== null && wire?.Z !== ""
            ? formatSpecNum(normalizeMm(wire.Z), 0)
            : "";

      // Total weight m in kg
      let weightTotalVal = "";
      if (
        wire?.fixLoadKg !== undefined &&
        wire?.fixLoadKg !== null &&
        wire?.fixLoadKg !== ""
      ) {
        weightTotalVal = formatSpecNum(wire.fixLoadKg, 1);
      } else if (
        wire?.flOhwKg !== undefined &&
        wire?.flOhwKg !== null &&
        wire?.flOhwKg !== ""
      ) {
        weightTotalVal = formatSpecNum(wire.flOhwKg, 1);
      } else if (
        wire?.m !== undefined &&
        wire?.m !== null &&
        wire?.m !== ""
      ) {
        weightTotalVal = formatSpecNum(wire.m, 1);
      } else if (wire?.weight && wire?.span) {
        weightTotalVal = formatSpecNum(
          Number(wire.weight) * Number(wire.span),
          1,
        );
      }

      // Area A in m2
      let areaVal = "";
      if (
        wire?.Area !== undefined &&
        wire?.Area !== null &&
        wire?.Area !== ""
      ) {
        areaVal = formatSpecNum(wire.Area, 4);
      } else if (
        wire?.area !== undefined &&
        wire?.area !== null &&
        wire?.area !== ""
      ) {
        areaVal = formatSpecNum(wire.area, 4);
      } else if (
        wire?.A !== undefined &&
        wire?.A !== null &&
        wire?.A !== ""
      ) {
        areaVal = formatSpecNum(wire.A, 4);
      } else if (wire?.diameter && wire?.span) {
        areaVal = formatSpecNum(
          (Number(wire.diameter) / 1000) * Number(wire.span),
          4,
        );
      }

      const isFirst = wIdx === 0;
      blocks.push({
        id: `overview-ohw-${wIdx}`,
        ptValue: isFirst ? 18 : 14,
        node: (
          <section className={isFirst ? "pt-[18px]" : "pt-[14px]"}>
            {isFirst && (
              <div className="flex justify-start ml-[22px] mb-[4px]">
                <span className="page1-number">
                  <span className="jp">(</span>
                  {ohwSubNumber}
                  <span className="jp">)</span>.
                </span>
                <span className="page1-text tracking-[0.05em] jp ml-1">
                  架空線の仕様
                </span>
              </div>
            )}

            <div className="ml-[66px]">
              {/* Header: 架空線{N} : */}
              <div className="text-[9.5pt] mb-[2px] tracking-[0.05em]">
                <span className="jp">架空線</span>
                {wIdx + 1} <span className="jp">:</span>
              </div>

              {/* 3 Columns Grid matching Arm & DO column widths */}
              <div className="grid grid-cols-[185px_195px_180px] text-[9.5pt] leading-relaxed">
                {/* Col 1 */}
                <div>
                  <div className="flex items-baseline">
                    <span className="tracking-[0.05em]">
                      <span className="jp">スパン</span>S
                    </span>
                    <span className="mx-1.5">=</span>
                    <span className="min-w-[28px] tabular-nums text-center">
                      {spanVal}
                    </span>
                    <span className="ml-1">m</span>
                  </div>
                  <div className="flex items-baseline">
                    <span className="tracking-[0.05em]">
                      <span className="jp">重量</span> m
                    </span>
                    <span className="mx-1.5">=</span>
                    <span className="min-w-[28px] tabular-nums text-center">
                      {weightTotalVal}
                    </span>
                    <span className="ml-1">kg</span>
                  </div>
                </div>

                {/* Col 2 */}
                <div>
                  <div className="flex items-baseline">
                    <span className="tracking-[0.05em] jp">計算外径φ</span>
                    <span className="mx-1.5">=</span>
                    <span className="min-w-[28px] tabular-nums text-center">
                      {diaVal}
                    </span>
                    <span className="ml-1">mm</span>
                  </div>
                  <div className="flex items-baseline">
                    <span className="tracking-[0.05em]">Z</span>
                    <span className="mx-1.5">=</span>
                    <span className="min-w-[28px] tabular-nums text-center">
                      {zVal}
                    </span>
                    <span className="ml-1">mm</span>
                  </div>
                </div>

                {/* Col 3 */}
                <div>
                  <div className="flex items-baseline">
                    <span className="tracking-[0.05em]">
                      <span className="jp">単位重量</span> w
                    </span>
                    <span className="mx-1.5">=</span>
                    <span className="min-w-[28px] tabular-nums text-center">
                      {unitWeightVal}
                    </span>
                    <span className="ml-1">kg/m</span>
                  </div>
                  <div className="flex items-baseline">
                    <span className="tracking-[0.05em]">A</span>
                    <span className="mx-1.5">=</span>
                    <span className="min-w-[28px] tabular-nums text-center">
                      {areaVal}
                    </span>
                    <span className="ml-1">
                      m<sup>2</sup>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ),
      });
    });
  }

  // ── 3.8 Block: 4. Center Length Calculation ──
  const numPoles = poleResults.length > 0 ? poleResults.length : 1;
  const xValues = [];
  for (let j = 0; j < numPoles; j++) {
    if (j < numPoles - 1) {
      xValues.push(normalizeMm(poleResults[j + 1]?.zHeight));
    } else {
      xValues.push(normalizeMm(poleConfig?.lowestHeight || 0));
    }
  }

  // 1. Pole rows
  const clPoleRows = poleResults.map((p, i) => {
    const hTop = normalizeMm(p?.zHeight);
    const hBot =
      i < numPoles - 1
        ? normalizeMm(poleResults[i + 1]?.zHeight)
        : normalizeMm(poleConfig?.lowestHeight || 0);
    const segL = Math.max(0, hTop - hBot);
    const dBot = Number(p?.lowerDiameter || 0);
    const dTop = Number(p?.upperDiameter || dBot);

    let yBar = segL / 2;
    if (dBot + dTop > 0 && segL > 0) {
      yBar = (segL / 3) * ((dBot + 2 * dTop) / (dBot + dTop));
    }
    const zCentroid = hBot + yBar;

    const lcValues = [];
    for (let c = 0; c < 4; c++) {
      if (c >= numPoles) {
        lcValues.push("");
      } else {
        const X = xValues[c];
        if (hTop <= X) {
          lcValues.push("");
        } else if (hBot >= X) {
          lcValues.push(String(Math.round(zCentroid - X)));
        } else {
          const partL = hTop - X;
          const dMid = dBot + (dTop - dBot) * ((X - hBot) / (segL || 1));
          const yPart = (partL / 3) * ((dMid + 2 * dTop) / (dMid + dTop || 1));
          lcValues.push(String(Math.round(yPart)));
        }
      }
    }

    let poleName = p?.name || `支柱-${i + 1}`;
    if (/^pole\s*\d+$/i.test(poleName.trim())) {
      poleName = `支柱-${i + 1}`;
    }

    return {
      name: poleName,
      lcValues,
    };
  });

  // 2. Direct Object rows
  const clDoRows = effectiveDirectObjects.map((d) => {
    const z = normalizeMm(d?.zHeight);
    const lcValues = [];
    for (let c = 0; c < 4; c++) {
      if (c >= numPoles) {
        lcValues.push("");
      } else {
        const X = xValues[c];
        if (z <= X) {
          lcValues.push("");
        } else {
          lcValues.push(String(Math.round(z - X)));
        }
      }
    }
    let doName = d?.name || "灯具";
    if (
      /^direct\s*object\s*\d*$/i.test(doName.trim()) ||
      /^do\s*\d*$/i.test(doName.trim())
    ) {
      doName = "灯具";
    }
    return {
      name: doName,
      lcValues,
    };
  });

  // 3. Arm rows (rows represent the arms, not arm objects)
  const clArmRows = effectiveArms.map((a, i) => {
    const z = normalizeMm(a?.zHeight ?? a?.height);
    const lcValues = [];
    for (let c = 0; c < 4; c++) {
      if (c >= numPoles) {
        lcValues.push("");
      } else {
        const X = xValues[c];
        if (z <= X) {
          lcValues.push("");
        } else {
          lcValues.push(String(Math.round(z - X)));
        }
      }
    }
    let armName = a?.name || a?.armName || `アーム-${i + 1}`;
    if (/^arm\s*(\d+)$/i.test(armName.trim())) {
      const match = armName.trim().match(/^arm\s*(\d+)$/i);
      armName = `アーム-${match[1]}`;
    }
    return {
      name: armName,
      lcValues,
    };
  });

  // 4. Overhead Wire rows
  const clOhwRows = effectiveOverheadWires.map((w, i) => {
    const z = normalizeMm(w?.zHeight ?? w?.Z);
    const lcValues = [];
    for (let c = 0; c < 4; c++) {
      if (c >= numPoles) {
        lcValues.push("");
      } else {
        const X = xValues[c];
        if (z <= X) {
          lcValues.push("");
        } else {
          lcValues.push(String(Math.round(z - X)));
        }
      }
    }
    let ohwName = w?.name || `架空線-${i + 1}`;
    if (
      /^overhead\s*wire\s*(\d+)$/i.test(ohwName.trim()) ||
      /^ohw\s*(\d+)$/i.test(ohwName.trim())
    ) {
      const match = ohwName.trim().match(/\d+/);
      ohwName = `架空線-${match ? match[0] : i + 1}`;
    }
    return {
      name: ohwName,
      lcValues,
    };
  });

  const renderCenterLengthTable = (subNumber, title, rows, isFirst = false) => (
    <div
      key={title}
      className={`flex flex-col ${isFirst ? "mt-[6px]" : ""}`}
    >
      {/* Sub-heading row: (N). Title on left, X:固定面からの高さ starts exactly at Col 3 */}
      <div className="flex items-baseline mb-[3px] ml-[22px] w-[calc(100%-22px)] text-[9pt] leading-normal">
        <div className="w-[30%] shrink-0">
          <span className="jp">(</span>
          <span>{subNumber}</span>
          <span className="jp">). </span>
          <span>{title}</span>
        </div>
        <div className="w-[70%] tracking-[0.05em]">
          <span>X</span>
          <span className="jp">:固定面からの高さ</span>
        </div>
      </div>

      {/* Table container */}
      <div className="ml-[33px] w-[calc(100%-33px)]">
        <table className="w-[90%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
          <thead>
            <tr className="bg-white">
              <th className="w-[7%] border border-black text-center align-middle font-normal py-[4px]">
                No.
              </th>
              <th className="w-[25%] border border-black text-center align-middle font-normal py-[4px] jp">
                品名
              </th>
              {[0, 1, 2, 3].map((colIdx) => (
                <th
                  key={colIdx}
                  className="w-[17%] border border-black text-center align-middle font-normal py-[4px] leading-snug"
                >
                  <div>
                    <span className="jp">荷重中心高(</span>
                    <span>Lc</span>
                    <span className="jp">)</span>
                  </div>
                  <div>
                    {colIdx < numPoles ? (
                      <span>
                        X{colIdx + 1} = {xValues[colIdx]} mm
                      </span>
                    ) : (
                      <span>&nbsp;</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="h-[25px]">
                <td className="border border-black text-center align-middle py-[2px]">
                  {rIdx + 1}
                </td>
                <td className="border border-black text-left px-2 align-middle py-[2px] break-words">
                  <span className="jp">{row.name}</span>
                </td>
                {[0, 1, 2, 3].map((colIdx) => (
                  <td
                    key={colIdx}
                    className="border border-black text-right px-2.5 align-middle py-[2px] tabular-nums"
                  >
                    {row.lcValues[colIdx] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const clTables = [];
  clTables.push({ title: "Pole", rows: clPoleRows });
  if (clDoRows.length > 0) {
    clTables.push({ title: "Direct Object", rows: clDoRows });
  }
  if (clArmRows.length > 0) {
    clTables.push({ title: "Arm", rows: clArmRows });
  }
  if (clOhwRows.length > 0) {
    clTables.push({ title: "Overhead Wire", rows: clOhwRows });
  }

  // Push each Center Length sub-table as its own pagination block so tables fill
  // remaining vertical space on the current page instead of pushing the whole section
  // (or overflowing) onto the next page. Keep section heading attached to the first table.
  clTables.forEach((tbl, idx) => {
    if (idx === 0) {
      blocks.push({
        id: "center-length-table-0",
        ptValue: 40,
        node: (
          <section className="pt-[40px]">
            {/* Main Title: 4. Center Length Calculation */}
            <h2 className="page1-title mb-[2px]">
              <span className="page1-number">4.</span>
              <span className="page1-text tracking-[0.05em]">
                Center Length Calculation
              </span>
            </h2>

            {renderCenterLengthTable(1, tbl.title, tbl.rows, true)}
          </section>
        ),
      });
    } else {
      blocks.push({
        id: `center-length-table-${idx}`,
        ptValue: 16,
        node: (
          <section className="pt-[16px]">
            {renderCenterLengthTable(idx + 1, tbl.title, tbl.rows, false)}
          </section>
        ),
      });
    }
  });

  // ── 5. Section 5. 風荷重の算出 — (1). 荷重算出 ──
  const GRAVITY = 9.80665;
  const windPressureQ =
    Number(officialReport?.windPressureNM2 ?? _condition?.windPressureNM2) ||
    Math.round(
      0.5 *
      (Number(_condition?.designAirDensity) || 1.23) *
      Math.pow(Number(_condition?.designWindSpeed) || 60, 2),
    ) ||
    2214;
  const poleShapeCf = Number(officialReport?.poleShapeFactor ?? 0.7);

  // Use the lowest evaluated section from officialReport (if present) for exact backend pole/DO/arm/OHW loads
  const lowestOfficialSection = (() => {
    const secs = Array.isArray(officialReport?.sections)
      ? officialReport.sections
      : [];
    if (secs.length === 0) return null;
    return secs.reduce((lowest, cur) =>
      Number(cur?.evaluatedPositionM ?? Infinity) <
        Number(lowest?.evaluatedPositionM ?? Infinity)
        ? cur
        : lowest,
    );
  })();
  const officialSectionRows = Array.isArray(lowestOfficialSection?.rows)
    ? lowestOfficialSection.rows
    : [];

  const formatWindLoadNum = (val) => {
    if (val === undefined || val === null || val === "" || isNaN(Number(val)))
      return "";
    const num = Number(val);
    if (Math.abs(num) < 0.0001) return "0";
    if (Math.abs(num) < 100) return num.toFixed(1);
    return String(Math.round(num));
  };

  const formatMomentInt = (val) => {
    if (val === undefined || val === null || val === "" || isNaN(Number(val)))
      return "";
    const num = Number(val);
    if (Math.abs(num) < 0.0001) return "0";
    return String(Math.round(num));
  };

  // (1-1). Pole wind load & weight rows
  const wlPoleRows = poleResults.map((p, i) => {
    const hTop = normalizeMm(p?.zHeight);
    const hBot =
      i < numPoles - 1
        ? normalizeMm(poleResults[i + 1]?.zHeight)
        : normalizeMm(poleConfig?.lowestHeight || 0);
    const segLMm = Math.max(0, hTop - hBot);
    const dBot = Number(p?.lowerDiameter || 0);
    const dTop = Number(p?.upperDiameter || dBot);
    const avgDiaMm = (dBot + dTop) / 2;

    const officialRow = officialSectionRows.find(
      (row) => row?.kind === "pole" && row?.name === p?.name,
    );

    const spec = getPoleSpecs(p);
    const segLM = segLMm > 0 ? segLMm / 1000 : spec.L / 1000;
    const calcAp = avgDiaMm > 0 && segLM > 0 ? (avgDiaMm / 1000) * segLM : spec.Ap;
    const calcWindFront = windPressureQ * poleShapeCf * calcAp;
    const unitWeightNm =
      p?.unitWeightKgM != null && !isNaN(Number(p.unitWeightKgM))
        ? Number(p.unitWeightKgM) * GRAVITY
        : Number(spec.w || 0);
    const calcWeightN = segLM > 0 ? unitWeightNm * segLM : Number(spec.W || 0);

    const windFront =
      officialRow?.windLoadN != null ? Number(officialRow.windLoadN) : calcWindFront;
    const windSide = windFront;
    const weightN =
      officialRow?.fixLoadN != null ? Number(officialRow.fixLoadN) : calcWeightN;

    let poleName = p?.name || `支柱-${i + 1}`;
    if (/^pole\s*\d+$/i.test(poleName.trim())) {
      poleName = `支柱-${i + 1}`;
    }

    return {
      name: poleName,
      qty: Number(officialRow?.quantity ?? p?.quantity ?? 1),
      windFront,
      windSide,
      weightN,
    };
  });

  // (1-2). Direct Object wind load & weight rows
  const officialDoRows = officialSectionRows.filter(
    (row) => row?.kind === "direct_object",
  );
  const wlDoRows = effectiveDirectObjects.map((d, idx) => {
    const qty = Number(d?.quantity ?? 1);
    const frontArea = Number(d?.frontArea ?? d?.frontAreaM2 ?? 0);
    const sideArea = Number(d?.sideArea ?? d?.sideAreaM2 ?? 0);
    const cf = Number(d?.cf ?? d?.baseWindCoefficient ?? 1.0);
    const officialRow =
      officialDoRows.find((row) => row?.name && row.name === d?.name) ||
      officialDoRows[idx] ||
      null;

    const windFront =
      officialRow?.windLoadN != null
        ? Number(officialRow.windLoadN)
        : d?.windLoadAreaFront > 0
          ? Number(d.windLoadAreaFront)
          : windPressureQ * cf * frontArea * qty;
    const windSide =
      d?.windLoadAreaSide > 0
        ? Number(d.windLoadAreaSide)
        : windPressureQ * cf * sideArea * qty;
    const weightN =
      officialRow?.fixLoadN != null
        ? Number(officialRow.fixLoadN)
        : Number(d?.weight ?? d?.massPerUnitKg ?? 0) * GRAVITY * qty;

    let doName = d?.name || "灯具";
    if (
      /^direct\s*object\s*\d*$/i.test(doName.trim()) ||
      /^do\s*\d*$/i.test(doName.trim())
    ) {
      doName = "灯具";
    }

    return {
      name: doName,
      qty,
      windFront,
      windSide,
      weightN,
    };
  });

  // (1-3+). Arm tables (1 table per Arm, including its Arm Objects + Moment Total)
  const officialArmRows = officialSectionRows.filter(
    (row) => row?.kind === "arm",
  );
  const officialAoRows = officialSectionRows.filter(
    (row) => row?.kind === "arm_object",
  );
  let officialAoCursor = 0;

  const wlArmTables = effectiveArms.map((arm, aIdx) => {
    const armSpec = getArmSpecs(arm, aIdx);
    const armName = arm?.name || arm?.armName || `アーム-${aIdx + 1}`;
    const officialArmRow =
      officialArmRows.find((row) => row?.name && row.name === armName) ||
      officialArmRows[aIdx] ||
      null;

    const armLenMm = normalizeMm(
      arm?.length ?? arm?.totalLengthM ?? armSpec.L,
    );
    const armExpLenMm = normalizeMm(
      arm?.expLength ?? arm?.exposedLengthM ?? arm?.length ?? arm?.totalLengthM ?? armSpec.L,
    );
    const armDiaMm = Number(arm?.diameter ?? arm?.diameterMm ?? armSpec.dia ?? 0);
    const armAf = (armDiaMm / 1000) * (armExpLenMm / 1000);

    const armWindFront =
      officialArmRow?.windLoadN != null
        ? Number(officialArmRow.windLoadN)
        : windPressureQ * poleShapeCf * armAf;
    const armWindSide = 0;
    const armWeightN =
      officialArmRow?.fixLoadN != null
        ? Number(officialArmRow.fixLoadN)
        : arm?.massa != null && arm?.massa !== "" && !isNaN(Number(arm.massa))
          ? Number(arm.massa) * GRAVITY
          : Number(armSpec.w || 0) * (armLenMm / 1000);
    const armHdistMm =
      arm?.hDistance != null && arm?.hDistance !== "" && !isNaN(Number(arm.hDistance))
        ? normalizeMm(arm.hDistance)
        : Math.round(armLenMm / 2);

    const rows = [
      {
        name: armName,
        qty: Number(officialArmRow?.quantity ?? arm?.quantity ?? 1),
        windFront: armWindFront,
        windSide: armWindSide,
        weightN: armWeightN,
        hDistMm: armHdistMm,
        mFl: armWeightN * armHdistMm,
        mWl: armWindFront * armHdistMm,
      },
    ];

    const armObjs =
      Array.isArray(arm?.armObjects) && arm.armObjects.length > 0
        ? arm.armObjects
        : Array.isArray(poleConfig?.arms?.[aIdx]?.armObjects) &&
          poleConfig.arms[aIdx].armObjects.length > 0
          ? poleConfig.arms[aIdx].armObjects
          : Array.isArray(officialReport?.geometry?.arms?.[aIdx]?.objects)
            ? officialReport.geometry.arms[aIdx].objects
            : [];

    armObjs.forEach((ao, oIdx) => {
      const aoName = ao?.name || `AO${oIdx + 2}`;
      const qty = Number(ao?.quantity ?? 1);
      const frontArea = Number(ao?.frontArea ?? ao?.frontAreaM2 ?? 0);
      const sideArea = Number(ao?.sideArea ?? ao?.sideAreaM2 ?? 0);
      const cf = Number(ao?.cf ?? ao?.baseWindCoefficient ?? 1.0);
      const matchedAo = officialAoRows[officialAoCursor++] || null;

      const aoWindFront =
        matchedAo?.windLoadN != null
          ? Number(matchedAo.windLoadN)
          : windPressureQ * cf * frontArea * qty;
      const aoWindSide = windPressureQ * cf * sideArea * qty;
      const aoWeightN =
        matchedAo?.fixLoadN != null
          ? Number(matchedAo.fixLoadN)
          : Number(ao?.weight ?? ao?.massPerUnitKg ?? 0) * GRAVITY * qty;
      const aoHdistMm = normalizeMm(
        ao?.hDistance ?? ao?.horizontalLoadDistanceM ?? ao?.zHeight ?? 0,
      );

      rows.push({
        name: aoName,
        qty,
        windFront: aoWindFront,
        windSide: aoWindSide,
        weightN: aoWeightN,
        hDistMm: aoHdistMm,
        mFl: aoWeightN * aoHdistMm,
        mWl: aoWindFront * aoHdistMm,
      });
    });

    const totalFl = rows.reduce((sum, r) => sum + (Number(r.weightN) || 0), 0);
    const totalWl = rows.reduce(
      (sum, r) => sum + (Number(r.windFront) || 0),
      0,
    );
    const totalMfl = rows.reduce((sum, r) => sum + (Number(r.mFl) || 0), 0);
    const totalMwl = rows.reduce((sum, r) => sum + (Number(r.mWl) || 0), 0);
    const resultantMoment = Math.sqrt(
      totalMfl * totalMfl + totalMwl * totalMwl,
    );

    return {
      title: `Arm ${aIdx + 1}`,
      armName,
      material: armSpec.material,
      sectionModulusMm3: Number(armSpec.Z || 0),
      rows,
      totalFl,
      totalWl,
      totalMfl,
      totalMwl,
      resultantMoment,
    };
  });

  // (1-N). Overhead Wire rows
  const officialOhwRows = officialSectionRows.filter(
    (row) => row?.kind === "overhead_wire",
  );
  const wlOhwRows = effectiveOverheadWires.map((w, i) => {
    const spanM = Number(w?.span ?? w?.spanLengthM ?? 0);
    const unitWeightKgM = Number(w?.weight ?? w?.unitWeight ?? w?.massPerLengthKgM ?? 0);
    const diaMm = Number(w?.diameter ?? w?.calcDia ?? w?.diameterMm ?? 0);
    const cf = Number(w?.cf ?? w?.baseWindCoefficient ?? 1.0);
    const officialRow =
      officialOhwRows.find((row) => row?.name && row.name === w?.name) ||
      officialOhwRows[i] ||
      null;

    const weightN =
      officialRow?.fixLoadN != null
        ? Number(officialRow.fixLoadN)
        : 0.5 * unitWeightKgM * spanM * GRAVITY;
    const windFront =
      officialRow?.windLoadN != null
        ? Number(officialRow.windLoadN)
        : windPressureQ * cf * (0.5 * (diaMm / 1000) * spanM);

    let ohwName = w?.name || `架空線-${i + 1}`;
    if (
      /^overhead\s*wire\s*(\d+)$/i.test(ohwName.trim()) ||
      /^ohw\s*(\d+)$/i.test(ohwName.trim())
    ) {
      const match = ohwName.trim().match(/\d+/);
      ohwName = `架空線-${match ? match[0] : i + 1}`;
    }

    return {
      name: ohwName,
      weightN,
      windFront,
    };
  });

  // Renderers for Section 5 sub-tables
  const renderWindLoadBasicTable = (subIdx, title, rows) => (
    <div className="flex flex-col">
      <div className="ml-[33px] mb-[2px] text-[9pt] leading-normal">
        <span className="jp">(</span>
        <span>1-{subIdx}</span>
        <span className="jp">). </span>
        <span>{title}</span>
      </div>

      <div className="ml-[33px] w-[calc(100%-33px)]">
        <table className="w-[60.3%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
          <thead>
            <tr className="bg-white">
              <th className="w-[9.7%] border border-black text-center align-middle font-normal py-[4px]">
                No.
              </th>
              <th className="w-[32.84%] border border-black text-center align-middle font-normal py-[4px] jp">
                品名
              </th>
              <th className="w-[10.45%] border border-black text-center align-middle font-normal py-[4px] jp">
                個数
              </th>
              <th className="w-[15.67%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">風荷重</div>
                <div>Front</div>
              </th>
              <th className="w-[15.67%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">風荷重</div>
                <div>Side</div>
              </th>
              <th className="w-[15.67%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">重量</div>
                <div>W(N)</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="h-[23px]">
                <td className="border border-black text-center align-middle py-[2px]">
                  {rIdx + 1}
                </td>
                <td className="border border-black text-left px-2 align-middle py-[2px]">
                  <span className="jp">{row.name}</span>
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {row.qty}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.windFront)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.windSide)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.weightN)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderWindLoadArmTable = (subIdx, armTbl) => (
    <div className="flex flex-col">
      <div className="ml-[33px] w-[calc(100%-33px)]">
        <div className="flex items-baseline justify-between w-[90%] mb-[2px] text-[9pt] leading-normal">
          <div>
            <span className="jp">(</span>
            <span>1-{subIdx}</span>
            <span className="jp">). </span>
            <span>{armTbl.title}</span>
          </div>
          <div className="text-right">Moment on Arm</div>
        </div>

        <table className="w-[90%] table-fixed border-collapse text-[9pt] leading-tight">
          <thead>
            <tr className="bg-white">
              <th className="w-[6.5%] border border-black text-center align-middle font-normal py-[4px]">
                No.
              </th>
              <th className="w-[22%] border border-black text-center align-middle font-normal py-[4px] jp">
                品名
              </th>
              <th className="w-[7%] border border-black text-center align-middle font-normal py-[4px] jp">
                個数
              </th>
              <th className="w-[10.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">風荷重</div>
                <div>Front</div>
              </th>
              <th className="w-[10.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">風荷重</div>
                <div>Side</div>
              </th>
              <th className="w-[10.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">重量</div>
                <div>W(N)</div>
              </th>
              <th className="w-[10%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div>H-dist</div>
                <div>(mm)</div>
              </th>
              <th className="w-[11.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div>M FL</div>
                <div>(N・mm)</div>
              </th>
              <th className="w-[11.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div>M WL</div>
                <div>(N・mm)</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {armTbl.rows.map((row, rIdx) => (
              <tr key={rIdx} className="h-[23px]">
                <td className="border border-black text-center align-middle py-[2px]">
                  {rIdx + 1}
                </td>
                <td className="border border-black text-left px-2 align-middle py-[2px] break-words">
                  <span className="jp">{row.name}</span>
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {row.qty}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.windFront)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.windSide)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.weightN)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatMomentInt(row.hDistMm)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatMomentInt(row.mFl)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatMomentInt(row.mWl)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="h-[23px]">
              <td colSpan={7} className="text-right pr-2 align-middle py-[2px]">
                Moment Total
              </td>
              <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                {formatMomentInt(armTbl.totalMfl)}
              </td>
              <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                {formatMomentInt(armTbl.totalMwl)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );

  const renderWindLoadOhwTable = (subIdx, rows) => (
    <div className="flex flex-col">
      <div className="ml-[33px] mb-[2px] text-[9pt] leading-normal">
        <span className="jp">(</span>
        <span>1-{subIdx}</span>
        <span className="jp">). </span>
        <span>Overhead Wire</span>
      </div>

      <div className="ml-[33px] w-[calc(100%-33px)]">
        <table className="w-[44.55%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
          <thead>
            <tr className="bg-white">
              <th className="w-[13.13%] border border-black text-center align-middle font-normal py-[4px]">
                No.
              </th>
              <th className="w-[44.44%] border border-black text-center align-middle font-normal py-[4px] jp">
                品名
              </th>
              <th className="w-[21.21%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">重量</div>
                <div>W(N)</div>
              </th>
              <th className="w-[21.21%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">風荷重</div>
                <div>Front</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="h-[23px]">
                <td className="border border-black text-center align-middle py-[2px]">
                  {rIdx + 1}
                </td>
                <td className="border border-black text-left px-2 align-middle py-[2px]">
                  <span className="jp">{row.name}</span>
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.weightN)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.windFront)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const windLoadTables = [];
  windLoadTables.push({
    key: "pole",
    render: (subIdx) => renderWindLoadBasicTable(subIdx, "Pole", wlPoleRows),
  });
  if (wlDoRows.length > 0) {
    windLoadTables.push({
      key: "do",
      render: (subIdx) =>
        renderWindLoadBasicTable(subIdx, "Direct Object", wlDoRows),
    });
  }
  wlArmTables.forEach((armTbl, aIdx) => {
    windLoadTables.push({
      key: `arm-${aIdx + 1}`,
      render: (subIdx) => renderWindLoadArmTable(subIdx, armTbl),
    });
  });
  if (wlOhwRows.length > 0) {
    windLoadTables.push({
      key: "ohw",
      render: (subIdx) => renderWindLoadOhwTable(subIdx, wlOhwRows),
    });
  }

  // Push each Section 5 sub-table as its own pagination block (heading attached to first table)
  windLoadTables.forEach((tbl, idx) => {
    if (idx === 0) {
      blocks.push({
        id: "wind-load-table-0",
        ptValue: 40,
        node: (
          <section className="pt-[40px]">
            {/* Main Title: 5. 風荷重の算出 */}
            <h2 className="page1-title mb-[2px]">
              <span className="page1-number">5.</span>
              <span className="page1-text tracking-[0.05em] jp">
                風荷重の算出
              </span>
            </h2>

            {/* Sub Title: (1). 荷重算出 */}
            <div className="flex justify-start ml-[22px] mb-[4px]">
              <span className="page1-number">
                <span className="jp">(</span>1<span className="jp">)</span>.
              </span>
              <span className="page1-text tracking-[0.05em] jp ml-1">
                荷重算出
              </span>
            </div>

            {tbl.render(1)}
          </section>
        ),
      });
    } else {
      blocks.push({
        id: `wind-load-table-${idx}`,
        ptValue: 16,
        node: (
          <section className="pt-[16px]">{tbl.render(idx + 1)}</section>
        ),
      });
    }
  });

  // ── 5.(2) Each Arm Load Calculation (only when arms exist) ──
  if (wlArmTables.length > 0) {
    const getArmAllowableStress = (materialName) => {
      const mat = String(materialName || "STK400").toUpperCase();
      if (mat.includes("540")) return { fb: 250, sfb: 375 };
      if (mat.includes("500")) return { fb: 233, sfb: 350 };
      return {
        fb: 156,
        sfb: Number(officialReport?.allowableStressNMm2 ?? 235),
      };
    };

    const formatStressRatio = (ratio) => {
      if (ratio === undefined || ratio === null || isNaN(Number(ratio)))
        return "";
      const n = Number(ratio);
      if (n > 0 && n < 0.1) return n.toFixed(4);
      return n.toFixed(3);
    };

    const armSummaryRows = wlArmTables.map((armTbl) => {
      const zMm3 = Number(armTbl.sectionModulusMm3 || 0);
      const { fb, sfb } = getArmAllowableStress(armTbl.material);
      const sigmaBFix = zMm3 > 0 ? armTbl.totalMfl / zMm3 : 0;
      const ratioFix = fb > 0 ? sigmaBFix / fb : 0;
      const sigmaBComb = zMm3 > 0 ? armTbl.resultantMoment / zMm3 : 0;
      const ratioComb = sfb > 0 ? sigmaBComb / sfb : 0;

      return {
        name: armTbl.armName,
        totalFl: armTbl.totalFl,
        momentFl: armTbl.totalMfl,
        totalWl: armTbl.totalWl,
        momentWl: armTbl.totalMwl,
        resultantMoment: armTbl.resultantMoment,
        zMm3,
        sigmaBFix,
        fb,
        ratioFix,
        okFix: ratioFix <= 1.0,
        sigmaBComb,
        sfb,
        ratioComb,
        okComb: ratioComb <= 1.0,
      };
    });

    // Block (2-1): Heading (2). Each Arm Load Calculation + Total Load of Arm
    blocks.push({
      id: "arm-load-calc-2-1",
      ptValue: 24,
      node: (
        <section className="pt-[24px]">
          <div className="flex justify-start ml-[22px] mb-[4px]">
            <span className="page1-number">
              <span className="jp">(</span>2<span className="jp">)</span>.
            </span>
            <span className="page1-text tracking-[0.05em] ml-1">
              Each Arm Load Calculation
            </span>
          </div>

          <div className="flex flex-col">
            <div className="ml-[33px] mb-[2px] text-[9pt] leading-normal">
              <span className="jp">(</span>
              <span>2-1</span>
              <span className="jp">). </span>
              <span>Total Load of Arm</span>
            </div>

            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[72%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[8.125%] border border-black text-center align-middle font-normal py-[4px]">
                      No.
                    </th>
                    <th className="w-[27.5%] border border-black text-center align-middle font-normal py-[4px] jp">
                      品名
                    </th>
                    <th className="w-[14.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Total FL</div>
                      <div>(N)</div>
                    </th>
                    <th className="w-[17.6875%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Moment FL</div>
                      <div>(N・mm)</div>
                    </th>
                    <th className="w-[14.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Total WL</div>
                      <div>(N)</div>
                    </th>
                    <th className="w-[17.6875%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Moment WL</div>
                      <div>(N・mm)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {armSummaryRows.map((row, rIdx) => (
                    <tr key={rIdx} className="h-[23px]">
                      <td className="border border-black text-center align-middle py-[2px]">
                        {rIdx + 1}
                      </td>
                      <td className="border border-black text-left px-2 align-middle py-[2px] break-words">
                        <span className="jp">{row.name}</span>
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.totalFl)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.momentFl)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.totalWl)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.momentWl)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ),
    });

    // Block (2-2): Calculation of Stress due to Moment Fixload
    blocks.push({
      id: "arm-load-calc-2-2",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            <div className="ml-[33px] mb-[2px] text-[9pt] leading-normal">
              <span className="jp">(</span>
              <span>2-2</span>
              <span className="jp">). </span>
              <span>Calculation of Stress due to Moment Fixload</span>
            </div>

            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[90%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[6.5%] border border-black text-center align-middle font-normal py-[4px]">
                      No.
                    </th>
                    <th className="w-[22%] border border-black text-center align-middle font-normal py-[4px] jp">
                      品名
                    </th>
                    <th className="w-[19.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Fixload Moment</div>
                      <div>(N・mm)</div>
                    </th>
                    <th className="w-[10%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Z</div>
                      <div>
                        (cm<sup>3</sup>)
                      </div>
                    </th>
                    <th className="w-[11%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>σb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[11%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>fb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[10.5%] border border-black text-center align-middle font-normal py-[4px]">
                      σb/fb
                    </th>
                    <th className="w-[9.5%] border border-black text-center align-middle font-normal py-[4px] jp">
                      判定
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {armSummaryRows.map((row, rIdx) => (
                    <tr key={rIdx} className="h-[23px]">
                      <td className="border border-black text-center align-middle py-[2px]">
                        {rIdx + 1}
                      </td>
                      <td className="border border-black text-left px-2 align-middle py-[2px] break-words">
                        <span className="jp">{row.name}</span>
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.momentFl)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.zMm3)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {toNumFixed(row.sigmaBFix, 1)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.fb)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatStressRatio(row.ratioFix)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px]">
                        {row.okFix ? "O.K" : "N.G"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ),
    });

    // Block (2-3): Calculation of Stress due to Moment Combine between Fixload and Windload
    blocks.push({
      id: "arm-load-calc-2-3",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            <div className="ml-[33px] mb-[2px] text-[9pt] leading-normal">
              <span className="jp">(</span>
              <span>2-3</span>
              <span className="jp">). </span>
              <span>
                Calculation of Stress due to Moment Combine between Fixload and
                Windload
              </span>
            </div>

            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[90%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[6.5%] border border-black text-center align-middle font-normal py-[4px]">
                      No.
                    </th>
                    <th className="w-[22%] border border-black text-center align-middle font-normal py-[4px] jp">
                      品名
                    </th>
                    <th className="w-[19.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Resultan Moment</div>
                      <div>(N・mm)</div>
                    </th>
                    <th className="w-[10%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Z</div>
                      <div>
                        (cm<sup>3</sup>)
                      </div>
                    </th>
                    <th className="w-[11%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>σb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[11%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>sfb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[10.5%] border border-black text-center align-middle font-normal py-[4px]">
                      σb/sfb
                    </th>
                    <th className="w-[9.5%] border border-black text-center align-middle font-normal py-[4px] jp">
                      判定
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {armSummaryRows.map((row, rIdx) => (
                    <tr key={rIdx} className="h-[23px]">
                      <td className="border border-black text-center align-middle py-[2px]">
                        {rIdx + 1}
                      </td>
                      <td className="border border-black text-left px-2 align-middle py-[2px] break-words">
                        <span className="jp">{row.name}</span>
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.resultantMoment)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.zMm3)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {toNumFixed(row.sigmaBComb, 1)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.sfb)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatStressRatio(row.ratioComb)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px]">
                        {row.okComb ? "O.K" : "N.G"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ),
    });

    // Block (2-diagram): Arm moment diagram + bending moment formulas
    blocks.push({
      id: "arm-load-calc-diagram",
      ptValue: 18,
      node: (
        <section className="pt-[18px]">
          <div className="ml-[45px]">
            {/* Arm Moment Schematic Diagram (497x233 -> 390x183 fixed aspect for exact pagination measurement) */}
            <div className="mb-[14px]">
              <img
                src="/images/arm-format-new-jil-report.png"
                alt="Arm Moment Diagram"
                width={390}
                height={183}
                className="block w-[390px] h-[183px] object-contain"
              />
            </div>

            {/* Bending Moment Formulas */}
            <div className="text-[9pt] leading-[1.6]">
              <div>
                <span className="jp">・曲げモーメント算出式(荷重</span>
                {renderTimesSign("mx-[2px]")}
                <span className="jp">荷重中心高)</span>
              </div>
              <div className="flex items-baseline">
                <span className="w-[275px] shrink-0">
                  Mw = Wa・La/2 + Wo1・L1 + Wo2・L2 + ・・・
                </span>
                <span className="jp">Mw ： 固定時曲げモーメント</span>
              </div>
              <div className="flex items-baseline">
                <span className="w-[275px] shrink-0">
                  Mp = Pa・La/2 + Po1・L1 + Po2・L2 + ・・・
                </span>
                <span className="jp">Mp ： 風時曲げモーメント</span>
              </div>
              <div className="flex items-baseline">
                <span className="w-[275px] shrink-0">
                  ME = Ea・La/2 + Eo1・L1 + Eo2・L2 + ・・・
                </span>
                <span className="jp">ME ： 地震荷重曲げモーメント</span>
              </div>

              <div className="mt-[12px] jp">・合成曲げモーメント</div>
              <div className="flex items-baseline">
                <span className="w-[275px] shrink-0">
                  MPmax = (Mw<sup>2</sup> + Mp<sup>2</sup>)<sup>0.5</sup>
                </span>
                <span className="jp">
                  MPmax ： 風荷重と固定荷重による合成曲げモーメント
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="w-[275px] shrink-0">
                  MEmax = (Mw<sup>2</sup> + ME<sup>2</sup>)<sup>0.5</sup>
                </span>
                <span className="jp">
                  MEmax ： 地震荷重と固定荷重による合成曲げモーメント
                </span>
              </div>
            </div>
          </div>
        </section>
      ),
    });
  }

  // ── 5.(3) Overhead Wire Tension Calculation (only when overhead wires exist) ──
  if (effectiveOverheadWires.length > 0) {
    const sec5OhwSubNumber = wlArmTables.length > 0 ? 3 : 2;
    const geomOhwList = Array.isArray(officialReport?.geometry?.overheadWires)
      ? officialReport.geometry.overheadWires
      : [];

    const resolveSagPercent = (wire, idx) => {
      const geom = geomOhwList[idx] || null;
      const raw =
        wire?.saggingRatio ??
        wire?.sagRatioPercent ??
        wire?.sag_ratio_percent ??
        geom?.sagRatioPercent;
      const n = Number(raw);
      return raw !== undefined && raw !== null && raw !== "" && !isNaN(n)
        ? n
        : null;
    };

    const firstSagPercent = resolveSagPercent(effectiveOverheadWires[0], 0);
    const headerSagText =
      firstSagPercent !== null ? formatSpecNum(firstSagPercent, 1) : "";

    const ohwTensionItems = effectiveOverheadWires.map((wire, wIdx) => {
      const geom = geomOhwList[wIdx] || null;
      const spanM = Number(wire?.span ?? wire?.spanLengthM ?? geom?.spanLengthM ?? 0);
      const unitWeightKgM = Number(
        wire?.weight ??
        wire?.unitWeight ??
        wire?.massPerLengthKgM ??
        geom?.massPerLengthKgM ??
        0,
      );
      const diaMm = Number(
        wire?.diameter ?? wire?.calcDia ?? wire?.diameterMm ?? geom?.diameterMm ?? 0,
      );
      const cf = Number(
        wire?.cf ?? wire?.baseWindCoefficient ?? geom?.baseWindCoefficient ?? 1.0,
      );
      const sagPercent = resolveSagPercent(wire, wIdx);
      const wNm = unitWeightKgM * GRAVITY;
      const diaM = diaMm / 1000;
      const sagM = sagPercent && spanM > 0 ? spanM * (sagPercent / 100) : 0;

      const windPerM = windPressureQ * cf * diaM;
      const pwStraight = Math.sqrt(wNm * wNm + windPerM * windPerM);
      const windPerMOblique = windPerM / Math.SQRT2;
      const pwOblique = Math.sqrt(wNm * wNm + windPerMOblique * windPerMOblique);

      const twN = sagM > 0 ? (wNm * spanM * spanM) / (8 * sagM) : null;
      const tpStraightN =
        sagM > 0 ? (pwStraight * spanM * spanM) / (8 * sagM) : null;
      const tpObliqueN =
        sagM > 0 ? (pwOblique * spanM * spanM) / (8 * sagM) : null;

      return {
        index: wIdx + 1,
        spanM,
        twN,
        tpStraightN,
        pwStraight,
        tpObliqueN,
        pwOblique,
      };
    });

    const renderOhwTensionItem = (item) => (
      <div className="ml-[48px] text-[9pt] leading-[1.55]">
        {/* ■架空線{N} S= {span} m */}
        <div>
          <span className="jp">■架空線</span>
          <span>{item.index}</span>
          <span className="ml-1.5">S= </span>
          <span className="tabular-nums">
            {item.spanM > 0 ? formatSpecNum(item.spanM, 2) : ""}
          </span>
          <span className="ml-1">m</span>
        </div>

        {/* 1). 固定時 */}
        <div className="ml-[16px]">
          <div>
            <span>1</span>
            <span className="jp">). 固定時</span>
          </div>
          <div className="ml-[26px]">
            <span>
              Tw{item.index}= w・S<sup>2</sup>/(8・D)=
            </span>
            <span className="ml-1.5 tabular-nums">
              {item.twN !== null ? toNumFixed(item.twN, 1) : ""}
            </span>
            <span className="ml-1">N</span>
          </div>
        </div>

        {/* 2). 風圧時 (直風時) */}
        <div className="ml-[16px]">
          <div>
            <span>2</span>
            <span className="jp">). 風圧時 (直風時)</span>
          </div>
          <div className="ml-[26px]">
            <div>
              <span>
                Tp{item.index}= pw・S<sup>2</sup>/(8・D)=
              </span>
              <span className="ml-1.5 tabular-nums">
                {item.tpStraightN !== null ? toNumFixed(item.tpStraightN, 1) : ""}
              </span>
              <span className="ml-1">N</span>
            </div>
            <div>
              <span className="jp">∴</span>
              <span>
                pw= {"{"}w<sup>2</sup>+(q・C・<span className="jp">φ</span>)
                <sup>2</sup>
                {"}"}
                <sup>0.5</sup> =
              </span>
              <span className="ml-1.5 tabular-nums">
                {item.pwStraight > 0 ? toNumFixed(item.pwStraight, 1) : ""}
              </span>
              <span className="ml-1">N/m</span>
            </div>
          </div>
        </div>

        {/* 3). 風圧時 (斜風時) */}
        <div className="ml-[16px]">
          <div>
            <span>3</span>
            <span className="jp">). 風圧時 (斜風時)</span>
          </div>
          <div className="ml-[26px]">
            <div>
              <span>
                Tp{item.index}&rsquo;=pw・S<sup>2</sup>/(8・D)=
              </span>
              <span className="ml-1.5 tabular-nums">
                {item.tpObliqueN !== null ? toNumFixed(item.tpObliqueN, 1) : ""}
              </span>
              <span className="ml-1">N</span>
            </div>
            <div>
              <span className="jp">∴</span>
              <span>
                pw= {"{"}w<sup>2</sup>+(q・C・<span className="jp">φ</span>/2
                <sup>0.5</sup>)<sup>2</sup>
                {"}"}
                <sup>0.5</sup>=
              </span>
              <span className="ml-1.5 tabular-nums">
                {item.pwOblique > 0 ? toNumFixed(item.pwOblique, 1) : ""}
              </span>
              <span className="ml-1">N/m</span>
            </div>
          </div>
        </div>
      </div>
    );

    ohwTensionItems.forEach((item, idx) => {
      if (idx === 0) {
        blocks.push({
          id: "ohw-tension-0",
          ptValue: 24,
          node: (
            <section className="pt-[24px]">
              {/* Sub Title: ({sec5OhwSubNumber}). 架空線張力の算出 T ( 架空線の弛度Dは、スパン Sの {sag}% と仮定する。 ) */}
              <div className="flex justify-start ml-[22px] mb-[10px] text-[9pt] leading-normal">
                <span className="page1-number shrink-0">
                  <span className="jp">(</span>
                  {sec5OhwSubNumber}
                  <span className="jp">)</span>.
                </span>
                <span className="page1-text tracking-[0.05em] ml-1">
                  <span className="jp">架空線張力の算出</span>
                  <span className="ml-3">T</span>
                  <span className="jp">
                    {" "}
                    ( 架空線の弛度Dは、スパン Sの{" "}
                    {headerSagText ? `${headerSagText} ` : ""}% と仮定する。 )
                  </span>
                </span>
              </div>

              {renderOhwTensionItem(item)}
            </section>
          ),
        });
      } else {
        blocks.push({
          id: `ohw-tension-${idx}`,
          ptValue: 16,
          node: (
            <section className="pt-[16px]">
              {renderOhwTensionItem(item)}
            </section>
          ),
        });
      }
    });
  }

  // ── 5.(4) Total of Load for each section ((4-1) ~ (4-8) + diagram) ──
  {
    const sec5TotalSubNumber =
      1 +
      (wlArmTables.length > 0 ? 1 : 0) +
      (effectiveOverheadWires.length > 0 ? 1 : 0) +
      1;

    const WIND_CASES = [
      { key: "A", label: "直風時A", angleDeg: 0 },
      { key: "B", label: "直風時B", angleDeg: 90 },
      { key: "O", label: "斜風時", angleDeg: 45 },
    ];

    const getPoleAllowableStresses = (materialName) => {
      const mat = String(materialName || "STK400").toUpperCase();
      if (mat.includes("540")) return { fb: 250, sfb: 375, sfs: 216 };
      if (mat.includes("500")) return { fb: 233, sfb: 350, sfs: 202 };
      return {
        fb: 156,
        sfb: Number(officialReport?.allowableStressNMm2 ?? 235),
        sfs: 136,
      };
    };

    const formatSecStress = (val) => {
      if (val === undefined || val === null || isNaN(Number(val))) return "";
      const n = Number(val);
      if (Math.abs(n) < 0.000001) return "0";
      if (Math.abs(n) < 0.1) return Number(n.toPrecision(3)).toString();
      if (Math.abs(n) < 10) return n.toFixed(2);
      if (Math.abs(n) < 100) return n.toFixed(1);
      return String(Math.round(n));
    };

    const formatSecRatio = (val) => {
      if (val === undefined || val === null || isNaN(Number(val))) return "";
      const n = Number(val);
      if (Math.abs(n) < 0.0000001) return "0";
      if (Math.abs(n) < 0.001) return n.toFixed(6);
      if (Math.abs(n) < 0.01) return n.toFixed(5);
      if (Math.abs(n) < 0.1) return n.toFixed(4);
      return n.toFixed(3);
    };

    // Precompute component geometries & loads for section aggregation
    const poleSegMeta = poleResults.map((p, i) => {
      const hTop = normalizeMm(p?.zHeight);
      const hBot =
        i < numPoles - 1
          ? normalizeMm(poleResults[i + 1]?.zHeight)
          : normalizeMm(poleConfig?.lowestHeight || 0);
      const segL = Math.max(0, hTop - hBot);
      const dBot = Number(p?.lowerDiameter || 0);
      const dTop = Number(p?.upperDiameter || dBot);
      let yBar = segL / 2;
      if (dBot + dTop > 0 && segL > 0) {
        yBar = (segL / 3) * ((dBot + 2 * dTop) / (dBot + dTop));
      }
      const zCentroid = hBot + yBar;
      const spec = getPoleSpecs(p);
      return {
        pole: p,
        spec,
        hTop,
        hBot,
        zCentroid,
        weightN: wlPoleRows[i]?.weightN ?? 0,
        windFront: wlPoleRows[i]?.windFront ?? 0,
        dBot,
        zMm3: Number(spec.Z || 0),
        ipMm4: Number(spec.I || 0) * 2,
        material: spec.material,
      };
    });

    const doMeta = effectiveDirectObjects.map((d, i) => ({
      zMm: normalizeMm(d?.zHeight),
      angleDeg: Number(d?.angle ?? d?.fixedAngleDeg ?? 0),
      weightN: wlDoRows[i]?.weightN ?? 0,
      windFront: wlDoRows[i]?.windFront ?? 0,
      windSide: wlDoRows[i]?.windSide ?? 0,
    }));

    const geomArmList = Array.isArray(officialReport?.geometry?.arms)
      ? officialReport.geometry.arms
      : [];
    const armMeta = effectiveArms.map((a, i) => {
      const geom = geomArmList[i] || null;
      const tbl = wlArmTables[i];
      const angleDeg = Number(a?.angle ?? a?.fixedAngleDeg ?? geom?.fixedAngleDeg ?? 0);
      const zMm = normalizeMm(a?.zHeight ?? a?.height ?? geom?.installationHeightM ?? 0);
      const items = tbl?.rows || [];
      return {
        zMm,
        angleDeg,
        totalFl: tbl?.totalFl ?? 0,
        totalMfl: tbl?.totalMfl ?? 0,
        totalMwl: tbl?.totalMwl ?? 0,
        items,
      };
    });

    const geomOhwList = Array.isArray(officialReport?.geometry?.overheadWires)
      ? officialReport.geometry.overheadWires
      : [];
    const ohwMeta = effectiveOverheadWires.map((w, i) => {
      const geom = geomOhwList[i] || null;
      const spanM = Number(w?.span ?? w?.spanLengthM ?? geom?.spanLengthM ?? 0);
      const unitWeightKgM = Number(
        w?.weight ?? w?.unitWeight ?? w?.massPerLengthKgM ?? geom?.massPerLengthKgM ?? 0,
      );
      const diaMm = Number(
        w?.diameter ?? w?.calcDia ?? w?.diameterMm ?? geom?.diameterMm ?? 0,
      );
      const cf = Number(
        w?.cf ?? w?.baseWindCoefficient ?? geom?.baseWindCoefficient ?? 1.0,
      );
      const sagRaw =
        w?.saggingRatio ?? w?.sagRatioPercent ?? w?.sag_ratio_percent ?? geom?.sagRatioPercent;
      const sagPercent = Number(sagRaw || 0);
      const wNm = unitWeightKgM * GRAVITY;
      const diaM = diaMm / 1000;
      const sagM = sagPercent > 0 && spanM > 0 ? spanM * (sagPercent / 100) : 0;
      const windPerM = windPressureQ * cf * diaM;
      const pwStraight = Math.sqrt(wNm * wNm + windPerM * windPerM);
      const pwOblique = Math.sqrt(
        wNm * wNm + (windPerM / Math.SQRT2) * (windPerM / Math.SQRT2),
      );

      return {
        zMm: normalizeMm(w?.zHeight ?? w?.Z ?? geom?.elevationM ?? 0),
        angleDeg: Number(w?.angle ?? w?.fixedAngleDeg ?? geom?.fixedAngleDeg ?? 0),
        weightN: wlOhwRows[i]?.weightN ?? 0,
        windFront: wlOhwRows[i]?.windFront ?? 0,
        twN: sagM > 0 ? (wNm * spanM * spanM) / (8 * sagM) : 0,
        tpStraightN: sagM > 0 ? (pwStraight * spanM * spanM) / (8 * sagM) : 0,
        tpObliqueN: sagM > 0 ? (pwOblique * spanM * spanM) / (8 * sagM) : 0,
      };
    });

    const sectionIndices = Array.from({ length: numPoles }, (_, idx) => idx);

    // (4-1) Fixload rows (independent of wind direction)
    const secFixloadRows = sectionIndices.map((sIdx) => {
      const X = xValues[sIdx];
      const wpp = poleSegMeta.reduce(
        (sum, pm, i) => (i <= sIdx && pm.hTop > X ? sum + pm.weightN : sum),
        0,
      );
      const wpd = doMeta.reduce((sum, dm) => (dm.zMm > X ? sum + dm.weightN : sum), 0);
      const wpa = armMeta.reduce(
        (sum, am) => (am.zMm > X ? sum + am.totalFl : sum),
        0,
      );
      const wpw = ohwMeta.reduce(
        (sum, om) => (om.zMm > X ? sum + om.weightN : sum),
        0,
      );
      return {
        X,
        wpp,
        wpd,
        wpa,
        wpw,
        totalWp: wpp + wpd + wpa + wpw,
      };
    });

    // Compute per-wind-case metrics for (4-2) through (4-8)
    const windCaseData = WIND_CASES.map((wc) => {
      const windRad = (wc.angleDeg * Math.PI) / 180;
      const isOblique = wc.key === "O";

      const rows = sectionIndices.map((sIdx) => {
        const X = xValues[sIdx];
        const segAtX = poleSegMeta[sIdx] || poleSegMeta[poleSegMeta.length - 1] || {};
        const { fb, sfb, sfs } = getPoleAllowableStresses(segAtX.material);
        const zMm3 = segAtX.zMm3 || 0;
        const dMm = segAtX.dBot || 0;
        const ipMm4 = segAtX.ipMm4 || 0;

        // Pole wind load & moment
        let ppp = 0;
        let mpp = 0;
        poleSegMeta.forEach((pm, i) => {
          if (i <= sIdx && pm.hTop > X) {
            ppp += pm.weightN > 0 || pm.windFront > 0 ? pm.windFront : 0;
            const lc = Math.max(0, pm.zCentroid - X);
            mpp += pm.windFront * lc;
          }
        });

        // Direct Object wind load & moment
        let ppd = 0;
        let mpd = 0;
        doMeta.forEach((dm) => {
          if (dm.zMm > X) {
            const delta = ((wc.angleDeg - dm.angleDeg) * Math.PI) / 180;
            const p =
              Math.abs(Math.cos(delta)) * dm.windFront +
              Math.abs(Math.sin(delta)) * dm.windSide;
            ppd += p;
            mpd += p * (dm.zMm - X);
          }
        });

        // Arm Part wind load, moment, fixload moment & torque
        let ppa = 0;
        let mpa = 0;
        let mflX = 0;
        let mflY = 0;
        let torqueSigned = 0;
        armMeta.forEach((am) => {
          if (am.zMm > X) {
            const armRad = (am.angleDeg * Math.PI) / 180;
            const delta = ((wc.angleDeg - am.angleDeg) * Math.PI) / 180;
            const cosAbs = Math.abs(Math.cos(delta));
            const sinAbs = Math.abs(Math.sin(delta));
            let armP = 0;
            am.items.forEach((it) => {
              armP += cosAbs * (it.windFront || 0) + sinAbs * (it.windSide || 0);
            });
            ppa += armP;
            mpa += armP * (am.zMm - X);
            mflX += am.totalMfl * Math.cos(armRad);
            mflY += am.totalMfl * Math.sin(armRad);
            torqueSigned += am.totalMwl * Math.cos(delta);
          }
        });

        // OHW wind load, tension & tension moment
        let ppw = 0;
        let mpw = 0;
        let tensionX = 0;
        let tensionY = 0;
        let mtpX = 0;
        let mtpY = 0;
        ohwMeta.forEach((om) => {
          if (om.zMm > X) {
            const wireRad = (om.angleDeg * Math.PI) / 180;
            const delta = ((wc.angleDeg - om.angleDeg) * Math.PI) / 180;
            const p = Math.abs(Math.cos(delta)) * om.windFront;
            ppw += p;
            mpw += p * (om.zMm - X);

            const tVal = isOblique ? om.tpObliqueN : om.tpStraightN;
            tensionX += tVal * Math.cos(wireRad);
            tensionY += tVal * Math.sin(wireRad);
            mtpX += tVal * (om.zMm - X) * Math.cos(wireRad);
            mtpY += tVal * (om.zMm - X) * Math.sin(wireRad);
          }
        });

        const totalPp = ppp + ppd + ppa + ppw;
        const sigmaT = Math.abs(
          tensionX * Math.cos(windRad) + tensionY * Math.sin(windRad),
        );
        const totalRp = totalPp + sigmaT;

        // Horizontal Load X/Y decomposition (直風時A -> -Y, 直風時B -> +X, 斜風時 -> +X/+Y at 45°)
        const sigmaPpx =
          wc.key === "A"
            ? 0
            : wc.key === "B"
              ? totalPp
              : totalPp / Math.SQRT2;
        const sigmaPpy =
          wc.key === "A"
            ? -totalPp
            : wc.key === "B"
              ? 0
              : totalPp / Math.SQRT2;
        const sigmaTx = tensionX;
        const sigmaTy = tensionY;
        const sigmaPx = sigmaPpx + sigmaTx;
        const sigmaPy = sigmaPpy + sigmaTy;
        const horizRp = Math.sqrt(sigmaPx * sigmaPx + sigmaPy * sigmaPy);

        const sigmaMfl = Math.abs(
          mflX * Math.cos(windRad) + mflY * Math.sin(windRad),
        );
        const sigmaBFix = zMm3 > 0 ? sigmaMfl / zMm3 : 0;
        const ratioFix = fb > 0 ? sigmaBFix / fb : 0;

        const totalMp = mpp + mpd + mpa + mpw;
        const sigmaMtp = Math.abs(
          mtpX * Math.cos(windRad) + mtpY * Math.sin(windRad),
        );
        const combinedMpMax = sigmaMfl + totalMp + sigmaMtp;

        const sigmaBComb = zMm3 > 0 ? combinedMpMax / zMm3 : 0;
        const ratioComb = sfb > 0 ? sigmaBComb / sfb : 0;

        const torqueMoment = Math.abs(torqueSigned);
        const tau = ipMm4 > 0 ? (torqueMoment * (dMm / 2)) / ipMm4 : 0;
        const ratioTau = sfs > 0 ? tau / sfs : 0;

        const tauMax =
          Math.sqrt(sigmaBComb * sigmaBComb + 4 * tau * tau) / 2;
        const sigmaMax = sigmaBComb / 2 + tauMax;
        const ratioCombinedShear = sfb > 0 ? sigmaMax / sfb : 0;

        return {
          X,
          ppp,
          ppd,
          ppa,
          ppw,
          totalPp,
          sigmaT,
          totalRp,
          sigmaPpx,
          sigmaPpy,
          sigmaTx,
          sigmaTy,
          sigmaPx,
          sigmaPy,
          horizRp,
          sigmaMfl,
          zMm3,
          sigmaBFix,
          fb,
          ratioFix,
          okFix: ratioFix <= 1.0,
          mpp,
          mpd,
          mpa,
          mpw,
          totalMp,
          sigmaMtp,
          combinedMpMax,
          sigmaBComb,
          sfb,
          ratioComb,
          okComb: ratioComb <= 1.0,
          torqueMoment,
          dMm,
          ipMm4,
          tau,
          sfs,
          ratioTau,
          okTau: ratioTau <= 1.0,
          tauMax,
          sigmaMax,
          ratioCombinedShear,
          okCombinedShear: ratioCombinedShear <= 1.0,
        };
      });

      return { ...wc, rows };
    });

    const renderSecSubHeader = (subCode, title, widthClass) => (
      <div className="ml-[33px] w-[calc(100%-33px)]">
        <div
          className={`flex items-baseline gap-3 ${widthClass} mb-[2px] text-[9pt] leading-normal`}
        >
          <div className="min-w-[40%] shrink-0">
            <span className="jp">(</span>
            <span>
              {sec5TotalSubNumber}-{subCode}
            </span>
            <span className="jp">). </span>
            <span>{title}</span>
          </div>
          <div className="tracking-[0.05em] shrink-0">
            <span>X</span>
            <span className="jp">:固定面からの高さ</span>
          </div>
        </div>
      </div>
    );

    // Block (4-1): Heading ({N}). Total of Load for each section + Fixload table
    blocks.push({
      id: "total-load-4-1",
      ptValue: 24,
      node: (
        <section className="pt-[24px]">
          <div className="flex justify-start ml-[22px] mb-[4px]">
            <span className="page1-number">
              <span className="jp">(</span>
              {sec5TotalSubNumber}
              <span className="jp">)</span>.
            </span>
            <span className="page1-text tracking-[0.05em] ml-1">
              Total of Load for each section
            </span>
          </div>

          <div className="flex flex-col">
            {renderSecSubHeader(1, "Fixload", hasOhw ? "w-[82%]" : "w-[70%]")}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table
                className={`${hasOhw ? "w-[82%]" : "w-[70%]"} table-fixed border border-black border-collapse text-[9pt] leading-tight`}
              >
                <thead>
                  <tr className="bg-white">
                    <th
                      className={`${hasOhw ? "w-[14%]" : "w-[17%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[15%]" : "w-[18%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Pole</div>
                      <div>Wpp (N)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[16%]" : "w-[19%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Direct Obj</div>
                      <div>Wpd (N)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[15%]" : "w-[18%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Arm Part</div>
                      <div>Wpa (N)</div>
                    </th>
                    {hasOhw && (
                      <th className="w-[15%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div>OHW</div>
                        <div>Wpw (N)</div>
                      </th>
                    )}
                    <th
                      className={`${hasOhw ? "w-[25%]" : "w-[28%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>ΣFixload Total</div>
                      <div>ΣWp (N)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {secFixloadRows.map((row, rIdx) => (
                    <tr key={rIdx} className="h-[23px]">
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {row.X}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.wpp)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.wpd)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.wpa)}
                      </td>
                      {hasOhw && (
                        <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                          {formatWindLoadNum(row.wpw)}
                        </td>
                      )}
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.totalWp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div
                className={`${hasOhw ? "w-[82%]" : "w-[70%]"} text-right text-[8.5pt] mt-[2px]`}
              >
                {hasOhw ? "ΣWp = Wpp+Wpd+Wpa+Wpc" : "ΣWp = Wpp+Wpd+Wpa"}
              </div>
            </div>
          </div>
        </section>
      ),
    });

    // Block (4-2): Windload (FULL WIDTH as requested)
    blocks.push({
      id: "total-load-4-2",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderSecSubHeader(2, "Windload", "w-full")}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-full table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[14%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[16%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Pole</div>
                      <div>Ppp (N)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[17%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Direct Obj</div>
                      <div>Ppd (N)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[16%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Arm Part</div>
                      <div>Ppa (N)</div>
                    </th>
                    {hasOhw && (
                      <th className="w-[12.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div>OHW</div>
                        <div>Ppw (N)</div>
                      </th>
                    )}
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[18%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Σtotal WL</div>
                      <div>ΣPp (N)</div>
                    </th>
                    {hasOhw && (
                      <th className="w-[12.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div>Tension</div>
                        <div>ΣT (N)</div>
                      </th>
                    )}
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[19%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>※Resultan</div>
                      <div>ΣRP (N)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {windCaseData.map((wc) => (
                    <React.Fragment key={wc.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={hasOhw ? 8 : 6}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {wc.label}
                        </td>
                      </tr>
                      {wc.rows.map((row, rIdx) => (
                        <tr key={`${wc.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.ppp)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.ppd)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.ppa)}
                          </td>
                          {hasOhw && (
                            <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                              {formatWindLoadNum(row.ppw)}
                            </td>
                          )}
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.totalPp)}
                          </td>
                          {hasOhw && (
                            <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                              {formatWindLoadNum(row.sigmaT)}
                            </td>
                          )}
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.totalRp)}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              <div className="w-full text-right text-[8.5pt] mt-[2px] leading-snug">
                <div>{hasOhw ? "ΣPp = Ppp+Ppd+Ppa+Ppc" : "ΣPp = Ppp+Ppd+Ppa"}</div>
                {hasOhw && <div>ΣRP = ΣPp+ΣT</div>}
              </div>
            </div>
          </div>
        </section>
      ),
    });

    // Block (4-3): Horizontal Load (same w-full styling as Windload)
    blocks.push({
      id: "total-load-4-3-horizontal",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderSecSubHeader(3, "Horizontal Load", "w-full")}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-full table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[14%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[17%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">風荷重</div>
                      <div>ΣPpx (N)</div>
                      <div className="jp">X-軸</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[17%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">風荷重</div>
                      <div>ΣPpy (N)</div>
                      <div className="jp">Y-軸</div>
                    </th>
                    {hasOhw && (
                      <th className="w-[12.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div className="jp">架空線張力</div>
                        <div>ΣTx(N)</div>
                        <div className="jp">X-軸</div>
                      </th>
                    )}
                    {hasOhw && (
                      <th className="w-[12.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div className="jp">架空線張力</div>
                        <div>ΣTy(N)</div>
                        <div className="jp">Y-軸</div>
                      </th>
                    )}
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[17%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">水平荷重</div>
                      <div>ΣPx(N)</div>
                      <div className="jp">X-軸</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[17%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">水平荷重</div>
                      <div>ΣPy(N)</div>
                      <div className="jp">Y-軸</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[12.5%]" : "w-[18%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>※Resultan</div>
                      <div>ΣRP (N)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {windCaseData.map((wc) => (
                    <React.Fragment key={wc.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={hasOhw ? 8 : 6}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {wc.label}
                        </td>
                      </tr>
                      {wc.rows.map((row, rIdx) => (
                        <tr key={`${wc.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.sigmaPpx)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.sigmaPpy)}
                          </td>
                          {hasOhw && (
                            <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                              {formatWindLoadNum(row.sigmaTx)}
                            </td>
                          )}
                          {hasOhw && (
                            <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                              {formatWindLoadNum(row.sigmaTy)}
                            </td>
                          )}
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.sigmaPx)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.sigmaPy)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.horizRp)}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              <div className="w-full text-right text-[8.5pt] mt-[2px] leading-snug">
                <div>{hasOhw ? "ΣPx = ΣPpx+ΣTx" : "ΣPx = ΣPpx"}</div>
                <div>{hasOhw ? "ΣPy = ΣPpy+ΣTy" : "ΣPy = ΣPpy"}</div>
                <div>
                  ΣRP = (ΣPx<sup>2</sup>+ΣPy<sup>2</sup>)<sup>0.5</sup>
                </div>
              </div>
            </div>
          </div>
        </section>
      ),
    });

    // Block (4-4): Calculation of Stress due to Moment Fixload
    blocks.push({
      id: "total-load-4-3",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderSecSubHeader(
              4,
              "Calculation of Stress due to Moment Fixload",
              "w-[86%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[86%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[15%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th className="w-[23%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Fixload Moment</div>
                      <div>ΣMFl (N・mm)</div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Z</div>
                      <div>
                        (cm<sup>3</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>σb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>fb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px]">
                      σb/fb
                    </th>
                    <th className="w-[10%] border border-black text-center align-middle font-normal py-[4px] jp">
                      判定
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {windCaseData.map((wc) => (
                    <React.Fragment key={wc.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={7}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {wc.label}
                        </td>
                      </tr>
                      {wc.rows.map((row, rIdx) => (
                        <tr key={`${wc.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.sigmaMfl)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.zMm3)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecStress(row.sigmaBFix)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.fb)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecRatio(row.ratioFix)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px]">
                            {row.okFix ? "O.K" : "N.G"}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ),
    });

    // Block (4-4): Calculation of bending moment due to Windload
    blocks.push({
      id: "total-load-4-4",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderSecSubHeader(
              5,
              "Calculation of bending moment due to Windload",
              hasOhw ? "w-[90%]" : "w-[78%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table
                className={`${hasOhw ? "w-[90%]" : "w-[78%]"} table-fixed border border-black border-collapse text-[9pt] leading-tight`}
              >
                <thead>
                  <tr className="bg-white">
                    <th
                      className={`${hasOhw ? "w-[14%]" : "w-[16%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[17%]" : "w-[20%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Pole</div>
                      <div>Mpp (N・mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[17%]" : "w-[20%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Direct Obj</div>
                      <div>Mpd (N・mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[17%]" : "w-[20%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Arm Part</div>
                      <div>Mpa (N・mm)</div>
                    </th>
                    {hasOhw && (
                      <th className="w-[16%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div>OHW</div>
                        <div>Mpw (N・mm)</div>
                      </th>
                    )}
                    <th
                      className={`${hasOhw ? "w-[19%]" : "w-[24%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>※Total Moment</div>
                      <div>ΣMp (N・mm)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {windCaseData.map((wc) => (
                    <React.Fragment key={wc.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={hasOhw ? 6 : 5}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {wc.label}
                        </td>
                      </tr>
                      {wc.rows.map((row, rIdx) => (
                        <tr key={`${wc.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.mpp)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.mpd)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.mpa)}
                          </td>
                          {hasOhw && (
                            <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                              {formatMomentInt(row.mpw)}
                            </td>
                          )}
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.totalMp)}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              <div
                className={`${hasOhw ? "w-[90%]" : "w-[78%]"} text-right text-[8.5pt] mt-[2px]`}
              >
                {hasOhw ? "ΣMp = Mpp+Mpd+Mpa+Mpw" : "ΣMp = Mpp+Mpd+Mpa"}
              </div>
            </div>
          </div>
        </section>
      ),
    });

    // Block (4-4 diagram): Bending moment diagram + formula beside it (360x267 -> 288x214 fixed aspect)
    blocks.push({
      id: "total-load-4-4-diagram",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="w-full flex items-center justify-end gap-0">
            <img
              src="/images/armmoment-format-new-jil-report.png"
              alt="Bending Moment Diagram"
              width={288}
              height={214}
              className="block w-[288px] h-[214px] object-contain shrink-0"
            />
            <div className="text-[9pt] leading-[1.6] shrink-0">
              <div className="whitespace-nowrap">
                <span className="jp">・曲げモーメント算出式(荷重</span>
                {renderTimesSign("mx-[2px]")}
                <span className="jp">荷重中心高)</span>
              </div>
              <div className="grid grid-cols-[auto_auto] gap-x-[4px] ml-[2px]">
                <span className="whitespace-nowrap">
                  {"Ma = Pa1・H'+Pa2・L1+Pa3・L2・・"}
                </span>
                <span className="jp whitespace-nowrap">
                  (装柱物の曲げモーメント)
                </span>
                <span className="whitespace-nowrap">
                  {"Mp = Pp・h (h = H'/2)"}
                </span>
                <span className="jp whitespace-nowrap">
                  (支柱の曲げモーメント)
                </span>
              </div>
            </div>
          </div>
        </section>
      ),
    });

    // Block (4-5): Calculation of Combined Bending Moment
    blocks.push({
      id: "total-load-4-5",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderSecSubHeader(
              6,
              "Calculation of Combined Bending Moment",
              hasOhw ? "w-[90%]" : "w-[74%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table
                className={`${hasOhw ? "w-[90%]" : "w-[74%]"} table-fixed border border-black border-collapse text-[9pt] leading-tight`}
              >
                <thead>
                  <tr className="bg-white">
                    <th
                      className={`${hasOhw ? "w-[14%]" : "w-[18%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[21%]" : "w-[26%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Fixload Moment</div>
                      <div>ΣMFl (N・mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[22%]" : "w-[28%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Windload Moment</div>
                      <div>ΣMp (N・mm)</div>
                    </th>
                    {hasOhw && (
                      <th className="w-[21%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div>Tension Moment</div>
                        <div>ΣMTp (N・mm)</div>
                      </th>
                    )}
                    <th
                      className={`${hasOhw ? "w-[22%]" : "w-[28%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>※Combined Moment</div>
                      <div>ΣMpmax (N・mm)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {windCaseData.map((wc) => (
                    <React.Fragment key={wc.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={hasOhw ? 5 : 4}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {wc.label}
                        </td>
                      </tr>
                      {wc.rows.map((row, rIdx) => (
                        <tr key={`${wc.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.sigmaMfl)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.totalMp)}
                          </td>
                          {hasOhw && (
                            <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                              {formatMomentInt(row.sigmaMtp)}
                            </td>
                          )}
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.combinedMpMax)}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              <div
                className={`${hasOhw ? "w-[90%]" : "w-[74%]"} text-right text-[8.5pt] mt-[2px]`}
              >
                {hasOhw ? "ΣMpmax = MFl+Mp+MTp" : "ΣMpmax = MFl+Mp"}
              </div>
            </div>
          </div>
        </section>
      ),
    });

    // Block (4-6): Stress Calculation of Combined Bending Moment
    blocks.push({
      id: "total-load-4-6",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderSecSubHeader(
              7,
              "Stress Calculation of Combined Bending Moment",
              "w-[88%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[88%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[15%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th className="w-[21%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>ΣMpmax</div>
                      <div>(N・mm)</div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Z</div>
                      <div>
                        (cm<sup>3</sup>)
                      </div>
                    </th>
                    <th className="w-[15%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>σb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>sfb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px]">
                      σb/sfb
                    </th>
                    <th className="w-[10%] border border-black text-center align-middle font-normal py-[4px] jp">
                      判定
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {windCaseData.map((wc) => (
                    <React.Fragment key={wc.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={7}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {wc.label}
                        </td>
                      </tr>
                      {wc.rows.map((row, rIdx) => (
                        <tr key={`${wc.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.combinedMpMax)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.zMm3)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecStress(row.sigmaBComb)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.sfb)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecRatio(row.ratioComb)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px]">
                            {row.okComb ? "O.K" : "N.G"}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ),
    });

    // Block (4-7): Examination of torsional shear stress Due to windload
    blocks.push({
      id: "total-load-4-7",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderSecSubHeader(
              8,
              "Examination of torsional shear stress Due to windload",
              "w-[94%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[94%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th className="w-[19%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Torque Moment</div>
                      <div>ΣMTqP (N・mm)</div>
                    </th>
                    <th className="w-[9%] border border-black text-center align-middle font-normal py-[4px]">
                      D(mm)
                    </th>
                    <th className="w-[15%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Ip</div>
                      <div>
                        (mm<sup>4</sup>)
                      </div>
                    </th>
                    <th className="w-[12%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>τ</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[11%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>sfs</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[12%] border border-black text-center align-middle font-normal py-[4px]">
                      σb/sfs
                    </th>
                    <th className="w-[9%] border border-black text-center align-middle font-normal py-[4px] jp">
                      判定
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {windCaseData.map((wc) => (
                    <React.Fragment key={wc.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={8}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {wc.label}
                        </td>
                      </tr>
                      {wc.rows.map((row, rIdx) => (
                        <tr key={`${wc.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.torqueMoment)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSpecNum(row.dMm, 1)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.ipMm4)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecStress(row.tau)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.sfs)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecRatio(row.ratioTau)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px]">
                            {row.okTau ? "O.K" : "N.G"}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              <div className="w-[94%] text-right text-[8.5pt] mt-[2px]">
                <span className="jp">Ip:極断面二次モーメント(cm</span>
                <sup>4</sup>
                <span className="jp">)</span>
              </div>
            </div>
          </div>
        </section>
      ),
    });

    // Block (4-8): Examination of combined shear stress Due to windload
    blocks.push({
      id: "total-load-4-8",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderSecSubHeader(
              9,
              "Examination of combined shear stress Due to windload",
              "w-[94%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[94%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[14%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>σb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>τ</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>τmax</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>σmax</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[12%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>sfb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px]">
                      σb/sfb
                    </th>
                    <th className="w-[9%] border border-black text-center align-middle font-normal py-[4px] jp">
                      判定
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {windCaseData.map((wc) => (
                    <React.Fragment key={wc.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={8}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {wc.label}
                        </td>
                      </tr>
                      {wc.rows.map((row, rIdx) => (
                        <tr key={`${wc.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecStress(row.sigmaBComb)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecStress(row.tau)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecStress(row.tauMax)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecStress(row.sigmaMax)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.sfb)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSecRatio(row.ratioCombinedShear)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px]">
                            {row.okCombinedShear ? "O.K" : "N.G"}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              <div className="w-[94%] text-right text-[8.5pt] mt-[2px] leading-snug">
                <div>
                  τmax = (cσb<sup>2</sup>+4・τ<sup>2</sup>)<sup>0.5</sup>/2
                </div>
                <div>σmax = cσb/2+τmax</div>
              </div>
            </div>
          </div>
        </section>
      ),
    });
  }

  // ── 6. Section 6. 地震荷重算出 — (1). 荷重算出 ──
  const eqAccel =
    _condition?.horizontalAcceleration !== undefined &&
    _condition?.horizontalAcceleration !== null &&
    _condition?.horizontalAcceleration !== "" &&
    !isNaN(Number(_condition.horizontalAcceleration))
      ? Number(_condition.horizontalAcceleration)
      : 4.71;
  const eqResponseRatio =
    _condition?.responseRatio !== undefined &&
    _condition?.responseRatio !== null &&
    _condition?.responseRatio !== "" &&
    !isNaN(Number(_condition.responseRatio))
      ? Number(_condition.responseRatio)
      : 1.0;

  const formatEqMass = (val) => {
    if (val === undefined || val === null || val === "" || isNaN(Number(val)))
      return "";
    const n = Number(val);
    if (Math.abs(n) < 0.0001) return "0";
    if (Math.abs(n) < 10) return n.toFixed(2);
    if (Math.abs(n) < 100) return n.toFixed(1);
    return String(Math.round(n));
  };

  const eqPoleRows = wlPoleRows.map((row) => {
    const massKg = Number(row.weightN || 0) / GRAVITY;
    const eqLoadN = massKg * eqAccel * eqResponseRatio;
    return {
      name: row.name,
      qty: row.qty,
      massKg,
      eqLoadN,
    };
  });

  const eqDoRows = wlDoRows.map((row) => {
    const massKg = Number(row.weightN || 0) / GRAVITY;
    const eqLoadN = massKg * eqAccel * eqResponseRatio;
    return {
      name: row.name,
      qty: row.qty,
      massKg,
      eqLoadN,
    };
  });

  const eqArmTables = wlArmTables.map((armTbl) => {
    const rows = armTbl.rows.map((row) => {
      const massKg = Number(row.weightN || 0) / GRAVITY;
      const eqLoadN = massKg * eqAccel * eqResponseRatio;
      const mEl = eqLoadN * Number(row.hDistMm || 0);
      return {
        name: row.name,
        qty: row.qty,
        massKg,
        eqLoadN,
        hDistMm: row.hDistMm,
        mEl,
      };
    });
    const totalEl = rows.reduce((sum, r) => sum + (Number(r.eqLoadN) || 0), 0);
    const totalMel = rows.reduce((sum, r) => sum + (Number(r.mEl) || 0), 0);
    const totalMfl = Number(armTbl.totalMfl || 0);
    const resultantEqMoment = Math.sqrt(
      totalMfl * totalMfl + totalMel * totalMel,
    );
    return {
      title: armTbl.title,
      armName: armTbl.armName,
      material: armTbl.material,
      sectionModulusMm3: Number(armTbl.sectionModulusMm3 || 0),
      rows,
      totalEl,
      totalMel,
      totalMfl,
      resultantEqMoment,
    };
  });

  const eqOhwRows = wlOhwRows.map((row) => {
    const massKg = Number(row.weightN || 0) / GRAVITY;
    const eqLoadN = massKg * eqAccel * eqResponseRatio;
    return {
      name: row.name,
      massKg,
      eqLoadN,
    };
  });

  const renderEqBasicTable = (subIdx, title, rows) => (
    <div className="flex flex-col">
      <div className="ml-[33px] mb-[2px] text-[9pt] leading-normal">
        <span className="jp">(</span>
        <span>1-{subIdx}</span>
        <span className="jp">). </span>
        <span>{title}</span>
      </div>

      <div className="ml-[33px] w-[calc(100%-33px)]">
        <table className="w-[71.1%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
          <thead>
            <tr className="bg-white">
              <th className="w-[8.23%] border border-black text-center align-middle font-normal py-[4px]">
                No.
              </th>
              <th className="w-[27.22%] border border-black text-center align-middle font-normal py-[4px] jp">
                品名
              </th>
              <th className="w-[8.86%] border border-black text-center align-middle font-normal py-[4px] jp">
                個数
              </th>
              <th className="w-[13.29%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">質量</div>
                <div>M(kg)</div>
              </th>
              <th className="w-[15.19%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">水平加速度</div>
                <div>
                  (m/s<sup>2</sup>)
                </div>
              </th>
              <th className="w-[13.92%] border border-black text-center align-middle font-normal py-[4px] jp">
                応答倍率
              </th>
              <th className="w-[13.29%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">地震荷重</div>
                <div>EL(N)</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="h-[23px]">
                <td className="border border-black text-center align-middle py-[2px]">
                  {rIdx + 1}
                </td>
                <td className="border border-black text-left px-2 align-middle py-[2px] break-words">
                  <span className="jp">{row.name}</span>
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {row.qty}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatEqMass(row.massKg)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {toNumFixed(eqAccel, 2)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {toNumFixed(eqResponseRatio, 2)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.eqLoadN)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderEqArmTable = (subIdx, armTbl) => (
    <div className="flex flex-col">
      <div className="ml-[33px] mb-[2px] text-[9pt] leading-normal">
        <span className="jp">(</span>
        <span>1-{subIdx}</span>
        <span className="jp">). </span>
        <span>{armTbl.title}</span>
      </div>

      <div className="ml-[33px] w-[calc(100%-33px)]">
        <table className="w-[90%] table-fixed border-collapse text-[9pt] leading-tight">
          <thead>
            <tr className="bg-white">
              <th className="w-[6.5%] border border-black text-center align-middle font-normal py-[4px]">
                No.
              </th>
              <th className="w-[21.5%] border border-black text-center align-middle font-normal py-[4px] jp">
                品名
              </th>
              <th className="w-[7%] border border-black text-center align-middle font-normal py-[4px] jp">
                個数
              </th>
              <th className="w-[10.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">質量</div>
                <div>M(kg)</div>
              </th>
              <th className="w-[12%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">水平加速度</div>
                <div>
                  (m/s<sup>2</sup>)
                </div>
              </th>
              <th className="w-[11%] border border-black text-center align-middle font-normal py-[4px] jp">
                応答倍率
              </th>
              <th className="w-[10.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">地震荷重</div>
                <div>EL(N)</div>
              </th>
              <th className="w-[10%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div>H-dist</div>
                <div>(mm)</div>
              </th>
              <th className="w-[11%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div>M EL</div>
                <div>(N・mm)</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {armTbl.rows.map((row, rIdx) => (
              <tr key={rIdx} className="h-[23px]">
                <td className="border border-black text-center align-middle py-[2px]">
                  {rIdx + 1}
                </td>
                <td className="border border-black text-left px-2 align-middle py-[2px] break-words">
                  <span className="jp">{row.name}</span>
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {row.qty}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatEqMass(row.massKg)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {toNumFixed(eqAccel, 2)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {toNumFixed(eqResponseRatio, 2)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.eqLoadN)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatMomentInt(row.hDistMm)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatMomentInt(row.mEl)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="h-[23px]">
              <td colSpan={8} className="text-right pr-2 align-middle py-[2px]">
                Moment Total
              </td>
              <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                {formatMomentInt(armTbl.totalMel)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );

  const renderEqOhwTable = (subIdx, rows) => (
    <div className="flex flex-col">
      <div className="ml-[33px] mb-[2px] text-[9pt] leading-normal">
        <span className="jp">(</span>
        <span>1-{subIdx}</span>
        <span className="jp">). </span>
        <span>Overhead Wire</span>
      </div>

      <div className="ml-[33px] w-[calc(100%-33px)]">
        <table className="w-[64.8%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
          <thead>
            <tr className="bg-white">
              <th className="w-[9.03%] border border-black text-center align-middle font-normal py-[4px]">
                No.
              </th>
              <th className="w-[29.86%] border border-black text-center align-middle font-normal py-[4px] jp">
                品名
              </th>
              <th className="w-[14.58%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">質量</div>
                <div>M(kg)</div>
              </th>
              <th className="w-[16.67%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">水平加速度</div>
                <div>
                  (m/s<sup>2</sup>)
                </div>
              </th>
              <th className="w-[15.28%] border border-black text-center align-middle font-normal py-[4px] jp">
                応答倍率
              </th>
              <th className="w-[14.58%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                <div className="jp">地震荷重</div>
                <div>EL(N)</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx} className="h-[23px]">
                <td className="border border-black text-center align-middle py-[2px]">
                  {rIdx + 1}
                </td>
                <td className="border border-black text-left px-2 align-middle py-[2px] break-words">
                  <span className="jp">{row.name}</span>
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatEqMass(row.massKg)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {toNumFixed(eqAccel, 2)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {toNumFixed(eqResponseRatio, 2)}
                </td>
                <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                  {formatWindLoadNum(row.eqLoadN)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const eqLoadTables = [];
  eqLoadTables.push({
    key: "pole",
    render: (subIdx) => renderEqBasicTable(subIdx, "Pole", eqPoleRows),
  });
  if (eqDoRows.length > 0) {
    eqLoadTables.push({
      key: "do",
      render: (subIdx) => renderEqBasicTable(subIdx, "Direct Object", eqDoRows),
    });
  }
  eqArmTables.forEach((armTbl, aIdx) => {
    eqLoadTables.push({
      key: `arm-${aIdx + 1}`,
      render: (subIdx) => renderEqArmTable(subIdx, armTbl),
    });
  });
  if (eqOhwRows.length > 0) {
    eqLoadTables.push({
      key: "ohw",
      render: (subIdx) => renderEqOhwTable(subIdx, eqOhwRows),
    });
  }

  // Push each Section 6 sub-table as its own pagination block (heading attached to first table)
  eqLoadTables.forEach((tbl, idx) => {
    if (idx === 0) {
      blocks.push({
        id: "eq-load-table-0",
        ptValue: 40,
        node: (
          <section className="pt-[40px]">
            {/* Main Title: 6. 地震荷重算出 */}
            <h2 className="page1-title mb-[2px]">
              <span className="page1-number">6.</span>
              <span className="page1-text tracking-[0.05em] jp">
                地震荷重算出
              </span>
            </h2>

            {/* Sub Title: (1). 荷重算出 */}
            <div className="flex justify-start ml-[22px] mb-[4px]">
              <span className="page1-number">
                <span className="jp">(</span>1<span className="jp">)</span>.
              </span>
              <span className="page1-text tracking-[0.05em] jp ml-1">
                荷重算出
              </span>
            </div>

            {tbl.render(1)}
          </section>
        ),
      });
    } else {
      blocks.push({
        id: `eq-load-table-${idx}`,
        ptValue: 16,
        node: (
          <section className="pt-[16px]">{tbl.render(idx + 1)}</section>
        ),
      });
    }
  });

  // ── 6.(2) Each Arm Load Calculation (only when arms exist) ──
  if (eqArmTables.length > 0) {
    const getEqArmSfb = (materialName) => {
      const mat = String(materialName || "STK400").toUpperCase();
      if (mat.includes("540")) return 375;
      if (mat.includes("500")) return 350;
      return Number(officialReport?.allowableStressNMm2 ?? 235);
    };

    const formatEqStressRatio = (ratio) => {
      if (ratio === undefined || ratio === null || isNaN(Number(ratio)))
        return "";
      const n = Number(ratio);
      if (n > 0 && n < 0.1) return n.toFixed(4);
      return n.toFixed(3);
    };

    const eqArmSummaryRows = eqArmTables.map((armTbl) => {
      const zMm3 = Number(armTbl.sectionModulusMm3 || 0);
      const sfb = getEqArmSfb(armTbl.material);
      const sigmaB = zMm3 > 0 ? armTbl.resultantEqMoment / zMm3 : 0;
      const ratio = sfb > 0 ? sigmaB / sfb : 0;
      return {
        name: armTbl.armName,
        totalEl: armTbl.totalEl,
        momentEl: armTbl.totalMel,
        momentFl: armTbl.totalMfl,
        resultantMoment: armTbl.resultantEqMoment,
        zMm3,
        sigmaB,
        sfb,
        ratio,
        ok: ratio <= 1.0,
      };
    });

    // Block 6.(2-1): Heading (2). Each Arm Load Calculation + Total Load of Arm
    blocks.push({
      id: "eq-arm-load-2-1",
      ptValue: 24,
      node: (
        <section className="pt-[24px]">
          <div className="flex justify-start ml-[22px] mb-[4px]">
            <span className="page1-number">
              <span className="jp">(</span>2<span className="jp">)</span>.
            </span>
            <span className="page1-text tracking-[0.05em] ml-1">
              Each Arm Load Calculation
            </span>
          </div>

          <div className="flex flex-col">
            <div className="ml-[33px] mb-[2px] text-[9pt] leading-normal">
              <span className="jp">(</span>
              <span>2-1</span>
              <span className="jp">). </span>
              <span>Total Load of Arm</span>
            </div>

            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[64%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[9.14%] border border-black text-center align-middle font-normal py-[4px]">
                      No.
                    </th>
                    <th className="w-[30.94%] border border-black text-center align-middle font-normal py-[4px] jp">
                      品名
                    </th>
                    <th className="w-[17.92%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Total EL</div>
                      <div>(N)</div>
                    </th>
                    <th className="w-[21%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Moment EL</div>
                      <div>(N・mm)</div>
                    </th>
                    <th className="w-[21%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Moment FL</div>
                      <div>(N・mm)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {eqArmSummaryRows.map((row, rIdx) => (
                    <tr key={rIdx} className="h-[23px]">
                      <td className="border border-black text-center align-middle py-[2px]">
                        {rIdx + 1}
                      </td>
                      <td className="border border-black text-left px-2 align-middle py-[2px] break-words">
                        <span className="jp">{row.name}</span>
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.totalEl)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.momentEl)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.momentFl)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ),
    });

    // Block 6.(2-2): Calculation of Stress due to Moment Combine between Fixload and Earthquake Load
    blocks.push({
      id: "eq-arm-load-2-2",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            <div className="ml-[33px] mb-[2px] text-[9pt] leading-normal">
              <span className="jp">(</span>
              <span>2-2</span>
              <span className="jp">). </span>
              <span>
                Calculation of Stress due to Moment Combine between Fixload and
                Earthquake Load
              </span>
            </div>

            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[90%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[6.5%] border border-black text-center align-middle font-normal py-[4px]">
                      No.
                    </th>
                    <th className="w-[22%] border border-black text-center align-middle font-normal py-[4px] jp">
                      品名
                    </th>
                    <th className="w-[19.5%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Resultan Moment</div>
                      <div>(N・mm)</div>
                    </th>
                    <th className="w-[10%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Z</div>
                      <div>
                        (cm<sup>3</sup>)
                      </div>
                    </th>
                    <th className="w-[11%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>σb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[11%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>sfb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[10.5%] border border-black text-center align-middle font-normal py-[4px]">
                      σb/sfb
                    </th>
                    <th className="w-[9.5%] border border-black text-center align-middle font-normal py-[4px] jp">
                      判定
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {eqArmSummaryRows.map((row, rIdx) => (
                    <tr key={rIdx} className="h-[23px]">
                      <td className="border border-black text-center align-middle py-[2px]">
                        {rIdx + 1}
                      </td>
                      <td className="border border-black text-left px-2 align-middle py-[2px] break-words">
                        <span className="jp">{row.name}</span>
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.resultantMoment)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.zMm3)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {toNumFixed(row.sigmaB, 1)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.sfb)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatEqStressRatio(row.ratio)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px]">
                        {row.ok ? "O.K" : "N.G"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ),
    });
  }

  // ── 6.(3) Total of Load for each section ((3-1) ~ (3-7)) ──
  {
    const sec6TotalSubNumber = eqArmTables.length > 0 ? 3 : 2;
    const EQ_CASES = [
      { key: "A", label: "直風時A", angleDeg: 0 },
      { key: "B", label: "直風時B", angleDeg: 90 },
      { key: "O", label: "斜風時", angleDeg: 45 },
    ];

    const getEqPoleAllowable = (materialName) => {
      const mat = String(materialName || "STK400").toUpperCase();
      if (mat.includes("540")) return { sfb: 375, sfs: 216 };
      if (mat.includes("500")) return { sfb: 350, sfs: 202 };
      return {
        sfb: Number(officialReport?.allowableStressNMm2 ?? 235),
        sfs: 136,
      };
    };

    const formatEqSecStress = (val) => {
      if (val === undefined || val === null || isNaN(Number(val))) return "";
      const n = Number(val);
      if (Math.abs(n) < 0.000001) return "0";
      if (Math.abs(n) < 1) return Number(n.toPrecision(3)).toString();
      if (Math.abs(n) < 10) return n.toFixed(2);
      if (Math.abs(n) < 100) return n.toFixed(1);
      return String(Math.round(n));
    };

    const formatEqSecRatio = (val) => {
      if (val === undefined || val === null || isNaN(Number(val))) return "";
      const n = Number(val);
      if (Math.abs(n) < 0.0000001) return "0";
      if (Math.abs(n) < 0.001) return n.toFixed(6);
      if (Math.abs(n) < 0.01) return n.toFixed(5);
      if (Math.abs(n) < 0.1) return n.toFixed(4);
      return n.toFixed(3);
    };

    const eqPoleMeta = poleResults.map((p, i) => {
      const hTop = normalizeMm(p?.zHeight);
      const hBot =
        i < numPoles - 1
          ? normalizeMm(poleResults[i + 1]?.zHeight)
          : normalizeMm(poleConfig?.lowestHeight || 0);
      const segL = Math.max(0, hTop - hBot);
      const dBot = Number(p?.lowerDiameter || 0);
      const dTop = Number(p?.upperDiameter || dBot);
      let yBar = segL / 2;
      if (dBot + dTop > 0 && segL > 0) {
        yBar = (segL / 3) * ((dBot + 2 * dTop) / (dBot + dTop));
      }
      const spec = getPoleSpecs(p);
      return {
        hTop,
        zCentroid: hBot + yBar,
        eqLoadN: eqPoleRows[i]?.eqLoadN ?? 0,
        dBot,
        zMm3: Number(spec.Z || 0),
        ipMm4: Number(spec.I || 0) * 2,
        material: spec.material,
      };
    });

    const eqDoMeta = effectiveDirectObjects.map((d, i) => ({
      zMm: normalizeMm(d?.zHeight),
      eqLoadN: eqDoRows[i]?.eqLoadN ?? 0,
    }));

    const geomArmListEq = Array.isArray(officialReport?.geometry?.arms)
      ? officialReport.geometry.arms
      : [];
    const eqArmMeta = effectiveArms.map((a, i) => {
      const geom = geomArmListEq[i] || null;
      const tbl = eqArmTables[i];
      return {
        zMm: normalizeMm(a?.zHeight ?? a?.height ?? geom?.installationHeightM ?? 0),
        angleDeg: Number(a?.angle ?? a?.fixedAngleDeg ?? geom?.fixedAngleDeg ?? 0),
        totalEl: tbl?.totalEl ?? 0,
        totalMfl: tbl?.totalMfl ?? 0,
        totalMel: tbl?.totalMel ?? 0,
      };
    });

    const geomOhwListEq = Array.isArray(officialReport?.geometry?.overheadWires)
      ? officialReport.geometry.overheadWires
      : [];
    const eqOhwMeta = effectiveOverheadWires.map((w, i) => {
      const geom = geomOhwListEq[i] || null;
      const spanM = Number(w?.span ?? w?.spanLengthM ?? geom?.spanLengthM ?? 0);
      const unitWeightKgM = Number(
        w?.weight ?? w?.unitWeight ?? w?.massPerLengthKgM ?? geom?.massPerLengthKgM ?? 0,
      );
      const sagRaw =
        w?.saggingRatio ?? w?.sagRatioPercent ?? w?.sag_ratio_percent ?? geom?.sagRatioPercent;
      const sagPercent = Number(sagRaw || 0);
      const wNm = unitWeightKgM * GRAVITY;
      const sagM = sagPercent > 0 && spanM > 0 ? spanM * (sagPercent / 100) : 0;
      return {
        zMm: normalizeMm(w?.zHeight ?? w?.Z ?? geom?.elevationM ?? 0),
        angleDeg: Number(w?.angle ?? w?.fixedAngleDeg ?? geom?.fixedAngleDeg ?? 0),
        eqLoadN: eqOhwRows[i]?.eqLoadN ?? 0,
        twN: sagM > 0 ? (wNm * spanM * spanM) / (8 * sagM) : 0,
      };
    });

    const eqSecIndices = Array.from({ length: numPoles }, (_, idx) => idx);

    // Direction-independent (3-1) Seismic Load & (3-3) Seismic Bending Moment
    const eqBaseSecRows = eqSecIndices.map((sIdx) => {
      const X = xValues[sIdx];
      let elp = 0;
      let mep = 0;
      eqPoleMeta.forEach((pm, i) => {
        if (i <= sIdx && pm.hTop > X) {
          elp += pm.eqLoadN;
          mep += pm.eqLoadN * Math.max(0, pm.zCentroid - X);
        }
      });
      let eld = 0;
      let med = 0;
      eqDoMeta.forEach((dm) => {
        if (dm.zMm > X) {
          eld += dm.eqLoadN;
          med += dm.eqLoadN * (dm.zMm - X);
        }
      });
      let ela = 0;
      let mea = 0;
      eqArmMeta.forEach((am) => {
        if (am.zMm > X) {
          ela += am.totalEl;
          mea += am.totalEl * (am.zMm - X);
        }
      });
      let elw = 0;
      let mew = 0;
      eqOhwMeta.forEach((om) => {
        if (om.zMm > X) {
          elw += om.eqLoadN;
          mew += om.eqLoadN * (om.zMm - X);
        }
      });
      return {
        X,
        elp,
        eld,
        ela,
        elw,
        totalEl: elp + eld + ela + elw,
        mep,
        med,
        mea,
        mew,
        totalMe: mep + med + mea + mew,
      };
    });

    // Direction-dependent (3-2), (3-4), (3-5), (3-6), (3-7)
    const eqCaseData = EQ_CASES.map((ec) => {
      const dirRad = (ec.angleDeg * Math.PI) / 180;
      const rows = eqSecIndices.map((sIdx) => {
        const X = xValues[sIdx];
        const base = eqBaseSecRows[sIdx];
        const segAtX = eqPoleMeta[sIdx] || eqPoleMeta[eqPoleMeta.length - 1] || {};
        const { sfb, sfs } = getEqPoleAllowable(segAtX.material);
        const zMm3 = segAtX.zMm3 || 0;
        const dMm = segAtX.dBot || 0;
        const ipMm4 = segAtX.ipMm4 || 0;

        let mflX = 0;
        let mflY = 0;
        let torqueSigned = 0;
        eqArmMeta.forEach((am) => {
          if (am.zMm > X) {
            const armRad = (am.angleDeg * Math.PI) / 180;
            const delta = ((ec.angleDeg - am.angleDeg) * Math.PI) / 180;
            mflX += am.totalMfl * Math.cos(armRad);
            mflY += am.totalMfl * Math.sin(armRad);
            torqueSigned += am.totalMel * Math.cos(delta);
          }
        });

        let twX = 0;
        let twY = 0;
        let mtwX = 0;
        let mtwY = 0;
        eqOhwMeta.forEach((om) => {
          if (om.zMm > X) {
            const wireRad = (om.angleDeg * Math.PI) / 180;
            twX += om.twN * Math.cos(wireRad);
            twY += om.twN * Math.sin(wireRad);
            mtwX += om.twN * (om.zMm - X) * Math.cos(wireRad);
            mtwY += om.twN * (om.zMm - X) * Math.sin(wireRad);
          }
        });

        const sigmaT = Math.abs(
          twX * Math.cos(dirRad) + twY * Math.sin(dirRad),
        );
        const totalRe = base.totalEl + sigmaT;

        const sigmaMfl = Math.abs(
          mflX * Math.cos(dirRad) + mflY * Math.sin(dirRad),
        );
        const sigmaMtw = Math.abs(
          mtwX * Math.cos(dirRad) + mtwY * Math.sin(dirRad),
        );
        const combinedMemax = sigmaMfl + base.totalMe + sigmaMtw;

        const sigmaB = zMm3 > 0 ? combinedMemax / zMm3 : 0;
        const ratioB = sfb > 0 ? sigmaB / sfb : 0;

        const torqueMoment = Math.abs(torqueSigned);
        const tau = ipMm4 > 0 ? (torqueMoment * (dMm / 2)) / ipMm4 : 0;
        const ratioTau = sfs > 0 ? tau / sfs : 0;

        const tauMax = Math.sqrt(sigmaB * sigmaB + 4 * tau * tau) / 2;
        const sigmaMax = sigmaB / 2 + tauMax;
        const ratioCombined = sfb > 0 ? sigmaMax / sfb : 0;

        return {
          X,
          totalEl: base.totalEl,
          sigmaT,
          totalRe,
          sigmaMfl,
          totalMe: base.totalMe,
          sigmaMtw,
          combinedMemax,
          zMm3,
          sigmaB,
          sfb,
          ratioB,
          okB: ratioB <= 1.0,
          torqueMoment,
          dMm,
          ipMm4,
          tau,
          sfs,
          ratioTau,
          okTau: ratioTau <= 1.0,
          tauMax,
          sigmaMax,
          ratioCombined,
          okCombined: ratioCombined <= 1.0,
        };
      });

      return { ...ec, rows };
    });

    const renderEqSecSubHeader = (subCode, title, widthClass) => (
      <div className="ml-[33px] w-[calc(100%-33px)]">
        <div
          className={`flex items-baseline gap-3 ${widthClass} mb-[2px] text-[9pt] leading-normal`}
        >
          <div className="min-w-[40%] shrink-0">
            <span className="jp">(</span>
            <span>
              {sec6TotalSubNumber}-{subCode}
            </span>
            <span className="jp">). </span>
            <span>{title}</span>
          </div>
          <div className="tracking-[0.05em] shrink-0">
            <span>X</span>
            <span className="jp">:固定面からの高さ</span>
          </div>
        </div>
      </div>
    );

    // Block 6.(3-1): Heading ({N}). Total of Load for each section + Seismic Load
    blocks.push({
      id: "eq-total-load-3-1",
      ptValue: 24,
      node: (
        <section className="pt-[24px]">
          <div className="flex justify-start ml-[22px] mb-[4px]">
            <span className="page1-number">
              <span className="jp">(</span>
              {sec6TotalSubNumber}
              <span className="jp">)</span>.
            </span>
            <span className="page1-text tracking-[0.05em] ml-1">
              Total of Load for each section
            </span>
          </div>

          <div className="flex flex-col">
            {renderEqSecSubHeader(
              1,
              "Seismic Load",
              hasOhw ? "w-[86%]" : "w-[74%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table
                className={`${hasOhw ? "w-[86%]" : "w-[74%]"} table-fixed border border-black border-collapse text-[9pt] leading-tight`}
              >
                <thead>
                  <tr className="bg-white">
                    <th
                      className={`${hasOhw ? "w-[15%]" : "w-[17%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[16%]" : "w-[19%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Pole</div>
                      <div>ELp (N)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[17%]" : "w-[20%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Direct Obj</div>
                      <div>ELd (N)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[17%]" : "w-[20%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Arm Part</div>
                      <div>ELa (N)</div>
                    </th>
                    {hasOhw && (
                      <th className="w-[16%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div>OHW</div>
                        <div>ELw (N)</div>
                      </th>
                    )}
                    <th
                      className={`${hasOhw ? "w-[19%]" : "w-[24%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Σtotal EL</div>
                      <div>ΣEL (N)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {eqBaseSecRows.map((row, rIdx) => (
                    <tr key={rIdx} className="h-[23px]">
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {row.X}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.elp)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.eld)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.ela)}
                      </td>
                      {hasOhw && (
                        <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                          {formatWindLoadNum(row.elw)}
                        </td>
                      )}
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatWindLoadNum(row.totalEl)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div
                className={`${hasOhw ? "w-[86%]" : "w-[74%]"} text-right text-[8.5pt] mt-[2px]`}
              >
                {hasOhw ? "ΣEL = ELp+ELd+ELa+ELc" : "ΣEL = ELp+ELd+ELa"}
              </div>
            </div>
          </div>
        </section>
      ),
    });

    // Block 6.(3-2): Seismic Load Total
    blocks.push({
      id: "eq-total-load-3-2",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderEqSecSubHeader(
              2,
              "Seismic Load Total",
              hasOhw ? "w-[60%]" : "w-[48%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table
                className={`${hasOhw ? "w-[60%]" : "w-[48%]"} table-fixed border border-black border-collapse text-[9pt] leading-tight`}
              >
                <thead>
                  <tr className="bg-white">
                    <th
                      className={`${hasOhw ? "w-[24%]" : "w-[30%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[26%]" : "w-[35%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Σtotal EL</div>
                      <div>ΣEL (N)</div>
                    </th>
                    {hasOhw && (
                      <th className="w-[24%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div>Tension</div>
                        <div>(N)</div>
                      </th>
                    )}
                    <th
                      className={`${hasOhw ? "w-[26%]" : "w-[35%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>※Resultan</div>
                      <div>ΣRE (N)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {eqCaseData.map((ec) => (
                    <React.Fragment key={ec.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={hasOhw ? 4 : 3}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {ec.label}
                        </td>
                      </tr>
                      {ec.rows.map((row, rIdx) => (
                        <tr key={`${ec.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.totalEl)}
                          </td>
                          {hasOhw && (
                            <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                              {formatWindLoadNum(row.sigmaT)}
                            </td>
                          )}
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatWindLoadNum(row.totalRe)}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              {hasOhw && (
                <div className="w-[60%] text-right text-[8.5pt] mt-[2px]">
                  ΣRE = ΣEL+ΣT
                </div>
              )}
            </div>
          </div>
        </section>
      ),
    });

    // Block 6.(3-3): Calculation of bending moment due to SeismicLoad
    blocks.push({
      id: "eq-total-load-3-3",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderEqSecSubHeader(
              3,
              "Calculation of bending moment due to SeismicLoad",
              hasOhw ? "w-[90%]" : "w-[78%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table
                className={`${hasOhw ? "w-[90%]" : "w-[78%]"} table-fixed border border-black border-collapse text-[9pt] leading-tight`}
              >
                <thead>
                  <tr className="bg-white">
                    <th
                      className={`${hasOhw ? "w-[14%]" : "w-[16%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[17%]" : "w-[20%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Pole</div>
                      <div>Mep (N・mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[17%]" : "w-[20%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Direct Obj</div>
                      <div>Med (N・mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[17%]" : "w-[20%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Arm Part</div>
                      <div>Mea (N・mm)</div>
                    </th>
                    {hasOhw && (
                      <th className="w-[16%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div>OHW</div>
                        <div>Mew(N・mm)</div>
                      </th>
                    )}
                    <th
                      className={`${hasOhw ? "w-[19%]" : "w-[24%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>※Total Moment</div>
                      <div>ΣMe (N・mm)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {eqBaseSecRows.map((row, rIdx) => (
                    <tr key={rIdx} className="h-[23px]">
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {row.X}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.mep)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.med)}
                      </td>
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.mea)}
                      </td>
                      {hasOhw && (
                        <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                          {formatMomentInt(row.mew)}
                        </td>
                      )}
                      <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                        {formatMomentInt(row.totalMe)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div
                className={`${hasOhw ? "w-[90%]" : "w-[78%]"} text-right text-[8.5pt] mt-[2px]`}
              >
                {hasOhw ? "ΣMe = Mep+Med+Mea+MTw" : "ΣMe = Mep+Med+Mea"}
              </div>
            </div>
          </div>
        </section>
      ),
    });

    // Block 6.(3-4): Calculation of Combined Bending Moment
    blocks.push({
      id: "eq-total-load-3-4",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderEqSecSubHeader(
              4,
              "Calculation of Combined Bending Moment",
              hasOhw ? "w-[90%]" : "w-[74%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table
                className={`${hasOhw ? "w-[90%]" : "w-[74%]"} table-fixed border border-black border-collapse text-[9pt] leading-tight`}
              >
                <thead>
                  <tr className="bg-white">
                    <th
                      className={`${hasOhw ? "w-[14%]" : "w-[18%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[21%]" : "w-[26%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Fixload Moment</div>
                      <div>ΣMFl (N・mm)</div>
                    </th>
                    <th
                      className={`${hasOhw ? "w-[22%]" : "w-[28%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>Seismicload Moment</div>
                      <div>ΣMe (N・mm)</div>
                    </th>
                    {hasOhw && (
                      <th className="w-[21%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                        <div>Tension Moment</div>
                        <div>ΣMTw (N・mm)</div>
                      </th>
                    )}
                    <th
                      className={`${hasOhw ? "w-[22%]" : "w-[28%]"} border border-black text-center align-middle font-normal py-[4px] leading-snug`}
                    >
                      <div>※Combined Moment</div>
                      <div>ΣMemax (N・mm)</div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {eqCaseData.map((ec) => (
                    <React.Fragment key={ec.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={hasOhw ? 5 : 4}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {ec.label}
                        </td>
                      </tr>
                      {ec.rows.map((row, rIdx) => (
                        <tr key={`${ec.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.sigmaMfl)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.totalMe)}
                          </td>
                          {hasOhw && (
                            <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                              {formatMomentInt(row.sigmaMtw)}
                            </td>
                          )}
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.combinedMemax)}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ),
    });

    // Block 6.(3-5): Stress Calculation of Combined Bending Moment
    blocks.push({
      id: "eq-total-load-3-5",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderEqSecSubHeader(
              5,
              "Stress Calculation of Combined Bending Moment",
              "w-[88%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[88%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[15%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th className="w-[21%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>ΣMemax</div>
                      <div>(N・mm)</div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Z</div>
                      <div>
                        (cm<sup>3</sup>)
                      </div>
                    </th>
                    <th className="w-[15%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>σb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>sfb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px]">
                      σb/sfb
                    </th>
                    <th className="w-[10%] border border-black text-center align-middle font-normal py-[4px] jp">
                      判定
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {eqCaseData.map((ec) => (
                    <React.Fragment key={ec.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={7}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {ec.label}
                        </td>
                      </tr>
                      {ec.rows.map((row, rIdx) => (
                        <tr key={`${ec.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.combinedMemax)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.zMm3)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatEqSecStress(row.sigmaB)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.sfb)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatEqSecRatio(row.ratioB)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px]">
                            {row.okB ? "O.K" : "N.G"}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ),
    });

    // Block 6.(3-6): Examination of torsional shear stress Due to Seismic Load
    blocks.push({
      id: "eq-total-load-3-6",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderEqSecSubHeader(
              6,
              "Examination of torsional shear stress Due to Seismic Load",
              "w-[94%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[94%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th className="w-[19%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Torque Moment</div>
                      <div>ΣMTqE (N・mm)</div>
                    </th>
                    <th className="w-[9%] border border-black text-center align-middle font-normal py-[4px]">
                      D(mm)
                    </th>
                    <th className="w-[15%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>Ip</div>
                      <div>
                        (mm<sup>4</sup>)
                      </div>
                    </th>
                    <th className="w-[12%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>τ</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[11%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>sfs</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[12%] border border-black text-center align-middle font-normal py-[4px]">
                      σb/sfs
                    </th>
                    <th className="w-[9%] border border-black text-center align-middle font-normal py-[4px] jp">
                      判定
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {eqCaseData.map((ec) => (
                    <React.Fragment key={ec.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={8}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {ec.label}
                        </td>
                      </tr>
                      {ec.rows.map((row, rIdx) => (
                        <tr key={`${ec.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.torqueMoment)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatSpecNum(row.dMm, 1)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.ipMm4)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatEqSecStress(row.tau)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.sfs)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatEqSecRatio(row.ratioTau)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px]">
                            {row.okTau ? "O.K" : "N.G"}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              <div className="w-[94%] text-right text-[8.5pt] mt-[2px]">
                <span className="jp">Ip:極断面二次モーメント(cm</span>
                <sup>4</sup>
                <span className="jp">)</span>
              </div>
            </div>
          </div>
        </section>
      ),
    });

    // Block 6.(3-7): Examination of combined shear stress Due to Seismic Load
    blocks.push({
      id: "eq-total-load-3-7",
      ptValue: 16,
      node: (
        <section className="pt-[16px]">
          <div className="flex flex-col">
            {renderEqSecSubHeader(
              7,
              "Examination of combined shear stress Due to Seismic Load",
              "w-[94%]",
            )}
            <div className="ml-[33px] w-[calc(100%-33px)]">
              <table className="w-[94%] table-fixed border border-black border-collapse text-[9pt] leading-tight">
                <thead>
                  <tr className="bg-white">
                    <th className="w-[14%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div className="jp">検討断面高</div>
                      <div>X(mm)</div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>σb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>τ</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>τmax</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>σmax</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[12%] border border-black text-center align-middle font-normal py-[4px] leading-snug">
                      <div>sfb</div>
                      <div>
                        (N/mm<sup>2</sup>)
                      </div>
                    </th>
                    <th className="w-[13%] border border-black text-center align-middle font-normal py-[4px]">
                      σb/sfb
                    </th>
                    <th className="w-[9%] border border-black text-center align-middle font-normal py-[4px] jp">
                      判定
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {eqCaseData.map((ec) => (
                    <React.Fragment key={ec.key}>
                      <tr className="h-[22px]">
                        <td
                          colSpan={8}
                          className="border border-black text-center align-middle py-[2px] jp"
                        >
                          {ec.label}
                        </td>
                      </tr>
                      {ec.rows.map((row, rIdx) => (
                        <tr key={`${ec.key}-${rIdx}`} className="h-[23px]">
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {row.X}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatEqSecStress(row.sigmaB)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatEqSecStress(row.tau)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatEqSecStress(row.tauMax)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatEqSecStress(row.sigmaMax)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatMomentInt(row.sfb)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px] tabular-nums">
                            {formatEqSecRatio(row.ratioCombined)}
                          </td>
                          <td className="border border-black text-right px-2 align-middle py-[2px]">
                            {row.okCombined ? "O.K" : "N.G"}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              <div className="w-[94%] text-right text-[8.5pt] mt-[2px] leading-snug">
                <div>
                  τmax = (cσb<sup>2</sup>+4・τ<sup>2</sup>)<sup>0.5</sup>/2
                </div>
                <div>σmax = cσb/2+τmax</div>
              </div>
            </div>
          </div>
        </section>
      ),
    });
  }

  // ── 7. 開口部に加わる応力 & 8. 基礎部に加わる応力 ──
  {
    const openingPart = Array.isArray(officialReport?.openingParts)
      ? officialReport.openingParts[0] || null
      : null;
    const rawOpeningHeight =
      openingPart?.evaluationHeightM ??
      openingPart?.momentEvaluationHeightM ??
      poleConfig?.lowestHeight ??
      0;
    const xOpeningMm = normalizeMm(rawOpeningHeight);
    const xFoundationMm = normalizeMm(poleConfig?.lowestHeight || 0);

    const EVAL_CASES = [
      { key: "A", num: 1, label: "直風時A", angleDeg: 0 },
      { key: "B", num: 2, label: "直風時B", angleDeg: 90 },
      { key: "O", num: 3, label: "斜風時", angleDeg: 45 },
    ];

    const geomArmListEval = Array.isArray(officialReport?.geometry?.arms)
      ? officialReport.geometry.arms
      : [];
    const geomOhwListEval = Array.isArray(officialReport?.geometry?.overheadWires)
      ? officialReport.geometry.overheadWires
      : [];

    const evaluateSectionStressAtHeight = (xEvalMm) => {
      let verticalN = 0;

      const poleSegs = poleResults.map((p, i) => {
        const hTop = normalizeMm(p?.zHeight);
        const hBot =
          i < numPoles - 1
            ? normalizeMm(poleResults[i + 1]?.zHeight)
            : normalizeMm(poleConfig?.lowestHeight || 0);
        const segL = Math.max(0, hTop - hBot);
        const dBot = Number(p?.lowerDiameter || 0);
        const dTop = Number(p?.upperDiameter || dBot);
        const weightN = wlPoleRows[i]?.weightN ?? 0;
        const windFront = wlPoleRows[i]?.windFront ?? 0;
        const eqLoadN = eqPoleRows[i]?.eqLoadN ?? 0;

        if (hTop <= xEvalMm) {
          return { active: false, weightN: 0, windFront: 0, eqLoadN: 0, lc: 0 };
        }
        if (hBot >= xEvalMm || segL <= 0) {
          const yBar =
            dBot + dTop > 0 && segL > 0
              ? (segL / 3) * ((dBot + 2 * dTop) / (dBot + dTop))
              : segL / 2;
          verticalN += weightN;
          return {
            active: true,
            weightN,
            windFront,
            eqLoadN,
            lc: Math.max(0, hBot + yBar - xEvalMm),
          };
        }
        const partL = hTop - xEvalMm;
        const frac = partL / segL;
        const dMid = dBot + (dTop - dBot) * ((xEvalMm - hBot) / segL);
        const yPart =
          dMid + dTop > 0
            ? (partL / 3) * ((dMid + 2 * dTop) / (dMid + dTop))
            : partL / 2;
        verticalN += weightN * frac;
        return {
          active: true,
          weightN: weightN * frac,
          windFront: windFront * frac,
          eqLoadN: eqLoadN * frac,
          lc: yPart,
        };
      });

      const doItems = effectiveDirectObjects.map((d, i) => {
        const zMm = normalizeMm(d?.zHeight);
        const weightN = wlDoRows[i]?.weightN ?? 0;
        if (zMm > xEvalMm) verticalN += weightN;
        return {
          zMm,
          angleDeg: Number(d?.angle ?? d?.fixedAngleDeg ?? 0),
          windFront: wlDoRows[i]?.windFront ?? 0,
          windSide: wlDoRows[i]?.windSide ?? 0,
          eqLoadN: eqDoRows[i]?.eqLoadN ?? 0,
        };
      });

      const armItems = effectiveArms.map((a, i) => {
        const geom = geomArmListEval[i] || null;
        const wTbl = wlArmTables[i];
        const eTbl = eqArmTables[i];
        const zMm = normalizeMm(
          a?.zHeight ?? a?.height ?? geom?.installationHeightM ?? 0,
        );
        const totalFl = wTbl?.totalFl ?? 0;
        if (zMm > xEvalMm) verticalN += totalFl;
        return {
          zMm,
          angleDeg: Number(a?.angle ?? a?.fixedAngleDeg ?? geom?.fixedAngleDeg ?? 0),
          totalMfl: wTbl?.totalMfl ?? 0,
          totalEl: eTbl?.totalEl ?? 0,
          rows: wTbl?.rows || [],
        };
      });

      const ohwItems = effectiveOverheadWires.map((w, i) => {
        const geom = geomOhwListEval[i] || null;
        const zMm = normalizeMm(w?.zHeight ?? w?.Z ?? geom?.elevationM ?? 0);
        const weightN = wlOhwRows[i]?.weightN ?? 0;
        if (zMm > xEvalMm) verticalN += weightN;
        const spanM = Number(w?.span ?? w?.spanLengthM ?? geom?.spanLengthM ?? 0);
        const unitWeightKgM = Number(
          w?.weight ?? w?.unitWeight ?? w?.massPerLengthKgM ?? geom?.massPerLengthKgM ?? 0,
        );
        const diaMm = Number(
          w?.diameter ?? w?.calcDia ?? w?.diameterMm ?? geom?.diameterMm ?? 0,
        );
        const cf = Number(
          w?.cf ?? w?.baseWindCoefficient ?? geom?.baseWindCoefficient ?? 1.0,
        );
        const sagRaw =
          w?.saggingRatio ?? w?.sagRatioPercent ?? w?.sag_ratio_percent ?? geom?.sagRatioPercent;
        const sagPercent = Number(sagRaw || 0);
        const wNm = unitWeightKgM * GRAVITY;
        const sagM = sagPercent > 0 && spanM > 0 ? spanM * (sagPercent / 100) : 0;
        const windPerM = windPressureQ * cf * (diaMm / 1000);
        const pwStraight = Math.sqrt(wNm * wNm + windPerM * windPerM);
        const pwOblique = Math.sqrt(
          wNm * wNm + (windPerM / Math.SQRT2) * (windPerM / Math.SQRT2),
        );
        return {
          zMm,
          angleDeg: Number(w?.angle ?? w?.fixedAngleDeg ?? geom?.fixedAngleDeg ?? 0),
          windFront: wlOhwRows[i]?.windFront ?? 0,
          eqLoadN: eqOhwRows[i]?.eqLoadN ?? 0,
          twN: sagM > 0 ? (wNm * spanM * spanM) / (8 * sagM) : 0,
          tpStraightN: sagM > 0 ? (pwStraight * spanM * spanM) / (8 * sagM) : 0,
          tpObliqueN: sagM > 0 ? (pwOblique * spanM * spanM) / (8 * sagM) : 0,
        };
      });

      return EVAL_CASES.map((oc) => {
        const dirRad = (oc.angleDeg * Math.PI) / 180;
        const isOblique = oc.key === "O";

        let mflX = 0;
        let mflY = 0;
        let windP = 0;
        let windM = 0;
        let eqP = 0;
        let eqM = 0;
        let tpX = 0;
        let tpY = 0;
        let mtpX = 0;
        let mtpY = 0;
        let twX = 0;
        let twY = 0;
        let mtwX = 0;
        let mtwY = 0;

        poleSegs.forEach((seg) => {
          if (!seg.active) return;
          windP += seg.windFront;
          windM += seg.windFront * seg.lc;
          eqP += seg.eqLoadN;
          eqM += seg.eqLoadN * seg.lc;
        });

        doItems.forEach((dm) => {
          if (dm.zMm <= xEvalMm) return;
          const delta = ((oc.angleDeg - dm.angleDeg) * Math.PI) / 180;
          const p =
            Math.abs(Math.cos(delta)) * dm.windFront +
            Math.abs(Math.sin(delta)) * dm.windSide;
          windP += p;
          windM += p * (dm.zMm - xEvalMm);
          eqP += dm.eqLoadN;
          eqM += dm.eqLoadN * (dm.zMm - xEvalMm);
        });

        armItems.forEach((am) => {
          if (am.zMm <= xEvalMm) return;
          const armRad = (am.angleDeg * Math.PI) / 180;
          const delta = ((oc.angleDeg - am.angleDeg) * Math.PI) / 180;
          const cosAbs = Math.abs(Math.cos(delta));
          const sinAbs = Math.abs(Math.sin(delta));
          let armWindP = 0;
          am.rows.forEach((it) => {
            armWindP +=
              cosAbs * (it.windFront || 0) + sinAbs * (it.windSide || 0);
          });
          windP += armWindP;
          windM += armWindP * (am.zMm - xEvalMm);
          eqP += am.totalEl;
          eqM += am.totalEl * (am.zMm - xEvalMm);
          mflX += am.totalMfl * Math.cos(armRad);
          mflY += am.totalMfl * Math.sin(armRad);
        });

        ohwItems.forEach((om) => {
          if (om.zMm <= xEvalMm) return;
          const wireRad = (om.angleDeg * Math.PI) / 180;
          const delta = ((oc.angleDeg - om.angleDeg) * Math.PI) / 180;
          const p = Math.abs(Math.cos(delta)) * om.windFront;
          windP += p;
          windM += p * (om.zMm - xEvalMm);
          eqP += om.eqLoadN;
          eqM += om.eqLoadN * (om.zMm - xEvalMm);

          const tpVal = isOblique ? om.tpObliqueN : om.tpStraightN;
          tpX += tpVal * Math.cos(wireRad);
          tpY += tpVal * Math.sin(wireRad);
          mtpX += tpVal * (om.zMm - xEvalMm) * Math.cos(wireRad);
          mtpY += tpVal * (om.zMm - xEvalMm) * Math.sin(wireRad);

          twX += om.twN * Math.cos(wireRad);
          twY += om.twN * Math.sin(wireRad);
          mtwX += om.twN * (om.zMm - xEvalMm) * Math.cos(wireRad);
          mtwY += om.twN * (om.zMm - xEvalMm) * Math.sin(wireRad);
        });

        const mfl = Math.abs(mflX * Math.cos(dirRad) + mflY * Math.sin(dirRad));
        const windTension = Math.abs(
          tpX * Math.cos(dirRad) + tpY * Math.sin(dirRad),
        );
        const windTensionM = Math.abs(
          mtpX * Math.cos(dirRad) + mtpY * Math.sin(dirRad),
        );
        const eqTension = Math.abs(
          twX * Math.cos(dirRad) + twY * Math.sin(dirRad),
        );
        const eqTensionM = Math.abs(
          mtwX * Math.cos(dirRad) + mtwY * Math.sin(dirRad),
        );

        return {
          ...oc,
          mfl,
          verticalN,
          windHorizontalP: windP + windTension,
          windMomentM: mfl + windM + windTensionM,
          eqHorizontalP: eqP + eqTension,
          eqMomentM: mfl + eqM + eqTensionM,
        };
      });
    };

    const pushAppliedStressSection = ({
      idPrefix,
      sectionNum,
      headingText,
      caseResults,
      momentUnit,
    }) => {
      const renderCaseStress = (title, kind) => (
        <div className="ml-[22px] text-[9pt] leading-[1.6]">
          <div className="jp mb-[2px]">{title}</div>
          <div className="flex flex-col gap-y-[12px]">
            {caseResults.map((c) => {
              const hVal =
                kind === "wind" ? c.windHorizontalP : c.eqHorizontalP;
              const mVal = kind === "wind" ? c.windMomentM : c.eqMomentM;
              return (
                <div key={c.key} className="ml-[22px]">
                  <div>
                    <span>{c.num}</span>
                    <span className="jp">). {c.label}</span>
                  </div>
                  <div className="ml-[22px]">
                    <div className="flex items-baseline">
                      <span className="w-[155px] shrink-0 jp">・鉛直力</span>
                      <span className="w-[40px] shrink-0">N =</span>
                      <span className="tabular-nums">
                        {formatWindLoadNum(c.verticalN)} N
                      </span>
                    </div>
                    <div className="flex items-baseline">
                      <span className="w-[155px] shrink-0 jp">・水平力</span>
                      <span className="w-[40px] shrink-0">P =</span>
                      <span className="tabular-nums">
                        {formatWindLoadNum(hVal)} N
                      </span>
                    </div>
                    <div className="flex items-baseline">
                      <span className="w-[155px] shrink-0 jp">
                        ・曲げモーメント
                      </span>
                      <span className="w-[40px] shrink-0">M =</span>
                      <span className="tabular-nums">
                        {formatMomentInt(mVal)} {momentUnit}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );

      // Always render as its own dedicated standalone A4 page
      blocks.push({
        id: `${idPrefix}-page`,
        dedicatedPage: true,
        node: (
          <section>
            <h2 className="page1-title mb-[2px]">
              <span className="page1-number">{sectionNum}.</span>
              <span className="page1-text tracking-[0.05em] jp">
                {headingText}
              </span>
            </h2>

            <div className="ml-[22px] text-[9pt] leading-[1.6]">
              <div className="jp mb-[2px]">固定時曲げモーメント</div>
              <div className="ml-[22px]">
                {caseResults.map((c) => (
                  <div key={c.key} className="flex items-baseline">
                    <span className="w-[177px] shrink-0">
                      <span>{c.num}</span>
                      <span className="jp">). {c.label}</span>
                    </span>
                    <span className="w-[40px] shrink-0">Mfl =</span>
                    <span className="tabular-nums">
                      {formatMomentInt(c.mfl)} N・mm
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-[20px]">
              {renderCaseStress("風荷重", "wind")}
            </div>

            <div className="mt-[20px]">
              {renderCaseStress("地震荷重", "eq")}
            </div>
          </section>
        ),
      });
    };

    // 7. 開口部に加わる応力
    pushAppliedStressSection({
      idPrefix: "opening-stress",
      sectionNum: 7,
      headingText: "開口部に加わる応力",
      caseResults: evaluateSectionStressAtHeight(xOpeningMm),
      momentUnit: "N.mm",
    });

    // 8. 基礎部に加わる応力
    pushAppliedStressSection({
      idPrefix: "foundation-stress",
      sectionNum: 8,
      headingText: "基礎部に加わる応力",
      caseResults: evaluateSectionStressAtHeight(xFoundationMm),
      momentUnit: "N・mm",
    });
  }

  return blocks;
};
