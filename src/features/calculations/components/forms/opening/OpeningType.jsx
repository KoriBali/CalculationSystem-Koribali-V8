import React from "react";
import { FormSelect } from "../../../../../shared/components/FormSelect";

/**
 * HELPER COMPONENTS & FUNCTIONS
 * Defined outside to prevent re-creation on every component re-render
 */

// Renders a red error message below an invalid field
const ErrorStyle = ({ show, text }) =>
  show ? (
    <div className="absolute left-0 -bottom-4 md:-bottom-5 flex items-center gap-1 text-[9px] md:text-[11px] text-red-500">
      <span>*{text}</span>
    </div>
  ) : null;

const OPENING_TYPE_OPTIONS = [
  { value: "box", label: "Box Type" },
  { value: "R", label: "R Type" },
];

/**
 * MAIN COMPONENT: OpeningType
 */
export function OpeningType({ openingType, onUpdate, errors, readOnly = false }) {
  return (
    <div className="border border-gray-200 rounded p-4 bg-white w-full max-w-xs">
      <div className="relative">
        <FormSelect
          id="type"
          value={openingType.type}
          onChange={(val) => !readOnly && onUpdate({ type: val })}
          options={OPENING_TYPE_OPTIONS}
          hasError={!!errors.type}
          placeholder="Select Opening Type"
          disabled={readOnly}
          className="h-10 !py-0 !rounded-md"
        />
        <ErrorStyle show={errors.type} text={errors.type} />
      </div>
    </div>
  );
}
