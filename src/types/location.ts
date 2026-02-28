/**
 * Properties for a filming location feature in our GeoJSON.
 * Matches the job spec: locationName, movieTitle, releaseYear, etc.
 */
export interface FilmingLocationProperties {
  locationName: string;
  movieTitle: string;
  releaseYear: number;
  previewImageUrl: string;
  description: string;
  storyPageUrl: string;
  movieTag: string;
}

export interface FilmingLocationFeature {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: FilmingLocationProperties;
}

export interface FilmingLocationsGeoJSON {
  type: "FeatureCollection";
  features: FilmingLocationFeature[];
}
