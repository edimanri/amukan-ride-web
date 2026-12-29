import React, { useEffect, useRef, useState, useMemo } from 'react';
import afu04Track from '../../data/afu04Track.json';

const TRACK_MAP = {
  'AFU-04': afu04Track,
};

export function AfuRouteViewer({ routeId = 'AFU-04', gpxUrl = '/afu-04-san-damian-nueva-las-condes.gpx' }) {
  const track = TRACK_MAP[routeId] || afu04Track;
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});
  const tileLayerRef = useRef(null);
  const detourLayerRef = useRef(null);

  const [darkTiles, setDarkTiles] = useState(true);
  const [showDetour, setShowDetour] = useState(true);
  const [direction, setDirection] = useState('ida'); // 'ida' (San Damian -> Rosario Norte) | 'retorno'
  const [activeWpt, setActiveWpt] = useState('wpt-2');

  useEffect(() => {
    let cancelled = false;

    function ensureLeaflet() {
      return new Promise((resolve, reject) => {
        if (window.L) {
          resolve(window.L);
          return;
        }
        if (!document.getElementById('leaflet-css-cdn')) {
          const link = document.createElement('link');
          link.id = 'leaflet-css-cdn';
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
          link.crossOrigin = '';
          document.head.appendChild(link);
        }
        const existingScript = document.getElementById('leaflet-js-cdn');
        if (existingScript) {
          existingScript.addEventListener('load', () => resolve(window.L));
          existingScript.addEventListener('error', reject);
          return;
        }
        const script = document.createElement('script');
        script.id = 'leaflet-js-cdn';
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
        script.crossOrigin = '';
        script.async = true;
        script.onload = () => resolve(window.L);
        script.onerror = reject;
        document.body.appendChild(script);
      });
    }

    ensureLeaflet()
      .then((L) => {
        if (cancelled || !mapContainerRef.current || mapInstanceRef.current) return;

        const map = L.map(mapContainerRef.current, {
          scrollWheelZoom: false,
          zoomControl: true,
        });
        mapInstanceRef.current = map;

        const tileUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
        tileLayerRef.current = L.tileLayer(tileUrl, {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          subdomains: 'abcd',
          maxZoom: 19,
        }).addTo(map);

        // Draw discarded Av. Las Condes detour
        if (track.discardedDetour && track.discardedDetour.length > 1) {
          detourLayerRef.current = L.polyline(track.discardedDetour, {
            color: '#DC2626',
            weight: 3,
            opacity: 0.7,
            dashArray: '7, 8',
          })
            .bindPopup(
              '<div style="color:#111827;font-size:12px;"><strong>Desvío Google Maps Descartado</strong><br/>Arteria Av. Las Condes (pista Solo Buses RED y alta fricción). El track oficial usa el bypass interior por Las Verbenas.</div>'
            )
            .addTo(map);
        }

        // Split exact GPX coordinates by tactical segment (1, 2, 3) preserving junction continuity
        const segColors = { 1: '#EAB308', 2: '#0D9488', 3: '#DC2626' };
        const segWeights = { 1: 5, 2: 5, 3: 6 };
        const pts = track.points;

        [1, 2, 3].forEach((segNum) => {
          const segPts = [];
          for (let i = 0; i < pts.length; i++) {
            if (pts[i].seg === segNum) {
              if (segPts.length === 0 && i > 0) {
                segPts.push([pts[i - 1].lat, pts[i - 1].lon]);
              }
              segPts.push([pts[i].lat, pts[i].lon]);
            }
          }
          if (segPts.length > 1) {
            const segMeta = track.segments.find((s) => s.seg === segNum);
            L.polyline(segPts, {
              color: segColors[segNum],
              weight: segWeights[segNum],
              opacity: 0.95,
              lineJoin: 'round',
            })
              .bindPopup(
                `<div style="color:#111827;font-size:12px;"><strong>${segMeta ? segMeta.name : ''}</strong><br/>Km ${segMeta ? segMeta.fromKm.toFixed(2) : ''} a Km ${segMeta ? segMeta.toKm.toFixed(2) : ''}</div>`
              )
              .addTo(map);
          }
        });

        // Add 4 official interactive waypoints
        track.waypoints.forEach((w) => {
          const icon = L.divIcon({
            className: 'afu-custom-pin',
            html: `<div style="width:28px;height:28px;border-radius:9999px;background:${w.color};border:3px solid #111827;box-shadow:0 0 0 2px ${w.color},0 4px 10px rgba(0,0,0,0.6);color:#111827;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center;font-family:monospace;">${w.order}</div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });
          const marker = L.marker([w.lat, w.lon], { icon })
            .bindPopup(
              `<div style="color:#111827;font-size:12px;max-width:240px;"><strong>${w.order}. ${w.title}</strong><br/><span style="font-family:monospace;color:#4B5563;">Km ${w.km.toFixed(2)} · ${w.ele} msnm</span><p style="margin:6px 0 0;">${w.detail}</p></div>`
            )
            .addTo(map);
          marker.on('click', () => setActiveWpt(w.id));
          markersRef.current[w.id] = marker;
        });

        const allLatLngs = pts.map((p) => [p.lat, p.lon]);
        map.fitBounds(allLatLngs, { padding: [36, 36] });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [track]);

  useEffect(() => {
    if (!tileLayerRef.current) return;
    const url = darkTiles
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    tileLayerRef.current.setUrl(url);
  }, [darkTiles]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = detourLayerRef.current;
    if (!map || !layer) return;
    if (showDetour) {
      if (!map.hasLayer(layer)) layer.addTo(map);
    } else if (map.hasLayer(layer)) {
      map.removeLayer(layer);
    }
  }, [showDetour]);

  const focusWaypoint = (w) => {
    setActiveWpt(w.id);
    const map = mapInstanceRef.current;
    const marker = markersRef.current[w.id];
    if (map && marker) {
      map.setView([w.lat, w.lon], 16, { animate: true });
      marker.openPopup();
    }
  };

  // Build SVG elevation profile points according to direction ('ida' vs 'retorno')
  const profileData = useMemo(() => {
    const pts = track.points;
    const total = track.totalKm;
    const ordered =
      direction === 'ida'
        ? pts.map((p) => ({ km: p.km, ele: p.ele, seg: p.seg }))
        : [...pts]
            .reverse()
            .map((p) => ({ km: +(total - p.km).toFixed(3), ele: p.ele, seg: p.seg }));

    const minE = Math.min(...ordered.map((p) => p.ele)) - 8;
    const maxE = Math.max(...ordered.map((p) => p.ele)) + 10;
    const W = 860;
    const H = 190;
    const padL = 52;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const toXY = (p) => {
      const x = padL + (p.km / Math.max(total, 0.1)) * plotW;
      const y = padT + (1 - (p.ele - minE) / Math.max(maxE - minE, 1)) * plotH;
      return [x, y];
    };

    // Group continuous polyline paths by segment
    const segPaths = [];
    [1, 2, 3].forEach((sNum) => {
      const sub = [];
      for (let i = 0; i < ordered.length; i++) {
        if (ordered[i].seg === sNum) {
          if (sub.length === 0 && i > 0) sub.push(toXY(ordered[i - 1]));
          sub.push(toXY(ordered[i]));
        }
      }
      if (sub.length > 1) {
        const d = sub.map((xy, idx) => `${idx === 0 ? 'M' : 'L'}${xy[0].toFixed(1)},${xy[1].toFixed(1)}`).join(' ');
        const area = `${d} L${sub[sub.length - 1][0].toFixed(1)},${(padT + plotH).toFixed(1)} L${sub[0][0].toFixed(1)},${(padT + plotH).toFixed(1)} Z`;
        segPaths.push({ seg: sNum, d, area });
      }
    });

    return { W, H, padL, padR, padT, padB, plotW, plotH, minE, maxE, total, segPaths };
  }, [track, direction]);

  const segColors = { 1: '#EAB308', 2: '#0D9488', 3: '#DC2626' };

  return (
    <div className="not-prose my-8 bg-[#111827] border border-gray-700/90 rounded-3xl overflow-hidden shadow-2xl">
      {/* Barra superior de control del visor */}
      <div className="p-5 sm:p-6 border-b border-gray-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gray-950/60">
        <div>
          <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-widest text-[#0D9488] bg-[#0D9488]/10 border border-[#0D9488]/30 px-3 py-1 rounded-md mb-2">
            TELEMETRÍA GPX VERIFICADA EN TERRENO · {track.routeId}
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#F9FAFB]">
            Visor Táctico Multicapa: Bypass Interior sin Av. Las Condes
          </h3>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Polilínea trazada directamente desde las 116 coordenadas del archivo GPX real (sin recálculo de API automotriz).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowDetour((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
              showDetour
                ? 'bg-[#DC2626]/15 border-[#DC2626]/60 text-red-300'
                : 'bg-gray-800 border-gray-700 text-gray-400'
            }`}
          >
            {showDetour ? 'Ocultar desvío Av. Las Condes' : 'Ver desvío Av. Las Condes descartado'}
          </button>

          <button
            type="button"
            onClick={() => setDarkTiles((v) => !v)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 transition-colors"
          >
            {darkTiles ? 'Mapa Claro' : 'Mapa Asfalto Oscuro'}
          </button>

          <a
            href={gpxUrl}
            download
            data-ga-download="gpx-afu-04"
            data-route-id={track.routeId}
            data-ga-vertical="B2C"
            className="px-4 py-1.5 rounded-lg text-xs font-extrabold bg-[#EAB308] hover:bg-yellow-400 text-gray-950 transition-colors"
          >
            Descargar Track .GPX ({track.totalKm} km)
          </a>
        </div>
      </div>

      {/* Leyenda cromatica 60-30-10 */}
      <div className="px-5 py-3 bg-gray-900/90 border-b border-gray-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-gray-300">
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-1.5 rounded bg-[#EAB308] inline-block"></span>
          <span><strong className="text-white">Tramo 1 (Ámbar):</strong> Missing Link + Bypass Las Verbenas</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-1.5 rounded bg-[#0D9488] inline-block"></span>
          <span><strong className="text-white">Tramo 2 (Verde):</strong> Ciclovía Av. Presidente Riesco</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-1.5 rounded bg-[#DC2626] inline-block"></span>
          <span><strong className="text-white">Tramo 3 (Rojo):</strong> Nodo Crítico Manquehue Norte y Rosario Norte 407</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-4 border-t-2 border-dashed border-[#DC2626] inline-block"></span>
          <span className="text-gray-400">Ruta Google Maps descartada (Av. Las Condes)</span>
        </span>
      </div>

      {/* Mapa Leaflet */}
      <div
        ref={mapContainerRef}
        className="w-full h-[400px] sm:h-[460px] bg-gray-950 relative z-10"
        aria-label="Mapa interactivo GPX de la Ruta AFU-04 entre San Damián y Rosario Norte 407"
      />

      {/* 4 Tarjetas de Waypoints Tacticos */}
      <div className="p-5 sm:p-6 border-t border-gray-800 bg-gray-900/60">
        <div className="text-xs font-mono uppercase tracking-wider text-gray-400 mb-3">
          Hitos tácticos sobre el trazado (haz clic para enfocar en el mapa):
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {track.waypoints.map((w) => {
            const isSel = activeWpt === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => focusWaypoint(w)}
                className={`text-left p-3.5 rounded-2xl border transition-all ${
                  isSel
                    ? 'bg-gray-800 border-[#EAB308] shadow-lg'
                    : 'bg-gray-900/80 border-gray-800 hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-mono font-black text-gray-950"
                    style={{ backgroundColor: w.color }}
                  >
                    {w.order}
                  </span>
                  <span className="font-mono text-[11px] text-gray-400">
                    Km {w.km.toFixed(2)} · {w.ele} m
                  </span>
                </div>
                <div className="text-xs font-bold text-white leading-snug mb-1">{w.title}</div>
                <p className="text-[11px] text-gray-400 leading-relaxed">{w.detail}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Curva Real de Elevacion extraida del GPX */}
      <div className="p-5 sm:p-6 border-t border-gray-800 bg-gray-950/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h4 className="text-sm sm:text-base font-bold text-white">
              Perfil Altimétrico Real del Track GPX ({track.startEleM} msnm &rarr; {track.endEleM} msnm)
            </h4>
            <p className="text-xs text-gray-400 font-mono mt-0.5">
              {direction === 'ida'
                ? `Ida matinal a oficina (Oriente a Poniente): -${track.morningDescentM} m D- / +${track.morningAscentM} m D+ (~18-22 min sin sudor)`
                : `Retorno vespertino 18:00 hrs (Poniente a Oriente): +${track.morningDescentM} m D+ en ascenso gradual +4% (26 min reales)`}
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-gray-900 p-1 border border-gray-800 self-start">
            <button
              type="button"
              onClick={() => setDirection('ida')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                direction === 'ida' ? 'bg-[#0D9488] text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              Ida Matinal (Bajada)
            </button>
            <button
              type="button"
              onClick={() => setDirection('retorno')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                direction === 'retorno' ? 'bg-[#EAB308] text-gray-950' : 'text-gray-400 hover:text-white'
              }`}
            >
              Retorno 18:00 (Subida)
            </button>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${profileData.W} ${profileData.H}`}
            className="w-full h-auto min-w-[520px]"
            role="img"
            aria-label="Curva de elevación extraída del archivo GPX de la ruta AFU-04"
          >
            {/* Lineas guia horizontales de altitud */}
            {[700, 750, 800].map((elev) => {
              const y =
                profileData.padT +
                (1 - (elev - profileData.minE) / Math.max(profileData.maxE - profileData.minE, 1)) *
                  profileData.plotH;
              return (
                <g key={elev}>
                  <line
                    x1={profileData.padL}
                    x2={profileData.W - profileData.padR}
                    y1={y}
                    y2={y}
                    stroke="#1F2937"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={profileData.padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="#9CA3AF"
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {elev}m
                  </text>
                </g>
              );
            })}

            {/* Areas y curvas por tramo */}
            {profileData.segPaths.map((sp) => (
              <g key={sp.seg}>
                <path d={sp.area} fill={segColors[sp.seg]} fillOpacity="0.16" />
                <path d={sp.d} fill="none" stroke={segColors[sp.seg]} strokeWidth="3.2" strokeLinecap="round" />
              </g>
            ))}

            {/* Eje X en kilometros */}
            {[0, 1, 2, 3, 4, 5, 6, profileData.total].map((kmTick, idx) => {
              const x = profileData.padL + (kmTick / Math.max(profileData.total, 0.1)) * profileData.plotW;
              return (
                <g key={idx}>
                  <line
                    x1={x}
                    x2={x}
                    y1={profileData.padT + profileData.plotH}
                    y2={profileData.padT + profileData.plotH + 5}
                    stroke="#4B5563"
                  />
                  <text
                    x={x}
                    y={profileData.H - 10}
                    textAnchor="middle"
                    fill="#9CA3AF"
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {kmTick.toFixed(1)} km
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
