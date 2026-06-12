"use client";

import { useState } from "react";

interface Variant {
  name: string;
  price: number;
}

interface VariantSelectorProps {
  variants: Variant[];
  basePrice: number;
}

export default function VariantSelector({ variants, basePrice }: VariantSelectorProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const activePrice = selected
    ? variants.find((v) => v.name === selected)!.price
    : basePrice;

  return (
    <div>
      <div className="flex flex-wrap gap-2 mt-2">
        {variants.map((v) => (
          <button
            key={v.name}
            type="button"
            onClick={() => setSelected(v.name === selected ? null : v.name)}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${
              selected === v.name
                ? "border-teal-600 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300"
                : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-teal-500"
            }`}
          >
            {v.name}
          </button>
        ))}
      </div>
      <p className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-4">
        PKR {activePrice.toFixed(2)}
      </p>
    </div>
  );
}
