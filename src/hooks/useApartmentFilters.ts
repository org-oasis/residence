import { useState } from "react";
import { allApartments, PRICE_EUR_MAX } from "@/data/appData";

const floorOptions = ["all", ...Array.from(new Set(allApartments.map((apt) => String(apt.floor)))).sort()];
const INITIAL = {
  typeFilter: "all",
  floorFilter: "all",
  priceMax: PRICE_EUR_MAX,
  capacityMin: "any",
};

export function useApartmentFilters() {
  const [filters, setFilters] = useState(INITIAL);
  const { typeFilter, floorFilter, priceMax, capacityMin } = filters;
  const filtered = allApartments.filter((apt) =>
    (typeFilter === "all" || apt.type.includes(typeFilter))
    && (floorFilter === "all" || apt.floor === Number(floorFilter))
    && apt.priceeur <= priceMax
    && (capacityMin === "any" || apt.capacity >= Number(capacityMin)),
  );

  return {
    ...filters,
    filtered,
    floorOptions,
    update: (patch: Partial<typeof INITIAL>) => setFilters((current) => ({ ...current, ...patch })),
    reset: () => setFilters(INITIAL),
  };
}
