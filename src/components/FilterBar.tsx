import type { Filter } from "../types";

interface FilterBarProps {
  filter: Filter;
  onChange: (f: Filter) => void;
  counts: Record<Filter, number>;
}

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "active", label: "Aktif" },
  { value: "completed", label: "Selesai" },
];

export function FilterBar({ filter, onChange, counts }: FilterBarProps) {
  return (
    <div className="filter-bar" role="group" aria-label="Filter daftar todo">
      {FILTERS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          className={filter === value ? "filter-btn active" : "filter-btn"}
          aria-pressed={filter === value}
          onClick={() => onChange(value)}
        >
          {label} ({counts[value]})
        </button>
      ))}
    </div>
  );
}
