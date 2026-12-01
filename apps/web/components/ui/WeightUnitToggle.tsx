"use client";

import type { WeightUnit } from "@/lib/ems/weight-unit";

export default function WeightUnitToggle({
  unit,
  onChange,
}: {
  unit: WeightUnit;
  onChange: (unit: WeightUnit) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-gray-100 p-0.5" role="group" aria-label="무게 단위">
      {(["g", "kg"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={unit === option}
          onClick={() => onChange(option)}
          className={`min-w-7 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            unit === option ? "bg-gray-900 text-white" : "text-gray-500"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
