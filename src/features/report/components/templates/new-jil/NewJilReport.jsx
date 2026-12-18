import React, { useRef, useMemo, useState, useLayoutEffect } from "react";
import { createBlocks } from "./NewJilBlock";
import { paginateA4LightingPole } from "../../../hooks/useReportPagination";
import NewJilReportContent from "./NewJilReportContent";
import "../../../styles/report.css";

export default function NewJilReport({
  cover,
  condition,
  poleConfig,
  results,
  resultsDo,
  resultsArm,
  resultsOhw,
  officialReport,
  schematicSvg,
  isSchematicEdited,
  isSchematicGenerating,
  onEditSchematic,
  onRegenerateSchematic,
}) {
  // Filter out arm rows from specifications so New JIL pole sections only receive poles
  // Note: ReportView may set kind="pole" while preserving component="arm", so check both.
  const poleOnlyResults = useMemo(
    () =>
      (Array.isArray(results) ? results : []).filter(
        (r) =>
          r &&
          String(r.kind || "").toLowerCase() !== "arm" &&
          String(r.component || "").toLowerCase() !== "arm",
      ),
    [results],
  );

  // 1. blocks memo
  const blocks = useMemo(
    () =>
      createBlocks(
        poleOnlyResults,
        resultsDo,
        poleConfig,
        resultsArm,
        condition,
        resultsOhw,
        officialReport,
      ),
    [
      poleOnlyResults,
      resultsDo,
      poleConfig,
      resultsArm,
      condition,
      resultsOhw,
      officialReport,
    ],
  );

  // 2. ref untuk measurement
  const measureRef = useRef(null);

  // 3. hasil pagination terikat ke referensi `blocks` agar otomatis re-measure bila data / blocks berubah
  const [measured, setMeasured] = useState({ blocks: null, pages: null });
  const needsMeasure = measured.blocks !== blocks;

  // 4. HITUNG PAGINATION SEBELUM PAINT
  useLayoutEffect(() => {
    if (!needsMeasure || !measureRef.current) return;

    let cancelled = false;
    // Tunggu font siap agar pengukuran offsetHeight akurat
    document.fonts.ready.then(() => {
      if (cancelled || !measureRef.current) return;
      const paginatedPages = paginateA4LightingPole({
        blocks,
        measureRef,
      });
      setMeasured({ blocks, pages: paginatedPages });
    });

    return () => {
      cancelled = true;
    };
  }, [blocks, needsMeasure]);

  // 5. Render wrapper identik dengan Old JIL (.old-lighting-pole-report) untuk font, header, cover, dan print PDF
  return (
    <div className="old-lighting-pole-report">
      {needsMeasure && (
        <div
          ref={measureRef}
          className="measure-container page1-content leading-[1.45] old-lighting-pole-report"
        >
          {blocks
            .filter((b) => !b.dedicatedPage)
            .map((b) => (
              <div key={b.id} data-id={b.id} className="measure-block">
                {b.node}
              </div>
            ))}
        </div>
      )}

      {measured.pages && (
        <NewJilReportContent
          cover={cover}
          condition={condition}
          results={poleOnlyResults}
          pages={measured.pages}
          schematicSvg={schematicSvg}
          isSchematicEdited={isSchematicEdited}
          isSchematicGenerating={isSchematicGenerating}
          onEditSchematic={onEditSchematic}
          onRegenerateSchematic={onRegenerateSchematic}
        />
      )}
    </div>
  );
}
