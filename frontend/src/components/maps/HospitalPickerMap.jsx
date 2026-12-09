import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const DEFAULT_CENTER = [12.9716, 77.5946]; // [lat, lng]

const pinIcon = L.divIcon({
  className: 'custom-bloodconnect-pin',
  html: `<div style="width:28px;height:28px;border-radius:9999px;background:#D62828;border:3px solid #ffffff;box-shadow:0 3px 10px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;font-size:13px;">+</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] !== 0 && center[1] !== 0) {
      map.setView(center, map.getZoom(), { animate: true });
    }
  }, [center, map]);
  return null;
}

function ClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      const lng = Number(e.latlng.lng.toFixed(5));
      const lat = Number(e.latlng.lat.toFixed(5));
      onSelect([lng, lat]);
    },
  });
  return null;
}

/**
 * Interactive map picker.
 * Expects `coordinates` in GeoJSON order [longitude, latitude] and emits [longitude, latitude].
 */
export default function HospitalPickerMap({
  coordinates,
  onChange,
  popupLabel = 'Selected Location',
  heightClass = 'h-72',
}) {
  const hasCoords =
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    (coordinates[0] !== 0 || coordinates[1] !== 0);

  const markerPosition = hasCoords ? [coordinates[1], coordinates[0]] : DEFAULT_CENTER;

  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${heightClass}`}>
      <MapContainer
        center={markerPosition}
        zoom={13}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapRecenter center={markerPosition} />
        <ClickHandler onSelect={onChange} />
        {hasCoords && (
          <Marker position={markerPosition} icon={pinIcon}>
            <Popup>
              <div className="text-xs font-medium text-slate-800">
                <p className="font-semibold text-medical-red">{popupLabel}</p>
                <p className="mt-0.5 text-slate-500">
                  Lat: {coordinates[1].toFixed(4)}, Lng: {coordinates[0].toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
