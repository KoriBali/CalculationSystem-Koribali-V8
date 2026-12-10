// src/features/calculations/components/layout/ProjectToolsFlowHeader.jsx
/**
 * ============================================================================
 * PROJECT TOOLS FLOW HEADER (ProjectToolsFlowHeader)
 * ============================================================================
 * Komponen header navigasi untuk alur Project Tools:
 * - Kiri: tombol "< Back to project tools"
 * - Kanan (khusus mode Standard): tab navigasi "Structural" & "Opening"
 *   (tab Opening aktif setelah Structural berhasil dihitung).
 * ============================================================================
 */

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";
import { forgetProjectToolsPath } from "../../utils/requestsLastPath";
import { CALCULATION_PROGRESS_EVENT } from "../../utils/calculationProgressEvent";

export function ProjectToolsFlowHeader({
  currentStep = "structural",
  isStandard: isStandardProp = null,
  isStructuralCalculated: isStructuralCalculatedProp = null,
  onLockedStepClick = null,
}) {
  const navigate = useNavigate();
  const [, setTick] = useState(0);

  useEffect(() => {
    const onProgress = () => setTick((n) => n + 1);
    window.addEventListener(CALCULATION_PROGRESS_EVENT, onProgress);
    return () => {
      window.removeEventListener(CALCULATION_PROGRESS_EVENT, onProgress);
    };
  }, []);

  const projectType =
    sessionStorage.getItem("projectType") || "lighting-project";

  const isStandard = (() => {
    if (typeof isStandardProp === "boolean") return isStandardProp;
    try {
      const cond = JSON.parse(
        sessionStorage.getItem(`${projectType}_condition`) || "{}",
      );
      return cond?.poleType === "standard";
    } catch {
      return false;
    }
  })();

  const isStructuralDone = (() => {
    if (typeof isStructuralCalculatedProp === "boolean") {
      return isStructuralCalculatedProp;
    }
    return sessionStorage.getItem(`${projectType}_isCalculatedPole`) === "true";
  })();

  const steps = [
    {
      id: "structural",
      label: "Structural",
      path: "/project-tools/structural",
      enabled: true,
    },
    {
      id: "opening",
      label: "Opening",
      path: "/project-tools/opening",
      enabled: isStructuralDone || currentStep === "opening",
    },
  ];

  return (
    <div className="mb-6">
      {/* ── Top Row: Back to Project Tools Button ── */}
      <div
        className={
          isStandard
            ? "mb-4 flex items-center justify-between"
            : "pb-4 border-b border-gray-200 flex items-center justify-between"
        }
      >
        <Link
          to="/project-tools"
          onClick={() => forgetProjectToolsPath()}
          className="h-10 px-3 sm:px-4 text-xs sm:text-sm bg-[#eef2f6] hover:bg-[#e2e8f0] text-[#0d3b66] ring-1 ring-inset ring-[#d0d7e2] hover:ring-[#b8c2d1] rounded shadow-sm transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer font-medium"
          title="Back to Pole Type Configuration"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Back to Pole Type Configuration</span>
        </Link>
      </div>

      {/* ── Underline Navigation Tabs (Standard Mode — Structural & Opening) ── */}
      {isStandard && (
        <nav
          aria-label="Calculation tabs"
          className="border-b border-gray-200 flex items-center gap-6 sm:gap-8"
        >
          {steps.map((step) => {
            const isActive = currentStep === step.id;
            const isLocked = !step.enabled;

            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-disabled={isLocked}
                onClick={() => {
                  if (isLocked) {
                    onLockedStepClick?.(step);
                    return;
                  }
                  if (!isActive) {
                    navigate(step.path);
                  }
                }}
                title={
                  isLocked
                    ? "Calculate Structural Results first to unlock Opening"
                    : step.label
                }
                className={`-mb-px pb-3 pt-1 px-1 border-b-2 text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  isActive
                    ? "border-[#0d3b66] text-[#0d3b66] font-semibold cursor-default"
                    : isLocked
                      ? "border-transparent text-gray-400 font-medium cursor-not-allowed"
                      : "border-transparent text-slate-500 hover:text-[#0d3b66] hover:border-slate-300 font-medium cursor-pointer"
                }`}
              >
                {isLocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
                <span>{step.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
