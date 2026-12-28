import React, { useState, useMemo } from 'react';
import studyData from '../../data/estacionamientosRM2026.json';

const fmtInt = (n) =>
  typeof n === 'number' && !Number.isNaN(n)
    ? Math.round(n).toLocaleString('es-CL')
    : 'S/I';

const fmtDec = (n, d = 1) =>
  typeof n === 'number' && !Number.isNaN(n)
    ? n.toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d })
    : 'S/I';

const fmtClp = (n) =>
  typeof n === 'number' && n > 0 ? `$${Math.round(n).toLocaleString('es-CL')}` : 'S/I';

const QUICK_COMUNAS = [
  'Maipú',
  'Santiago',
  'Las Condes',
  'Ñuñoa',
  'Providencia',
  'La Florida',
  'Puente Alto',
  'Alhué'
];

export function KpiBannerRM() {
  const items = [
    {
      valor: 'US$ 38.907 M',
      sub: '947,4 millones de UF (~11,5% PIB)',
      detalle: 'Equivalente a más de 14 líneas pesadas de Metro inmovilizadas en estacionamientos.',
      accent: 'border-[#EAB308]'
    },
    {
      valor: '6.591,5 ha',
      sub: '103 Estadios Nacionales',
      detalle: '98,1% de la superficie combinada de Santiago, Providencia, Ñuñoa y Macul.',
      accent: 'border-[#0D9488]'
    },
    {
      valor: '275.919 autos',
      sub: '50,8% fuera de norma en calle',
      detalle: '333,9 ha ocupando veredas, platabandas y esquinas a menos de 10 metros.',
      accent: 'border-red-600'
    },
    {
      valor: '7,18 a 1',
      sub: 'US$ 428,8M subsidio vs. US$ 59,7M cobro',
      detalle: 'Subsidio inmobiliario anual a 520.370 autos sin cobro frente a 20.527 parquímetros.',
      accent: 'border-[#EAB308]'
    }
  ];

  return (
    <div className="not-prose my-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
      {items.map((k, idx) => (
        <div
          key={idx}
          className={`bg-gray-900/90 border border-gray-700/80 border-l-4 ${k.accent} rounded-2xl p-5 shadow-lg`}
        >
          <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {k.valor}
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#EAB308] mt-1">
            {k.sub}
          </div>
          <p className="text-xs sm:text-sm text-gray-300 mt-2 leading-snug">{k.detalle}</p>
        </div>
      ))}
    </div>
  );
}

export function ExploradorComunaRM() {
  const comunas = studyData.comunas;
  const [selectedName, setSelectedName] = useState('Maipú');
  const [modalImg, setModalImg] = useState(null);

  const c = useMemo(
    () => comunas.find((x) => x.comuna === selectedName) || comunas[0],
    [comunas, selectedName]
  );

  const cierreMillonesClp = (c.precioCierreCbrsUf * studyData.ufClp) / 1_000_000;
  const ispLabel =
    c.isp >= 1.5
      ? `Capta ${fmtDec(c.isp, 2)}x más permisos que sus autos residentes`
      : c.isp <= 0.78
        ? `Fuga de permisos (${fmtDec(c.isp, 2)}x respecto a autos que duermen ahí)`
        : `Relación permisos/residentes equilibrada (${fmtDec(c.isp, 2)}x)`;

  return (
    <div className="not-prose my-10 bg-gray-900 border-2 border-[#0D9488]/70 rounded-3xl p-5 sm:p-7 shadow-2xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-gray-800">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#0D9488] bg-[#0D9488]/10 border border-[#0D9488]/30 px-3 py-1 rounded-full mb-2">
            Herramienta Interactiva · 52 Comunas RM
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white">
            Radiografía forense de tu comuna
          </h3>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Selecciona cualquier comuna para consultar su desborde vial, precios reales en UF/CLP y abrir sus mapas satelitales.
          </p>
        </div>

        <div className="w-full md:w-72">
          <label htmlFor="select-comuna-rm" className="block text-xs font-semibold text-gray-400 mb-1">
            Buscar o elegir comuna (52):
          </label>
          <select
            id="select-comuna-rm"
            value={c.comuna}
            onChange={(e) => setSelectedName(e.target.value)}
            className="w-full bg-gray-800 border border-gray-600 text-white font-semibold rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#EAB308]"
          >
            {comunas.map((item) => (
              <option key={item.cut} value={item.comuna}>
                {item.comuna} ({item.provincia})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Accesos rápidos */}
      <div className="flex flex-wrap items-center gap-2 py-3.5 border-b border-gray-800/80">
        <span className="text-xs text-gray-400 mr-1">Casos clave:</span>
        {QUICK_COMUNAS.map((name) => {
          const active = c.comuna === name;
          return (
            <button
              key={name}
              type="button"
              onClick={() => setSelectedName(name)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                active
                  ? 'bg-[#EAB308] text-gray-900'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
              }`}
            >
              {name}
            </button>
          );
        })}
      </div>

      {/* Cabecera de la comuna */}
      <div className="mt-5 mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h4 className="text-2xl font-extrabold text-white">
            {c.comuna}{' '}
            <span className="text-sm font-normal text-gray-400">
              · {c.mziNombre} (CUT {c.cut})
            </span>
          </h4>
        </div>
        <span className="text-xs text-gray-400">
          Red vial auditada: <strong className="text-gray-200">{fmtDec(c.redVialKm, 1)} km</strong> · Deptos Censo 2024:{' '}
          <strong className="text-gray-200">{fmtDec(c.pctDeptos, 1)}%</strong>
        </span>
      </div>

      {/* Grilla de 6 métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        <div className="bg-gray-800/70 border border-gray-700/80 rounded-2xl p-4">
          <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
            Parque Residente vs. Permisos
          </span>
          <div className="text-xl font-extrabold text-white mt-1">
            {fmtInt(c.pernocta2026Sim)} <span className="text-xs font-normal text-gray-400">veh [SIM 26]</span>
          </div>
          <p className="text-xs text-gray-300 mt-1.5">
            Permisos emitidos 2025 (INE): <strong>{fmtInt(c.permisos2025Obs)}</strong>
          </p>
          <p className="text-[11px] text-[#EAB308] mt-1">{ispLabel}</p>
        </div>

        <div className="bg-red-950/30 border border-red-800/60 rounded-2xl p-4">
          <span className="text-[11px] uppercase tracking-wider text-red-300 font-semibold">
            Autos Fuera de Norma en Calle (IA)
          </span>
          <div className="text-xl font-extrabold text-red-400 mt-1">
            {fmtInt(c.autosInformalesCalle)} <span className="text-xs font-semibold">({fmtDec(c.pctInformalCalle, 1)}%)</span>
          </div>
          <p className="text-xs text-gray-300 mt-1.5">
            Ocupan <strong>{fmtDec(c.informalHa, 2)} ha</strong> de veredas, platabandas y esquinas (&lt;10 m).
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            Huella funcional total parque: {fmtDec(c.huellaFuncional2026Ha, 1)} ha
          </p>
        </div>

        <div className="bg-gray-800/70 border border-gray-700/80 rounded-2xl p-4">
          <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
            Valor Real Estacionamiento
          </span>
          <div className="text-xl font-extrabold text-white mt-1">
            {fmtDec(c.precioCierreCbrsUf, 0)} UF{' '}
            <span className="text-xs font-normal text-gray-400">(${fmtDec(cierreMillonesClp, 1)}M)</span>
          </div>
          <p className="text-xs text-gray-300 mt-1.5">
            Obra nueva / ref.: <strong>{fmtDec(c.precioObraNuevaUf, 0)} UF</strong>
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            Costo suelo en casa (22 m² + obras): {fmtDec(c.costoCasaFuncional22m2Uf, 0)} UF
          </p>
        </div>

        <div className="bg-gray-800/70 border border-gray-700/80 rounded-2xl p-4">
          <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
            Arriendo y Rentabilidad Real
          </span>
          <div className="text-xl font-extrabold text-white mt-1">
            {fmtClp(c.arriendoMesClp)}<span className="text-xs font-normal text-gray-400">/mes</span>
          </div>
          <p className="text-xs text-gray-300 mt-1.5">
            Cap Rate Neto real en UF: <strong className="text-[#EAB308]">{fmtDec(c.capRateNetoPct, 2)}%</strong>{' '}
            <span className="text-gray-400">(Bruto {fmtDec(c.capRateBrutoPct, 1)}%)</span>
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            {c.abonoOperadorClp
              ? `Abono comercial operador: ${fmtClp(c.abonoOperadorClp)}/mes`
              : 'Sin operador comercial formal de abonos'}
          </p>
        </div>

        <div className="bg-gray-800/70 border border-gray-700/80 rounded-2xl p-4">
          <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
            Subsidio Vial vs. Parquímetros
          </span>
          <div className="text-xl font-extrabold text-[#EAB308] mt-1">
            US$ {fmtDec(c.subsidioVialAnualMmUsd, 2)}M<span className="text-xs font-normal text-gray-400">/año</span>
          </div>
          <p className="text-xs text-gray-300 mt-1.5">
            Recaudación parquímetros ({fmtInt(c.cuposParquimetro)} cupos):{' '}
            <strong>US$ {fmtDec(c.recaudacionParqAnualMmUsd, 2)}M/año</strong>
          </p>
          <p className="text-[11px] text-red-300 mt-1">
            Subsidio a autos ilegales: US$ {fmtDec(c.subsidioInformalAnualMmUsd, 2)}M/año
          </p>
        </div>

        <div className="bg-gray-800/70 border border-gray-700/80 rounded-2xl p-4">
          <span className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">
            Capital Total y Tarifa Corta
          </span>
          <div className="text-xl font-extrabold text-[#0D9488] mt-1">
            US$ {fmtDec(c.capitalActivoMmUsd, 0)}M
          </div>
          <p className="text-xs text-gray-300 mt-1.5">
            Subt./Mall: <strong>${fmtDec(c.tarifaSubtMinClp, 1)}/min</strong> (tope {fmtClp(c.topeDiarioClp)})
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            Parquímetro calle:{' '}
            {c.tarifaParquimetroMinClp > 0 ? `$${fmtDec(c.tarifaParquimetroMinClp, 0)}/min` : 'Calzada libre ($0/min)'}
          </p>
        </div>
      </div>

      {/* Botones de láminas por comuna (vista rápida o pestaña nueva) */}
      <div className="mt-5 pt-5 border-t border-gray-800 flex flex-col sm:flex-row flex-wrap gap-3 justify-between items-stretch sm:items-center">
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              setModalImg({
                url: c.mapaUrl,
                title: `Plano de Huella Vial - Comuna de ${c.comuna}`
              })
            }
            className="px-4 py-2.5 bg-[#0D9488] hover:bg-teal-500 text-white font-bold rounded-xl text-xs sm:text-sm transition-colors"
          >
            Previsualizar Plano Vial de {c.comuna}
          </button>
          <button
            type="button"
            onClick={() =>
              setModalImg({
                url: c.geoaiUrl,
                title: `Auditoría Satelital YOLO11m-OBB - Comuna de ${c.comuna}`
              })
            }
            className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-[#EAB308] border border-[#EAB308]/50 font-bold rounded-xl text-xs sm:text-sm transition-colors"
          >
            Previsualizar Detección Satelital IA (4 sectores)
          </button>
        </div>

        <div className="flex flex-wrap gap-3 text-xs">
          <a
            href={c.mapaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-300 hover:text-[#EAB308] underline font-medium"
          >
            Abrir plano en pestaña nueva ↗
          </a>
          <a
            href={c.geoaiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-300 hover:text-[#EAB308] underline font-medium"
          >
            Abrir ortofoto IA en pestaña nueva ↗
          </a>
        </div>
      </div>

      {modalImg && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setModalImg(null)}
        >
          <div
            className="bg-gray-900 border border-gray-700 rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
              <span className="text-sm font-bold text-white truncate pr-4">{modalImg.title}</span>
              <div className="flex items-center gap-3 flex-shrink-0">
                <a
                  href={modalImg.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#EAB308] hover:underline"
                >
                  Abrir tamaño completo en otra pestaña ↗
                </a>
                <button
                  type="button"
                  onClick={() => setModalImg(null)}
                  className="px-3 py-1 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg text-xs font-bold"
                >
                  Cerrar
                </button>
              </div>
            </div>
            <div className="overflow-auto p-3 bg-gray-950 flex-1">
              <img
                src={modalImg.url}
                alt={modalImg.title}
                className="w-full h-auto rounded-lg"
                loading="eager"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const EVIDENCE_TABS = [
  {
    id: 'geoai',
    label: '1. Visión Satelital IA',
    title: 'Figura 1 - Detección aérea orientada YOLO11m-OBB (Zoom 20, 0,125 m/px) en Maipú',
    caption:
      'Muestra de 4 estratos viales auditados en Maipú: subcentro comercial tarifado, equipamiento escolar/salud, pasajes residenciales densos y borde urbano, descontando obstrucción de copa arbórea. Fuente: Levantamiento propio GeoAI EPSG:32719 (2026).',
    url: '/estudios/estacionamientos-rm-2026/figuras/fig0-deteccion-satelital-yolo11-maipu.webp'
  },
  {
    id: 'escala',
    label: '2. 103 Estadios Nacionales',
    title: 'Figura 2 - Escala física del automóvil detenido: 4 comunas completas tapizadas',
    caption:
      'La huella funcional del parque automotriz de la RM (6.591,5 ha) equivale a 103 Estadios Nacionales o al 98,1% de Santiago, Providencia, Ñuñoa y Macul combinadas. En rojo: las 333,9 ha de estacionamiento informal prohibido en calle (50,8% del total en vía pública). Fuente: Elaboración propia sobre INE 2025 / GeoAI 2026.',
    url: '/estudios/estacionamientos-rm-2026/figuras/fig2-escala-fisica-103-estadios.webp'
  },
  {
    id: 'mapa52',
    label: '3. Mapa 52 Comunas',
    title: 'Figura 3 - Cartografía metropolitana tripartita: Capital activo, subsidio vial y alerta roja informal',
    caption:
      'Distribución comunal de los US$ 38.907 millones en patrimonio inmovilizado, los US$ 428,8 millones anuales de subsidio en calzada sin cobro y las 275.919 unidades estacionadas fuera de norma. Fuente: Consolidación Ejecutiva CAPEX-OPEX 52 Comunas RM (corte 20-12-2026).',
    url: '/estudios/estacionamientos-rm-2026/figuras/fig1-mapa-tripartito-52-comunas.webp'
  },
  {
    id: 'subsidio',
    label: '4. Subsidio 7,18 a 1',
    title: 'Figura 4 - Tasación forense de 4 arquetipos reales y asimetría fiscal en Bien Nacional de Uso Público',
    caption:
      'Contraste entre costo físico real de excavación o suelo, precio de cierre CBRS y avalúo SII (izquierda), junto a la brecha de 7,18 a 1 entre subsidio anual gratuito/ilegal en calzada y recaudación municipal por parquímetros (derecha). Fuente: Motor Financiero CAPEX-OPEX RM (UF $41.590,13).',
    url: '/estudios/estacionamientos-rm-2026/figuras/fig3-tasaciones-y-subsidio-vial.webp'
  }
];

export function VisorEvidenciaTabs() {
  const [activeId, setActiveId] = useState('escala');
  const active = EVIDENCE_TABS.find((t) => t.id === activeId) || EVIDENCE_TABS[0];

  return (
    <div className="not-prose my-10 bg-gray-900 border border-gray-700 rounded-3xl overflow-hidden shadow-xl">
      <div className="flex overflow-x-auto border-b border-gray-800 bg-gray-950/70 p-2 gap-1.5">
        {EVIDENCE_TABS.map((tab) => {
          const isCurrent = tab.id === active.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveId(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                isCurrent
                  ? 'bg-[#EAB308] text-gray-900'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <figure className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h4 className="text-sm sm:text-base font-bold text-white">{active.title}</h4>
          <a
            href={active.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-[#EAB308] hover:underline flex-shrink-0"
          >
            Abrir lámina en alta resolución en otra pestaña ↗
          </a>
        </div>

        <a
          href={active.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-2xl overflow-hidden border border-gray-800 bg-white/95 hover:border-[#EAB308]/60 transition-colors"
          title="Clic para abrir la lámina en alta resolución en una pestaña nueva"
        >
          <img
            src={active.url}
            alt={active.title}
            className="w-full h-auto object-contain max-h-[540px] mx-auto"
            loading="lazy"
          />
        </a>

        <figcaption className="text-xs text-gray-400 mt-3 leading-relaxed">
          {active.caption}
        </figcaption>
      </figure>
    </div>
  );
}

const SORT_MODES = [
  { id: 'informal', label: 'Desborde ilegal calle', field: 'autosInformalesCalle' },
  { id: 'capital', label: 'Capital inmovilizado (US$)', field: 'capitalActivoMmUsd' },
  { id: 'precio', label: 'Box más caro (UF)', field: 'precioCierreCbrsUf' },
  { id: 'isp', label: 'Sesgo permisos (ISP)', field: 'isp' }
];

export function TablaRanking52Comunas() {
  const [sortId, setSortId] = useState('informal');
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const currentSort = SORT_MODES.find((s) => s.id === sortId) || SORT_MODES[0];

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = studyData.comunas.filter(
      (c) =>
        !q ||
        c.comuna.toLowerCase().includes(q) ||
        c.provincia.toLowerCase().includes(q)
    );
    return [...filtered].sort((a, b) => (b[currentSort.field] || 0) - (a[currentSort.field] || 0));
  }, [query, currentSort]);

  const visibleRows = showAll || query.trim() ? rows : rows.slice(0, 12);

  return (
    <div className="not-prose my-10 bg-gray-900 border border-gray-700 rounded-3xl p-5 sm:p-7 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#EAB308] block mb-1">
            Matriz Abierta · Corte 20-12-2026
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white">
            Tabla maestra de las 52 comunas de la Región Metropolitana
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Permisos INE 2025 observados vs. parque pernoctante [SIM 2026], cierre CBRS en UF, arriendo mensual, desborde informal y mapas por comuna.
          </p>
        </div>

        <div className="w-full md:w-60">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar comuna..."
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3.5 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-[#EAB308]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className="text-xs text-gray-400 self-center mr-1">Ordenar por:</span>
        {SORT_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSortId(m.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              sortId === m.id
                ? 'bg-[#EAB308] text-gray-900'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-800">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-gray-950 text-gray-300 border-b border-gray-800">
              <th className="py-3 px-3 font-bold">#</th>
              <th className="py-3 px-3 font-bold">Comuna</th>
              <th className="py-3 px-3 font-bold text-right">Autos Calle Ilegal</th>
              <th className="py-3 px-3 font-bold text-right">Cierre Box (UF)</th>
              <th className="py-3 px-3 font-bold text-right">Arriendo / Cap Neto</th>
              <th className="py-3 px-3 font-bold text-right">Capital (US$ M)</th>
              <th className="py-3 px-3 font-bold text-right">Sesgo ISP</th>
              <th className="py-3 px-3 font-bold text-center">Láminas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/80">
            {visibleRows.map((c, i) => (
              <tr key={c.cut} className="hover:bg-gray-800/50 transition-colors">
                <td className="py-2.5 px-3 text-gray-500 font-mono">{i + 1}</td>
                <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">
                  {c.comuna}
                </td>
                <td className="py-2.5 px-3 text-right font-semibold text-red-400 whitespace-nowrap">
                  {fmtInt(c.autosInformalesCalle)}{' '}
                  <span className="text-[11px] text-gray-400 font-normal">
                    ({fmtDec(c.pctInformalCalle, 0)}%)
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right text-gray-200 whitespace-nowrap">
                  {fmtDec(c.precioCierreCbrsUf, 0)} UF
                </td>
                <td className="py-2.5 px-3 text-right text-gray-300 whitespace-nowrap">
                  {fmtClp(c.arriendoMesClp)}{' '}
                  <span className="text-[11px] text-[#EAB308]">({fmtDec(c.capRateNetoPct, 1)}%)</span>
                </td>
                <td className="py-2.5 px-3 text-right font-semibold text-[#0D9488] whitespace-nowrap">
                  ${fmtDec(c.capitalActivoMmUsd, 0)}M
                </td>
                <td className="py-2.5 px-3 text-right text-gray-300 whitespace-nowrap">
                  {fmtDec(c.isp, 2)}x
                </td>
                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                  <a
                    href={c.mapaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0D9488] hover:underline font-bold mr-2.5"
                    title={`Abrir plano cartográfico de ${c.comuna} en pestaña nueva`}
                  >
                    Plano ↗
                  </a>
                  <a
                    href={c.geoaiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#EAB308] hover:underline font-bold"
                    title={`Abrir ortofoto satelital GeoAI de ${c.comuna} en pestaña nueva`}
                  >
                    IA ↗
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!query.trim() && rows.length > 12 && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-white border border-gray-600 font-bold rounded-xl text-xs sm:text-sm transition-colors"
          >
            {showAll
              ? 'Mostrar solo el Top 12'
              : `Desplegar las ${rows.length} comunas completas`}
          </button>
        </div>
      )}
    </div>
  );
}

export function GavetaDatosAbiertos() {
  return (
    <div className="not-prose my-10 bg-gray-900 border-2 border-[#0D9488]/60 rounded-3xl p-6 sm:p-8 shadow-xl">
      <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#0D9488] mb-2">
        Datos Abiertos y Respaldo Metodológico
      </span>
      <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-2">
        Descarga el estudio ejecutivo y la base de datos de las 52 comunas
      </h3>
      <p className="text-sm text-gray-300 mb-6 leading-relaxed">
        Repositorio abierto para periodistas, equipos municipales, investigadores y lectores que deseen auditar las fuentes primarias (INE 2024-2025, Censo 2024, SII F2890/CBRS, 1.251 registros inmobiliarios/tarifarios y detección aérea YOLO11m-OBB).
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a
          href="/estudios/estacionamientos-rm-2026/Informe_Ejecutivo_Unificado_CAPEX_OPEX_52_Comunas_RM_2026.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col justify-between bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-[#EAB308] rounded-2xl p-5 transition-colors group"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#EAB308]">
              Documento PDF · 4,1 MB
            </span>
            <h4 className="text-base font-bold text-white mt-1 group-hover:text-[#EAB308] transition-colors">
              Informe Ejecutivo Unificado CAPEX + OPEX + GeoAI (52 Comunas RM) ↗
            </h4>
            <p className="text-xs text-gray-400 mt-2">
              Consolidado técnico con cartografía regional, simulaciones comerciales Erlang-B y tablas comunales completas.
            </p>
          </div>
          <span className="text-xs font-bold text-[#EAB308] mt-4">Abrir PDF en pestaña nueva →</span>
        </a>

        <a
          href="/estudios/estacionamientos-rm-2026/Matriz_Unificada_52_Comunas_CAPEX_OPEX_GeoAI_2026.csv"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col justify-between bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-[#0D9488] rounded-2xl p-5 transition-colors group"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
              Dataset Abierto CSV · 71 Variables
            </span>
            <h4 className="text-base font-bold text-white mt-1 group-hover:text-[#0D9488] transition-colors">
              Matriz Maestra 52 Comunas RM (CAPEX, OPEX y Huella GeoAI) ↗
            </h4>
            <p className="text-xs text-gray-400 mt-2">
              Tabla limpia por código CUT lista para cruzar en Excel, Python, R o QGIS (corte 20-12-2026, UF $41.590,13).
            </p>
          </div>
          <span className="text-xs font-bold text-[#0D9488] mt-4">Descargar matriz CSV →</span>
        </a>
      </div>
    </div>
  );
}
