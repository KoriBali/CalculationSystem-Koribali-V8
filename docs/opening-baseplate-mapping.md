# Dokumentasi Lengkap Mapping Opening & Baseplate (Frontend ↔ Backend ↔ Report)

Dokumen ini berisi seluruh pemetaan data untuk semua tipe **Opening** (3 tipe) dan **Baseplate** (4 tipe) pada aplikasi Pole Calculation, mencakup:
1. **Input Form FE → Request Payload BE** (`POST /api/project-tools/calculation/pole/calculate`, report preview, dan case run)
2. **Response Calculation BE → Tabel Hasil UI**
3. **Response Report Preview BE → Halaman Report A4** (`LightingPoleBlock.jsx`)

---

## Daftar Isi

- [Ringkasan Semua Tipe](#ringkasan-semua-tipe)
- [BAGIAN 1: OPENING](#bagian-1-opening)
  - [1.1 Mapping Input Form → Request Payload BE (`input.openingParts[]`)](#11-mapping-input-form--request-payload-be-inputopeningparts)
  - [1.2 Mapping Response BE Calculation → Tabel Hasil UI](#12-mapping-response-be-calculation--tabel-hasil-ui)
  - [1.3 Mapping Response BE Report Preview → Halaman Report](#13-mapping-response-be-report-preview--halaman-report)
    - [A. Box Type (`box`)](#a-box-type-box)
    - [B. R Type (`r_type`)](#b-r-type-r_type)
    - [C. Smart Type (`smart`)](#c-smart-type-smart)
  - [1.4 Matriks Perbandingan Cepat Tipe Opening](#14-matriks-perbandingan-cepat-tipe-opening)
- [BAGIAN 2: BASEPLATE](#bagian-2-baseplate)
  - [2.1 Mapping Input Form → Request Payload BE (`input.baseplates[]`)](#21-mapping-input-form--request-payload-be-inputbaseplates)
  - [2.2 Mapping Response BE Calculation → Tabel Hasil UI](#22-mapping-response-be-calculation--tabel-hasil-ui)
  - [2.3 Mapping Response BE Report Preview → Halaman Report](#23-mapping-response-be-report-preview--halaman-report)
    - [A. Square 4-Rib 4-Bolt (`square_4_rib_4_bolt`)](#a-square-4-rib-4-bolt-square_4_rib_4_bolt)
    - [B. Square 8-Rib 4-Bolt (`square_8_rib_4_bolt`)](#b-square-8-rib-4-bolt-square_8_rib_4_bolt)
    - [C. Square 8-Rib 8-Bolt (`square_8_rib_8_bolt`)](#c-square-8-rib-8-bolt-square_8_rib_8_bolt)
    - [D. Round 4-Rib 4-Bolt (`round_4_rib_4_bolt`)](#d-round-4-rib-4-bolt-round_4_rib_4_bolt)
  - [2.4 Matriks Perbandingan Cepat Tipe Baseplate](#24-matriks-perbandingan-cepat-tipe-baseplate)
- [BAGIAN 3: Aturan Formatting, Satuan & Konvensi Report](#bagian-3-aturan-formatting-satuan--konvensi-report)

---

## Ringkasan Semua Tipe

### A. Opening (3 Tipe)

| Label UI (`Select Opening Type`) | Value State FE | Value BE (`openingType`) | Payload `name` | Judul Halaman Report | File Gambar Report (`public/images/`) |
| --- | --- | --- | --- | --- | --- |
| **Box Type** | `box` | `box` | `"BOX"` | `■BOX開口部断面性能の算定` | `opening-box-report.png` (`912 × 798`) |
| **R Type** | `R` | `r_type` | `"R TYPE"` | `○開口部断面での検討` | `opening-r-report.png` (`684 × 679`) |
| **Smart Type** | `smart` | `smart` | `"SMART"` | `○開口部断面での検討` | `opening-smart-report.png` (`1000 × 664`) |

### B. Baseplate (4 Tipe)

| Label UI (`Select Baseplate Type`) | Value State FE | State Penyimpanan FE | Value BE (`baseplateType`) | Payload `name` | Judul Halaman Report | File Gambar Report (`public/images/`) |
| --- | --- | --- | --- | --- | --- | --- |
| **Square 4-Rib 4-Bolt Type** | `4rib` | `fourRibType` | `square_4_rib_4_bolt` | `"Baseplate"` | `■角ベース柱脚部の検討` | `baseplate-square-4rib-4bolt-report.png` (`682 × 575`) |
| **Square 8-Rib 4-Bolt Type** | `8rib4bolt` | `eightRibFourBoltType` | `square_8_rib_4_bolt` | `"Baseplate"` | `■角ベース柱脚部の検討` | `baseplate-square-8rib-4bolt-report.png` (`694 × 588`) |
| **Square 8-Rib 8-Bolt Type** | `8rib` | `eightRibType` | `square_8_rib_8_bolt` | `"Baseplate"` | `■角ベース柱脚部の検討` | `baseplate-square-8rib-8bolt-report.png` (`694 × 588`) |
| **Round 4-Rib 4-Bolt Type** | `round4rib4bolt` | `roundFourRibFourBoltType` | `round_4_rib_4_bolt` | `"Baseplate"` | `■丸ベース柱脚部の検討` | `baseplate-round-4rib-4bolt-report.png` (`564 × 582`) |

> **Sumber kode utama:**
> - Payload & parser Opening: `src/features/calculations/logic/opening/openingCalculation.js`
> - Payload & parser Baseplate: `src/features/calculations/logic/baseplate/baseplateCalculation.js`
> - Template Report A4: `src/features/report/components/templates/lighting-pole/LightingPoleBlock.jsx`

---

# BAGIAN 1: OPENING

## 1.1 Mapping Input Form → Request Payload BE (`input.openingParts[]`)

Endpoint: `POST /api/project-tools/calculation/pole/calculate` (dikirim sejajar dengan data Structural di dalam `input.openingParts`).

### A. Field Umum (Semua Tipe Opening)

| Label UI di Form | Field State FE | Satuan UI | Field Payload BE (`openingParts[0]`) | Satuan BE | Transformasi / Rumus |
| --- | --- | --- | --- | --- | --- |
| — (otomatis) | — | — | `name` | string | `"BOX"` / `"R TYPE"` / `"SMART"` |
| `Select Opening Type *` | `openingType.type` | — | `openingType` | enum | `"box"` → `"box"`, `"R"` → `"r_type"`, `"smart"` → `"smart"` |
| `Opening Center Height *` & `Opening Cut Length *` | `opSurfaceHeight` (`m`) & `opLength` (`mm`) | `m` & `mm` | `evaluationHeightM` | `m` | `Number((opSurfaceHeight - opLength / 2000).toFixed(6))` (tinggi tepi bawah bukaan) |
| `Select Moment Evaluation Height *` | `openingType.momentSource` | — | `momentSource` | enum | `"lowest_evaluated_height"` (`Lowest Height of Pole`, default) atau `"actual_opening_height"` (`Lowest Height of Opening`) |
| `Cut Width *` | `opWidth` | `mm` | `openingWidthMm` | `mm` | `Number(opWidth)` (tanpa konversi) |

> **Catatan `evaluatedPositionsM`:** Jika `momentSource === "actual_opening_height"`, nilai `evaluationHeightM` otomatis digabung ke `input.evaluatedPositionsM` (deduplikasi toleransi `1e-6 m`, diurutkan menurun tinggi → rendah, mis. `[0.45, 0]`).

### B. Field Spesifik per Tipe Opening

#### 1) Box Type (`openingType: "box"`)

| Label UI (`BoxTypeForm.jsx`) | Field State FE (`boxType`) | Satuan UI | Field Payload BE | Satuan BE | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `Opening Center Height *` | `opSurfaceHeight` | `m` | `evaluationHeightM` | `m` | `opSurfaceHeight - opLength / 2000` |
| `Opening Cut Length *` | `opLength` | `mm` | `evaluationHeightM` | `m` | Dipakai menghitung `evaluationHeightM` |
| `Cut Width *` | `opWidth` | `mm` | `openingWidthMm` | `mm` | Langsung |
| `Box Width *` | `boxWidth` | `mm` | `boxWidthMm` | `mm` | Langsung |
| `Box Dehaba *` | `boxDehaba` | `mm` | `boxDehabaMm` | `mm` | Langsung |
| `Box Thickness *` | `boxHeight` | `mm` | `boxThicknessMm` | `mm` | Langsung (state `boxHeight` → payload `boxThicknessMm`) |
| `Opening Direction *` | `openingDirection` | — | *(tidak dikirim)* | — | Khusus mode `Calculation & Drawing` (UI lokal) |

#### 2) R Type (`openingType: "r_type"`)

| Label UI (`RTypeForm.jsx`) | Field State FE (`rType`) | Satuan UI | Field Payload BE | Satuan BE | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `Opening Center Height *` | `opSurfaceHeight` | `m` | `evaluationHeightM` | `m` | `opSurfaceHeight - opLength / 2000` |
| `Opening Cut Length *` | `opLength` | `mm` | `evaluationHeightM` | `m` | Dipakai menghitung `evaluationHeightM` |
| `Cut Width *` | `opWidth` | `mm` | `openingWidthMm` | `mm` | Langsung |
| `Opening Direction *` | `openingDirection` | — | *(tidak dikirim)* | — | Khusus mode `Calculation & Drawing` (UI lokal) |

#### 3) Smart Type (`openingType: "smart"`)

| Label UI (`SmartTypeForm.jsx`) | Field State FE (`smartType`) | Satuan UI | Field Payload BE | Satuan BE | Keterangan |
| --- | --- | --- | --- | --- | --- |
| `Opening Center Height *` | `opSurfaceHeight` | `m` | `evaluationHeightM` | `m` | `opSurfaceHeight - opLength / 2000` |
| `Opening Cut Length *` | `opLength` | `mm` | `evaluationHeightM` | `m` | Dipakai menghitung `evaluationHeightM` |
| `Cut Width *` | `opWidth` | `mm` | `openingWidthMm` | `mm` | Langsung |
| `Flat Bar Thickness *` | `flatBarThickness` | `mm` | `flatBarThicknessMm` | `mm` | Langsung |
| `Flat Bar Length *` | `flatBarLength` | `mm` | `flatBarLengthMm` | `mm` | Langsung |
| `Flat Bar Distance *` | `flatBarDistance` | `mm` | `flatBarDistanceMm` | `mm` | Langsung |
| `Opening Direction *` | `openingDirection` | — | *(tidak dikirim)* | — | Khusus mode `Calculation & Drawing` (UI lokal) |

---

## 1.2 Mapping Response BE Calculation → Tabel Hasil UI

Sumber response: `res.opening` (fallback `res.display.opening`).

| Field Parsed FE | Sumber Field BE | Format / Aturan |
| --- | --- | --- |
| `status` | `opening.status` (fallback `governing.status` / `items[0].status`) | Uppercase (`"OK"` / `"NG"`) |
| `items[].name` | `opening.items[i].name` | Fallback `Opening-${idx + 1}` |
| `items[].openingType` | `opening.items[i].openingType` | Fallback dari payload |
| `items[].evaluationHeightM` | `opening.items[i].evaluationHeightM` | Fallback dari payload |
| `items[].utilizationRatio` | `opening.items[i].utilizationRatio` | Dibulatkan 3 desimal (`toFixed(3)`) |
| `items[].limit` | `opening.items[i].limit ?? 1.0` | Default `1.0` |
| `items[].status` | `opening.items[i].status` | Uppercase (`"OK"` / `"NG"`) |
| `governing` | `opening.governing` | Rasio 3 desimal |

---

## 1.3 Mapping Response BE Report Preview → Halaman Report

Sumber data: `officialReport.openingParts[i]` (muncul sebagai halaman A4 tersendiri setelah bagian Structural).

### A. Box Type (`box`)

- **Block ID:** `opening-box-page-${index}`
- **Judul Halaman:** `■BOX開口部断面性能の算定`
- **Gambar Diagram:** `/images/opening-box-report.png` (`viewBox="-45 -35 1100 845"`, `w-[168mm]`, `fontSize="20.8"` = tepat `9pt`)

#### 1) `1). 仕様図` — Diagram Overlay

| Posisi di Diagram | Tampilan di Report | Sumber Field BE (`openingParts[i]`) | Formatter |
| --- | --- | --- | --- |
| Dimensi atas (luar) | `c= {val}` | `geometry.cMm` | `formatRawVal` |
| Dimensi atas (tengah) | `d= {val}` | `geometry.dMm` | `formatRawVal` |
| Dimensi atas (dalam) | `e= {val}` | `geometry.eMm` | `formatRawVal` |
| Callout pipa kanan atas | `φ {dia} × t {thk}` (`SvgPipeSpecCallout`) | `poleDiameterMm` & `poleThicknessMm` | `formatRawVal` |
| Dimensi vertikal kiri luar (rotasi `-90°`) | `a= {val}` | `boxWidthMm` | `formatRawVal` |
| Dimensi vertikal kiri dalam (rotasi `-90°`) | `b= {val}` | `openingWidthMm` | `formatRawVal` |
| Tebal pelat box | `t {val}` | `boxThicknessMm` | `formatRawVal` |
| Sudut buka dalam | `θ1= {val}(rad)` | `geometry.openingHalfAngleRad` | `formatRawVal` |
| Sudut tepi box | `θ2= {val}(rad)` | `geometry.boxEdgeHalfAngleRad` | `formatRawVal` |
| Radius luar (rotasi `-42°`) | `R= {val}` | `geometry.outerRadiusMm` | `formatRawVal` |
| Radius dalam (rotasi `+30°`) | `R0= {val}` | `geometry.innerRadiusMm` | `formatRawVal` |
| Dimensi bawah kiri (dehaba) | `{val}` | `boxDehabaMm` | `formatRawVal` |
| Dimensi bawah kanan dalam | `h= {val}` | `geometry.hMm` | `formatRawVal` |
| Dimensi bawah kiri luar | `f= {val}` | `geometry.fMm` | `formatRawVal` |
| Dimensi bawah kanan luar | `g= {val}` | `geometry.gMm` | `formatRawVal` |
| Label sumbu statis | `X` (kiri & kanan), `Y` (atas & bawah), `θ1`, `θ2` | Statis | — |

#### 2) `断面性能一覧` (Section Properties)

| Baris | Tampilan di Report | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| `・ X軸に関する断面二次モーメント` | `Ix = {val} cm⁴` | `sectionProperties.combinedIxCm4` | `toFixed2` |
| `・ Y軸に関する断面二次モーメント` | `Iy = {val} cm⁴` | `sectionProperties.combinedIyCm4` | `toFixed2` |
| `・ X軸に関する断面係数` | `Zx = {val} cm³` | `sectionProperties.sectionModulusZxCm3` | `toFixed2` |
| `・ Y軸に関する断面係数` (1) | `Zy1 = {val} cm³` | `sectionProperties.sectionModulusZy1Cm3` | `toFixed2` |
| `・ Y軸に関する断面係数` (2) | `Zy2 = {val} cm³` | `sectionProperties.sectionModulusZy2Cm3` | `toFixed2` |

#### 3) `2). 断面算定`

| Baris | Tampilan di Report | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| Catatan teknik | `{engineeringNote}` | `engineeringNote` (fallback teks default + `governingSectionModulusName`) | Raw string |
| `・曲げモーメント` | `M = {val} N・m` | `maxBendingMomentNm` | `toFixed1` |
| `・強度判定` (garis bawah) | `cσb' = M/{mod} = {stress} N/mm² {< atau >} {allow} N/mm²・・・{O.K / N.G}` | `governingSectionModulusName` (default `"Zy1"`), `calculatedStressNMm2`, `allowableStressNMm2`, `status` | `toFixed1` / `formatAllowableStress` |

---

### B. R Type (`r_type`)

- **Block ID:** `opening-r-page-${index}`
- **Judul Halaman:** `○開口部断面での検討`
- **Gambar Diagram:** `/images/opening-r-report.png` (`viewBox="-55 -30 875 725"`, `w-[140mm]`, `fontSize="19.85"` = tepat `9pt`)

#### 1) `1). 仕様図` — Diagram Overlay

| Posisi di Diagram | Tampilan di Report | Sumber Field BE (`openingParts[i]`) | Formatter |
| --- | --- | --- | --- |
| Callout pipa kanan atas | `φ{dia} × t{thk}` (`SvgPipeSpecCallout`) | `poleDiameterMm` & `poleThicknessMm` | `formatRawVal` |
| Dimensi vertikal kiri (rotasi `-90°`) | `b= {val}` | `openingWidthMm` | `formatRawVal` |
| Sudut bukaan | `θ1= {val} (rad)` | `geometry.openingHalfAngleRad` | `formatRawVal` |
| Radius luar (rotasi `-42°`) | `R= {val}` | `geometry.outerRadiusMm` | `formatRawVal` |
| Radius dalam (rotasi `+30°`) | `R0= {val}` | `geometry.innerRadiusMm` | `formatRawVal` |
| Dimensi bawah dalam | `h= {val}` | `geometry.centroidOffsetHMm` | `formatRawVal` |
| Dimensi bawah luar | `g= {val}` | `geometry.gMm` | `formatRawVal` |
| Label sumbu statis | `X` (kiri & kanan), `Y` (atas & bawah), `θ1` | Statis | — |

#### 2) `断面性能一覧` (dengan Rumus R-Type)

| Baris | Tampilan di Report (beserta Rumus) | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| `・ X軸に関する断面二次モーメント` | `Ix = (R⁴−R0⁴)・(π−θ1+sinθ1・cosθ1)/4 = {val} cm⁴` | `sectionProperties.momentOfInertiaXCm4` | `toFixed2` |
| `・ Y軸に関する断面二次モーメント` | `Iy = (R⁴−R0⁴)・(π−θ1−sinθ1・cosθ1)/4 − 4・(R³−R0³)²・sin²θ1/{9・(π−θ1)・(R²−R0²)} = {val} cm⁴` | `sectionProperties.momentOfInertiaYCm4` | `toFixed2` |
| `・ X軸に関する断面係数` | `Zx = Ix/R = {val} cm³` | `sectionProperties.sectionModulusXCm3` | `toFixed2` |
| `・ Y軸に関する断面係数` (1) | `Zy1 = Iy/g = {val} cm³` | `sectionProperties.sectionModulusY1Cm3` | `toFixed2` |
| `・ Y軸に関する断面係数` (2) | `Zy2 = Iy/(h+R・cosθ1) = {val} cm³` | `sectionProperties.sectionModulusY2Cm3` | `toFixed2` |

#### 3) `2). 断面算定`

| Baris | Tampilan di Report | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| Catatan teknik | `{engineeringNote}` | `engineeringNote` | Raw string |
| `・曲げモーメント` | `M = {val} N・m` | `maxBendingMomentNm` | `toFixed1` |
| `・強度判定` (garis bawah) | `cσb' = M/{mod} = {stress} N/mm² {< atau >} {allow} N/mm²・・・{O.K / N.G}` | `governingSectionModulusName` (default `"Zy2"`), `calculatedStressNMm2`, `allowableStressNMm2`, `status` | `toFixed1` / `formatAllowableStress` |

---

### C. Smart Type (`smart`)

- **Block ID:** `opening-smart-page-${index}`
- **Judul Halaman:** `○開口部断面での検討`
- **Gambar Diagram:** `/images/opening-smart-report.png` (`viewBox="-50 -45 1090 725"`, `w-[164mm]`, `fontSize="21.1"` = tepat `9pt`)

#### 1) `1). 仕様図` — Diagram Overlay

| Posisi di Diagram | Tampilan di Report | Sumber Field BE (`openingParts[i]`) | Formatter |
| --- | --- | --- | --- |
| Dimensi atas kiri (`Y1`) | `{val}` | `sectionProperties.outerDistanceY1Mm` (fallback `Math.abs(geometry.distanceToFlatBarEdgeMm)`) | `formatRawVal` |
| Dimensi atas kanan (`Y2`) | `{val}` | `sectionProperties.outerDistanceY2Mm` (fallback `Math.abs(geometry.distanceToPoleEdgeMm)`) | `formatRawVal` |
| Dimensi atas kiri dalam (panjang flat bar) | `{val}` | `flatBarLengthMm` | `formatRawVal` |
| Callout kanan atas — pipa | `φ{dia} × t{thk}` (`SvgPipeSpecCallout`) | `poleDiameterMm` & `poleThicknessMm` | `formatRawVal` |
| Callout kanan atas — material | `{material}` (mis. `STK400`) | `materialName` | Raw string |
| Dimensi vertikal kiri paling luar (rotasi `-90°`) | `{val}` | `flatBarDistanceMm` | `formatRawVal` |
| Dimensi vertikal kiri dalam (rotasi `-90°`) | `{val}` | `openingWidthMm` | `formatRawVal` |
| Tebal flat bar atas & bawah (rotasi `-90°`, 2 lokasi) | `{val}` | `flatBarThicknessMm` | `formatRawVal` |
| Dimensi vertikal kanan atas & bawah (rotasi `-90°`, 2 lokasi) | `{val}` | `sectionProperties.outerDistanceXMm ?? geometry.outerRadiusMm` | `formatRawVal` |
| Label sumbu statis | `Y` (atas), `X` (kanan) | Statis | — |

#### 2) `断面性能一覧` (Section Properties)

| Baris | Tampilan di Report | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| `・ X軸に関する断面二次モーメント` | `Ix = {val} cm⁴` | `sectionProperties.momentOfInertiaXCm4 ?? combinedIxCm4` | `toFixed2` |
| `・ Y軸に関する断面二次モーメント` | `Iy = {val} cm⁴` | `sectionProperties.momentOfInertiaYCm4 ?? combinedIyCm4` | `toFixed2` |
| `・ X軸に関する断面係数` | `Zx = {val} cm³` | `sectionProperties.sectionModulusZxCm3 ?? sectionModulusXCm3` | `toFixed2` |
| `・ Y軸に関する断面係数` (1) | `Zy1 = {val} cm³` | `sectionProperties.sectionModulusZy1Cm3 ?? sectionModulusY1Cm3` | `toFixed2` |
| `・ Y軸に関する断面係数` (2) | `Zy2 = {val} cm³` | `sectionProperties.sectionModulusZy2Cm3 ?? sectionModulusY2Cm3` | `toFixed2` |

#### 3) `2). 断面算定`

| Baris | Tampilan di Report | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| Catatan teknik | `{engineeringNote}` | `engineeringNote` | Raw string |
| `・曲げモーメント` | `M = {val} N・m` | `maxBendingMomentNm` | `toFixed1` |
| `・強度判定` (garis bawah) | `cσb' = M/{mod} = {stress} N/mm² {< atau >} {allow} N/mm²・・・{O.K / N.G}` | `governingSectionModulusName` (default `"Zy1"`), `calculatedStressNMm2`, `allowableStressNMm2`, `status` | `toFixed1` / `formatAllowableStress` |

---

## 1.4 Matriks Perbandingan Cepat Tipe Opening

| Aspek | Box Type (`box`) | R Type (`r_type`) | Smart Type (`smart`) |
| --- | --- | --- | --- |
| **Judul Report** | `■BOX開口部断面性能の算定` | `○開口部断面での検討` | `○開口部断面での検討` |
| **Gambar Diagram** | `opening-box-report.png` | `opening-r-report.png` | `opening-smart-report.png` |
| **Material di Diagram** | Tidak ditampilkan | Tidak ditampilkan | Ditampilkan di bawah `φ × t` (`materialName`) |
| **Rumus Section Properties** | Nilai langsung (`Ix = ...`) | Rumus lengkap (`Ix = (R⁴−R0⁴)...`) | Nilai langsung (`Ix = ...`) |
| **Default Governing Modulus** | `Zy1` | `Zy2` | `Zy1` |
| **Field Tambahan Payload BE** | `boxWidthMm`, `boxDehabaMm`, `boxThicknessMm` | *(tidak ada)* | `flatBarThicknessMm`, `flatBarLengthMm`, `flatBarDistanceMm` |

---

# BAGIAN 2: BASEPLATE

## 2.1 Mapping Input Form → Request Payload BE (`input.baseplates[]`)

Endpoint: `POST /api/project-tools/calculation/pole/calculate` (dikirim sejajar dengan `openingParts` di dalam `input.baseplates`, menggunakan `camelCase`).

### A. Field yang Dikirim ke Payload BE per Tipe

#### 1) Square 4-Rib 4-Bolt (`baseplateType: "square_4_rib_4_bolt"`)

| Label UI (`FourRibTypeForm.jsx` / `BaseplateFormView.jsx`) | Field State FE | Satuan UI | Field Payload BE (`baseplates[0]`) | Satuan BE | Nilai / Transformasi |
| --- | --- | --- | --- | --- | --- |
| — (otomatis) | — | — | `name` | string | `"Baseplate"` |
| `Select Baseplate Type *` | `baseplateType.type` (`"4rib"`) | — | `baseplateType` | enum | `"square_4_rib_4_bolt"` |
| `Plate Width *` | `fourRibType.bpWidthEW` | `mm` | `widthMm` | `mm` | `Number(bpWidthEW)` |
| `Bolt Pitch *` | `fourRibType.anchorPitchEW` | `mm` | `boltPitchMm` | `mm` | `Number(anchorPitchEW)` |
| `Plate Thickness *` | `fourRibType.bpThickness` | `mm` | `plateThicknessMm` | `mm` | `Number(bpThickness)` |
| `Bolt Diameter *` | `fourRibType.anchorDia` | `mm` | `boltDiameterMm` | `mm` | `Number(anchorDia)` |
| `Select Concrete Strength *` | `baseplateType.concreteStrength` | `N/mm²` | `concreteStrengthNMm2` | `N/mm²` | `Number(concreteStrength \|\| 18)` (pilihan: `18`, `21`, `24`; default `18`) |

#### 2) Square 8-Rib 4-Bolt (`baseplateType: "square_8_rib_4_bolt"`)

| Label UI (`EightRibTypeForm.jsx` / `BaseplateFormView.jsx`) | Field State FE | Satuan UI | Field Payload BE (`baseplates[0]`) | Satuan BE | Nilai / Transformasi |
| --- | --- | --- | --- | --- | --- |
| — (otomatis) | — | — | `name` | string | `"Baseplate"` |
| `Select Baseplate Type *` | `baseplateType.type` (`"8rib4bolt"`) | — | `baseplateType` | enum | `"square_8_rib_4_bolt"` |
| `Plate Width *` | `eightRibFourBoltType.bpWidthEW` | `mm` | `widthMm` | `mm` | `Number(bpWidthEW)` |
| `Bolt Pitch *` | `eightRibFourBoltType.anchorPitchEW` | `mm` | `boltPitchMm` | `mm` | `Number(anchorPitchEW)` |
| `Plate Thickness *` | `eightRibFourBoltType.bpThickness` | `mm` | `plateThicknessMm` | `mm` | `Number(bpThickness)` |
| `Bolt Diameter *` | `eightRibFourBoltType.anchorDia` | `mm` | `boltDiameterMm` | `mm` | `Number(anchorDia)` |
| `Select Concrete Strength *` | `baseplateType.concreteStrength` | `N/mm²` | `concreteStrengthNMm2` | `N/mm²` | `Number(concreteStrength \|\| 18)` (`18` / `21` / `24`) |
| `Rib Angle (θ) *` | `eightRibFourBoltType.ribAngle` | `deg` | `ribAngleDeg` | `deg` | `Number(ribAngle)` |

#### 3) Square 8-Rib 8-Bolt (`baseplateType: "square_8_rib_8_bolt"`)

| Label UI (`EightRibTypeForm.jsx` / `BaseplateFormView.jsx`) | Field State FE | Satuan UI | Field Payload BE (`baseplates[0]`) | Satuan BE | Nilai / Transformasi |
| --- | --- | --- | --- | --- | --- |
| — (otomatis) | — | — | `name` | string | `"Baseplate"` |
| `Select Baseplate Type *` | `baseplateType.type` (`"8rib"`) | — | `baseplateType` | enum | `"square_8_rib_8_bolt"` |
| `Plate Width *` | `eightRibType.bpWidthEW` | `mm` | `widthMm` | `mm` | `Number(bpWidthEW)` |
| `Bolt Pitch *` | `eightRibType.anchorPitchEW` | `mm` | `boltPitchMm` | `mm` | `Number(anchorPitchEW)` |
| `Plate Thickness *` | `eightRibType.bpThickness` | `mm` | `plateThicknessMm` | `mm` | `Number(bpThickness)` |
| `Bolt Diameter *` | `eightRibType.anchorDia` | `mm` | `boltDiameterMm` | `mm` | `Number(anchorDia)` |
| `Select Concrete Strength *` | `baseplateType.concreteStrength` | `N/mm²` | `concreteStrengthNMm2` | `N/mm²` | `Number(concreteStrength \|\| 18)` (`18` / `21` / `24`) |
| `Rib Angle (θ) *` | `eightRibType.ribAngle` | `deg` | `ribAngleDeg` | `deg` | `Number(ribAngle)` |

#### 4) Round 4-Rib 4-Bolt (`baseplateType: "round_4_rib_4_bolt"`)

| Label UI (`RoundFourRibTypeForm.jsx` / `BaseplateFormView.jsx`) | Field State FE | Satuan UI | Field Payload BE (`baseplates[0]`) | Satuan BE | Nilai / Transformasi |
| --- | --- | --- | --- | --- | --- |
| — (otomatis) | — | — | `name` | string | `"Baseplate"` |
| `Select Baseplate Type *` | `baseplateType.type` (`"round4rib4bolt"`) | — | `baseplateType` | enum | `"round_4_rib_4_bolt"` |
| `Plate Diameter *` | `roundFourRibFourBoltType.bpDiameter` | `mm` | `diameterMm` | `mm` | `Number(bpDiameter)` |
| `Pitch Circle Diameter *` | `roundFourRibFourBoltType.anchorPitchEW` | `mm` | `pitchCircleDiameterMm` | `mm` | `Number(anchorPitchEW)` |
| `Plate Thickness *` | `roundFourRibFourBoltType.bpThickness` | `mm` | `plateThicknessMm` | `mm` | `Number(bpThickness)` |
| `Bolt Diameter *` | `roundFourRibFourBoltType.anchorDia` | `mm` | `boltDiameterMm` | `mm` | `Number(anchorDia)` |
| `Select Concrete Strength *` | `baseplateType.concreteStrength` | `N/mm²` | `concreteStrengthNMm2` | `N/mm²` | `Number(concreteStrength \|\| 18)` (`18` / `21` / `24`) |

### B. Field UI Lokal (Tetap Wajib Diisi di Form, Tidak Dikirim ke Payload BE)

| Label UI | Field State FE | Satuan | Validasi Schema | Status di Payload BE |
| --- | --- | --- | --- | --- |
| `Rib Plate Height *` | `ribHeight` | `mm` | Wajib (`>= 0`) | Tidak dikirim |
| `Rib Plate Scallop *` | `ribScallop` | `mm` | Wajib (`>= 0`) | Tidak dikirim |
| `Welding Length *` | `weldLeg` | `mm` | Wajib (`>= 0`) | Tidak dikirim |
| `Rib Plate Length *` | `ribLength` | `mm` | Wajib (`>= 0`) | Tidak dikirim |
| `Rib Plate Thickness *` | `ribThickness` | `mm` | Wajib (`>= 0`) | Tidak dikirim |
| `Plate Width (NS)` / `Bolt Pitch (NS)` / `Number of Anchor Bolts` / `Number of Anchor Bolts on Tension Side` | `bpWidthNS`, `anchorPitchNS`, `anchorCount`, `anchorCountTension` | `mm` / — | Opsional (hidden di UI) | Tidak dikirim |

---

## 2.2 Mapping Response BE Calculation → Tabel Hasil UI

Sumber response: `res.baseplate` (`BaseplateResultTable.jsx` & `ResultTableView.jsx`).

| Kolom Tabel UI | Sumber Field BE (`baseplate.items[].checks[]`) | Transformasi / Format |
| --- | --- | --- |
| **Description** | `check` (mis. `"anchor_tension"`, `"plate_bending"`) | Hilangkan `_`, ganti spasi, Title Case → `"Anchor Tension"`, `"Plate Bending"` (`formatBaseplateCheckLabel`) |
| **Utilization Ratio / Safety Factor** | `utilizationRatio` | Dibulatkan 3 desimal (`toFixed(3)`) |
| **Limit** | `limit ?? allowableRatio ?? 1.0` | Default `1.0` |
| **Status** | `status` | Uppercase (`"OK"` / `"NG"`) |
| **Overall / Governing** | `baseplate.governing` (`name`, `check`, `utilizationRatio`) & `baseplate.status` | Dipakai untuk summary status Baseplate |

---

## 2.3 Mapping Response BE Report Preview → Halaman Report

Sumber data: `officialReport.baseplates[i]` (muncul sebagai halaman A4 tersendiri tepat setelah halaman Opening).

---

### A. Square 4-Rib 4-Bolt (`square_4_rib_4_bolt`)

- **Block ID:** `baseplate-4rib4bolt-page-${index}`
- **Judul Halaman:** `■角ベース柱脚部の検討`
- **Gambar Diagram:** `/images/baseplate-square-4rib-4bolt-report.png` (`viewBox="-45 -30 855 615"`, `w-[152mm]`, `fontSize="17.85"` = tepat `9pt`)

#### 1) Header, `1).`, dan `2). 仕様図` (Teks & Diagram)

| Posisi di Halaman / Diagram | Tampilan di Report | Sumber Field BE (`baseplates[i]`) | Formatter |
| --- | --- | --- | --- |
| Judul & `1).` | `■角ベース柱脚部の検討` / `1). 設計基準：JIL日本照明器具工業会規格に準拠する。` | Statis | — |
| `2).` Momen | `曲げモーメント M = {val} N・m` | `maxCombinedMomentNm` | `toFixed1` |
| Diagram — callout kiri atas | `t{val}` | `plateThicknessMm` | `formatAllowableStress` |
| Diagram — atas kiri | `S = {val}` | `geometry.tensionBoltToCompressionEdgeMm` | `formatAllowableStress` |
| Diagram — atas kanan | `{val}` | `geometry.distanceBoltToPlateSideMm` | `formatAllowableStress` |
| Diagram — callout kanan atas | `{n}− M{d}` (`\u2212`) | `anchorBolt.totalBoltCount` & `boltDiameterMm` | `formatRawVal` / `formatAllowableStress` |
| Diagram — vertikal kiri luar (rotasi `-90°`) | `{val}` | `widthMm` | `formatAllowableStress` |
| Diagram — vertikal kiri dalam (rotasi `-90°`) | `{val}` | `boltPitchMm` | `formatAllowableStress` |
| Diagram — miring kanan atas (rotasi `+45°`) | `L1 = {val}` | `geometry.plateLeverArmL1Mm` | `toFixed1` |
| Diagram — callout kanan bawah (atas) | `B1 = {val}` | `geometry.effectiveWidthB1Mm` | `toFixed1` |
| Diagram — callout kanan bawah (bawah) | `B2 = {val}` | `geometry.diagonalWidthB2Mm` | `toFixed1` |
| Diagram — kiri bawah (sejajar `B1`) | `基礎体の設計基準強度 Fc = {val} N/mm²` | `concreteStrengthNMm2` | `formatAllowableStress` |

#### 2) `3). アンカーボルトの検討`

| Baris | Tampilan di Report | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| Baris 1 | `3). アンカーボルトの検討` `ボルトの許容引張応力度 sft = {allow} N/mm²` | `checks[check="anchor_tension"].allowableStressNMm2` | `formatAllowableStress` |
| Baris 2 | `{n}− M{d}` &nbsp; `a = {area} cm²/本` | `anchorBolt.totalBoltCount`, `boltDiameterMm`, `anchorBolt.crossSectionAreaPerBoltCm2` | `formatRawVal`, `formatAllowableStress`, `toFixed2` |
| Baris 3 | `・ボルト1本当りの引張力` | Statis | — |
| Baris 4 | `T = 8・M/(7・n・S) = {T} N` | `anchorBolt.tensionForcePerBoltN` | `toFixed1` |
| Baris 5 | `n:引張側ボルト本数 = {n} 本` | `anchorBolt.tensionSideBoltCount` | `formatRawVal` |
| Baris 6 | `・強度判定` | Statis | — |
| Baris 7 (garis bawah) | `σt = T/a = {stress} N/mm² {< atau >} {allow} N/mm²・・・{O.K / N.G}` | `checks[check="anchor_tension"]` (`calculatedStressNMm2`, `allowableStressNMm2`, `status`) | `toFixed1` / `formatAllowableStress` |
| Baris 8 | `・必要埋込み長の算定` `d:ボルト径 , fa:許容付着応力度 fa = {fa} N/mm²` | `anchorBolt.allowableAdhesionStressNMm2` | `toFixed2` |
| Baris 9 | `L = T/(π・d・fa) = {L} mm以上` | `anchorBolt.calculatedAdhesionLengthMm` | `toFixed1` |

#### 3) `4). ベースプレートの検討`

| Baris | Tampilan di Report | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| Baris 1 | `4). ベースプレートの検討` `許容曲げ応力度 sfb = {allow} N/mm²` | `checks[check="plate_bending"].allowableStressNMm2` | `formatAllowableStress` |
| Baris 2 | `PL− t {t}` (`\u2212`) | `plateThicknessMm` | `formatAllowableStress` |
| Baris 3 | `・ベースプレートに生ずる曲げモーメント` | Statis | — |
| Baris 4 | `M1 = T・L1 = {val} {unit}` | `plate.bendingEffectValue` & `plate.bendingEffectUnit` (default `"N.mm"`) | `toFixed1` + unit BE apa adanya |
| Baris 5 | `・強度判定` | Statis | — |
| Baris 6 (garis bawah) | `σb = 6・M1/(B1・t²) = {stress} N/mm² {< atau >} {allow} N/mm²・・・{O.K / N.G}` | `checks[check="plate_bending"]` (`calculatedStressNMm2`, `allowableStressNMm2`, `status`) | `toFixed1` / `formatAllowableStress` |

---

### B. Square 8-Rib 4-Bolt (`square_8_rib_4_bolt`)

- **Block ID:** `baseplate-8rib4bolt-page-${index}`
- **Judul Halaman:** `■角ベース柱脚部の検討`
- **Gambar Diagram:** `/images/baseplate-square-8rib-4bolt-report.png` (`viewBox="-40 -30 755 665"`, `w-[134mm]`, `fontSize="17.9"` = tepat `9pt`)

#### 1) Header, `1).`, dan `2). 仕様図` (Teks & Diagram)

| Posisi di Halaman / Diagram | Tampilan di Report | Sumber Field BE (`baseplates[i]`) | Formatter |
| --- | --- | --- | --- |
| Judul & `1).` | `■角ベース柱脚部の検討` / `1). 設計基準：JIL日本照明器具工業会規格に準拠する。` | Statis | — |
| `2).` Momen | `曲げモーメント M = {val} N・m` | `maxCombinedMomentNm` | `toFixed1` |
| Diagram — atas kiri | `S = {val}` | `geometry.tensionBoltToCompressionEdgeMm` | `formatAllowableStress` |
| Diagram — atas kanan | `{val}` | `geometry.distanceBoltToPlateSideMm` | `formatAllowableStress` |
| Diagram — callout kiri atas | `t{val}` | `plateThicknessMm` | `formatAllowableStress` |
| Diagram — atas tengah-kiri | `G = {val}` | `geometry.ribDistributionGMm` | `toFixed1` |
| Diagram — atas tengah-kanan | `H = {val}` | `geometry.ribDistributionHMm` | `toFixed1` |
| Diagram — callout kanan atas | `{n}− M{d}` (`\u2212`) | `anchorBolt.totalBoltCount` & `boltDiameterMm` | `formatRawVal` / `formatAllowableStress` |
| Diagram — vertikal kiri luar (rotasi `-90°`) | `{val}` | `widthMm` | `formatAllowableStress` |
| Diagram — vertikal kiri dalam (rotasi `-90°`) | `{val}` | `boltPitchMm` | `formatAllowableStress` |
| Diagram — vertikal kanan (rotasi `-90°`) | `H = {val}` | `geometry.ribDistributionHMm` | `toFixed1` |
| Diagram — callout kanan bawah | `G = {val}` | `geometry.ribDistributionGMm` | `toFixed1` |
| Diagram — busur sudut bawah | `{val}°` | `geometry.ribAngleDeg ?? ribAngleDeg` | `formatAllowableStress` |
| Diagram — bawah tengah (di bawah busur) | `基礎体の設計基準強度 Fc = {val} N/mm²` | `concreteStrengthNMm2` | `formatAllowableStress` |

#### 2) `3). アンカーボルトの検討`

Sama persis dengan Square 4-Rib 4-Bolt:
- `sft = {allow} N/mm²` (`checks[check="anchor_tension"].allowableStressNMm2`)
- `{n}− M{d}` &nbsp; `a = {area} cm²/本` (`totalBoltCount`, `boltDiameterMm`, `crossSectionAreaPerBoltCm2`)
- `T = 8・M/(7・n・S) = {T} N` (`tensionForcePerBoltN`)
- `n:引張側ボルト本数 = {n} 本` (`tensionSideBoltCount`)
- `σt = T/a = {stress} N/mm² {< atau >} {allow} N/mm²・・・{O.K / N.G}`
- `fa = {fa} N/mm²` (`allowableAdhesionStressNMm2`)
- `L = T/(π・d・fa) = {L} mm以上` (`calculatedAdhesionLengthMm`)

#### 3) `4). ベースプレートの検討`

| Baris | Tampilan di Report | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| Baris 1 | `4). ベースプレートの検討` `許容曲げ応力度 sfb = {allow} N/mm²` | `checks[check="plate_bending"].allowableStressNMm2` | `formatAllowableStress` |
| Baris 2 | `PL− t {t}` (`\u2212`) | `plateThicknessMm` | `formatAllowableStress` |
| Baris 3 | `・ベースプレートに生ずる曲げモーメント` | Statis | — |
| Baris 4 | `M1 = (T/2)・H/G = {val} {unit}` | `plate.bendingEffectValue` & `plate.bendingEffectUnit` (default `"N.m/m"`) | `toFixed1` + unit BE apa adanya |
| Baris 5 | `・強度判定` | Statis | — |
| Baris 6 (garis bawah) | `σb = 6・M1/t² = {stress} N/mm² {< atau >} {allow} N/mm²・・・{O.K / N.G}` | `checks[check="plate_bending"]` (`calculatedStressNMm2`, `allowableStressNMm2`, `status`) | `toFixed1` / `formatAllowableStress` |

---

### C. Square 8-Rib 8-Bolt (`square_8_rib_8_bolt`)

- **Block ID:** `baseplate-8rib8bolt-page-${index}`
- **Judul Halaman:** `■角ベース柱脚部の検討`
- **Gambar Diagram:** `/images/baseplate-square-8rib-8bolt-report.png` (`viewBox="-40 -30 755 665"`, `w-[134mm]`, `fontSize="17.9"` = tepat `9pt`)

Struktur, rumus, dan mapping bagian `1).`, `2).` (momen), `3).`, dan `4).` **100% sama dengan Square 8-Rib 4-Bolt** (nilai `8− M24` dan `n = 3 本` otomatis mengikuti data BE).

**Perbedaan khusus di Diagram `2). 仕様図`:**

| Posisi di Diagram | Tampilan di Report | Sumber Field BE | Formatter / Rumus |
| --- | --- | --- | --- |
| Vertikal kiri dalam — **segmen atas** (rotasi `-90°`) | `{val}` (mis. `150`) | `boltPitchMm / 2` | `formatAllowableStress(Number(boltPitchMm) / 2)` |
| Vertikal kiri dalam — **segmen bawah** (rotasi `-90°`) | `{val}` (mis. `150`) | `boltPitchMm / 2` | `formatAllowableStress(Number(boltPitchMm) / 2)` |

*(Seluruh label diagram lainnya — `S`, edge distance, `t`, `G` atas & kanan bawah, `H` atas & kanan, `{n}− M{d}`, `width`, `ribAngle°`, dan `Fc` — identik dengan Square 8-Rib 4-Bolt.)*

---

### D. Round 4-Rib 4-Bolt (`round_4_rib_4_bolt`)

- **Block ID:** `baseplate-round-4rib4bolt-page-${index}`
- **Judul Halaman:** **`■丸ベース柱脚部の検討`** *(khusus Round menggunakan 丸)*
- **Gambar Diagram:** `/images/baseplate-round-4rib-4bolt-report.png` (`viewBox="-42 -32 640 668"`, `w-[110mm]`, `fontSize="18.5"` = tepat `9pt`)

#### 1) Header, `1).`, dan `2). 仕様図` (Teks & Diagram)

| Posisi di Halaman / Diagram | Tampilan di Report | Sumber Field BE (`baseplates[i]`) | Formatter |
| --- | --- | --- | --- |
| Judul & `1).` | `■丸ベース柱脚部の検討` / `1). 設計基準：JIL日本照明器具工業会規格に準拠する。` | Statis | — |
| `2).` Momen | `曲げモーメント M = {val} N・m` | `maxCombinedMomentNm` | `toFixed1` |
| Diagram — atas kiri | `B2 = {val}` | `geometry.ribToPlateEdgeB2Mm` | `toFixed1` |
| Diagram — miring atas kanan (rotasi `+45°`) | `L1 = {val}` | `geometry.boltToRibEdgeL1Mm` | `toFixed1` |
| Diagram — callout kiri atas | `t {val}` | `plateThicknessMm` | `formatAllowableStress` |
| Diagram — callout kanan atas | `{n}− M{d}` (`\u2212`) | `anchorBolt.totalBoltCount` & `boltDiameterMm` | `formatRawVal` / `formatAllowableStress` |
| Diagram — vertikal kiri (rotasi `-90°`) | `L2 = {val}` | `geometry.boltToCenterL2Mm` | `toFixed1` |
| Diagram — vertikal kanan (rotasi `-90°`) | `φ {val}` | `geometry.poleDiameterAtBaseMm ?? poleDiameterMm` | `formatAllowableStress` |
| Diagram — callout kiri bawah | `dt = {val}` | `geometry.boltToCenterDtMm` | `toFixed1` |
| Diagram — miring kanan bawah (rotasi `-45°`) | `B1 = {val}` | `geometry.ribEdgeWidthB1Mm` | `toFixed1` |
| Diagram — bawah kanan dalam | `A = {val}` | `geometry.plateOuterRadiusAMm` | `toFixed1` |
| Diagram — bawah tengah | `PCD {val}` | `pitchCircleDiameterMm` | `formatAllowableStress` |
| Diagram — bawah paling bawah | `φ {val}` | `diameterMm` | `formatAllowableStress` |
| Diagram — bawah tengah (di bawah `φ`) | `基礎体の設計基準強度 Fc = {val} N/mm²` | `concreteStrengthNMm2` | `formatAllowableStress` |

#### 2) `3). アンカーボルトの検討`

| Baris | Tampilan di Report | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| Baris 1 | `3). アンカーボルトの検討` `ボルトの許容引張応力度 sft = {allow} N/mm²` | `checks[check="anchor_tension"].allowableStressNMm2` | `formatAllowableStress` |
| Baris 2 | `{n}− M{d}` &nbsp; `a = {area} cm²/本` | `anchorBolt.totalBoltCount`, `boltDiameterMm`, `anchorBolt.crossSectionAreaPerBoltCm2` | `formatRawVal`, `formatAllowableStress`, `toFixed2` |
| Baris 3 | `・ボルト1本当りの引張力` | Statis | — |
| Baris 4 | **`T = M/{2・(dt+0.61・A)} = {T} N`** *(tanpa baris `n:引張側ボルト本数`)* | `anchorBolt.tensionForcePerBoltN` | `toFixed1` |
| Baris 5 | `・強度判定` | Statis | — |
| Baris 6 (garis bawah) | `σt = T/a = {stress} N/mm² {< atau >} {allow} N/mm²・・・{O.K / N.G}` | `checks[check="anchor_tension"]` (`calculatedStressNMm2`, `allowableStressNMm2`, `status`) | `toFixed1` / `formatAllowableStress` |
| Baris 7 | `・必要埋込み長の算定` `d:ボルト径 , fa:許容付着応力度 fa = {fa} N/mm²` | `anchorBolt.allowableAdhesionStressNMm2` | `toFixed2` |
| Baris 8 | `L = T/(π・d・fa) = {L} mm以上` | `anchorBolt.calculatedAdhesionLengthMm` | `toFixed1` |

#### 3) `4). ベースプレートの検討`

| Baris | Tampilan di Report | Sumber Field BE | Formatter |
| --- | --- | --- | --- |
| Baris 1 | `4). ベースプレートの検討` `許容曲げ応力度 sfb = {allow} N/mm²` | `checks[check="plate_bending"].allowableStressNMm2` | `formatAllowableStress` |
| Baris 2 | `PL− t {t}` (`\u2212`) | `plateThicknessMm` | `formatAllowableStress` |
| Baris 3 | `・ベースプレートに生ずる曲げモーメント` | Statis | — |
| Baris 4 | **`M1 = (T/L2²)/(B1/L1³+2・B2/L2³) = {val} {unit}`** | `plate.bendingEffectValue` & `plate.bendingEffectUnit` (default `"N.m/m"`) | `toFixed1` + unit BE apa adanya |
| Baris 5 | `・強度判定` | Statis | — |
| Baris 6 (garis bawah) | `σb = 6・M1/t² = {stress} N/mm² {< atau >} {allow} N/mm²・・・{O.K / N.G}` | `checks[check="plate_bending"]` (`calculatedStressNMm2`, `allowableStressNMm2`, `status`) | `toFixed1` / `formatAllowableStress` |

---

## 2.4 Matriks Perbandingan Cepat Tipe Baseplate

| Aspek | Square 4-Rib 4-Bolt | Square 8-Rib 4-Bolt | Square 8-Rib 8-Bolt | Round 4-Rib 4-Bolt |
| --- | --- | --- | --- | --- |
| **`baseplateType` (BE)** | `square_4_rib_4_bolt` | `square_8_rib_4_bolt` | `square_8_rib_8_bolt` | `round_4_rib_4_bolt` |
| **Judul Report** | `■角ベース柱脚部の検討` | `■角ベース柱脚部の検討` | `■角ベース柱脚部の検討` | `■丸ベース柱脚部の検討` |
| **Payload Dimensi Utama** | `widthMm`, `boltPitchMm` | `widthMm`, `boltPitchMm`, `ribAngleDeg` | `widthMm`, `boltPitchMm`, `ribAngleDeg` | `diameterMm`, `pitchCircleDiameterMm` |
| **Dimensi Kiri Dalam Diagram** | `boltPitchMm` (1 segmen) | `boltPitchMm` (1 segmen) | `boltPitchMm / 2` (2 segmen) | `L2` (`boltToCenterL2Mm`) |
| **Rumus `T` (Bagian `3).`)** | `T = 8・M/(7・n・S)` | `T = 8・M/(7・n・S)` | `T = 8・M/(7・n・S)` | `T = M/{2・(dt+0.61・A)}` |
| **Baris `n:引張側ボルト本数`** | Ada (`n = 2 本`) | Ada (`n = 2 本`) | Ada (`n = 3 本`) | **Tidak ada** |
| **Rumus `M1` (Bagian `4).`)** | `M1 = T・L1` | `M1 = (T/2)・H/G` | `M1 = (T/2)・H/G` | `M1 = (T/L2²)/(B1/L1³+2・B2/L2³)` |
| **Unit `M1` dari BE** | `N.mm` *(apa adanya)* | `N.m/m` *(apa adanya)* | `N.m/m` *(apa adanya)* | `N.m/m` *(apa adanya)* |
| **Rumus `σb` (Bagian `4).`)** | `σb = 6・M1/(B1・t²)` | `σb = 6・M1/t²` | `σb = 6・M1/t²` | `σb = 6・M1/t²` |

---

# BAGIAN 3: Aturan Formatting, Satuan & Konvensi Report

1. **Tidak ada konversi satuan di Report:** Seluruh angka dan unit dari response BE (`officialReport`) ditampilkan apa adanya, termasuk `plate.bendingEffectValue` dan `plate.bendingEffectUnit` (tidak diubah antara `N.mm`, `N.m/m`, atau `N・m`).
2. **Field yang sengaja tidak ditampilkan di Report Baseplate:** `anchorBolt.minimum20dLengthMm` dan `anchorBolt.requiredMinimumAnchorLengthMm` tidak ditampilkan (hanya `calculatedAdhesionLengthMm` yang tampil pada baris `L = T/(π・d・fa) = ... mm以上`).
3. **Helper Formatter (`LightingPoleBlock.jsx`):**
   - `formatRawVal`: menampilkan angka apa adanya dari BE (dengan tanda minus matematis di depan jika negatif).
   - `formatAllowableStress`: integer tampil tanpa desimal (`180`, `235`, `22`, `195`); desimal tampil 1 angka di belakang koma (`165.2`).
   - `toFixed1`: selalu 1 angka di belakang koma (`7308.6`, `17.6`, `225.0`).
   - `toFixed2`: selalu 2 angka di belakang koma (`4.52`, `1.62`, `62.58`).
4. **Konsistensi Tipografi & Simbol Report:**
   - Font diagram SVG diskalakan agar ukuran hasil cetak/preview tepat **`9pt`** (`fontFamily='"ReportTimesNumbers", "IPAex Mincho", serif'`), seragam dengan teks `.page1-content`.
   - Simbol minus menggunakan karakter matematis **`−` (`\u2212`)** (mis. `4− M24`, `8− M24`, `PL− t 22`, `P−5`).
   - Simbol kali **`×`** pada spesifikasi pipa menggunakan komponen vektor terpusat (`ReportTimesSign` / `SvgPipeSpecCallout`).
   - Jarak tanda `=` seragam (`4px` kiri-kanan) dan operator perbandingan `<` / `>` (`8px` kiri-kanan) di seluruh halaman Opening & Baseplate.
5. **Urutan Halaman Report A4:**
   1. Cover / Structural Pole & Arm & Wire pages
   2. Dedicated Opening page(s) (`createOpeningDedicatedBlocks`)
   3. Dedicated Baseplate page(s) (`createBaseplateDedicatedBlocks`)

