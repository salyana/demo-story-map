import { useMemo, useState } from "react";
import { MapView } from "./components/MapView";
import { MovieFilter } from "./components/MovieFilter";
import type { FilmingLocationsGeoJSON } from "./types/location";
import locationsData from "./data/filming-locations.json";
import "./App.css";

const allLocations = locationsData as FilmingLocationsGeoJSON;

function getMovieTitles(data: FilmingLocationsGeoJSON): string[] {
  return [...new Set(data.features.map((f) => f.properties.movieTitle))].sort();
}

function filterByMovie(
  data: FilmingLocationsGeoJSON,
  movie: string | null
): FilmingLocationsGeoJSON {
  if (!movie) return data;
  return {
    type: "FeatureCollection",
    features: data.features.filter((f) => f.properties.movieTitle === movie),
  };
}

function isEmbedMode(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return params.get("embed") === "1";
}

export default function App() {
  const [selectedMovie, setSelectedMovie] = useState<string | null>(null);
  const movieTitles = useMemo(() => getMovieTitles(allLocations), []);
  const filteredData = useMemo(
    () => filterByMovie(allLocations, selectedMovie),
    [selectedMovie]
  );
  const embed = isEmbedMode();
  const hasMapboxToken = Boolean(import.meta.env.VITE_MAPBOX_ACCESS_TOKEN);

  return (
    <div className="app">
      {!embed && (
        <header className="app-header">
          <div className="app-header__brand">
            <h1 className="app-title">Filming Locations – Burbank</h1>
            <p className="app-tagline">Explore historic filming locations</p>
          </div>
          <MovieFilter
            movieTitles={movieTitles}
            selectedMovie={selectedMovie}
            onSelect={setSelectedMovie}
          />
        </header>
      )}
      {embed && (
        <div className="app-header app-header--embed">
          <MovieFilter
            movieTitles={movieTitles}
            selectedMovie={selectedMovie}
            onSelect={setSelectedMovie}
          />
        </div>
      )}
      <main className="app-main">
        {!hasMapboxToken ? (
          <div className="map-view map-view--error" aria-live="polite">
            Mapbox token is missing. Set <code>VITE_MAPBOX_ACCESS_TOKEN</code> in{" "}
            <code>.env</code>.
          </div>
        ) : (
          <MapView locationsData={filteredData} />
        )}
      </main>
    </div>
  );
}
