import React from "react";
import {
  getRowsForStep,
  getDesignStandardText,
  formatReportDash,
} from "../../../utils/reportFormatters";
import { SchematicReportPage } from "../../pages/SchematicReportPage";

/**
 * Ganti tanda minus ASCII '-' di depan angka negatif dengan minus matematis '−' (U+2212)
 * agar tanda negatif lebih panjang dan jelas terbaca di report (misal: "-50.8" -> "−50.8").
 */
const formatLeadingMinus = (str) => String(str).replace(/^-(?=\d)/, "\u2212");

/**
 * Terima nilai apa adanya dari backend tanpa pembulatan.
 */
const formatRawVal = (val, fallback = "") => {
  if (val === undefined || val === null || val === "") return fallback;
  return formatLeadingMinus(String(val));
};

/**
 * Format 1 angka di belakang desimal (misal: 1521.0, 137.3, −50.8)
 */
const toFixed1 = (val, fallback = "") => {
  if (val === undefined || val === null || val === "") return fallback;
  const n = Number(val);
  return formatLeadingMinus(Number.isNaN(n) ? String(val) : n.toFixed(1));
};

/**
 * Format 2 angka di belakang desimal (untuk spesifikasi pendukung di Page 1)
 */
const toFixed2 = (val, fallback = "") => {
  if (val === undefined || val === null || val === "") return fallback;
  const n = Number(val);
  return formatLeadingMinus(Number.isNaN(n) ? String(val) : n.toFixed(2));
};

/**
 * Format 3 angka di belakang desimal khusus untuk 受風面積 (misal: 1.62 -> 1.620, 0.1 -> 0.100)
 */
const toFixed3 = (val, fallback = "") => {
  if (val === undefined || val === null || val === "") return fallback;
  const n = Number(val);
  return formatLeadingMinus(Number.isNaN(n) ? String(val) : n.toFixed(3));
};

/**
 * Format koefisien bentuk angin (C): jika integer tampil 1 desimal (1 -> "1.0"),
 * selain itu pertahankan presisi asli (0.7 -> "0.7", 1.2 -> "1.2", 0.75 -> "0.75").
 */
const formatShapeFactor = (val, fallback = "") => {
  if (val === undefined || val === null || val === "") return fallback;
  const n = Number(val);
  if (Number.isNaN(n)) return formatLeadingMinus(String(val));
  return formatLeadingMinus(Number.isInteger(n) ? n.toFixed(1) : String(n));
};

/**
 * Format angka allowable stress: bilangan bulat tampil tanpa desimal (235.0 -> "235"),
 * selain itu 1 desimal (235.5 -> "235.5").
 */
const formatAllowableStress = (val, fallback = "") => {
  if (val === undefined || val === null || val === "") return fallback;
  const n = Number(val);
  if (Number.isNaN(n)) return formatLeadingMinus(String(val));
  return formatLeadingMinus(Number.isInteger(n) ? String(n) : n.toFixed(1));
};

/**
 * Simbol perkalian × ukuran proporsional & tepat di tengah vertikal terhadap angka (φ 175 × t 4.5),
 * konsisten di dalam flex (.page1-title / items-baseline), inline text, semua OS, dan Print PDF.
 */
const ReportTimesSign = ({ className = "mx-[4px]" }) => (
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

const estimateSvgTextEm = (str = "") =>
  Array.from(String(str)).reduce((acc, ch) => {
    if (ch === "φ") return acc + 0.92;
    if (ch === " ") return acc + 0.26;
    if (ch === ".") return acc + 0.28;
    if (ch === "t") return acc + 0.36;
    if (/[0-9]/.test(ch)) return acc + 0.54;
    return acc + 0.55;
  }, 0);

/**
 * Callout spesifikasi pipa (`φ{dia} × t {thk}`) di dalam diagram SVG Opening
 * menggunakan simbol × vektor identik dengan `ReportTimesSign`.
 */
const SvgPipeSpecCallout = ({
  x,
  y,
  fontSize,
  poleDia,
  poleThk,
  anchor = "start",
  spaceAfterPhi = false,
}) => {
  const leftText = `${spaceAfterPhi ? "φ " : "φ"}${poleDia}`;
  const rightText = `t ${poleThk}`;
  const halfCross = fontSize * 0.29;
  const sideGap = fontSize * 0.25;
  const crossHalfSpan = halfCross + sideGap;
  const strokeWidth = Number((fontSize * 0.0524).toFixed(2));

  const leftW = estimateSvgTextEm(leftText) * fontSize;
  const rightW = estimateSvgTextEm(rightText) * fontSize;
  const totalW = leftW + crossHalfSpan * 2 + rightW;

  const crossX =
    anchor === "middle"
      ? x - totalW / 2 + leftW + crossHalfSpan
      : x + leftW + crossHalfSpan;

  return (
    <g>
      <text
        x={crossX - crossHalfSpan}
        y={y}
        textAnchor="end"
        dominantBaseline="central"
      >
        {leftText}
      </text>
      <line
        x1={crossX - halfCross}
        y1={y - halfCross}
        x2={crossX + halfCross}
        y2={y + halfCross}
        stroke="#000"
        strokeWidth={strokeWidth}
        strokeLinecap="butt"
      />
      <line
        x1={crossX + halfCross}
        y1={y - halfCross}
        x2={crossX - halfCross}
        y2={y + halfCross}
        stroke="#000"
        strokeWidth={strokeWidth}
        strokeLinecap="butt"
      />
      <text
        x={crossX + crossHalfSpan}
        y={y}
        textAnchor="start"
        dominantBaseline="central"
      >
        {rightText}
      </text>
    </g>
  );
};

/**
 * Normalisasi `officialReport.openingParts` (array atau single object) menjadi array opening parts.
 */
const normalizeOpeningParts = (officialReport = null) => {
  const raw = officialReport?.openingParts;
  if (Array.isArray(raw)) return raw.filter(Boolean);
  if (raw && typeof raw === "object") return [raw];
  return [];
};

/**
 * Helper bersama untuk mengekstrak field umum opening dari response BE `openingParts[i]`.
 */
const extractCommonOpeningFields = (
  opening = {},
  defaultModulusName = "Zy1",
) => {
  const sp = opening?.sectionProperties ?? {};
  const geom = opening?.geometry ?? {};

  const pickNum = (val, formatter) =>
    val !== undefined && val !== null && val !== "" ? formatter(val) : "";

  const governingModulusName =
    opening?.governingSectionModulusName || defaultModulusName;

  const mDisplay = pickNum(opening?.maxBendingMomentNm, toFixed1);
  const rawStress = opening?.calculatedStressNMm2;
  const opStressDisplay = pickNum(rawStress, toFixed1);
  const rawAllow = opening?.allowableStressNMm2;
  const opAllowDisplay = formatAllowableStress(rawAllow);

  const hasStatus = opening?.status != null && opening.status !== "";
  const isOk = hasStatus
    ? String(opening.status).toLowerCase() === "ok"
    : rawStress != null &&
        rawAllow != null &&
        !Number.isNaN(Number(rawStress)) &&
        !Number.isNaN(Number(rawAllow))
      ? Number(rawStress) <= Number(rawAllow)
      : true;

  const opStatusText = hasStatus ? (isOk ? "O.K" : "N.G") : "";
  const comparisonOp = isOk ? "<" : ">";

  const engineeringNote =
    opening?.engineeringNote ||
    `安全側として、地際部の応力を採用し最弱断面方向にて検討する。(${governingModulusName})`;

  return {
    sp,
    geom,
    pickNum,
    governingModulusName,
    mDisplay,
    opStressDisplay,
    opAllowDisplay,
    opStatusText,
    comparisonOp,
    engineeringNote,
  };
};

/**
 * Dedicated 1-page block: ■BOX開口部断面性能の算定 (selalu 1 halaman A4 tersendiri seperti Page 2 Schematic)
 */
const createOpeningBoxDedicatedBlock = (opening = {}, index = 0) => {
  const {
    sp,
    geom,
    pickNum,
    governingModulusName,
    mDisplay,
    opStressDisplay,
    opAllowDisplay,
    opStatusText,
    comparisonOp,
    engineeringNote,
  } = extractCommonOpeningFields(opening, "Zy1");

  const ixDisplay = pickNum(sp.combinedIxCm4, toFixed2);
  const iyDisplay = pickNum(sp.combinedIyCm4, toFixed2);
  const zxDisplay = pickNum(sp.sectionModulusZxCm3, toFixed2);
  const zy1Display = pickNum(sp.sectionModulusZy1Cm3, toFixed2);
  const zy2Display = pickNum(sp.sectionModulusZy2Cm3, toFixed2);

  const diagValues = {
    a: formatRawVal(opening?.boxWidthMm),
    b: formatRawVal(opening?.openingWidthMm),
    c: formatRawVal(geom.cMm),
    d: formatRawVal(geom.dMm),
    e: formatRawVal(geom.eMm),
    f: formatRawVal(geom.fMm),
    g: formatRawVal(geom.gMm),
    h: formatRawVal(geom.hMm),
    boxThickness: formatRawVal(opening?.boxThicknessMm),
    boxDepth: formatRawVal(opening?.boxDehabaMm),
    poleDia: formatRawVal(opening?.poleDiameterMm),
    poleThk: formatRawVal(opening?.poleThicknessMm),
    r: formatRawVal(geom.outerRadiusMm),
    r0: formatRawVal(geom.innerRadiusMm),
    theta1: formatRawVal(geom.openingHalfAngleRad),
    theta2: formatRawVal(geom.boxEdgeHalfAngleRad),
  };

  return {
    id: `opening-box-page-${index}`,
    dedicatedPage: true,
    renderPage: ({ pageNumber, cover }) => (
      <div className="page-preview">
        <div className="page-a4">
          <div className="page-header">
            <span>No. {formatReportDash(cover?.calculationNumber ?? "")}</span>
            <span className="ml-[16px]">
              P{"\u2212"}
              {pageNumber}
            </span>
          </div>
          <div className="page1-content">
            <section className="pt-[8px]">
              <h2 className="page1-title">
                <span className="jp tracking-[0.08em]">
                  ■BOX開口部断面性能の算定
                </span>
              </h2>

              {/* 1). 仕様図 */}
              <div className="flex justify-start ml-[22px] mt-[8px]">
                <span className="page1-number">1).</span>
                <span className="page1-text tracking-[0.1em] jp">仕様図</span>
              </div>

              <div className="mt-[16px] flex justify-center">
                <svg
                  viewBox="-45 -35 1100 845"
                  className="w-[168mm] max-w-full h-auto block"
                  role="img"
                  aria-label="BOX開口部仕様図"
                >
                  <image
                    href="/images/opening-box-report.png"
                    x="0"
                    y="0"
                    width="912"
                    height="798"
                  />
                  <g
                    fill="#000"
                    fontSize="20.8"
                    fontFamily='"ReportTimesNumbers", "IPAex Mincho", serif'
                  >
                    {/* Dimensi atas: c, d, e */}
                    <text x="317" y="-2" textAnchor="middle">
                      c= {diagValues.c}
                    </text>
                    <text x="347" y="61" textAnchor="middle">
                      d= {diagValues.d}
                    </text>
                    <text x="464" y="125" textAnchor="middle">
                      e= {diagValues.e}
                    </text>

                    {/* Spesifikasi pipa kanan atas */}
                    <SvgPipeSpecCallout
                      x={834}
                      y={122}
                      fontSize={20.8}
                      poleDia={diagValues.poleDia}
                      poleThk={diagValues.poleThk}
                      anchor="start"
                      spaceAfterPhi={true}
                    />

                    {/* Sumbu Y (atas & bawah) */}
                    <text
                      x="582"
                      y="124"
                      textAnchor="start"
                      dominantBaseline="central"
                    >
                      Y
                    </text>
                    <text
                      x="554"
                      y="742"
                      textAnchor="end"
                      dominantBaseline="central"
                    >
                      Y
                    </text>

                    {/* Dimensi vertikal kiri: a, b */}
                    <text
                      x="-11"
                      y="414"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-90 -12 414)"
                    >
                      a= {diagValues.a}
                    </text>
                    <text
                      x="61"
                      y="412"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-90 60 412)"
                    >
                      b= {diagValues.b}
                    </text>

                    {/* Tebal pelat box */}
                    <text x="176" y="312" textAnchor="middle">
                      t {diagValues.boxThickness}
                    </text>

                    {/* Sumbu X (kiri & kanan) */}
                    <text x="180" y="406" textAnchor="middle">
                      X
                    </text>
                    <text x="886" y="406" textAnchor="middle">
                      X
                    </text>

                    {/* Sudut θ1, θ2 & nilainya */}
                    <text
                      x="404"
                      y="310"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      θ2
                    </text>
                    <text
                      x="447"
                      y="371"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      θ1
                    </text>
                    <text
                      x="466"
                      y="444"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      θ1= {diagValues.theta1}(rad)
                    </text>
                    <text
                      x="466"
                      y="476"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      θ2= {diagValues.theta2}(rad)
                    </text>

                    {/* Radius R & R0 (sejajar panah) */}
                    <text
                      x="688"
                      y="281"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-42 696 281)"
                    >
                      R= {diagValues.r}
                    </text>
                    <text
                      x="714"
                      y="479"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(30 714 479)"
                    >
                      R0= {diagValues.r0}
                    </text>

                    {/* Dimensi bawah: dehaba, h, f, g */}
                    <text x="188" y="717" textAnchor="middle">
                      {diagValues.boxDepth}
                    </text>
                    <text x="682" y="717" textAnchor="middle">
                      h= {diagValues.h}
                    </text>
                    <text x="515" y="780" textAnchor="middle">
                      f= {diagValues.f}
                    </text>
                    <text x="730" y="780" textAnchor="middle">
                      g= {diagValues.g}
                    </text>
                  </g>
                </svg>
              </div>

              {/* 断面性能一覧 */}
              <div className="w-fit mx-auto mt-[28px] flex flex-col gap-[10px]">
                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ X軸に関する断面二次モーメント
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Ix
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span className="mr-[4px]">{ixDisplay}</span>
                    <span>
                      cm<sup>4</sup>
                    </span>
                  </div>
                </div>

                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ Y軸に関する断面二次モーメント
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Iy
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span className="mr-[4px]">{iyDisplay}</span>
                    <span>
                      cm<sup>4</sup>
                    </span>
                  </div>
                </div>

                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ X軸に関する断面係数
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Zx
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span className="mr-[4px]">{zxDisplay}</span>
                    <span>
                      cm<sup>3</sup>
                    </span>
                  </div>
                </div>

                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ Y軸に関する断面係数
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Zy1
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span className="mr-[4px]">{zy1Display}</span>
                    <span>
                      cm<sup>3</sup>
                    </span>
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Zy2
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span className="mr-[4px]">{zy2Display}</span>
                    <span>
                      cm<sup>3</sup>
                    </span>
                  </div>
                </div>
              </div>

              {/* 2). 断面算定 */}
              <div className="mt-[18px] flex flex-col">
                <div className="flex justify-start ml-[22px]">
                  <span className="page1-number">2).</span>
                  <span className="page1-text tracking-[0.1em] jp">
                    断面算定
                  </span>
                </div>

                <div className="ml-[48px] mt-[2px] jp tracking-[0.05em]">
                  {engineeringNote}
                </div>

                <div className="ml-[38px] mt-[12px]">
                  <span className="jp tracking-[0.08em]">・曲げモーメント</span>
                  <span className="ml-[12px]">
                    M =<span className="ml-[4px] mr-[4px]">{mDisplay}</span>
                    N・m
                  </span>
                </div>

                <div className="ml-[38px] mt-[10px]">
                  <div className="jp tracking-[0.08em]">・強度判定</div>
                  <div className="ml-[28px] mt-[2px] inline-block border-b border-black pb-[3px] pr-[24px]">
                    <span className="tracking-[0.08em]">cσb&apos; =</span>
                    <span className="ml-[4px]">M/{governingModulusName} =</span>
                    <span className="ml-[4px] mr-[4px]">{opStressDisplay}</span>
                    <span>
                      N/mm<sup>2</sup>
                    </span>
                    <span className="mx-[8px]">{comparisonOp}</span>
                    <span className="mr-[4px]">{opAllowDisplay}</span>
                    <span>
                      N/mm<sup>2</sup>
                    </span>
                    <span className="ml-[2px]">
                      {opStatusText ? `・・・${opStatusText}` : "・・・"}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    ),
  };
};

/**
 * Dedicated 1-page block: ○開口部断面での検討 (R Type Opening — selalu 1 halaman A4 tersendiri)
 */
const createOpeningRTypeDedicatedBlock = (opening = {}, index = 0) => {
  const {
    sp,
    geom,
    pickNum,
    governingModulusName,
    mDisplay,
    opStressDisplay,
    opAllowDisplay,
    opStatusText,
    comparisonOp,
    engineeringNote,
  } = extractCommonOpeningFields(opening, "Zy2");

  const ixDisplay = pickNum(sp.momentOfInertiaXCm4, toFixed2);
  const iyDisplay = pickNum(sp.momentOfInertiaYCm4, toFixed2);
  const zxDisplay = pickNum(sp.sectionModulusXCm3, toFixed2);
  const zy1Display = pickNum(sp.sectionModulusY1Cm3, toFixed2);
  const zy2Display = pickNum(sp.sectionModulusY2Cm3, toFixed2);

  const diagValues = {
    b: formatRawVal(opening?.openingWidthMm),
    poleDia: formatRawVal(opening?.poleDiameterMm),
    poleThk: formatRawVal(opening?.poleThicknessMm),
    r: formatRawVal(geom.outerRadiusMm),
    r0: formatRawVal(geom.innerRadiusMm),
    theta1: formatRawVal(geom.openingHalfAngleRad),
    h: formatRawVal(geom.centroidOffsetHMm),
    g: formatRawVal(geom.gMm),
  };

  const opMinus = (
    <span className="inline-block text-[11pt] leading-none mx-[1px]">
      &minus;
    </span>
  );
  const opPlus = (
    <span className="inline-block text-[11pt] leading-none mx-[1px]">+</span>
  );
  const opMul = (
    <span className="inline-block text-[11pt] leading-none font-medium">
      ・
    </span>
  );

  return {
    id: `opening-r-page-${index}`,
    dedicatedPage: true,
    renderPage: ({ pageNumber, cover }) => (
      <div className="page-preview">
        <div className="page-a4">
          <div className="page-header">
            <span>No. {formatReportDash(cover?.calculationNumber ?? "")}</span>
            <span className="ml-[16px]">
              P{"\u2212"}
              {pageNumber}
            </span>
          </div>
          <div className="page1-content">
            <section className="pt-[8px]">
              <h2 className="page1-title">
                <span className="jp tracking-[0.08em]">
                  ○開口部断面での検討
                </span>
              </h2>

              {/* 1). 仕様図 */}
              <div className="flex justify-start ml-[22px] mt-[8px]">
                <span className="page1-number">1).</span>
                <span className="page1-text tracking-[0.1em] jp">仕様図</span>
              </div>

              <div className="mt-[12px] flex justify-center">
                <svg
                  viewBox="-55 -30 875 725"
                  className="w-[140mm] max-w-full h-auto block"
                  role="img"
                  aria-label="R開口部仕様図"
                >
                  <image
                    href="/images/opening-r-report.png"
                    x="0"
                    y="0"
                    width="684"
                    height="679"
                  />
                  <g
                    fill="#000"
                    fontSize="19.85"
                    fontFamily='"ReportTimesNumbers", "IPAex Mincho", serif'
                  >
                    {/* Spesifikasi pipa kanan atas */}
                    <SvgPipeSpecCallout
                      x={604}
                      y={3}
                      fontSize={19.85}
                      poleDia={diagValues.poleDia}
                      poleThk={diagValues.poleThk}
                      anchor="start"
                    />

                    {/* Sumbu Y (atas & bawah) */}
                    <text
                      x="354"
                      y="0"
                      textAnchor="start"
                      dominantBaseline="central"
                    >
                      Y
                    </text>
                    <text
                      x="336"
                      y="624"
                      textAnchor="end"
                      dominantBaseline="central"
                    >
                      Y
                    </text>

                    {/* Dimensi vertikal kiri: b */}
                    <text
                      x="-14"
                      y="300"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-90 -14 295)"
                    >
                      b= {diagValues.b}
                    </text>

                    {/* Sumbu X (kiri & kanan) */}
                    <text
                      x="46"
                      y="280"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      X
                    </text>
                    <text
                      x="660"
                      y="280"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      X
                    </text>

                    {/* Sudut θ1 & nilainya */}
                    <text
                      x="218"
                      y="252"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      θ1
                    </text>
                    <text
                      x="236"
                      y="316"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      θ1= {diagValues.theta1} (rad)
                    </text>

                    {/* Radius R & R0 (sejajar panah) */}
                    <text
                      x="466"
                      y="169"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-42 466 171)"
                    >
                      R= {diagValues.r}
                    </text>
                    <text
                      x="494"
                      y="363"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(30 494 362)"
                    >
                      R0= {diagValues.r0}
                    </text>

                    {/* Dimensi bawah: h, g */}
                    <text
                      x="454"
                      y="594"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      h= {diagValues.h}
                    </text>
                    <text
                      x="506"
                      y="654"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      g= {diagValues.g}
                    </text>
                  </g>
                </svg>
              </div>

              {/* 断面性能一覧 (dengan rumus R-type) */}
              <div className="ml-[34px] mt-[22px] flex flex-col gap-[10px]">
                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ X軸に関する断面二次モーメント
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Ix
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span>
                      (R<sup>4</sup>
                      {opMinus}R0<sup>4</sup>){opMul}(π{opMinus}θ1{opPlus}sinθ1
                      {opMul}cosθ1)/4 =
                      <span className="ml-[4px] mr-[4px]">{ixDisplay}</span>cm
                      <sup>4</sup>
                    </span>
                  </div>
                </div>

                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ Y軸に関する断面二次モーメント
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Iy
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span>
                      (R<sup>4</sup>
                      {opMinus}R0<sup>4</sup>){opMul}(π{opMinus}θ1{opMinus}sinθ1
                      {opMul}cosθ1)/4
                    </span>
                  </div>
                  <div className="ml-[77px]">
                    {opMinus}4{opMul}(R<sup>3</sup>
                    {opMinus}R0<sup>3</sup>)<sup>2</sup>
                    {opMul}sin<sup>2</sup>θ1/{"{"}9{opMul}(π{opMinus}θ1){opMul}
                    (R<sup>2</sup>
                    {opMinus}R0<sup>2</sup>){"}"} =
                    <span className="ml-[4px] mr-[4px]">{iyDisplay}</span>cm
                    <sup>4</sup>
                  </div>
                </div>

                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ X軸に関する断面係数
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Zx
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span>
                      Ix/R =
                      <span className="ml-[4px] mr-[4px]">{zxDisplay}</span>
                      cm<sup>3</sup>
                    </span>
                  </div>
                </div>

                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ Y軸に関する断面係数
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Zy1
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span>
                      Iy/g =
                      <span className="ml-[4px] mr-[4px]">{zy1Display}</span>
                      cm<sup>3</sup>
                    </span>
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Zy2
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span>
                      Iy/(h{opPlus}R{opMul}cosθ1) =
                      <span className="ml-[4px] mr-[4px]">{zy2Display}</span>
                      cm<sup>3</sup>
                    </span>
                  </div>
                </div>
              </div>

              {/* 2). 断面算定 */}
              <div className="mt-[20px] flex flex-col">
                <div className="flex justify-start ml-[22px]">
                  <span className="page1-number">2).</span>
                  <span className="page1-text tracking-[0.1em] jp">
                    断面算定
                  </span>
                </div>

                <div className="ml-[48px] mt-[2px] jp tracking-[0.05em]">
                  {engineeringNote}
                </div>

                <div className="ml-[38px] mt-[12px]">
                  <span className="jp tracking-[0.08em]">・曲げモーメント</span>
                  <span className="ml-[12px]">
                    M =<span className="ml-[4px] mr-[4px]">{mDisplay}</span>
                    N・m
                  </span>
                </div>

                <div className="ml-[38px] mt-[10px]">
                  <div className="jp tracking-[0.08em]">・強度判定</div>
                  <div className="ml-[28px] mt-[2px] inline-block border-b border-black pb-[3px] pr-[24px]">
                    <span className="tracking-[0.08em]">cσb&apos; =</span>
                    <span className="ml-[4px]">M/{governingModulusName} =</span>
                    <span className="ml-[4px] mr-[4px]">{opStressDisplay}</span>
                    <span>
                      N/mm<sup>2</sup>
                    </span>
                    <span className="mx-[8px]">{comparisonOp}</span>
                    <span className="mr-[4px]">{opAllowDisplay}</span>
                    <span>
                      N/mm<sup>2</sup>
                    </span>
                    <span className="ml-[2px]">
                      {opStatusText ? `・・・${opStatusText}` : "・・・"}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    ),
  };
};

/**
 * Dedicated 1-page block: ○開口部断面での検討 (Smart Type Opening — selalu 1 halaman A4 tersendiri)
 */
const createOpeningSmartDedicatedBlock = (opening = {}, index = 0) => {
  const {
    sp,
    geom,
    pickNum,
    governingModulusName,
    mDisplay,
    opStressDisplay,
    opAllowDisplay,
    opStatusText,
    comparisonOp,
    engineeringNote,
  } = extractCommonOpeningFields(opening, "Zy1");

  const ixDisplay = pickNum(
    sp.momentOfInertiaXCm4 ?? sp.combinedIxCm4,
    toFixed2,
  );
  const iyDisplay = pickNum(
    sp.momentOfInertiaYCm4 ?? sp.combinedIyCm4,
    toFixed2,
  );
  const zxDisplay = pickNum(
    sp.sectionModulusZxCm3 ?? sp.sectionModulusXCm3,
    toFixed2,
  );
  const zy1Display = pickNum(
    sp.sectionModulusZy1Cm3 ?? sp.sectionModulusY1Cm3,
    toFixed2,
  );
  const zy2Display = pickNum(
    sp.sectionModulusZy2Cm3 ?? sp.sectionModulusY2Cm3,
    toFixed2,
  );

  const rawY1 =
    sp.outerDistanceY1Mm ??
    (geom.distanceToFlatBarEdgeMm != null
      ? Math.abs(Number(geom.distanceToFlatBarEdgeMm))
      : null);
  const rawY2 =
    sp.outerDistanceY2Mm ??
    (geom.distanceToPoleEdgeMm != null
      ? Math.abs(Number(geom.distanceToPoleEdgeMm))
      : null);
  const rawXRadius = sp.outerDistanceXMm ?? geom.outerRadiusMm;

  const diagValues = {
    y1: formatRawVal(rawY1),
    y2: formatRawVal(rawY2),
    xRadius: formatRawVal(rawXRadius),
    flatBarLength: formatRawVal(opening?.flatBarLengthMm),
    flatBarThickness: formatRawVal(opening?.flatBarThicknessMm),
    flatBarDistance: formatRawVal(opening?.flatBarDistanceMm),
    openingWidth: formatRawVal(opening?.openingWidthMm),
    poleDia: formatRawVal(opening?.poleDiameterMm),
    poleThk: formatRawVal(opening?.poleThicknessMm),
    material: opening?.materialName || "",
  };

  return {
    id: `opening-smart-page-${index}`,
    dedicatedPage: true,
    renderPage: ({ pageNumber, cover }) => (
      <div className="page-preview">
        <div className="page-a4">
          <div className="page-header">
            <span>No. {formatReportDash(cover?.calculationNumber ?? "")}</span>
            <span className="ml-[16px]">
              P{"\u2212"}
              {pageNumber}
            </span>
          </div>
          <div className="page1-content">
            <section className="pt-[8px]">
              <h2 className="page1-title">
                <span className="jp tracking-[0.08em]">
                  ○開口部断面での検討
                </span>
              </h2>

              {/* 1). 仕様図 */}
              <div className="flex justify-start ml-[22px] mt-[8px]">
                <span className="page1-number">1).</span>
                <span className="page1-text tracking-[0.1em] jp">仕様図</span>
              </div>

              <div className="mt-[18px] flex justify-center">
                <svg
                  viewBox="-50 -45 1090 725"
                  className="w-[164mm] max-w-full h-auto block"
                  role="img"
                  aria-label="SMART開口部仕様図"
                >
                  <image
                    href="/images/opening-smart-report.png"
                    x="0"
                    y="0"
                    width="1000"
                    height="664"
                  />
                  <g
                    fill="#000"
                    fontSize="21.1"
                    fontFamily='"ReportTimesNumbers", "IPAex Mincho", serif'
                  >
                    {/* Dimensi atas kiri (Y1: centroid ke ujung kiri flat bar) */}
                    <text
                      x="391"
                      y="-9"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {diagValues.y1}
                    </text>

                    {/* Dimensi atas kanan (Y2: centroid ke tepi kanan pipa) */}
                    <text
                      x="683"
                      y="-9"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {diagValues.y2}
                    </text>

                    {/* Panjang flat bar (atas kiri bagian dalam) */}
                    <text
                      x="307"
                      y="53"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {diagValues.flatBarLength}
                    </text>

                    {/* Spesifikasi pipa & material (callout kanan atas) */}
                    <SvgPipeSpecCallout
                      x={915}
                      y={22}
                      fontSize={21.1}
                      poleDia={diagValues.poleDia}
                      poleThk={diagValues.poleThk}
                      anchor="middle"
                    />
                    {diagValues.material && (
                      <text
                        x="915"
                        y="54"
                        textAnchor="middle"
                        dominantBaseline="central"
                      >
                        {diagValues.material}
                      </text>
                    )}

                    {/* Sumbu Y & X */}
                    <text
                      x="540"
                      y="108"
                      textAnchor="end"
                      dominantBaseline="central"
                    >
                      Y
                    </text>
                    <text
                      x="844"
                      y="354"
                      textAnchor="start"
                      dominantBaseline="central"
                    >
                      X
                    </text>

                    {/* Dimensi vertikal kiri paling luar: jarak antar flat bar */}
                    <text
                      x="-14"
                      y="383"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-90 -14 378)"
                    >
                      {diagValues.flatBarDistance}
                    </text>

                    {/* Dimensi vertikal kiri dalam: lebar bukaan */}
                    <text
                      x="98"
                      y="383"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-90 98 378)"
                    >
                      {diagValues.openingWidth}
                    </text>

                    {/* Tebal flat bar atas & bawah */}
                    <text
                      x="98"
                      y="173"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-90 98 168)"
                    >
                      {diagValues.flatBarThickness}
                    </text>
                    <text
                      x="98"
                      y="593"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-90 98 588)"
                    >
                      {diagValues.flatBarThickness}
                    </text>

                    {/* Dimensi vertikal kanan atas & bawah: radius luar pipa */}
                    <text
                      x="958"
                      y="264"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-90 958 259)"
                    >
                      {diagValues.xRadius}
                    </text>
                    <text
                      x="958"
                      y="505"
                      textAnchor="middle"
                      dominantBaseline="central"
                      transform="rotate(-90 958 500)"
                    >
                      {diagValues.xRadius}
                    </text>
                  </g>
                </svg>
              </div>

              {/* 断面性能一覧 */}
              <div className="w-fit mx-auto mt-[32px] flex flex-col gap-[10px]">
                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ X軸に関する断面二次モーメント
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Ix
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span className="mr-[4px]">{ixDisplay}</span>
                    <span>
                      cm<sup>4</sup>
                    </span>
                  </div>
                </div>

                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ Y軸に関する断面二次モーメント
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Iy
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span className="mr-[4px]">{iyDisplay}</span>
                    <span>
                      cm<sup>4</sup>
                    </span>
                  </div>
                </div>

                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ X軸に関する断面係数
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Zx
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span className="mr-[4px]">{zxDisplay}</span>
                    <span>
                      cm<sup>3</sup>
                    </span>
                  </div>
                </div>

                <div>
                  <div className="jp tracking-[0.08em]">
                    ・ Y軸に関する断面係数
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Zy1
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span className="mr-[4px]">{zy1Display}</span>
                    <span>
                      cm<sup>3</sup>
                    </span>
                  </div>
                  <div className="ml-[36px] flex items-baseline">
                    <span className="inline-block w-[26px] text-right shrink-0">
                      Zy2
                    </span>
                    <span className="shrink-0 ml-[4px] mr-[4px]">=</span>
                    <span className="mr-[4px]">{zy2Display}</span>
                    <span>
                      cm<sup>3</sup>
                    </span>
                  </div>
                </div>
              </div>

              {/* 2). 断面算定 */}
              <div className="mt-[22px] flex flex-col">
                <div className="flex justify-start ml-[22px]">
                  <span className="page1-number">2).</span>
                  <span className="page1-text tracking-[0.1em] jp">
                    断面算定
                  </span>
                </div>

                <div className="ml-[48px] mt-[2px] jp tracking-[0.05em]">
                  {engineeringNote}
                </div>

                <div className="ml-[38px] mt-[12px]">
                  <span className="jp tracking-[0.08em]">・曲げモーメント</span>
                  <span className="ml-[12px]">
                    M =<span className="ml-[4px] mr-[4px]">{mDisplay}</span>
                    N・m
                  </span>
                </div>

                <div className="ml-[38px] mt-[10px]">
                  <div className="jp tracking-[0.08em]">・強度判定</div>
                  <div className="ml-[28px] mt-[2px] inline-block border-b border-black pb-[3px] pr-[24px]">
                    <span className="tracking-[0.08em]">cσb&apos; =</span>
                    <span className="ml-[4px]">M/{governingModulusName} =</span>
                    <span className="ml-[4px] mr-[4px]">{opStressDisplay}</span>
                    <span>
                      N/mm<sup>2</sup>
                    </span>
                    <span className="mx-[8px]">{comparisonOp}</span>
                    <span className="mr-[4px]">{opAllowDisplay}</span>
                    <span>
                      N/mm<sup>2</sup>
                    </span>
                    <span className="ml-[2px]">
                      {opStatusText ? `・・・${opStatusText}` : "・・・"}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    ),
  };
};

/**
 * Buat halaman dedicated untuk setiap item di `officialReport.openingParts`
 * sesuai tipe masing-masing (`r_type` / `r` -> R Type, `smart` -> Smart Type, `box` -> Box Type).
 */
const createOpeningDedicatedBlocks = (officialReport = null) => {
  const parts = normalizeOpeningParts(officialReport);
  return parts.map((part, idx) => {
    const type = String(part?.openingType || "").toLowerCase();
    if (type === "r_type" || type === "r") {
      return createOpeningRTypeDedicatedBlock(part, idx);
    }
    if (type === "smart") {
      return createOpeningSmartDedicatedBlock(part, idx);
    }
    return createOpeningBoxDedicatedBlock(part, idx);
  });
};

export const createBlocks = (
  results = [],
  resultsDo = [],
  poleConfig = {},
  officialReport = null,
  condition = {},
  hasSchematicPage = false,
  overheadWires = [],
) => {
  const blocks = [];
  let sectionCounter = 0;

  // Deteksi lebih awal keberadaan OHW, Direct Object, dan Arm Object untuk dipakai di Page 1 (C: 風力係数) & section selanjutnya
  // Ambil murni dari response officialReport BE (tanpa fallback input form FE)
  const rawOhwSource =
    (Array.isArray(officialReport?.geometry?.overheadWires) &&
    officialReport.geometry.overheadWires.length > 0
      ? officialReport.geometry.overheadWires
      : null) ||
    (Array.isArray(officialReport?.overheadWires) &&
    officialReport.overheadWires.length > 0
      ? officialReport.overheadWires
      : null) ||
    (Array.isArray(officialReport?.overhead_wires) &&
    officialReport.overhead_wires.length > 0
      ? officialReport.overhead_wires
      : []);

  const hasOhwFieldVal = (v) =>
    v !== undefined && v !== null && String(v).trim() !== "";

  const ohwSpecRows = rawOhwSource.filter(
    (w) =>
      w &&
      [
        w.name,
        w.wireName,
        w.wire_name,
        w.span,
        w.spanLengthM,
        w.span_length_m,
        w.diameter,
        w.diameterMm,
        w.diameter_mm,
        w.weight,
        w.massPerLengthKgM,
        w.mass_per_length_kg_m,
      ].some(hasOhwFieldVal),
  );

  const hasOverheadWires = ohwSpecRows.length > 0;

  const hasDirectObject =
    (Array.isArray(officialReport?.geometry?.directObjects) &&
      officialReport.geometry.directObjects.length > 0) ||
    (Array.isArray(officialReport?.directObjects) &&
      officialReport.directObjects.length > 0) ||
    (Array.isArray(officialReport?.sections) &&
      officialReport.sections.some((sec) =>
        (sec?.rows || []).some(
          (r) => r?.kind === "direct_object" || r?.kind === "directObject",
        ),
      )) ||
    (Array.isArray(resultsDo) && resultsDo.length > 0);

  const hasArmObject =
    (Array.isArray(officialReport?.geometry?.arms) &&
      officialReport.geometry.arms.some(
        (a) => Array.isArray(a?.objects) && a.objects.length > 0,
      )) ||
    (Array.isArray(officialReport?.arms) &&
      officialReport.arms.some(
        (a) =>
          Array.isArray(a?.loads) &&
          (a.loads.some(
            (l) =>
              l?.kind === "arm_object" ||
              l?.kind === "armObject" ||
              l?.kind === "object" ||
              l?.kind === "fixture" ||
              (l?.kind && l.kind !== "arm" && l.kind !== "arm_body"),
          ) ||
            a.loads.length > 1),
      )) ||
    (Array.isArray(officialReport?.sections) &&
      officialReport.sections.some((sec) =>
        (sec?.rows || []).some(
          (r) => r?.kind === "arm_object" || r?.kind === "armObject",
        ),
      ));

  const hasFixtureOrDirectObject = hasDirectObject || hasArmObject;

  // ── 0. PAGE 1 BLOCKS (1. 計算条件 & 1) ~ 5) 支持柱の仕様) ────────────────────

  // p1-1: 1. 計算条件 + 1). 設計基準 + 2). 設計風速
  blocks.push({
    id: "p1-1",
    node: (
      <section className="pt-[20px]">
        <h2 className="page1-title">
          <span className="page1-number">1.</span>
          <span className="page1-text tracking-[0.1em] jp">計算条件</span>
        </h2>

        {/* 1) Design standard */}
        <div className="page1-item">
          <span className="page1-number shrink-0">1).</span>
          <span className="page1-text tracking-[0.1em] jp w-[56px] shrink-0">
            設計基準
          </span>
          <span className="page1-text tracking-[0.1em] jp ml-[6px] mr-[8px] shrink-0">
            :
          </span>
          <span className="page1-text tracking-[0.1em] jp">
            {getDesignStandardText(condition?.designStandard)}
          </span>
        </div>

        {/* 2) Wind speed */}
        <div className="flex justify-start ml-[22px]">
          <span className="page1-number shrink-0">2).</span>
          <span className="page1-text tracking-[0.1em] jp w-[56px] shrink-0">
            設計風速
          </span>
          <span className="page1-text tracking-[0.1em] jp ml-[6px] mr-[8px] shrink-0">
            :
          </span>
          <span className="page1-text">
            V ={" "}
            {formatRawVal(
              officialReport?.designWindSpeedMS ??
                condition?.designWindSpeed ??
                condition?.windSpeed ??
                60,
            )}{" "}
            m/s
          </span>
        </div>
      </section>
    ),
  });

  // p1-2: 3). 風荷重
  blocks.push({
    id: "p1-2",
    node: (
      <section className="pt-[20px]">
        <div className="flex flex-col">
          <div className="flex justify-start ml-[22px] mb-0">
            <span className="page1-number shrink-0">3).</span>
            <span className="page1-text tracking-[0.1em] jp w-[56px] shrink-0">
              風荷重
            </span>
            <span className="page1-text tracking-[0.1em] jp ml-[6px] mr-[8px] shrink-0">
              :
            </span>
            <span className="page1-text">P = q・C・A (N)</span>
          </div>

          <div className="flex ml-[44px] tracking-[0.1em] jp">ここで</div>

          <div className="flex ml-[68px] flex-col">
            <div className="flex justify-start">
              <span className="inline-block w-[11px] shrink-0">q</span>
              <span className="mr-[6px] shrink-0">:</span>
              <span className="jp tracking-[0.1em]">速度圧</span>
              <span className="mr-[22px]">
                (N/m<sup>2</sup>)
              </span>
              <span className="jp tracking-[0.1em] mr-[3px]">空気密度</span>
              <span>
                ρ ={" "}
                {formatRawVal(
                  condition?.designAirDensity ?? condition?.airDensity ?? 1.23,
                )}{" "}
                N・sec<sup>2</sup>/m<sup>4</sup>
              </span>
            </div>
            <div className="ml-[20px]">
              q = 1/2・ρ・V<sup>2</sup> ={" "}
              {toFixed1(
                officialReport?.windPressureNM2 ??
                  condition?.windPressureNM2 ??
                  0.5 *
                    Number(
                      condition?.designAirDensity ||
                        condition?.airDensity ||
                        1.23,
                    ) *
                    Math.pow(
                      Number(
                        condition?.designWindSpeed ||
                          condition?.windSpeed ||
                          60,
                      ),
                      2,
                    ),
              )}{" "}
              N/m<sup>2</sup>
            </div>

            <div className="flex justify-start">
              <span className="inline-block w-[11px] shrink-0">C</span>
              <span className="mr-[6px] shrink-0">:</span>
              <span className="jp tracking-[0.1em]">風力係数</span>
            </div>
            <div className="flex justify-start ml-[20px]">
              <span className="jp tracking-[0.1em] mr-[2px]">○鋼管:</span>
              <span className="mr-9">
                {formatShapeFactor(officialReport?.poleShapeFactor ?? 0.7)}
              </span>
              {hasFixtureOrDirectObject && (
                <>
                  <span className="jp tracking-[0.1em] mr-[2px]">灯具:</span>
                  <span className="mr-9">
                    {formatShapeFactor(officialReport?.armObjectShapeFactor)}
                  </span>
                </>
              )}
              {hasOverheadWires && (
                <>
                  <span className="jp tracking-[0.1em] mr-[2px]">架空線:</span>
                  <span>
                    {formatShapeFactor(officialReport?.overheadWireShapeFactor)}
                  </span>
                </>
              )}
            </div>

            <div className="flex justify-start">
              <span className="inline-block w-[11px] shrink-0">A</span>
              <span className="mr-[6px] shrink-0">:</span>
              <span className="jp tracking-[0.1em]">受風圧面積</span>
              <span>
                (m<sup>2</sup>)
              </span>
            </div>
          </div>
        </div>
      </section>
    ),
  });

  // p1-3: 4). 短期許容曲げ応力度
  blocks.push({
    id: "p1-3",
    node: (
      <section className="pt-[20px]">
        <div className="flex flex-col">
          <div className="flex justify-start ml-[22px] mb-0">
            <span className="page1-number">4).</span>
            <span className="page1-text jp tracking-[0.1em]">
              短期許容曲げ応力度
            </span>
            <span className="page1-text">(SS400, STK400, STKR400)</span>
          </div>
          <div className="flex ml-[44px]">
            <span className="mr-[4px]">sfb</span>
            <span>
              ={" "}
              {formatRawVal(
                officialReport?.allowableStressNMm2 ??
                  condition?.allowableStressNMm2 ??
                  235,
              )}{" "}
              N/mm<sup>2</sup>
            </span>
          </div>
        </div>
      </section>
    ),
  });

  // Helper render spesifikasi 1 OHW (dipakai di bagian 6). 架空線の仕様)
  const renderOhwSpecBlock = (w) => {
    const wireName = formatRawVal(w?.name ?? w?.wireName ?? w?.wire_name, "");

    const rawSpanM =
      w?.spanLengthM ?? w?.span_length_m ?? w?.spanM ?? w?.span_m;
    const spanDisplay =
      rawSpanM !== undefined && rawSpanM !== null && rawSpanM !== ""
        ? toFixed1(rawSpanM)
        : "";

    const rawDia = w?.diameterMm ?? w?.diameter_mm ?? w?.diameter;
    const diaDisplay =
      rawDia !== undefined && rawDia !== null && rawDia !== ""
        ? toFixed2(rawDia)
        : "";

    const rawWeight =
      w?.massPerLengthKgM ??
      w?.mass_per_length_kg_m ??
      w?.unitWeightKgM ??
      w?.unit_weight_kg_m ??
      w?.weight;
    const weightDisplay =
      rawWeight !== undefined && rawWeight !== null && rawWeight !== ""
        ? toFixed3(rawWeight)
        : "";

    return (
      <div className="flex flex-col">
        <div className="grid grid-cols-[78px_12px_1fr] items-baseline">
          <span className="jp tracking-[0.1em]">架空線</span>
          <span className="jp">:</span>
          <span>{wireName}</span>
        </div>
        <div className="grid grid-cols-[78px_12px_1fr] items-baseline">
          <span>
            <span className="jp tracking-[0.1em]">スパン</span>S
          </span>
          <span className="jp">:</span>
          <span>{spanDisplay ? `${spanDisplay} m` : "m"}</span>
        </div>
        <div className="grid grid-cols-[78px_12px_1fr] items-baseline">
          <span>
            <span className="jp tracking-[0.1em]">計算外径</span>
            <span className="jp">φ</span>
          </span>
          <span className="jp">:</span>
          <span>{diaDisplay ? `${diaDisplay} mm` : "mm"}</span>
        </div>
        <div className="grid grid-cols-[78px_12px_1fr] items-baseline">
          <span>
            <span className="jp tracking-[0.1em]">単位重量</span>w
          </span>
          <span className="jp">:</span>
          <span>{weightDisplay ? `${weightDisplay} kg/m` : "kg/m"}</span>
        </div>
      </div>
    );
  };

  // p1-4-*: 5). 支持柱の仕様
  // - Standard Type S (IS, LS, TS) mode Under GL: sembunyikan Pole ke-2 (segmen tanam bawah GL)
  // - Standard Type A (IA, LA, TA): hanya tampilkan pole paling atas & pole paling bawah
  // Kedua aturan diterapkan khusus pada item pole murni (arm tetap ditampilkan semua).
  const specGeom = officialReport?.geometry;
  const isSpecStandard =
    specGeom?.poleKind != null
      ? String(specGeom.poleKind).toLowerCase() === "standard"
      : condition?.poleType === "standard";
  const isSpecUnderGL =
    specGeom?.groundPosition != null
      ? String(specGeom.groundPosition).toLowerCase() === "under_gl"
      : condition?.groundPosition === "under_gl" ||
        condition?.groundPosition === "underGL";
  const isSpecTypeS =
    specGeom?.poleStandardName != null
      ? /\b(IS|LS|TS)\b/i.test(String(specGeom.poleStandardName))
      : /^(IS|LS|TS)$/i.test(String(condition?.taperPoleType || "").trim());
  const isSpecTypeA =
    specGeom?.poleStandardName != null
      ? /\b(IA|LA|TA)\b/i.test(String(specGeom.poleStandardName))
      : /^(IA|LA|TA)$/i.test(String(condition?.taperPoleType || "").trim());
  const isTypeSUnderGLSpec = isSpecStandard && isSpecUnderGL && isSpecTypeS;
  const isTypeAStandardSpec = isSpecStandard && isSpecTypeA;

  const isArmSpecItem = (r) =>
    String(r?.component || r?.kind || "").toLowerCase() === "arm";

  const rawPoleRows =
    results?.filter((r) => !r?.kind || r?.kind === "pole") ?? [];
  const purePoleIndices = [];
  rawPoleRows.forEach((r, i) => {
    if (!isArmSpecItem(r)) purePoleIndices.push(i);
  });

  const poleRows = rawPoleRows.filter((r, i) => {
    if (isArmSpecItem(r)) return true;
    const poleOrder = purePoleIndices.indexOf(i);
    if (isTypeSUnderGLSpec) {
      return poleOrder !== 1;
    }
    if (isTypeAStandardSpec && purePoleIndices.length > 2) {
      return poleOrder === 0 || poleOrder === purePoleIndices.length - 1;
    }
    return true;
  });
  const armRows = results?.filter((r) => r?.kind === "arm") ?? [];

  const renderSpecRow = (r, index, isArm = false) => {
    const wVal = r?.unitWeightKgM ?? r?.unitWeight ?? r?.fixLoad;
    const iVal = r?.momentOfInertiaCm4 ?? r?.momentInertia;
    const radVal = r?.radiusOfGyrationCm ?? r?.radiusGyration;
    const aVal =
      r?.crossSectionalAreaCm2 ?? r?.crossSectionArea ?? r?.sectionArea;
    const rawDia = r?.diameterMm ?? r?.lowerDiameter ?? r?.diameter;
    const rawThk = r?.thicknessMm ?? r?.lowerThickness ?? r?.thickness;
    const diaVal = Number(rawDia) || 0;
    const diaCm = diaVal > 0 ? diaVal / 10 : 0;
    const isArmSpec =
      isArm || String(r?.component || r?.kind || "").toLowerCase() === "arm";
    const matchedArmSpec = isArmSpec
      ? officialReport?.arms?.find((a) => a?.name && a.name === r?.name)
          ?.specification
      : null;
    const matchedPoleSection = !isArmSpec
      ? officialReport?.sections?.find(
          (sec) =>
            sec?.poleName &&
            sec.poleName === (r?.name || r?.poleName) &&
            (diaVal <= 0 || Math.abs(Number(sec?.diameterMm) - diaVal) < 0.5),
        )
      : null;
    const rawZ =
      r?.sectionModulusCm3 ??
      r?.sectionModulus ??
      matchedArmSpec?.sectionModulusCm3 ??
      matchedPoleSection?.sectionModulusCm3 ??
      null;
    const zVal =
      rawZ != null && rawZ !== ""
        ? rawZ
        : iVal && diaCm > 0
          ? (2 * Number(iVal)) / diaCm
          : null;

    const displayName =
      r?.name ||
      r?.poleName ||
      (isArm ? `アーム-${index + 1}` : `Pole-${index + 1}`);

    const materialDisplay = r?.materialName || r?.material || "";

    const resolvedPoleType = (() => {
      if (isArmSpec) return "";
      if (r?.poleType) return String(r.poleType).toLowerCase();
      const stepPoles = officialReport?.geometry?.stepPoles;
      if (Array.isArray(stepPoles) && stepPoles.length > 0) {
        const matched =
          stepPoles.find(
            (sp) => sp?.name && sp.name === (r?.name || r?.poleName),
          ) || stepPoles[index];
        if (matched?.poleType) return String(matched.poleType).toLowerCase();
      }
      return "";
    })();
    const isTaperPole = !isArmSpec && resolvedPoleType === "taper";

    const diaDisplay = rawDia != null && rawDia !== "" ? toFixed1(rawDia) : "";
    const thkDisplay = rawThk != null && rawThk !== "" ? toFixed1(rawThk) : "";

    return (
      <div className="ml-[44px] flex flex-col">
        {/* Baris 1: Taper -> "{Nama}: t{thk} 1/100テーパー柱" | Straight/Arm -> "{Nama}:" */}
        <div className="flex whitespace-nowrap items-baseline">
          <span className="jp tracking-[0.1em]">{displayName}:</span>
          {isTaperPole && (
            <>
              <span className="ml-[10px] tracking-[0.05em]">t{thkDisplay}</span>
              <span className="ml-[8px] tracking-[0.05em]">
                1/100
                <span className="jp tracking-[0.08em]">テーパー柱</span>
              </span>
            </>
          )}
        </div>

        {/* Baris 2: 検討部: φ{dia} × t{thk} ({material}) */}
        <div className="flex whitespace-nowrap items-baseline">
          <span className="jp tracking-[0.08em]">検討部:</span>
          <span className="ml-[10px] jp">φ</span>
          <span className="tracking-[0.05em]">{diaDisplay}</span>
          <ReportTimesSign className="mx-[4px]" />
          <span className="tracking-[0.05em]">t{thkDisplay}</span>
          {materialDisplay && (
            <span className="ml-[10px] tracking-[0.05em]">
              ({materialDisplay})
            </span>
          )}
        </div>

        {/* Baris properti penampang: Taper -> kiri (A, I, i) & kanan (Z); Non-Taper -> kiri (w, I, i) & kanan (A, Z) */}
        <div className="grid grid-cols-[165px_175px] gap-x-[25px] w-fit">
          <div className="flex justify-start">
            <div className="flex flex-col w-[11px] shrink-0 mr-1">
              <div>{isTaperPole ? "A" : "w"}</div>
              <div>I</div>
              <div>i</div>
            </div>
            <div className="flex flex-col mr-1 shrink-0">
              <div className="page1-text">=</div>
              <div className="page1-text">=</div>
              <div className="page1-text">=</div>
            </div>
            <div className="flex flex-col whitespace-nowrap">
              {isTaperPole ? (
                <div className="tracking-[0.05em]">
                  {toFixed2(aVal)} cm<sup>2</sup>
                </div>
              ) : (
                <div className="tracking-[0.05em]">{toFixed2(wVal)} kg/m</div>
              )}
              <div className="tracking-[0.05em]">
                {toFixed2(iVal)} cm<sup>4</sup>
              </div>
              <div className="tracking-[0.05em]">{toFixed2(radVal)} cm</div>
            </div>
          </div>

          <div className="flex justify-start">
            <div className="flex flex-col w-[11px] shrink-0 mr-1">
              {!isTaperPole && <div>A</div>}
              <div>Z</div>
            </div>
            <div className="flex flex-col mr-1 shrink-0">
              {!isTaperPole && <div className="page1-text">=</div>}
              <div className="page1-text">=</div>
            </div>
            <div className="flex flex-col whitespace-nowrap">
              {!isTaperPole && (
                <div className="tracking-[0.05em]">
                  {toFixed2(aVal)} cm<sup>2</sup>
                </div>
              )}
              <div className="tracking-[0.05em]">
                {toFixed2(zVal)} cm<sup>3</sup>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (poleRows.length > 0) {
    // Gabungkan judul 5). 支持柱の仕様 + Pole pertama agar judul tidak pernah terpisah sendiri
    blocks.push({
      id: "p1-4-pole-0",
      node: (
        <section className="pt-[20px]">
          <div className="flex flex-col">
            <div className="flex justify-start ml-[22px] mb-0">
              <span className="page1-number">5).</span>
              <span className="page1-text jp tracking-[0.1em]">
                支持柱の仕様
              </span>
            </div>
            {renderSpecRow(poleRows[0], 0, false)}
          </div>
        </section>
      ),
    });

    poleRows.slice(1).forEach((r, idx) => {
      blocks.push({
        id: `p1-4-pole-${idx + 1}`,
        node: (
          <section className="pt-[14px]">
            {renderSpecRow(r, idx + 1, false)}
          </section>
        ),
      });
    });

    armRows.forEach((r, idx) => {
      blocks.push({
        id: `p1-4-arm-${idx}`,
        node: (
          <section className="pt-[14px]">{renderSpecRow(r, idx, true)}</section>
        ),
      });
    });
  } else if (armRows.length > 0) {
    blocks.push({
      id: "p1-4-arm-0",
      node: (
        <section className="pt-[20px]">
          <div className="flex flex-col">
            <div className="flex justify-start ml-[22px] mb-0">
              <span className="page1-number">5).</span>
              <span className="page1-text jp tracking-[0.1em]">
                支持柱の仕様
              </span>
            </div>
            {renderSpecRow(armRows[0], 0, true)}
          </div>
        </section>
      ),
    });

    armRows.slice(1).forEach((r, idx) => {
      blocks.push({
        id: `p1-4-arm-${idx + 1}`,
        node: (
          <section className="pt-[14px]">
            {renderSpecRow(r, idx + 1, true)}
          </section>
        ),
      });
    });
  } else {
    blocks.push({
      id: "p1-4-empty",
      node: (
        <section className="pt-[20px]">
          <div className="flex justify-start ml-[22px] mb-0">
            <span className="page1-number">5).</span>
            <span className="page1-text jp tracking-[0.1em]">支持柱の仕様</span>
          </div>
        </section>
      ),
    });
  }

  // p1-ohw-*: 6). 架空線の仕様 (tampil di bawah 5). 支持柱の仕様, 2 OHW berdampingan per baris)
  if (hasOverheadWires) {
    const ohwPairs = [];
    for (let i = 0; i < ohwSpecRows.length; i += 2) {
      ohwPairs.push(ohwSpecRows.slice(i, i + 2));
    }

    const renderOhwPairRow = (pair) => (
      <div className="ml-[44px] grid grid-cols-[165px_175px] gap-x-[25px] w-fit">
        {pair.map((w, pairIdx) => (
          <React.Fragment key={pairIdx}>{renderOhwSpecBlock(w)}</React.Fragment>
        ))}
      </div>
    );

    // Gabungkan judul 6). 架空線の仕様 + baris pertama (wire 1 & 2) agar judul tidak terpisah sendiri
    blocks.push({
      id: "p1-ohw-row-0",
      node: (
        <section className="pt-[20px]">
          <div className="flex flex-col">
            <div className="flex justify-start ml-[22px] mb-0">
              <span className="page1-number">6).</span>
              <span className="page1-text jp tracking-[0.1em]">
                架空線の仕様
              </span>
            </div>
            {renderOhwPairRow(ohwPairs[0])}
          </div>
        </section>
      ),
    });

    ohwPairs.slice(1).forEach((pair, idx) => {
      blocks.push({
        id: `p1-ohw-row-${idx + 1}`,
        node: <section className="pt-[14px]">{renderOhwPairRow(pair)}</section>,
      });
    });
  }

  // ── 0.5. PAGE 2 BLOCK (2. 仕様略図 — SELALU 1 PAGE TERSENDIRI / DEDICATED) ──
  if (hasSchematicPage) {
    blocks.push({
      id: "p2-schematic",
      dedicatedPage: true,
      renderPage: ({ pageNumber, cover, schematic }) => (
        <SchematicReportPage
          svg={schematic?.svg}
          calculationNumber={cover?.calculationNumber ?? ""}
          pageNumber={pageNumber}
          sectionNumber={2}
          onEdit={schematic?.onEdit}
          onRegenerate={schematic?.onRegenerate}
          isEdited={Boolean(schematic?.isEdited)}
          isGenerating={Boolean(schematic?.isGenerating)}
          isSupported={schematic?.isSupported ?? true}
          unsupportedMessage={schematic?.unsupportedMessage ?? null}
        />
      ),
    });
  }

  // ── 0.75. SECTION 3: 架空線張力の算出 T (hanya tampil jika ada Overhead Wire) ──
  // Nomor otomatis 3., sehingga section tabel pole setelahnya otomatis bergeser ke 4., 5., dst.
  if (hasOverheadWires) {
    const ohwResultList =
      (Array.isArray(officialReport?.overheadWires) &&
      officialReport.overheadWires.length > 0
        ? officialReport.overheadWires
        : null) ||
      (Array.isArray(officialReport?.overhead_wires) &&
      officialReport.overhead_wires.length > 0
        ? officialReport.overhead_wires
        : []);

    const getOhwSpanDisplay = (w) => {
      const rawSpanM =
        w?.spanLengthM ?? w?.span_length_m ?? w?.spanM ?? w?.span_m;
      return rawSpanM !== undefined && rawSpanM !== null && rawSpanM !== ""
        ? toFixed1(rawSpanM)
        : "";
    };

    const getOhwSagDisplay = (w) => {
      const rawSag =
        w?.sagRatioPercent ?? w?.sag_ratio_percent ?? w?.saggingRatio;
      return rawSag !== undefined && rawSag !== null && rawSag !== ""
        ? toFixed1(rawSag)
        : "";
    };

    const firstSagDisplay = getOhwSagDisplay(ohwSpecRows[0]);

    const renderOhwTensionBlock = (spec, idx) => {
      const wireName = formatRawVal(
        spec?.name ?? spec?.wireName ?? spec?.wire_name,
        "",
      );
      const matchedResult =
        (ohwResultList[idx] &&
        (!wireName ||
          !ohwResultList[idx]?.name ||
          String(ohwResultList[idx].name).trim().toLowerCase() ===
            wireName.trim().toLowerCase())
          ? ohwResultList[idx]
          : ohwResultList.find(
              (res) =>
                res?.name &&
                wireName &&
                String(res.name).trim().toLowerCase() ===
                  wireName.trim().toLowerCase(),
            )) ||
        ohwResultList[idx] ||
        null;

      const spanDisplay = getOhwSpanDisplay(spec);
      const sagDisplay = getOhwSagDisplay(spec);
      const showWireSag =
        idx > 0 && sagDisplay && sagDisplay !== firstSagDisplay;

      const rawTw =
        matchedResult?.fixedTensionN ??
        matchedResult?.fixed_tension_n ??
        spec?.fixedTensionN ??
        spec?.fixed_tension_n;
      const twDisplay =
        rawTw !== undefined && rawTw !== null && rawTw !== ""
          ? toFixed1(rawTw)
          : "";

      const rawTp =
        matchedResult?.windTensionN ??
        matchedResult?.wind_tension_n ??
        spec?.windTensionN ??
        spec?.wind_tension_n;
      const tpDisplay =
        rawTp !== undefined && rawTp !== null && rawTp !== ""
          ? toFixed1(rawTp)
          : "";

      const rawPw =
        matchedResult?.combinedWindLineLoadNM ??
        matchedResult?.combined_wind_line_load_nm ??
        spec?.combinedWindLineLoadNM ??
        spec?.combined_wind_line_load_nm;
      const pwDisplay =
        rawPw !== undefined && rawPw !== null && rawPw !== ""
          ? toFixed2(rawPw)
          : "";

      const wireNum = idx + 1;

      return (
        <div className="flex flex-col">
          <div className="flex justify-start items-baseline ml-[22px] mt-[4px]">
            <span className="jp mr-[3px]">■</span>
            <span
              className={
                wireName ? "tracking-[0.05em]" : "jp tracking-[0.05em]"
              }
            >
              {wireName || "架空線"}
            </span>
            <span className="ml-[36px] inline-flex items-baseline">
              <span className="mr-[4px]">S =</span>
              <span>{spanDisplay ? `${spanDisplay} m` : "m"}</span>
            </span>
            {showWireSag && (
              <span className="ml-[18px] jp tracking-[0.05em]">
                (弛度D: {sagDisplay} %)
              </span>
            )}
          </div>

          <div className="flex justify-start ml-[22px] mt-[4px]">
            <span className="page1-number">1).</span>
            <span className="page1-text tracking-[0.1em] jp">固定時</span>
          </div>
          <div className="flex justify-start ml-[44px]">
            <span className="mr-[4px]">
              Tw{wireNum} = w・S<sup>2</sup>/(8・D) =
            </span>
            <span>{twDisplay ? `${twDisplay} N` : "N"}</span>
          </div>

          <div className="flex justify-start ml-[22px] mt-[12px]">
            <span className="page1-number">2).</span>
            <span className="page1-text tracking-[0.1em] jp">風圧時</span>
          </div>
          <div className="flex justify-start ml-[44px]">
            <span className="mr-[4px]">
              Tp{wireNum} = pw{wireNum}・S<sup>2</sup>/(8・D) =
            </span>
            <span>{tpDisplay ? `${tpDisplay} N` : "N"}</span>
          </div>
          <div className="flex justify-start ml-[44px]">
            <span className="mr-[4px]">
              <span className="jp">∴</span>pw{wireNum} = {"{"}w<sup>2</sup>
              +(q・C・
              <span className="jp">φ</span>)<sup>2</sup>
              {"}"}
              <sup>0.5</sup> =
            </span>
            <span>{pwDisplay ? `${pwDisplay} N/m` : "N/m"}</span>
          </div>
        </div>
      );
    };

    const ohwTensionSectionNumber = 3 + sectionCounter++;

    // Gabungkan judul 3. 架空線張力の算出 T + OHW pertama agar judul tidak terpisah sendiri
    blocks.push({
      id: "ohw-tension-0",
      ptValue: 40,
      node: (
        <section className="pt-[40px]">
          <h2 className="page1-title">
            <span className="page1-number">{ohwTensionSectionNumber}.</span>
            <span className="page1-text tracking-[0.1em] jp">
              架空線張力の算出
            </span>
            <span className="page1-text ml-[14px]">T</span>
            <span className="page1-text ml-[28px] jp tracking-[0.05em]">
              (架空線の弛度Dは、スパンS{" "}
              {firstSagDisplay ? `${firstSagDisplay} %` : "%"} と仮定する。)
            </span>
          </h2>
          {renderOhwTensionBlock(ohwSpecRows[0], 0)}
        </section>
      ),
    });

    ohwSpecRows.slice(1).forEach((spec, idx) => {
      blocks.push({
        id: `ohw-tension-${idx + 1}`,
        node: (
          <section className="pt-[16px]">
            {renderOhwTensionBlock(spec, idx + 1)}
          </section>
        ),
      });
    });
  }

  // ── 0.9. SECTION ARM: 照明アーム-1の検討, 照明アーム-2の検討, ... (hanya tampil jika ada data.arms) ──
  const reportArms = Array.isArray(officialReport?.arms)
    ? officialReport.arms
    : [];
  const geometryArms = Array.isArray(officialReport?.geometry?.arms)
    ? officialReport.geometry.arms
    : [];

  if (reportArms.length > 0) {
    reportArms.forEach((arm, armIndex) => {
      const armSuffix = armIndex + 1;
      const armVarSuffix = `A${armSuffix}`;
      const geomArm = geometryArms[armIndex] || {};
      const loads = Array.isArray(arm?.loads) ? arm.loads : [];

      const armDia = formatRawVal(
        geomArm.diameterMm ?? arm?.specification?.diameterMm ?? arm?.diameterMm,
      );
      const armThk = formatRawVal(
        geomArm.thicknessMm ??
          arm?.specification?.thicknessMm ??
          arm?.thicknessMm,
      );
      const armMaterial =
        geomArm.materialName ??
        arm?.specification?.materialName ??
        arm?.materialName ??
        "";
      const armZ = formatRawVal(
        arm?.specification?.sectionModulusCm3 ??
          arm?.sectionModulusCm3 ??
          geomArm.sectionModulusCm3,
      );

      const armFixLoadVal = arm?.totalFixLoadN ?? arm?.verticalLoadN;
      const armWindLoadVal =
        arm?.windLoadN ?? arm?.totalWindLoadN ?? arm?.horizontalLoadN;
      const armMwDisplay = toFixed1(
        arm?.totalFixLoadMomentNm ?? arm?.fixLoadMomentNm,
      );
      const armMpDisplay = toFixed1(
        arm?.totalWindMomentNm ?? arm?.windMomentNm,
      );
      const armMmaxDisplay = toFixed1(arm?.bendingMomentNm);
      const armCalcStress = toFixed1(arm?.calculatedStressNMm2);
      const armAllowStress =
        arm?.allowableStressNMm2 != null
          ? String(Math.round(Number(arm.allowableStressNMm2)))
          : officialReport?.allowableStressNMm2 != null
            ? String(Math.round(Number(officialReport.allowableStressNMm2)))
            : "";
      const armUtilRatio = formatRawVal(arm?.utilizationRatio);
      const isArmOk =
        arm?.status === "ok" ||
        (arm?.status !== "ng" &&
          arm?.utilizationRatio != null &&
          Number(arm.utilizationRatio) <= 1.0);

      // arm-*-1: Header 照明アーム-{n}の検討 + 1). 荷重計算
      blocks.push({
        id: `arm-${armSuffix}-1`,
        ptValue: 40,
        node: (
          <section className="pt-[40px]">
            <h2 className="page1-title">
              <span className="page1-number">{3 + sectionCounter++}.</span>
              <span className="page1-text tracking-[0.1em] jp">
                照明アームの検討
              </span>
              <span className="page1-text ml-[18px] tracking-[0.08em] jp">
                検討部:
              </span>
              <span className="page1-text ml-[14px] jp">φ</span>
              <span className="page1-text">{armDia}</span>
              <ReportTimesSign className="mx-[4px]" />
              <span className="page1-text">t{armThk}</span>
              <span className="page1-text ml-[20px]">{armMaterial}</span>
              <span className="page1-text ml-[20px]">
                Z = {armZ} cm<sup>3</sup>
              </span>
            </h2>

            <div className="flex flex-col">
              <div className="flex justify-start ml-[22px] mb-0">
                <span className="page1-number">1).</span>
                <span className="page1-text tracking-[0.1em] jp">荷重計算</span>
              </div>

              <div className="ml-[25px]">
                <table className="tables-pages">
                  <thead>
                    <tr className="tracking-[0.1em] jp">
                      <th className="col-num" rowSpan={2}></th>
                      <th rowSpan={2}>名 称</th>
                      <th className="col-left" colSpan={1}>
                        単位重量
                      </th>
                      <th className="col-left" rowSpan={2}>
                        個数
                      </th>
                      <th className="col-left" rowSpan={1}>
                        固定荷重
                      </th>
                      <th className="col-gap"></th>
                      <th className="col-right" colSpan={1}>
                        受風面積
                      </th>
                      <th className="col-right" colSpan={1}>
                        風力係数
                      </th>
                      <th className="col-right" colSpan={1}>
                        単位風荷重
                      </th>
                      <th className="col-right" colSpan={1}>
                        個数
                      </th>
                      <th className="col-right" colSpan={1}>
                        風荷重
                      </th>
                    </tr>

                    <tr>
                      <th className="col-left">W(N)</th>
                      <th className="col-left">(N)</th>
                      <th className="col-gap"></th>
                      <th className="col-right">
                        (m<sup>2</sup>)
                      </th>
                      <th className="col-right">C</th>
                      <th className="col-right">P(N)</th>
                      <th className="tracking-[0.1em] jp">(受風物)</th>
                      <th className="col-right">(N)</th>
                    </tr>
                  </thead>

                  <tbody>
                    {loads.map((load, i) => {
                      const unitWeightVal =
                        load.unitWeightN ??
                        (load.fixLoadN != null && load.quantity
                          ? Number(load.fixLoadN) / Number(load.quantity)
                          : "");
                      const areaVal =
                        load.projectedAreaM2 ??
                        load.projectedAreaPerUnitM2 ??
                        "";
                      const unitWindLoadVal =
                        load.windLoadPerUnitN ??
                        (load.windLoadN != null && load.quantity
                          ? Number(load.windLoadN) / Number(load.quantity)
                          : "");

                      return (
                        <tr key={i}>
                          <td className="col-num">{i + 1}</td>
                          <td className="col-1 tracking-[0.1em] jp">
                            {load.name ?? ""}
                          </td>
                          <td className="col-left">
                            {toFixed1(unitWeightVal)}
                          </td>
                          <td className="col-left">
                            {formatRawVal(load.quantity)}
                          </td>
                          <td className="col-left">
                            {toFixed1(load.fixLoadN)}
                          </td>
                          <td className="col-gap"></td>
                          <td className="col-right">{toFixed3(areaVal)}</td>
                          <td className="col-right">
                            {toFixed1(load.windCoefficient)}
                          </td>
                          <td className="col-right">
                            {toFixed1(unitWindLoadVal)}
                          </td>
                          <td className="col-right">
                            {formatRawVal(load.windQuantity ?? load.quantity)}
                          </td>
                          <td className="col-right">
                            {toFixed1(load.windLoadN)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>

                  <tfoot>
                    <tr>
                      <td className="col-num"></td>
                      <td className="col-1-tf"></td>
                      <td colSpan={2} className="tfoot-title col-left">
                        <span className="tracking-[0.1em] jp">鉛直力 </span>N
                        {armVarSuffix}=
                      </td>
                      <td className="tfoot-value col-left">
                        {toFixed1(armFixLoadVal)}
                      </td>
                      <td className="col-gap"></td>
                      <td colSpan={4} className="tfoot-title col-right">
                        <span className="tracking-[0.1em] jp">水平力 </span>
                        Pmax{armVarSuffix}=
                      </td>
                      <td colSpan={1} className="tfoot-value col-right">
                        {toFixed1(armWindLoadVal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </section>
        ),
      });

      // arm-*-2: 2). 固定時曲げモーメント
      blocks.push({
        id: `arm-${armSuffix}-2`,
        node: (
          <section className="pt-[20px]">
            <div className="flex flex-col">
              <div className="flex justify-start ml-[22px] mb-0">
                <span className="page1-number">2).</span>
                <span className="page1-text tracking-[0.1em] jp">
                  固定時曲げモーメント
                </span>
              </div>
              <div className="flex justify-start ml-[44px]">
                <span className="mr-[4px]">Mw{armVarSuffix} =</span>
                <span>{armMwDisplay ? `${armMwDisplay} N・m` : "N・m"}</span>
              </div>
            </div>
          </section>
        ),
      });

      // arm-*-3: 3). 風時曲げモーメント
      blocks.push({
        id: `arm-${armSuffix}-3`,
        node: (
          <section className="pt-[20px]">
            <div className="flex flex-col">
              <div className="flex justify-start ml-[22px] mb-0">
                <span className="page1-number">3).</span>
                <span className="page1-text tracking-[0.1em] jp">
                  風時曲げモーメント
                </span>
              </div>
              <div className="flex justify-start ml-[44px]">
                <span className="mr-[4px]">Mp{armVarSuffix} =</span>
                <span>{armMpDisplay ? `${armMpDisplay} N・m` : "N・m"}</span>
              </div>
            </div>
          </section>
        ),
      });

      // arm-*-4: 4). 合成曲げモーメント
      blocks.push({
        id: `arm-${armSuffix}-4`,
        node: (
          <section className="pt-[20px]">
            <div className="flex flex-col">
              <div className="flex justify-start ml-[22px] mb-0">
                <span className="page1-number">4).</span>
                <span className="page1-text tracking-[0.1em] jp">
                  合成曲げモーメント
                </span>
              </div>
              <div className="flex justify-start ml-[44px]">
                <span className="mr-[4px]">
                  Mmax{armVarSuffix} = (Mw{armVarSuffix}
                  <sup>2</sup>+Mp{armVarSuffix}
                  <sup>2</sup>)<sup>0.5</sup> =
                </span>
                <span>
                  {armMmaxDisplay ? `${armMmaxDisplay} N・m` : "N・m"}
                </span>
              </div>
            </div>
          </section>
        ),
      });

      // arm-*-5: 5). 曲げ応力度
      blocks.push({
        id: `arm-${armSuffix}-5`,
        node: (
          <section className="pt-[20px]">
            <div className="flex flex-col">
              <div className="flex justify-start ml-[22px] mb-0">
                <span className="page1-number">5).</span>
                <span className="page1-text tracking-[0.1em] jp">
                  曲げ応力度
                </span>
              </div>

              <div className="flex justify-start ml-[44px]">
                <span className="mr-[4px] tracking-[0.1em]">cσb =</span>
                <span className="mr-[4px]">M{armVarSuffix}/Z =</span>
                <span>
                  {armCalcStress} N/mm<sup>2</sup>
                </span>
              </div>

              <div className="ml-[68px] leading-none inline-block">
                <div className="inline-block">
                  <div className="flex items-center whitespace-nowrap">
                    <div className="flex flex-col items-center">
                      <div className="border-b border-black pb-[3px] tracking-[0.1em] px-1.5">
                        cσb
                      </div>
                      <div className="mt-[3px] tracking-[0.05em]">sfb</div>
                    </div>
                    <div className="mx-2">=</div>
                    <div className="flex flex-col items-center">
                      <div className="border-b border-black pb-[3px] px-1.5">
                        {armCalcStress}
                      </div>
                      <div className="mt-[3px]">{armAllowStress}</div>
                    </div>
                    <div className="mx-2">=</div>
                    <div className="flex items-center">
                      <span>{armUtilRatio}</span>
                      <span className="mx-3.5">{isArmOk ? "<" : ">"}</span>
                      <span className="pr-4">
                        {armUtilRatio
                          ? `1.0・・・${isArmOk ? "O.K" : "N.G"}`
                          : ""}
                      </span>
                    </div>
                  </div>
                  <div className="border-t border-black mt-[3px] w-full"></div>
                </div>
              </div>
            </div>
          </section>
        ),
      });
    });
  }

  // ── 1. JIKA TERSEDIA OFFICIAL REPORT DARI BACKEND (/runs/{runId}/report) ──
  const sections = officialReport?.sections;
  const foundation = officialReport?.foundation;

  if (sections && Array.isArray(sections) && sections.length > 0) {
    const armMwRefLabel =
      reportArms.length > 0
        ? reportArms.map((_, i) => `MwA${i + 1}`).join("+")
        : "MwA1";

    // Identifikasi section tambahan milik Opening (momentSource === "actual_opening_height")
    // agar selalu ditempatkan di urutan paling bawah setelah 支持柱 terakhir (sebelum 基礎部に加わる応力),
    // dengan judul 開口部下端高さでの応力算出, tanpa Z, dan tanpa 曲げ応力度.
    const openingPartsList = normalizeOpeningParts(officialReport);
    const openingEvalHeights = openingPartsList
      .filter((p) => p?.momentSource === "actual_opening_height")
      .map((p) => {
        const raw = p?.momentEvaluationHeightM ?? p?.evaluationHeightM;
        return raw != null && raw !== "" ? Number(raw) : NaN;
      })
      .filter((h) => !Number.isNaN(h));

    let poleSections = [];
    const openingSections = [];

    if (openingEvalHeights.length === 0 || sections.length === 0) {
      // Tidak ada actual_opening_height (misal lowest_evaluated_height / tanpa opening):
      // langsung pakai sections apa adanya tanpa menjalankan logic pemisahan & pengurutan.
      poleSections = sections.map((sec) => ({
        section: sec,
        isOpeningSection: false,
      }));
    } else {
      const isSameHeightM = (a, b) =>
        a != null && b != null && Math.abs(Number(a) - Number(b)) < 1e-4;

      // Titik evaluasi asli pole murni dari response BE: titik terbawah sections + sambungan antar stepPoles
      const basePoleEvalPositions = [];
      const sectionPositions = sections
        .map((sec) =>
          sec?.evaluatedPositionM != null && sec.evaluatedPositionM !== ""
            ? Number(sec.evaluatedPositionM)
            : NaN,
        )
        .filter((n) => !Number.isNaN(n));
      if (sectionPositions.length > 0) {
        basePoleEvalPositions.push(Math.min(...sectionPositions));
      }
      const geom = officialReport?.geometry;
      const geomStepPoles = geom?.stepPoles;
      const isStandardPole =
        String(geom?.poleKind || "").toLowerCase() === "standard";
      const isSingleStepStandard =
        isStandardPole &&
        /\b(IS|LS|TS)\b/i.test(String(geom?.poleStandardName || ""));

      if (
        Array.isArray(geomStepPoles) &&
        geomStepPoles.length > 1 &&
        !isSingleStepStandard
      ) {
        const sortedTops = geomStepPoles
          .map((sp) => Number(sp?.topElevationM))
          .filter((n) => !Number.isNaN(n))
          .sort((a, b) => b - a);
        if (isStandardPole) {
          // Standard multi-step (IA, LA, TA): titik evaluasi struktural hanya topElevation pole ke-2 (+ titik terbawah)
          if (sortedTops[1] !== undefined) {
            basePoleEvalPositions.push(sortedTops[1]);
          }
        } else {
          // Custom multi-step: semua topElevationM selain segmen paling atas adalah titik sambungan antar step pole
          sortedTops.slice(1).forEach((h) => basePoleEvalPositions.push(h));
        }
      }

      sections.forEach((sec) => {
        const posM =
          sec?.evaluatedPositionM != null && sec.evaluatedPositionM !== ""
            ? Number(sec.evaluatedPositionM)
            : null;
        const matchesOpeningHeight =
          posM != null &&
          openingEvalHeights.some((oh) => isSameHeightM(posM, oh));
        const isNativePoleHeight =
          posM != null &&
          basePoleEvalPositions.some((ph) => isSameHeightM(posM, ph));

        if (matchesOpeningHeight && !isNativePoleHeight) {
          openingSections.push({ section: sec, isOpeningSection: true });
        } else {
          poleSections.push({ section: sec, isOpeningSection: false });
        }
      });
    }

    const orderedSections = [...poleSections, ...openingSections];

    orderedSections.forEach(({ section: s, isOpeningSection }, index) => {
      const suffix = index + 1;
      const rows = s.rows || [];
      const sectionHasOhw =
        rows.some((r) => r?.kind === "overhead_wire") ||
        (s.wireTensionMomentNm != null && Number(s.wireTensionMomentNm) > 0);
      const sectionHasArm =
        rows.some(
          (r) =>
            r?.kind === "arm" ||
            r?.kind === "arm_object" ||
            r?.kind === "arm_body",
        ) ||
        (s.armFixLoadMomentNm != null && Number(s.armFixLoadMomentNm) > 0);
      const hasCombinedMoment = sectionHasArm || sectionHasOhw;
      const tablePmaxVal = sectionHasOhw
        ? (s.windLoadN ?? s.horizontalLoadN)
        : s.horizontalLoadN;

      // c1 = (Consideration of pillars / Opening lower-edge stress) & 荷重計算 (Load calculation)
      blocks.push({
        id: `c1-${suffix}`,
        ptValue: 40,
        node: (
          <section className="pt-[40px]">
            <h2 className="page1-title">
              <span className="page1-number">{3 + sectionCounter++}.</span>
              {isOpeningSection ? (
                <>
                  <span className="page1-text tracking-[0.1em] jp">
                    開口部下端高さでの応力算出
                  </span>
                  <span className="page1-text ml-[18px] tracking-[0.08em] jp">
                    検討部:
                  </span>
                  <span className="page1-text ml-[14px] jp">φ</span>
                  <span className="page1-text">
                    {formatRawVal(s.diameterMm)}
                  </span>
                  <ReportTimesSign className="mx-[4px]" />
                  <span className="page1-text">
                    t{formatRawVal(s.thicknessMm)}
                  </span>
                  <span className="page1-text ml-[20px]">
                    {s.materialName || ""}
                  </span>
                </>
              ) : (
                <>
                  <span className="page1-text tracking-[0.1em] jp">
                    支持柱の検討
                  </span>
                  <span className="page1-text ml-[18px] tracking-[0.08em] jp">
                    検討部:
                  </span>
                  <span className="page1-text ml-[14px] jp">φ</span>
                  <span className="page1-text">
                    {formatRawVal(s.diameterMm)}
                  </span>
                  <ReportTimesSign className="mx-[4px]" />
                  <span className="page1-text">
                    t{formatRawVal(s.thicknessMm)}
                  </span>
                  <span className="page1-text ml-[20px]">
                    {s.materialName || ""}
                  </span>
                  <span className="page1-text ml-[20px]">
                    Z = {formatRawVal(s.sectionModulusCm3)} cm<sup>3</sup>
                  </span>
                </>
              )}
            </h2>

            <div className="flex flex-col">
              <div className="flex justify-start ml-[22px] mb-0">
                <span className="page1-number">1).</span>
                <span className="page1-text tracking-[0.1em] jp">荷重計算</span>
              </div>

              <div className="ml-[25px]">
                <table className="tables-pages">
                  <thead>
                    <tr className="tracking-[0.1em] jp">
                      <th className="col-num" rowSpan={2}></th>
                      <th rowSpan={2}>名 称</th>
                      <th className="col-left" colSpan={1}>
                        単位重量
                      </th>
                      <th className="col-left" rowSpan={2}>
                        個数
                      </th>
                      <th className="col-left" rowSpan={1}>
                        固定荷重
                      </th>
                      <th className="col-gap"></th>
                      <th className="col-right" colSpan={1}>
                        受風面積
                      </th>
                      <th className="col-right" colSpan={1}>
                        風力係数
                      </th>
                      <th className="col-right" colSpan={1}>
                        単位風荷重
                      </th>
                      <th className="col-right" colSpan={1}>
                        個数
                      </th>
                      <th className="col-right" colSpan={1}>
                        風荷重
                      </th>
                    </tr>

                    <tr>
                      <th className="col-left">W(N)</th>
                      <th className="col-left">(N)</th>
                      <th className="col-gap"></th>
                      <th className="col-right">
                        (m<sup>2</sup>)
                      </th>
                      <th className="col-right">C</th>
                      <th className="col-right">P(N)</th>
                      <th className="tracking-[0.1em] jp">(受風物)</th>
                      <th className="col-right">(N)</th>
                    </tr>
                  </thead>

                  <tbody>
                    {rows.map((row, i) => {
                      const unitWeightVal =
                        row.unitWeightN ??
                        (row.fixLoadN != null && row.quantity
                          ? Number(row.fixLoadN) / Number(row.quantity)
                          : "");

                      const areaVal =
                        row.projectedAreaM2 ?? row.projectedAreaPerUnitM2 ?? "";

                      const unitWindLoadVal =
                        row.windLoadPerUnitN ??
                        (row.windLoadN != null && row.quantity
                          ? Number(row.windLoadN) / Number(row.quantity)
                          : "");

                      return (
                        <tr key={i}>
                          <td className="col-num">{i + 1}</td>
                          <td className="col-1 tracking-[0.1em] jp">
                            {row.name ?? ""}
                          </td>
                          <td className="col-left">
                            {toFixed1(unitWeightVal)}
                          </td>
                          <td className="col-left">
                            {formatRawVal(row.quantity)}
                          </td>
                          <td className="col-left">{toFixed1(row.fixLoadN)}</td>
                          <td className="col-gap"></td>
                          <td className="col-right">{toFixed3(areaVal)}</td>
                          <td className="col-right">
                            {toFixed1(row.windCoefficient)}
                          </td>
                          <td className="col-right">
                            {toFixed1(unitWindLoadVal)}
                          </td>
                          <td className="col-right">
                            {formatRawVal(row.windQuantity ?? row.quantity)}
                          </td>
                          <td className="col-right">
                            {toFixed1(row.windLoadN)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>

                  <tfoot>
                    <tr>
                      <td className="col-num"></td>
                      <td className="col-1-tf"></td>
                      <td colSpan={2} className="tfoot-title col-left">
                        <span className="tracking-[0.1em] jp">鉛直力 </span>N
                        {suffix}=
                      </td>
                      <td className="tfoot-value col-left">
                        {toFixed1(s.verticalLoadN)}
                      </td>
                      <td className="col-gap"></td>
                      <td colSpan={4} className="tfoot-title col-right">
                        <span className="tracking-[0.1em] jp">水平力 </span>
                        Pmax{suffix}=
                      </td>
                      <td colSpan={1} className="tfoot-value col-right">
                        {toFixed1(tablePmaxVal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>

                {sectionHasOhw && (
                  <div className="mt-[1px] ml-[35px] jp tracking-[0.05em]">
                    (支持柱の負担する架空線の重量及び、風荷重はスパンの半分を負担するものとする。)
                  </div>
                )}
              </div>
            </div>
          </section>
        ),
      });

      let subNum = 2;

      // Jika section memiliki arm, tambahkan sub 固定時曲げモーメント tepat sebelum Mp
      if (sectionHasArm) {
        const mwSubNumber = subNum++;
        const rawMwVal = s.armFixLoadMomentNm;
        const mwDisplay =
          rawMwVal !== undefined && rawMwVal !== null && rawMwVal !== ""
            ? toFixed1(rawMwVal)
            : "";

        blocks.push({
          id: `c2-mw-${suffix}`,
          node: (
            <section className="pt-[20px]">
              <div className="flex flex-col">
                <div className="flex justify-start ml-[22px] mb-0">
                  <span className="page1-number">{mwSubNumber}).</span>
                  <span className="page1-text tracking-[0.1em] jp">
                    固定時曲げモーメント
                  </span>
                </div>
                <div className="flex justify-start ml-[44px]">
                  <span className="mr-[4px]">
                    Mw{suffix} = {armMwRefLabel} =
                  </span>
                  <span>{mwDisplay ? `${mwDisplay} N・m` : "N・m"}</span>
                </div>
              </div>
            </section>
          ),
        });
      }

      // c2 = 風時曲げモーメント (Bending Moment due to Wind — ambil dari ordinaryWindMomentNm)
      const mpSubNumber = subNum++;
      const rawMpVal =
        s.ordinaryWindMomentNm ??
        s.windBendingMomentNm ??
        s.wind_bending_moment_nm ??
        s.windMomentNm ??
        s.wind_moment_nm ??
        (!hasCombinedMoment ? s.bendingMomentNm : undefined);
      const mpDisplay =
        rawMpVal !== undefined && rawMpVal !== null && rawMpVal !== ""
          ? toFixed1(rawMpVal)
          : "";

      blocks.push({
        id: `c2-${suffix}`,
        node: (
          <section className="pt-[20px]">
            <div className="flex flex-col">
              <div className="flex justify-start ml-[22px] mb-0">
                <span className="page1-number">{mpSubNumber}).</span>
                <span className="page1-text tracking-[0.1em] jp">
                  風時曲げモーメント
                </span>
              </div>
              <div className="flex justify-start ml-[44px]">
                <span className="mr-[4px]">Mp{suffix} =</span>
                <span>{mpDisplay ? `${mpDisplay} N・m` : "N・m"}</span>
              </div>
            </div>
          </section>
        ),
      });

      // Jika section mengandung OHW, tambahkan sub 架空線張力による曲げモーメント (MT)
      if (sectionHasOhw) {
        const mtSubNumber = subNum++;
        const rawMtVal =
          s.wireTensionMomentNm ??
          s.wire_tension_moment_nm ??
          s.tensionMomentNm ??
          s.tension_moment_nm ??
          s.windTensionMomentNm ??
          s.wind_tension_moment_nm;
        const mtDisplay =
          rawMtVal !== undefined && rawMtVal !== null && rawMtVal !== ""
            ? toFixed1(rawMtVal)
            : "";

        blocks.push({
          id: `c2-mt-${suffix}`,
          node: (
            <section className="pt-[20px]">
              <div className="flex flex-col">
                <div className="flex justify-start ml-[22px] mb-0">
                  <span className="page1-number">{mtSubNumber}).</span>
                  <span className="page1-text tracking-[0.1em] jp">
                    架空線張力による曲げモーメント
                  </span>
                </div>
                <div className="flex justify-start ml-[44px]">
                  <span className="mr-[4px]">MT{suffix} =</span>
                  <span>{mtDisplay ? `${mtDisplay} N・m` : "N・m"}</span>
                </div>
              </div>
            </section>
          ),
        });
      }

      // Jika section mengandung Arm dan/atau OHW, tambahkan sub 合成曲げモーメント (Mmax = bendingMomentNm)
      if (hasCombinedMoment) {
        const mmaxSubNumber = subNum++;
        const mmaxDisplay =
          s.bendingMomentNm !== undefined &&
          s.bendingMomentNm !== null &&
          s.bendingMomentNm !== ""
            ? toFixed1(s.bendingMomentNm)
            : "";

        blocks.push({
          id: `c2-mmax-${suffix}`,
          node: (
            <section className="pt-[20px]">
              <div className="flex flex-col">
                <div className="flex justify-start ml-[22px] mb-0">
                  <span className="page1-number">{mmaxSubNumber}).</span>
                  <span className="page1-text tracking-[0.1em] jp">
                    合成曲げモーメント
                  </span>
                </div>
                <div className="flex justify-start ml-[44px]">
                  <span className="mr-[4px]">
                    Mmax{suffix} ={" "}
                    {sectionHasArm && sectionHasOhw ? (
                      <>
                        {"{"}Mw{suffix}
                        <sup>2</sup>+Mp{suffix}
                        <sup>2</sup>+MT{suffix}
                        <sup>2</sup>
                        {"}"}
                        <sup>0.5</sup> =
                      </>
                    ) : sectionHasArm ? (
                      <>
                        (Mw{suffix}
                        <sup>2</sup>+Mp{suffix}
                        <sup>2</sup>)<sup>0.5</sup> =
                      </>
                    ) : (
                      <>
                        {"{"}Mp{suffix}
                        <sup>2</sup>+MT{suffix}
                        <sup>2</sup>
                        {"}"}
                        <sup>0.5</sup> =
                      </>
                    )}
                  </span>
                  <span>{mmaxDisplay ? `${mmaxDisplay} N・m` : "N・m"}</span>
                </div>
              </div>
            </section>
          ),
        });
      }

      // c3 = 曲げ応力度 (Bending Stress — tidak ditampilkan untuk section 開口部下端高さでの応力算出)
      if (!isOpeningSection) {
        const stressSubNumber = subNum++;
        const calcStress = toFixed1(s.calculatedStressNMm2);
        const allowStress =
          s.allowableStressNMm2 != null
            ? String(Math.round(Number(s.allowableStressNMm2)))
            : officialReport?.allowableStressNMm2 != null
              ? String(Math.round(Number(officialReport.allowableStressNMm2)))
              : "";
        const utilRatio = formatRawVal(s.utilizationRatio);
        const isOk =
          s.status === "ok" ||
          (s.status !== "ng" &&
            s.utilizationRatio != null &&
            Number(s.utilizationRatio) <= 1.0);

        blocks.push({
          id: `c3-${suffix}`,
          node: (
            <section className="pt-[20px]">
              <div className="flex flex-col">
                <div className="flex justify-start ml-[22px] mb-0">
                  <span className="page1-number">{stressSubNumber}).</span>
                  <span className="page1-text tracking-[0.1em] jp">
                    曲げ応力度
                  </span>
                </div>

                <div className="flex justify-start ml-[44px]">
                  <span className="mr-[4px] tracking-[0.1em]">cσb =</span>
                  <span className="mr-[4px]">
                    {hasCombinedMoment
                      ? `Mmax${suffix}/Z =`
                      : `Mp${suffix}/Z =`}
                  </span>
                  <span>
                    {calcStress} N/mm<sup>2</sup>
                  </span>
                </div>

                <div className="ml-[68px] leading-none inline-block">
                  <div className="inline-block">
                    <div className="flex items-center whitespace-nowrap">
                      <div className="flex flex-col items-center">
                        <div className="border-b border-black pb-[3px] tracking-[0.1em] px-1.5">
                          cσb
                        </div>
                        <div className="mt-[3px] tracking-[0.05em]">sfb</div>
                      </div>
                      <div className="mx-2">=</div>
                      <div className="flex flex-col items-center">
                        <div className="border-b border-black pb-[3px] px-1.5">
                          {calcStress}
                        </div>
                        <div className="mt-[3px]">{allowStress}</div>
                      </div>
                      <div className="mx-2">=</div>
                      <div className="flex items-center">
                        <span>{utilRatio}</span>
                        <span className="mx-3.5">{isOk ? "<" : ">"}</span>
                        <span className="pr-4">
                          {utilRatio ? `1.0・・・${isOk ? "O.K" : "N.G"}` : ""}
                        </span>
                      </div>
                    </div>
                    <div className="border-t border-black mt-[3px] w-full"></div>
                  </div>
                </div>
              </div>
            </section>
          ),
        });
      }
    });

    // c4 = 基礎部に加わる応力 (Stress applied to the foundation — fallback selalu ke poleSection terbawah)
    const lastPoleSection =
      poleSections[poleSections.length - 1]?.section ??
      sections[sections.length - 1];
    const fVert = foundation?.verticalLoadN ?? lastPoleSection?.verticalLoadN;
    const fHoriz =
      foundation?.horizontalLoadN ?? lastPoleSection?.horizontalLoadN;
    const fMoment =
      foundation?.bendingMomentNm ?? lastPoleSection?.bendingMomentNm;

    blocks.push({
      id: "c4",
      ptValue: 40,
      node: (
        <section className="pt-[40px]">
          <h2 className="page1-title">
            <span className="page1-number">{3 + sectionCounter++}.</span>
            <span className="page1-text tracking-[0.1em] jp">
              基礎部に加わる応力
            </span>
          </h2>

          <div className="flex justify-start ml-[22px]">
            <div className="flex flex-col mb-0 mr-8">
              <div className="page1-text tracking-[0.1em] jp">・鉛直力</div>
              <div className="page1-text tracking-[0.1em] jp">・水平力</div>
              <div className="page1-text tracking-[0.1em] jp">
                ・曲げモーメント
              </div>
            </div>
            <div className="flex flex-col mb-0 mr-1">
              <div className="page1-text">N</div>
              <div className="page1-text">P</div>
              <div className="page1-text">M</div>
            </div>
            <div className="flex flex-col mb-0 mr-1">
              <div className="page1-text">=</div>
              <div className="page1-text">=</div>
              <div className="page1-text">=</div>
            </div>
            <div className="flex flex-col mb-0">
              <div className="page1-text">{toFixed1(fVert)} N</div>
              <div className="page1-text">
                {hasOverheadWires ? (
                  <>{toFixed1(fHoriz)} N</>
                ) : (
                  <>{toFixed1(fHoriz)} N</>
                )}
              </div>
              <div className="page1-text">{toFixed1(fMoment)} N・m</div>
            </div>
          </div>
        </section>
      ),
    });

    // Dedicated standalone opening page(s): Box (■BOX開口部断面性能の算定) atau R-type (○開口部断面での検討)
    blocks.push(...createOpeningDedicatedBlocks(officialReport));

    return blocks;
  }

  // ── 2. FALLBACK KALAU DATA RESMI BELUM TERSEDIA ──
  // Pure data input/kalkulasi tanpa nilai dummy palsu (tanpa 149.6, 185.9, 709.8, 1596.0, dll.)
  results?.forEach((r, index) => {
    const rows = getRowsForStep(index, results, resultsDo, poleConfig);
    const suffix = index + 1;

    // c1 = (Consideration of pillars) & 荷重計算 (Load calculation)
    blocks.push({
      id: `c1-${suffix}`,
      ptValue: 40,
      node: (
        <section className="pt-[40px]">
          <h2 className="page1-title">
            <span className="page1-number">{3 + sectionCounter++}.</span>
            <span className="page1-text tracking-[0.1em] jp">支持柱の検討</span>
            <span className="page1-text ml-[18px] tracking-[0.08em] jp">
              検討部:
            </span>
            <span className="page1-text ml-[14px] jp">φ</span>
            <span className="page1-text">{formatRawVal(r?.lowerDiameter)}</span>
            <ReportTimesSign className="mx-[4px]" />
            <span className="page1-text">
              t{formatRawVal(r?.lowerThickness)}
            </span>
            <span className="page1-text ml-[20px]">{r?.material ?? ""}</span>
            <span className="page1-text ml-[20px]">
              Z = {formatRawVal(r?.sectionModulus)} cm<sup>3</sup>
            </span>
          </h2>

          <div className="flex flex-col">
            <div className="flex justify-start ml-[22px] mb-0">
              <span className="page1-number">1).</span>
              <span className="page1-text tracking-[0.1em] jp">荷重計算</span>
            </div>

            <div className="ml-[25px]">
              <table className="tables-pages">
                <thead>
                  <tr className="tracking-[0.1em] jp">
                    <th className="col-num" rowSpan={2}></th>
                    <th rowSpan={2}>名 称</th>
                    <th className="col-left" colSpan={1}>
                      単位重量
                    </th>
                    <th className="col-left" rowSpan={2}>
                      個数
                    </th>
                    <th className="col-left" rowSpan={1}>
                      固定荷重
                    </th>
                    <th className="col-gap"></th>
                    <th className="col-right" colSpan={1}>
                      受風面積
                    </th>
                    <th className="col-right" colSpan={1}>
                      風力係数
                    </th>
                    <th className="col-right" colSpan={1}>
                      単位風荷重
                    </th>
                    <th className="col-right" colSpan={1}>
                      個数
                    </th>
                    <th className="col-right" colSpan={1}>
                      風荷重
                    </th>
                  </tr>

                  <tr>
                    <th className="col-left">W(N)</th>
                    <th className="col-left">(N)</th>
                    <th className="col-gap"></th>
                    <th className="col-right">
                      (m<sup>2</sup>)
                    </th>
                    <th className="col-right">C</th>
                    <th className="col-right">P(N)</th>
                    <th className="tracking-[0.1em] jp">(受風物)</th>
                    <th className="col-right">(N)</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      <td className="col-num">{i + 1}</td>

                      {row.type === "do" && (
                        <>
                          <td className="col-1 tracking-[0.1em] jp">
                            {row.data.name ?? ""}
                          </td>
                          <td className="col-left">
                            {formatRawVal(
                              row.data.unitWeight ?? row.data.fixLoad,
                            )}
                          </td>
                          <td className="col-left">
                            {formatRawVal(row.data.quantity)}
                          </td>
                          <td className="col-left">
                            {formatRawVal(row.data.fixLoad)}
                          </td>
                          <td className="col-gap"></td>
                          <td className="col-right">
                            {formatRawVal(row.data.frontArea)}
                          </td>
                          <td className="col-right">
                            {formatRawVal(row.data.cf)}
                          </td>
                          <td className="col-right">
                            {formatRawVal(
                              row.data.windLoadPerUnit ??
                                row.data.windLoadAreaFront,
                            )}
                          </td>
                          <td className="col-right">
                            {formatRawVal(row.data.quantity)}
                          </td>
                          <td className="col-right">
                            {formatRawVal(
                              row.data.windLoad ?? row.data.windLoadAreaFront,
                            )}
                          </td>
                        </>
                      )}

                      {row.type === "pole" && (
                        <>
                          <td className="col-1 tracking-[0.1em] jp">
                            {row.data.name ?? ""}
                          </td>
                          <td className="col-left">
                            {formatRawVal(
                              row.data.unitWeight ?? row.data.fixLoad,
                            )}
                          </td>
                          <td className="col-left">
                            {formatRawVal(row.data.quantity)}
                          </td>
                          <td className="col-left">
                            {formatRawVal(row.data.fixLoad)}
                          </td>
                          <td className="col-gap"></td>
                          <td className="col-right">
                            {formatRawVal(row.data.frontArea)}
                          </td>
                          <td className="col-right">
                            {formatRawVal(row.data.cf)}
                          </td>
                          <td className="col-right">
                            {formatRawVal(
                              row.data.windLoadPerUnit ?? row.data.windLoad,
                            )}
                          </td>
                          <td className="col-right">
                            {formatRawVal(row.data.quantity)}
                          </td>
                          <td className="col-right">
                            {formatRawVal(row.data.windLoad)}
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>

                <tfoot>
                  <tr>
                    <td className="col-num"></td>
                    <td className="col-1-tf"></td>
                    <td colSpan={2} className="tfoot-title col-left">
                      <span className="tracking-[0.1em] jp">鉛直力 </span>N
                      {index + 1}=
                    </td>
                    <td className="tfoot-value col-left">
                      {formatRawVal(r?.verticalLoadN ?? r?.totalVerticalLoad)}
                    </td>
                    <td className="col-gap"></td>
                    <td colSpan={4} className="tfoot-title col-right">
                      <span className="tracking-[0.1em] jp">水平力 </span>
                      Pmax{index + 1}=
                    </td>
                    <td colSpan={1} className="tfoot-value col-right">
                      {formatRawVal(
                        r?.horizontalLoadN ?? r?.totalHorizontalLoad,
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </section>
      ),
    });

    // c2 = 風時曲げモーメント (Bending Moment due to Wind)
    blocks.push({
      id: `c2-${suffix}`,
      node: (
        <section className="pt-[20px]">
          <div className="flex flex-col">
            <div className="flex justify-start ml-[22px] mb-0">
              <span className="page1-number">2).</span>
              <span className="page1-text tracking-[0.1em] jp">
                風時曲げモーメント
              </span>
            </div>

            <div className="flex justify-start ml-[44px]">
              <span className="mr-[4px]">Mp{index + 1} =</span>
              <span>
                {formatRawVal(r?.bendingMomentNm ?? r?.bendingMoment)} N・m
              </span>
            </div>
          </div>
        </section>
      ),
    });

    // c3 = 曲げ応力度 (Bending Stress)
    const calcStress = formatRawVal(
      r?.calculatedStressNMm2 ?? r?.bendingStress,
    );
    const allowStress = formatRawVal(
      r?.allowableStressNMm2 ?? r?.allowableStress,
    );
    const utilRatio = formatRawVal(r?.utilizationRatio ?? r?.safetyRatio);
    const isOk =
      r?.status === "ok" ||
      (r?.utilizationRatio != null && Number(r.utilizationRatio) <= 1.0) ||
      (r?.safetyRatio != null && Number(r.safetyRatio) <= 1.0);

    blocks.push({
      id: `c3-${suffix}`,
      node: (
        <section className="pt-[20px]">
          <div className="flex flex-col">
            <div className="flex justify-start ml-[22px] mb-0">
              <span className="page1-number">3).</span>
              <span className="page1-text tracking-[0.1em] jp">曲げ応力度</span>
            </div>

            <div className="flex justify-start ml-[44px]">
              <span className="mr-[4px] tracking-[0.1em]">cσb =</span>
              <span className="mr-[4px]">Mp{index + 1}/Z =</span>
              <span>
                {calcStress} N/mm<sup>2</sup>
              </span>
            </div>

            <div className="ml-[68px] leading-none inline-block">
              <div className="inline-block">
                <div className="flex items-center whitespace-nowrap">
                  <div className="flex flex-col items-center">
                    <div className="border-b border-black pb-[3px] tracking-[0.1em] px-1.5">
                      cσb
                    </div>
                    <div className="mt-[3px] tracking-[0.05em]">sfb</div>
                  </div>
                  <div className="mx-2">=</div>
                  <div className="flex flex-col items-center">
                    <div className="border-b border-black pb-[3px] px-1.5">
                      {calcStress}
                    </div>
                    <div className="mt-[3px]">{allowStress}</div>
                  </div>
                  <div className="mx-2">=</div>
                  <div className="flex items-center">
                    <span>{utilRatio}</span>
                    <span className="mx-3.5">&lt;</span>
                    <span className="pr-4">
                      {utilRatio ? `1.0・・・${isOk ? "O.K" : "N.G"}` : ""}
                    </span>
                  </div>
                </div>
                <div className="border-t border-black mt-[3px] w-full"></div>
              </div>
            </div>
          </div>
        </section>
      ),
    });
  });

  // c4 = 基礎部に加わる応力 (Stress applied to the foundation)
  const lastSection = results?.[results.length - 1];
  const fVert = formatRawVal(
    foundation?.verticalLoadN ?? lastSection?.verticalLoadN,
  );
  const fHoriz = formatRawVal(
    foundation?.horizontalLoadN ?? lastSection?.horizontalLoadN,
  );
  const fMoment = formatRawVal(
    foundation?.bendingMomentNm ?? lastSection?.bendingMomentNm,
  );

  if (results && results.length > 0) {
    blocks.push({
      id: "c4",
      ptValue: 40,
      node: (
        <section className="pt-[40px]">
          <h2 className="page1-title">
            <span className="page1-number">{3 + sectionCounter++}.</span>
            <span className="page1-text tracking-[0.1em] jp">
              基礎部に加わる応力
            </span>
          </h2>

          <div className="flex justify-start ml-[22px]">
            <div className="flex flex-col mb-0 mr-8">
              <div className="page1-text tracking-[0.1em] jp">・鉛直力</div>
              <div className="page1-text tracking-[0.1em] jp">・水平力</div>
              <div className="page1-text tracking-[0.1em] jp">
                ・曲げモーメント
              </div>
            </div>
            <div className="flex flex-col mb-0 mr-1">
              <div className="page1-text">N</div>
              <div className="page1-text">P</div>
              <div className="page1-text">M</div>
            </div>
            <div className="flex flex-col mb-0 mr-1">
              <div className="page1-text">=</div>
              <div className="page1-text">=</div>
              <div className="page1-text">=</div>
            </div>
            <div className="flex flex-col mb-0">
              <div className="page1-text">{fVert} N</div>
              <div className="page1-text">{fHoriz} N</div>
              <div className="page1-text">{fMoment} N・m</div>
            </div>
          </div>
        </section>
      ),
    });

    // Dedicated standalone opening page(s): Box atau R-type (hanya tampil bila data opening tersedia dari BE)
    blocks.push(...createOpeningDedicatedBlocks(officialReport));
  }

  return blocks;
};
