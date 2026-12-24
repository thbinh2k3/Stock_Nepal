import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { GeoPoint } from '../data/seed';
import { formatCoords } from '../lib/trace-code';

export interface RouteStop {
  step: string;
  role: string;
  point: GeoPoint;
  tone: 'origin' | 'warehouse' | 'customer';
}

interface RouteMapProps {
  stops: RouteStop[];
  /** Hide raw latitude/longitude numbers on public traceability reports */
  showCoords?: boolean;
}

const STOP_COLORS: Record<RouteStop['tone'], string> = {
  origin: '#b45309',
  warehouse: '#145348',
  customer: '#1d4ed8',
};

export function RouteMap({ stops, showCoords = false }: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || stops.length === 0) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(el, {
      scrollWheelZoom: false,
      zoomControl: true,
    });
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    const latLngs: L.LatLngExpression[] = stops.map((s) => [s.point.lat, s.point.lng]);

    L.polyline(latLngs, {
      color: '#145348',
      weight: 3.5,
      opacity: 0.9,
      dashArray: '8 6',
    }).addTo(map);

    stops.forEach((stop) => {
      const color = STOP_COLORS[stop.tone];
      const icon = L.divIcon({
        className: 'fs-map-pin-wrapper',
        html: `<div class="fs-map-pin" style="background:${color};"><span>${stop.step}</span></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -16],
      });

      const marker = L.marker([stop.point.lat, stop.point.lng], { icon }).addTo(map);
      const popupEl = document.createElement('div');
      popupEl.className = 'fs-map-popup';
      const roleEl = document.createElement('strong');
      roleEl.textContent = `${stop.step} · ${stop.role}`;
      const nameEl = document.createElement('span');
      nameEl.textContent = stop.point.label;
      popupEl.append(roleEl, nameEl);

      if (stop.point.siteDetail) {
        const detailEl = document.createElement('span');
        detailEl.textContent = stop.point.siteDetail;
        popupEl.append(detailEl);
      }

      if (showCoords) {
        const coordEl = document.createElement('small');
        coordEl.textContent = formatCoords(stop.point.lat, stop.point.lng);
        popupEl.append(coordEl);
      }

      marker.bindPopup(popupEl);
    });

    if (latLngs.length >= 2) {
      map.fitBounds(L.latLngBounds(latLngs), { padding: [46, 46], maxZoom: 12 });
    } else if (latLngs.length === 1) {
      map.setView(latLngs[0], 12);
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [stops, showCoords]);

  return (
    <div className="fs-route-map-wrap">
      <div
        ref={containerRef}
        className="fs-route-map"
        aria-label="Multi-point traceability route map"
      />
      <div className="fs-map-coords-strip">
        {stops.map((stop) => (
          <div className="fs-coord-item" key={stop.step}>
            <span className={`fs-coord-dot fs-coord-dot--${stop.tone}`}>{stop.step}</span>
            <div>
              <span className="fs-coord-role">{stop.role}</span>
              <strong>{stop.point.label}</strong>
              {stop.point.siteDetail && <span className="fs-coord-sub">{stop.point.siteDetail}</span>}
              {showCoords && (
                <small className="mono-inline">{formatCoords(stop.point.lat, stop.point.lng)}</small>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
