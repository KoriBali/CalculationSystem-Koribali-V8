import { motion } from "framer-motion";
import { CheckCircle2, XCircle, HelpCircle } from "lucide-react";

// Maps the internal baseplate type key to a human-readable description
const typeLabelMap = {
  "4rib": "4-Rib 4-Bolt Baseplate",
  "8rib": "8-Rib 8-Bolt Baseplate",
};

function BaseplateStatusBadge({ value, limit }) {
  const displayLimit = limit ?? 1.0;
  const numericValue = typeof value === "number" ? value : Number(value);
  const hasValue =
    value != null &&
    value !== "" &&
    value !== "-" &&
    !Number.isNaN(numericValue);

  if (hasValue) {
    const rounded = Number(numericValue.toFixed(3));
    const isOk = rounded < displayLimit;
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm hp:text-[10px] font-semibold transition-all ${
          isOk
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs"
            : "bg-red-50 text-red-700 border border-red-200 shadow-xs"
        }`}
      >
        {isOk ? (
          <CheckCircle2 className="w-4 h-4 hp:w-3.5 hp:h-3.5 shrink-0" />
        ) : (
          <XCircle className="w-4 h-4 hp:w-3.5 hp:h-3.5 shrink-0" />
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
    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm hp:text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
      <HelpCircle className="w-4 h-4 hp:w-3.5 hp:h-3.5 shrink-0" />
      <span>No Data</span>
    </span>
  );
}

// Component to display baseplate calculation results — matches OpeningResultTable style
export function BaseplateResultTable({
  baseplateType,
  data = null,
  title = "Baseplate Check",
}) {
  const resolvedTypeKey =
    data?.type ||
    data?.baseplateType?.type ||
    (typeof baseplateType === "string" ? baseplateType : baseplateType?.type);
  const limitValue = data?.limit ?? 1.0;
  const calculationKey = data?.calculatedAt || 0;

  const rows = [
    {
      no: 1,
      description: "Anchor Bolt",
      safetyFactor: data?.anchorSafetyFactor ?? data?.safetyFactor ?? null,
      limit: limitValue,
    },
    {
      no: 2,
      description: typeLabelMap[resolvedTypeKey] ?? "Baseplate",
      safetyFactor: data?.plateSafetyFactor ?? data?.safetyFactor ?? null,
      limit: limitValue,
    },
  ];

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

      <div className="p-6 hp:p-4">
        <div className="w-fit max-w-full overflow-x-auto rounded border border-gray-300 bg-white">
          <table className="w-auto table-auto text-sm hp:text-[10px]">
            <thead>
              <tr className="bg-slate-100 border-b border-gray-300 divide-x divide-gray-300">
                <th className="px-4 py-3 hp:px-3 hp:py-2 text-center font-semibold hp:font-medium text-slate-500 whitespace-nowrap">
                  No
                </th>
                <th className="min-w-[220px] sm:min-w-[260px] px-5 py-3 hp:px-3 hp:py-2 text-left font-semibold hp:font-medium text-slate-500 whitespace-nowrap">
                  Description
                </th>
                <th className="px-5 py-3 hp:px-3 hp:py-2 text-center font-semibold hp:font-medium text-slate-500 whitespace-nowrap">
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
                  <td className="px-4 py-3 hp:px-3 hp:py-2 text-center text-slate-500 tabular-nums whitespace-nowrap">
                    {row.no}
                  </td>
                  <td className="min-w-[220px] sm:min-w-[260px] px-5 py-3 hp:px-3 hp:py-2 text-slate-700 font-medium whitespace-nowrap">
                    {row.description}
                  </td>
                  <td className="px-5 py-3 hp:px-3 hp:py-2 text-center whitespace-nowrap">
                    <BaseplateStatusBadge
                      value={row.safetyFactor}
                      limit={row.limit}
                    />
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
