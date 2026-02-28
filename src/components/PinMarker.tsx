import { MapPin } from "lucide-react";

export interface PinMarkerProps {
  onClick: () => void;
}

export function PinMarker({ onClick }: PinMarkerProps) {
  return (
    <button
      type="button"
      className="story-map-pin"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label="View location"
    >
      <MapPin
        size={36}
        strokeWidth={2.5}
        className="story-map-pin__icon"
        aria-hidden
      />
    </button>
  );
}
