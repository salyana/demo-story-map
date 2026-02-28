import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { createRoot, type Root } from "react-dom/client";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { FilmingLocationsGeoJSON } from "../types/location";
import type { FilmingLocationFeature } from "../types/location";
import boundaryData from "../data/burbank-boundary.json";
import { PinMarker } from "./PinMarker";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN as string;
const MAP_CENTER: [number, number] = [-118.32, 34.19];
const MAP_ZOOM = 11;

export interface MapViewProps {
  locationsData: FilmingLocationsGeoJSON;
}

export function MapView({ locationsData }: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const markersRef = useRef<{ marker: mapboxgl.Marker; root: Root }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!mapContainerRef.current || !MAPBOX_TOKEN) return;
    if (mapRef.current) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
    });

    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    map.on("load", () => {
      setIsLoading(false);
      map.addSource("boundary", {
        type: "geojson",
        data: boundaryData as GeoJSON.FeatureCollection,
      });
      map.addLayer({
        id: "boundary-fill",
        type: "fill",
        source: "boundary",
        paint: {
          "fill-color": "#c9a227",
          "fill-opacity": 0.06,
        },
      });
      map.addLayer({
        id: "boundary-line",
        type: "line",
        source: "boundary",
        paint: {
          "line-color": "rgba(201, 162, 39, 0.5)",
          "line-width": 2,
          "line-opacity": 0.85,
        },
      });

      const dataWithIds = addFeatureIds(locationsData);
      map.addSource("locations", {
        type: "geojson",
        data: dataWithIds,
        promoteId: "id",
      });
      map.addLayer({
        id: "locations-pins-glow",
        type: "circle",
        source: "locations",
        paint: {
          "circle-radius": 20,
          "circle-color": "#c9a227",
          "circle-opacity": 0.25,
          "circle-blur": 0.6,
        },
      });

      syncMarkers(map, dataWithIds.features as LocationFeature[], popupRef, markersRef);
      fitBoundsIfNeeded(map);

      function fitBoundsIfNeeded(m: mapboxgl.Map) {
        const fc = boundaryData as GeoJSON.FeatureCollection;
        const ring = fc?.features?.[0]?.geometry?.type === "Polygon"
          ? (fc.features[0].geometry as GeoJSON.Polygon).coordinates[0]
          : null;
        if (ring?.length) {
          const lngs = ring.map((c) => c[0]);
          const lats = ring.map((c) => c[1]);
          const sw: [number, number] = [Math.min(...lngs), Math.min(...lats)];
          const ne: [number, number] = [Math.max(...lngs), Math.max(...lats)];
          const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          m.fitBounds([sw, ne], {
            padding: 50,
            maxZoom: 13,
            duration: prefersReducedMotion ? 0 : 700,
          });
        }
      }
    });

    mapRef.current = map;
    return () => {
      popupRef.current?.remove();
      markersRef.current.forEach(({ marker, root }) => {
        root.unmount();
        marker.remove();
      });
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const source = map?.getSource("locations") as mapboxgl.GeoJSONSource | undefined;
    if (source) source.setData(addFeatureIds(locationsData));
    if (map) syncMarkers(map, addFeatureIds(locationsData).features as LocationFeature[], popupRef, markersRef);
  }, [locationsData]);

  useEffect(() => {
    const map = mapRef.current;
    const container = mapContainerRef.current;
    if (!map || !container) return;
    const ro = new ResizeObserver(() => map.resize());
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="map-view-wrapper">
      {isLoading && (
        <div className="map-view-loading" aria-live="polite">
          Loading map…
        </div>
      )}
      <div ref={mapContainerRef} className="map-view" aria-label="Map" />
    </div>
  );
}

function escapeHtml(s: string): string {
  const div = document.createElement("div");
  div.textContent = s;
  return div.innerHTML;
}

type LocationFeature = FilmingLocationFeature | (GeoJSON.Feature<GeoJSON.Point> & { properties: Record<string, unknown> });

function showPopupForFeature(
  map: mapboxgl.Map,
  feature: LocationFeature,
  popupRef: MutableRefObject<mapboxgl.Popup | null>
) {
  const props = feature.properties as Record<string, unknown>;
  const get = (key: string) => props[key] ?? props[key.toLowerCase()];
  const locationName = String(get("locationName") ?? "");
  const movieTitle = String(get("movieTitle") ?? "");
  const releaseYear = Number(get("releaseYear")) || "";
  const description = String(get("description") ?? "");
  const previewImageUrl = String(get("previewImageUrl") ?? "");
  const storyPageUrl = String(get("storyPageUrl") ?? "#");
  const coords = feature.geometry.coordinates.slice() as [number, number];

  popupRef.current?.remove();
  const popupNode = document.createElement("div");
  popupNode.className = "location-popup";
  popupNode.innerHTML = `
    <div class="location-popup__inner">
      <img src="${escapeHtml(previewImageUrl)}" alt="" class="location-popup__img" />
      <div class="location-popup__body">
        <h3 class="location-popup__name">${escapeHtml(locationName)}</h3>
        <p class="location-popup__film">${escapeHtml(movieTitle)}${releaseYear ? ` (${releaseYear})` : ""}</p>
        <p class="location-popup__desc">${escapeHtml(description)}</p>
        <a href="${escapeHtml(storyPageUrl)}" target="_blank" rel="noopener noreferrer" class="location-popup__btn">Read story</a>
      </div>
    </div>
  `;
  const popup = new mapboxgl.Popup({
    offset: 15,
    closeButton: true,
    className: "story-map-popup",
  })
    .setLngLat(coords)
    .setDOMContent(popupNode)
    .addTo(map);
  popupRef.current = popup;
  popup.on("close", () => {
    popupRef.current = null;
  });
}

function syncMarkers(
  map: mapboxgl.Map,
  features: LocationFeature[],
  popupRef: MutableRefObject<mapboxgl.Popup | null>,
  markersRef: MutableRefObject<{ marker: mapboxgl.Marker; root: Root }[]>
) {
  markersRef.current.forEach(({ marker, root }) => {
    root.unmount();
    marker.remove();
  });
  markersRef.current = [];
  features.forEach((feature) => {
    const coords = feature.geometry.coordinates.slice() as [number, number];
    const el = document.createElement("div");
    const root = createRoot(el);
    root.render(
      <PinMarker onClick={() => showPopupForFeature(map, feature, popupRef)} />
    );
    const marker = new mapboxgl.Marker({ element: el, anchor: "bottom" })
      .setLngLat(coords)
      .addTo(map);
    markersRef.current.push({ marker, root });
  });
}

function addFeatureIds(
  data: FilmingLocationsGeoJSON
): GeoJSON.FeatureCollection & { features: Array<GeoJSON.Feature & { id?: number }> } {
  return {
    ...data,
    features: data.features.map((f, i) => ({ ...f, id: i })),
  };
}
