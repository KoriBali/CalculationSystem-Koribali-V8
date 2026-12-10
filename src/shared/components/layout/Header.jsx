import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, ChevronRight, ArrowLeft, Lock } from "lucide-react";
import { ProfileDropdown } from "./ProfileDropdown";

// Top header bar
// Shows unified flow tabs (in Project Tools calculation flow) or breadcrumb/page title + circular profile avatar
export function Header({
  isMobile,
  currentTitle,
  rootLabel = "My Works",
  flowNav = null,
  userData,
  onRootCrumbClick,
  onProjectCrumbClick,
  onSetupCrumbClick,
  onOpenMobileSidebar,
  onLogout,
}) {
  const desktopActiveTabRef = useRef(null);
  const mobileActiveTabRef = useRef(null);

  // Keep active flow tab scrolled into view on narrow viewports / many tabs
  useEffect(() => {
    if (!flowNav?.activeStepId) return;
    desktopActiveTabRef.current?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
    mobileActiveTabRef.current?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [flowNav?.activeStepId]);

  const animationKey =
    typeof currentTitle === "string"
      ? currentTitle
      : `${currentTitle.global}-${currentTitle.stage}-${currentTitle.substage ?? ""}`;

  const renderFlowTabs = (isMobileRow = false) => (
    <nav
      aria-label="Calculation navigation tabs"
      className={
        isMobileRow
          ? "flex items-stretch h-full overflow-x-auto scrollbar-hide -mx-4 px-4 sm:-mx-6 sm:px-6"
          : "flex items-stretch h-full overflow-x-auto scrollbar-hide min-w-0 flex-1"
      }
    >
      {flowNav.steps.map((step) => {
        const isActive = flowNav.activeStepId === step.id;
        const isLocked = !step.enabled;

        return (
          <button
            key={step.id}
            ref={
              isActive
                ? isMobileRow
                  ? mobileActiveTabRef
                  : desktopActiveTabRef
                : null
            }
            type="button"
            aria-current={isActive ? "page" : undefined}
            aria-disabled={isLocked}
            title={step.tooltip || step.label}
            onClick={() => flowNav.onSelectStep(step)}
            className={`relative h-full inline-flex items-center gap-1.5 px-3.5 sm:px-4 text-xs sm:text-sm leading-none whitespace-nowrap shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3399cc]/40 ${
              isActive
                ? "text-[#0d3b66] font-semibold cursor-default"
                : isLocked
                  ? "text-slate-400 hover:text-slate-500 font-medium cursor-default"
                  : "text-slate-600 hover:text-[#0d3b66] hover:bg-slate-100/80 active:bg-slate-200/60 font-medium cursor-pointer"
            }`}
          >
            {isLocked && (
              <Lock
                className="w-3.5 h-3.5 shrink-0 opacity-75"
                aria-hidden="true"
              />
            )}
            <span>{step.label}</span>
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#0d3b66]"
              />
            )}
          </button>
        );
      })}
    </nav>
  );

  // ── UNIFIED SINGLE STICKY HEADER (Project Tools Calculation Flow: Structural | Opening | Result | Report) ──
  if (flowNav) {
    return (
      <header className="sticky top-0 z-40 print:hidden bg-white/95 backdrop-blur-md border-b border-slate-300/80 shadow-[0_1px_4px_rgba(15,23,42,0.06)]">
        {/* Desktop (lg+): Single 64px bar — Back | Tabs | Avatar */}
        <div className="hidden lg:flex w-full h-16 px-6 items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 flex-1 h-full">
            <button
              type="button"
              onClick={flowNav.onBack}
              title={`Back to ${flowNav.backLabel}`}
              className="group shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 -ml-2 rounded-md text-xs sm:text-sm leading-none font-medium text-slate-500 hover:text-[#0d3b66] hover:bg-slate-100 active:bg-slate-200/70 transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]/40"
            >
              <ArrowLeft className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5" />
              <span>{flowNav.backLabel}</span>
            </button>

            <span
              aria-hidden="true"
              className="h-5 w-px bg-slate-200 shrink-0"
            />

            {renderFlowTabs(false)}
          </div>

          <div className="shrink-0 h-full flex items-center justify-end">
            <ProfileDropdown userData={userData} onLogout={onLogout} />
          </div>
        </div>

        {/* Tablet & Smartphone (< lg): Compact unified sticky header (Back + Avatar on top, swipeable tabs below) */}
        <div className="lg:hidden">
          <div className="h-12 px-4 sm:px-6 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {isMobile && (
                <button
                  type="button"
                  onClick={onOpenMobileSidebar}
                  aria-label="Open navigation menu"
                  className="shrink-0 flex items-center justify-center w-8 h-8 bg-slate-100 text-slate-700 hover:bg-slate-200 active:bg-slate-300 rounded transition-colors focus:outline-none"
                >
                  <Menu size={18} />
                </button>
              )}

              <button
                type="button"
                onClick={flowNav.onBack}
                title={`Back to ${flowNav.backLabel}`}
                className="group min-w-0 inline-flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs sm:text-sm leading-none font-medium text-slate-500 hover:text-[#0d3b66] hover:bg-slate-100 active:bg-slate-200/70 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]/40"
              >
                <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5" />
                <span className="hidden sm:inline truncate">
                  {flowNav.backLabel}
                </span>
                <span className="sm:hidden truncate">
                  {flowNav.backShortLabel || flowNav.backLabel}
                </span>
              </button>
            </div>

            <div className="shrink-0 flex items-center justify-end">
              <ProfileDropdown userData={userData} onLogout={onLogout} />
            </div>
          </div>

          <div className="h-10 px-4 sm:px-6 border-t border-slate-100">
            {renderFlowTabs(true)}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      className="
        sticky top-0 z-40 print:hidden
        h-16
        bg-white/95 backdrop-blur-md
        border-b border-slate-300/80
        shadow-[0_1px_4px_rgba(15,23,42,0.06)]
        px-6
      "
    >
      <div className="w-full h-full flex items-center justify-between">
        {/* ─────────────────────────────────────────────
            LEFT SIDE
        ───────────────────────────────────────────── */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {/* Mobile menu */}
        {isMobile && (
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation menu"
            className="
              shrink-0
              flex items-center justify-center
              w-9 h-9
              bg-slate-100
              text-slate-700
              hover:bg-slate-200
              active:bg-slate-300
              rounded
              transition-colors
              focus:outline-none
            "
          >
            <Menu size={19} />
          </button>
        )}

        {/* Page title / Breadcrumb */}
        <AnimatePresence mode="wait">
          <motion.div
            key={animationKey}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="min-w-0 flex items-center"
          >
            {typeof currentTitle === "string" ? (
              /* Normal page title */
              <h1
                className="
                    truncate
                    text-[13px] sm:text-sm lg:text-[15px]
                    leading-[1.4]
                    font-semibold
                    tracking-normal
                    text-slate-800
                  "
              >
                {currentTitle}
              </h1>
            ) : (
              /* Breadcrumb */
              <nav
                aria-label="Breadcrumb"
                className="
                  flex items-center
                  min-w-0
                  gap-1.5
                  text-[13px] sm:text-sm lg:text-[15px]
                  leading-[1.4]
                  tracking-normal
                "
              >
                {/* Root: Design Calculation */}
                <button
                  type="button"
                  onClick={onRootCrumbClick}
                  title={rootLabel === "Project Tools" ? "Go to Project Tools" : "Go to Requests"}
                  className="
                    hidden sm:block
                    shrink-0
                    font-medium
                    text-slate-500
                    rounded
                    hover:text-slate-900
                    transition-colors
                    focus:outline-none
                  "
                >
                  {rootLabel}
                </button>

                <ChevronRight
                  size={14}
                  strokeWidth={2.5}
                  className="hidden sm:block shrink-0 text-slate-400"
                  aria-hidden="true"
                />

                {!currentTitle.stage ? (
                  /* NEW: Project Type landing page (e.g. Drafts) —
                     "global" is the final crumb: bold, non-clickable.
                     No separate "Drafts" text, no second chevron. */
                  <span
                    className="
                      shrink-0
                      truncate
                      max-w-[160px] lg:max-w-[240px]
                      whitespace-nowrap
                      font-semibold
                      text-slate-900
                    "
                    aria-current="page"
                  >
                    {currentTitle.global}
                  </span>
                ) : (
                  <>
                    {/* Project Type (e.g. Lighting Project) */}
                    <button
                      type="button"
                      onClick={onProjectCrumbClick}
                      title={rootLabel === "Project Tools" ? `Go to ${currentTitle.global}` : `Go to ${currentTitle.global} drafts`}
                      className="
                        hidden sm:block
                        max-w-[120px] lg:max-w-[200px]
                        truncate
                        font-medium
                        text-slate-500
                        rounded
                        hover:text-slate-900
                        transition-colors
                        focus:outline-none
                      "
                    >
                      {currentTitle.global}
                    </button>

                    <ChevronRight
                      size={14}
                      strokeWidth={2.5}
                      className="hidden sm:block shrink-0 text-slate-400"
                      aria-hidden="true"
                    />

                    {/* Project Setup — clickable when there's a substage */}
                    {currentTitle.substage ? (
                      <>
                        <button
                          type="button"
                          onClick={onSetupCrumbClick}
                          title={rootLabel === "Project Tools" ? `Go to ${currentTitle.stage}` : "Go to case start"}
                          className="
                            hidden sm:block
                            shrink-0
                            font-medium
                            text-slate-500
                            rounded
                            hover:text-slate-900
                            transition-colors
                            whitespace-nowrap
                            focus:outline-none
                          "
                        >
                          {currentTitle.stage}
                        </button>

                        <ChevronRight
                          size={14}
                          strokeWidth={2.5}
                          className="hidden sm:block shrink-0 text-slate-400"
                          aria-hidden="true"
                        />

                        {/* Current sub-step (Initial / Pole / Opening / etc.) */}
                        <span
                          className="
                            shrink-0
                            truncate
                            max-w-[140px] lg:max-w-[220px]
                            font-semibold
                            text-slate-900
                          "
                          aria-current="page"
                        >
                          {currentTitle.substage}
                        </span>
                      </>
                    ) : (
                      /* No substage — stage is the final crumb (e.g. "Project Setup") */
                      <span
                        className="
                          shrink-0
                          whitespace-nowrap
                          font-semibold
                          text-slate-900
                        "
                        aria-current="page"
                      >
                        {currentTitle.stage}
                      </span>
                    )}
                  </>
                )}
              </nav>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ─────────────────────────────────────────────
          RIGHT SIDE - PROFILE
      ───────────────────────────────────────────── */}
      <div
        className="
          shrink-0
          h-full
          flex items-center
          justify-end
          ml-4
        "
      >
        <ProfileDropdown userData={userData} onLogout={onLogout} />
      </div>
      </div>
    </header>
  );
}
