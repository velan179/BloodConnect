import { useEffect } from 'react';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';

const hospitalIcon = L.divIcon({
  className: 'hospital-pin',
  html: `<div style="width:32px;height:32px;border-radius:10px;background:#D62828;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(214,40,40,0.4);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:16px;">H</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function createDonorIcon(bloodGroup, hasAccepted) {
  const bg = hasAccepted ? '#16A34A' : '#1E293B';
  return L.divIcon({
    className: 'donor-zone-pin',
    html: `<div style="padding:2px 7px;border-radius:9999px;background:${bg};color:#fff;border:2px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.25);font-size:11px;font-weight:700;white-space:nowrap;">${bloodGroup}</div>`,
    iconSize: [36, 24],
    iconAnchor: [18, 12],
  });
}

function FitMapToCenter({ center, radiusKm }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      const zoom = radiusKm <= 5 ? 13 : radiusKm <= 12 ? 12 : radiusKm <= 25 ? 11 : 10;
      map.setView(center, zoom, { animate: true });
    }
  }, [center, radiusKm, map]);
  return null;
}

export default function DonorMatchMap({
  hospitalCoordinates,
  hospitalName = 'Target Hospital',
  radiusKm = 5,
  donors = [],
  heightClass = 'h-96',
}) {
  const hasCenter =
    Array.isArray(hospitalCoordinates) &&
    hospitalCoordinates.length === 2 &&
    (hospitalCoordinates[0] !== 0 || hospitalCoordinates[1] !== 0);

  const centerLatLng = hasCenter
    ? [hospitalCoordinates[1], hospitalCoordinates[0]]
    : [12.9295, 77.6212];

  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${heightClass}`}>
      <MapContainer center={centerLatLng} zoom={12} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitMapToCenter center={centerLatLng} radiusKm={radiusKm} />

        {hasCenter && (
          <>
            <Circle
              center={centerLatLng}
              radius={radiusKm * 1000}
              pathOptions={{
                color: '#D62828',
                fillColor: '#D62828',
                fillOpacity: 0.08,
                weight: 2,
                dashArray: '6 6',
              }}
            />
            <Marker position={centerLatLng} icon={hospitalIcon}>
              <Popup>
                <div className="text-xs">
                  <p className="font-bold text-medical-red">{hospitalName}</p>
                  <p className="text-slate-600">Search Radius: {radiusKm} km</p>
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {donors.map((donor) => {
          const coords = donor.approximateZoneCoordinates;
          if (!Array.isArray(coords) || coords.length !== 2) return null;
          return (
            <Marker
              key={donor.donorProfileId || donor.donorUserId}
              position={[coords[1], coords[0]]}
              icon={createDonorIcon(donor.bloodGroup, donor.hasAccepted)}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-slate-900">
                    {donor.name} ({donor.bloodGroup})
                  </p>
                  <p className="text-slate-600">
                    Distance: ~{donor.approximateDistanceKm} km (privacy-protected zone)
                  </p>
                  <p className="text-slate-600 capitalize">
                    Status: {donor.hasAccepted ? 'Accepted Request' : donor.availability}
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
