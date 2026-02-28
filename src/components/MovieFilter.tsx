import type { ChangeEvent } from "react";

export interface MovieFilterProps {
  movieTitles: string[];
  selectedMovie: string | null;
  onSelect: (movie: string | null) => void;
}

export function MovieFilter({
  movieTitles,
  selectedMovie,
  onSelect,
}: MovieFilterProps) {
  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onSelect(value === "" ? null : value);
  };

  return (
    <div className="movie-filter">
      <label htmlFor="movie-filter-select" className="movie-filter__label">
        Filter by film
      </label>
      <select
        id="movie-filter-select"
        className="movie-filter__select"
        value={selectedMovie ?? ""}
        onChange={handleChange}
        aria-label="Filter locations by movie title"
      >
        <option value="">All movies</option>
        {movieTitles.map((title) => (
          <option key={title} value={title}>
            {title}
          </option>
        ))}
      </select>
    </div>
  );
}
