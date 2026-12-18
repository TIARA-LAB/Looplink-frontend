/**
 * Material Price Intelligence & Verified CO2e Avoidance Factors.
 * Indicative benchmarks (NGN/kg) are combined with live marketplace listings when available.
 */
export interface MaterialBenchmark {
  key: string;
  indicativePricePerKgNgn: number;
  co2eKgSavedPerKg: number;
}

const BENCHMARKS: MaterialBenchmark[] = [
  { key: "pet", indicativePricePerKgNgn: 450, co2eKgSavedPerKg: 1.5 },
  { key: "hdpe", indicativePricePerKgNgn: 420, co2eKgSavedPerKg: 1.4 },
  { key: "ldpe", indicativePricePerKgNgn: 320, co2eKgSavedPerKg: 1.2 },
  { key: "pp", indicativePricePerKgNgn: 380, co2eKgSavedPerKg: 1.3 },
  { key: "pvc", indicativePricePerKgNgn: 260, co2eKgSavedPerKg: 1.1 },
  { key: "aluminum", indicativePricePerKgNgn: 1850, co2eKgSavedPerKg: 9.1 },
  { key: "steel", indicativePricePerKgNgn: 410, co2eKgSavedPerKg: 1.8 },
  { key: "copper", indicativePricePerKgNgn: 7200, co2eKgSavedPerKg: 3.5 },
  { key: "occ", indicativePricePerKgNgn: 165, co2eKgSavedPerKg: 0.9 },
  { key: "cardboard", indicativePricePerKgNgn: 165, co2eKgSavedPerKg: 0.9 },
  { key: "paper", indicativePricePerKgNgn: 210, co2eKgSavedPerKg: 1.0 },
  { key: "glass", indicativePricePerKgNgn: 95, co2eKgSavedPerKg: 0.3 },
  { key: "pcb", indicativePricePerKgNgn: 4800, co2eKgSavedPerKg: 4.2 },
  { key: "batteries", indicativePricePerKgNgn: 1400, co2eKgSavedPerKg: 2.8 },
  { key: "tyres", indicativePricePerKgNgn: 120, co2eKgSavedPerKg: 0.8 },
  { key: "uco", indicativePricePerKgNgn: 950, co2eKgSavedPerKg: 2.4 },
  { key: "textiles", indicativePricePerKgNgn: 240, co2eKgSavedPerKg: 2.1 },
];

export function getMaterialBenchmark(materialName: string): MaterialBenchmark {
  const lower = materialName.toLowerCase();
  const match = BENCHMARKS.find((b) => lower.includes(b.key));
  return match ?? { key: "general", indicativePricePerKgNgn: 250, co2eKgSavedPerKg: 1.1 };
}

export function toKg(quantity: number, unit?: string): number {
  const u = (unit ?? "KG").toUpperCase();
  if (u === "TONNE" || u === "TON" || u === "MT") return quantity * 1000;
  return quantity;
}

export function calculateIndicativeValuation(
  materialName: string,
  quantity: number,
  unit: string,
  gradeName?: string
): {
  weightKg: number;
  unitPricePerKg: number;
  gradeMultiplier: number;
  estimatedTotalNgn: number;
  co2eSavedKg: number;
} {
  const benchmark = getMaterialBenchmark(materialName);
  const weightKg = toKg(Math.max(0, quantity), unit);
  const gradeLower = (gradeName ?? "").toLowerCase();
  const gradeMultiplier = gradeLower.includes("grade a") || gradeLower.includes("bare") || gradeLower.includes("high")
    ? 1.15
    : gradeLower.includes("grade c") || gradeLower.includes("low") || gradeLower.includes("mixed")
      ? 0.85
      : 1.0;

  const unitPricePerKg = Math.round(benchmark.indicativePricePerKgNgn * gradeMultiplier);
  const estimatedTotalNgn = Math.round(weightKg * unitPricePerKg);
  const co2eSavedKg = Math.round(weightKg * benchmark.co2eKgSavedPerKg * 10) / 10;

  return { weightKg, unitPricePerKg, gradeMultiplier, estimatedTotalNgn, co2eSavedKg };
}
