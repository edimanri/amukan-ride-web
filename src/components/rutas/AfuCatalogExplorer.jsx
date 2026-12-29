import React, { useState, useMemo } from 'react';
import afuCatalog from '../../data/afuCatalog12.json';

export function AfuCatalogExplorer() {
  const [buildingFilter, setBuildingFilter] = useState('TODOS');
  const [query, setQuery] = useState('');

  const buildings = useMemo(() => {
    const names = Array.from(
      new Set(afuCatalog.map((r) => r.building.split('(')[0].trim()))
    );
    return ['TODOS', ...names];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return afuCatalog.filter((r) => {
      const bMatch =
        buildingFilter === 'TODOS' ||
        r.building.toLowerCase().includes(buildingFilter.toLowerCase());
      const qMatch =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.origin.toLowerCase().includes(q) ||
        r.building.toLowerCase().includes(q) ||
        r.gseLayer.toLowerCase().includes(q);
      return bMatch && qMatch;
    });
  }, [buildingFilter, query]);

  return (
    <section className="mt-16 bg-[#111827] border border-gray-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-gray-800">
        <div>
          <span className="inline-block font-mono text-xs font-bold uppercase tracking-widest text-[#0D9488] bg-[#0D9488]/10 border border-[#0D9488]/30 px-3 py-1 rounded-md mb-2">
            ALGORITMO DE FRICCIÓN URBANA · MATRIZ MAESTRA (AFU-01 A AFU-12)
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            12 Corredores Ejecutivos hacia Edificios Clase A en Santiago Oriente
          </h2>
          <p className="text-sm text-gray-400 mt-1 max-w-3xl">
            Sistema de ingeniería vial que conecta barrios residenciales de Las Condes, Vitacura, Providencia, Ñuñoa y La Reina con 6 polos corporativos Clase A/AAA resolviendo los tramos sin ciclovía (Missing Links) y accesos bajo la Ley 16.744.
          </p>
        </div>

        <div className="w-full lg:w-72">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar comuna, calle o edificio..."
            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-[#EAB308]"
          />
        </div>
      </div>

      {/* Filtro por Edificio Corporativo Clase A */}
      <div className="flex flex-wrap gap-2 py-4 border-b border-gray-800">
        {buildings.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setBuildingFilter(b)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
              buildingFilter === b
                ? 'bg-[#EAB308] text-gray-950'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
            }`}
          >
            {b === 'TODOS' ? 'Todos los Polos Clase A (12)' : b}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
        {filtered.map((r) => (
          <div
            key={r.id}
            className={`rounded-2xl p-5 border flex flex-col justify-between transition-colors ${
              r.live
                ? 'bg-gray-800/90 border-[#0D9488] shadow-lg'
                : 'bg-gray-900/70 border-gray-800 hover:border-gray-700'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-mono text-xs font-black px-2.5 py-1 rounded bg-gray-950 text-[#EAB308] border border-[#EAB308]/40">
                  {r.id}
                </span>
                {r.live ? (
                  <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#0D9488]/20 text-[#2DD4BF] border border-[#0D9488]/50">
                    GPX Publicado
                  </span>
                ) : (
                  <span className="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700">
                    Próximamente GPX
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-white leading-snug mb-1.5">
                {r.title}
              </h3>
              <p className="text-xs text-[#2DD4BF] font-semibold mb-2">{r.gseLayer}</p>
              <p className="text-xs text-gray-400 leading-relaxed mb-4">{r.summary}</p>
            </div>

            <div>
              <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px] bg-gray-950/80 p-2.5 rounded-xl border border-gray-800 mb-3">
                <div>
                  <span className="text-gray-500 block">DISTANCIA</span>
                  <span className="text-white font-bold">{r.distanceKm} km</span>
                </div>
                <div>
                  <span className="text-gray-500 block">TIEMPO</span>
                  <span className="text-white font-bold">{r.timeMin}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">SIN CICLOVÍA</span>
                  <span className="text-[#EAB308] font-bold">{r.missingLinkKm} km</span>
                </div>
              </div>

              {r.live && r.href ? (
                <a
                  href={r.href}
                  className="block w-full text-center py-2.5 px-4 rounded-xl bg-[#EAB308] hover:bg-yellow-400 text-gray-950 font-extrabold text-xs transition-colors"
                >
                  Abrir Auditoría y Descargar GPX &rarr;
                </a>
              ) : (
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <a
                    href="/academia/#instruccion-1a1"
                    className="text-yellow-500 hover:underline font-semibold"
                  >
                    Clases 1 a 1 en Academia
                  </a>
                  <span className="text-gray-600">·</span>
                  <a
                    href="/corporativo/"
                    className="text-[#2DD4BF] hover:underline font-semibold"
                  >
                    Formación B2B empresa
                  </a>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
