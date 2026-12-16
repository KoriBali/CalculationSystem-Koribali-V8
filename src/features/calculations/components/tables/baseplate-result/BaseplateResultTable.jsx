import { motion } from "framer-motion";
import { CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { formatBaseplateCheckLabel } from "../../../logic/baseplate/baseplateCalculation";

function BaseplateStatusBadge({ value, limit, status = null }) {
  const displayLimit = limit ?? 1.0;
  const numericValue = typeof value === "number" ? value : Number(value);
  const hasValue =
    value != null &&
    value !== "" &&
    value !== "-" &&
    !Number.isNaN(numericValue);

  if (hasValue) {
    const rounded = Number(numericValue.toFixed(3));
    const isOk =
      status != null && status !== ""
        ? String(status).toUpperCase() === "OK"
        : rounded < displayLimit;
    return (
      <span
        className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
          isOk
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs"
            : "bg-red-50 text-red-700 border border-red-200 shadow-xs"
        }`}
      >
        {isOk ? (
          <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        ) : (
          <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        )}
        <span>{isOk ? "OK" : "NG"}</span>
        <span className="opacity-40">·</span>
        <span className="tabular-nums font-normal">
          {rounded} {isOk ? "<" : ">"} {displayLimit}
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm font-semibold bg-slate-100 text-slate-500 border border-slate-200 whitespace-nowrap">
      <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
      <span>No Data</span>
    </span>
  );
}

/**
 * Pure summary table for Baseplate calculation results (reused in BaseplateFormView and Result page).
 * Reads `data.checks` (or flattens `data.items[].checks`) and formats `check` keys into Capital Case.
 */
export function BaseplateSummaryTable({ data = null }) {
  const limitValue = data?.limit ?? 1.0;
  const calculationKey = data?.calculatedAt || 0;

  const rawChecks =
    Array.isArray(data?.checks) && data.checks.length > 0
      ? data.checks
      : Array.isArray(data?.items)
        ? data.items.flatMap((item) =>
            Array.isArray(item?.checks) ? item.checks : [],
          )
        : [];

  const rows =
    rawChecks.length > 0
      ? rawChecks.map((c, idx) => ({
          no: idx + 1,
          description:
            c?.description ||
            formatBaseplateCheckLabel(c?.check) ||
            "Baseplate",
          safetyFactor: c?.utilizationRatio ?? c?.safetyFactor ?? null,
          limit: c?.limit ?? limitValue,
          status: c?.status ?? null,
        }))
      : [
          {
            no: 1,
            description: "Anchor Tension",
            safetyFactor: null,
            limit: limitValue,
            status: null,
          },
          {
            no: 2,
            description: "Plate Bending",
            safetyFactor: null,
            limit: limitValue,
            status: null,
          },
        ];

  return (
    <div className="w-full sm:w-fit max-w-full overflow-x-auto rounded border border-gray-300 bg-white">
      <table className="w-full sm:w-auto table-auto text-xs sm:text-sm">
        <thead>
          <tr className="bg-slate-100 border-b border-gray-300 divide-x divide-gray-300">
            <th className="px-2.5 py-2.5 sm:px-4 sm:py-3 text-center font-semibold text-slate-500 whitespace-nowrap">
              No
            </th>
            <th className="w-full sm:w-auto sm:min-w-[240px] md:min-w-[260px] px-3 py-2.5 sm:px-5 sm:py-3 text-left font-semibold text-slate-500 whitespace-nowrap">
              Description
            </th>
            <th className="px-3 py-2.5 sm:px-5 sm:py-3 text-center font-semibold text-slate-500 whitespace-nowrap">
              Result
            </th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row, idx) => (
            <motion.tr
              key={`${calculationKey}-${row.no}-${row.description}`}
              initial={{
                opacity: 0.35,
                backgroundColor: "rgba(224, 242, 254, 0.5)",
              }}
              animate={{ opacity: 1, backgroundColor: "transparent" }}
              transition={{ duration: 0.45, delay: idx * 0.04 }}
              className="border-b border-gray-300 last:border-b-0 divide-x divide-gray-200 hover:bg-slate-50/60 transition-colors"
            >
              <td className="px-2.5 py-2.5 sm:px-4 sm:py-3 text-center text-slate-500 tabular-nums whitespace-nowrap">
                {row.no}
              </td>
              <td className="sm:min-w-[240px] md:min-w-[260px] px-3 py-2.5 sm:px-5 sm:py-3 text-slate-700 font-medium whitespace-normal sm:whitespace-nowrap break-words">
                {row.description}
              </td>
              <td className="px-3 py-2.5 sm:px-5 sm:py-3 text-center whitespace-nowrap">
                <BaseplateStatusBadge
                  value={row.safetyFactor}
                  limit={row.limit}
                  status={row.status}
                />
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Card wrapper component to display baseplate calculation results — matches OpeningResultTable style
export function BaseplateResultTable({
  data = null,
  title = "Baseplate Check",
}) {
  return (
    <div className="bg-white rounded border border-gray-300 overflow-hidden mt-8">
      <div className="px-6 py-4 hp:px-4 hp:py-3 flex items-center gap-3 hp:gap-2 border-b border-gray-200">
        <div className="bg-blue-50 p-2 hp:p-1.5 rounded shrink-0 border border-blue-200">
          <CheckCircle2 className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-gray-900 text-sm hp:text-xs font-semibold mb-0.5">
            {title}
          </h2>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <BaseplateSummaryTable data={data} />
      </div>
    </div>
  );
}
