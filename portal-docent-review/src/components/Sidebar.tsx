import { Check, RotateCcw } from "lucide-react";
import { areas } from "../mockData";
import { categoryLabels } from "../types";
import type { PublicationCategory } from "../types";

export type FeedView = "explore" | "mine" | "reviews";

export interface FeedFilters {
  area: string;
  category: PublicationCategory | "";
  noReviews: boolean;
}

interface SidebarProps {
  filters: FeedFilters;
  filteredCount: number;
  onFilterChange: (filters: FeedFilters) => void;
  onClearFilters: () => void;
}

const categories = Object.entries(categoryLabels) as [
  PublicationCategory,
  string,
][];

export function Sidebar({
  filters,
  filteredCount,
  onFilterChange,
  onClearFilters,
}: SidebarProps) {
  return (
    <section className="category-bar-wrapper" aria-label="Filtres de publicacions">
      <div className="category-toolbar">
        <div className="cat-pills-scroll" aria-label="Tipologia de recurs">
          <button
            type="button"
            className={`cat-pill-btn ${filters.category === "" ? "active" : ""}`}
            onClick={() => onFilterChange({ ...filters, category: "" })}
            aria-pressed={filters.category === ""}
          >
            Totes
          </button>
          {categories.map(([category, label]) => (
            <button
              key={category}
              type="button"
              className={`cat-pill-btn ${filters.category === category ? "active" : ""}`}
              onClick={() =>
                onFilterChange({
                  ...filters,
                  category: filters.category === category ? "" : category,
                })
              }
              aria-pressed={filters.category === category}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="discovery-controls">
          <label className="area-filter-pill">
            <span className="sr-only">Àrea de coneixement</span>
            <select
              value={filters.area}
              onChange={(event) =>
                onFilterChange({ ...filters, area: event.target.value })
              }
            >
              <option value="">Totes les àrees</option>
              {areas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>

          <label
            className={`no-review-filter ${filters.noReviews ? "active" : ""}`}
          >
            <input
              type="checkbox"
              checked={filters.noReviews}
              onChange={(event) =>
                onFilterChange({ ...filters, noReviews: event.target.checked })
              }
            />
            <span className="no-review-checkbox" aria-hidden="true">
              {filters.noReviews && <Check size={12} />}
            </span>
            Sense revisions
          </label>

          <button
            type="button"
            className="clear-filters-btn"
            onClick={onClearFilters}
            aria-label="Neteja filtres"
            title={`Neteja filtres · ${filteredCount} resultats`}
          >
            <RotateCcw size={14} />
            <span>Neteja</span>
          </button>
        </div>
      </div>
    </section>
  );
}
