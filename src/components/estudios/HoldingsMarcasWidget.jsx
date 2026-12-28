import React, { useState, useMemo } from 'react';
import holdingsData from '../../data/holdingsMarcas2027.json';

export function ExploradorHoldingsMarcas() {
  const [tab, setTab] = useState('marcas');
  const [query, setQuery] = useState('');
  const [holdingFilter, setHoldingFilter] = useState('TODOS');

  const holdingsList = useMemo(() => {
    const s = new Set(holdingsData.brands.map((b) => b.holding));
    return ['TODOS', ...Array.from(s).sort()];
  }, []);

  const filteredBrands = useMemo(() => {
    const q = query.trim().toLowerCase();
    return holdingsData.brands.filter((b) => {
      const matchH = holdingFilter === 'TODOS' || b.holding === holdingFilter;
      const matchQ =
        !q ||
        b.marca.toLowerCase().includes(q) ||
        b.holding.toLowerCase().includes(q) ||
        b.pais.toLowerCase().includes(q) ||
        (b.fabricasOem || []).some((f) => f.toLowerCase().includes(q));
      return matchH && matchQ;
    });
  }, [query, holdingFilter]);

  const filteredFactories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return holdingsData.factories;
    return holdingsData.factories.filter(
      (f) =>
        f.fabrica.toLowerCase().includes(q) ||
        f.pais.toLowerCase().includes(q) ||
        f.marcas.some((m) => m.toLowerCase().includes(q))
    );
  }, [query]);

  const filteredMoves = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return holdingsData.movimientos;
    return holdingsData.movimientos.filter(
      (m) =>
        m.marca.toLowerCase().includes(q) ||
        m.comprador.toLowerCase().includes(q) ||
        m.vendedor.toLowerCase().includes(q) ||
        String(m.anio).includes(q)
    );
  }, [query]);

  return (
    <div className="not-prose my-10 bg-gray-900 border-2 border-[#0D9488]/70 rounded-3xl p-5 sm:p-7 shadow-2xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-gray-800">
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-[#0D9488] bg-[#0D9488]/10 border border-[#0D9488]/30 px-3 py-1 rounded-full mb-2">
            Base de Datos Interactiva · Industria Global
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-white">
            Mapa de dueños reales y fábricas OEM de bicicletas
          </h3>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Busca cualquier marca para ver qué conglomerado o fondo controla su propiedad y qué planta asiática suelda o moldea sus cuadros.
          </p>
        </div>

        <div className="w-full md:w-64">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar marca, holding o fábrica..."
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-[#EAB308]"
          />
        </div>
      </div>

      {/* Pestañas */}
      <div className="flex flex-wrap gap-2 py-4 border-b border-gray-800">
        {[
          { id: 'marcas', label: `1. Marcas y Dueños (${holdingsData.brands.length})` },
          { id: 'fabricas', label: `2. Fábricas OEM en Asia (${holdingsData.factories.length})` },
          { id: 'asia', label: `3. Marcas Asiáticas (${holdingsData.asiaBrands.length})` },
          { id: 'historia', label: `4. Compras y Quiebras (${holdingsData.movimientos.length})` }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              tab === t.id
                ? 'bg-[#EAB308] text-gray-900'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'marcas' && (
        <div className="mt-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <label htmlFor="holding-filter" className="text-xs text-gray-400 font-semibold">
              Filtrar por grupo dueño:
            </label>
            <select
              id="holding-filter"
              value={holdingFilter}
              onChange={(e) => setHoldingFilter(e.target.value)}
              className="bg-gray-800 border border-gray-700 text-white text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#EAB308]"
            >
              {holdingsList.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto max-h-[460px] rounded-2xl border border-gray-800">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="sticky top-0 bg-gray-950 text-gray-300 border-b border-gray-800">
                <tr>
                  <th className="py-3 px-3 font-bold">Marca</th>
                  <th className="py-3 px-3 font-bold">Origen Comercial</th>
                  <th className="py-3 px-3 font-bold">Dueño / Holding Actual</th>
                  <th className="py-3 px-3 font-bold">Fábricas OEM Registradas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/80">
                {filteredBrands.map((b) => (
                  <tr key={b.marca} className="hover:bg-gray-800/50">
                    <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">{b.marca}</td>
                    <td className="py-2.5 px-3 text-gray-300 whitespace-nowrap">{b.pais}</td>
                    <td className="py-2.5 px-3 font-semibold text-[#EAB308]">{b.holding}</td>
                    <td className="py-2.5 px-3 text-gray-300">
                      {b.fabricasOem && b.fabricasOem.length > 0
                        ? b.fabricasOem.join(' · ')
                        : 'Red OEM reservada / propia'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'fabricas' && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[500px] overflow-y-auto pr-1">
          {filteredFactories.map((f) => (
            <div
              key={f.fabrica}
              className="bg-gray-800/70 border border-gray-700/80 rounded-2xl p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="text-base font-extrabold text-white">{f.fabrica}</h4>
                <span className="text-xs font-bold text-[#0D9488] uppercase">{f.pais}</span>
              </div>
              <p className="text-xs text-[#EAB308] font-semibold mt-1.5">
                Produce para: {f.marcas.join(', ')}
              </p>
              <p className="text-xs text-gray-300 mt-2 leading-relaxed">{f.nota}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'asia' && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[500px] overflow-y-auto pr-1">
          {holdingsData.asiaBrands.map((a) => (
            <div
              key={a.marca}
              className="bg-gray-800/70 border border-gray-700/80 rounded-2xl p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="text-base font-extrabold text-white">{a.marca}</h4>
                <span className="text-xs font-bold text-[#EAB308]">{a.sede}</span>
              </div>
              <p className="text-xs text-gray-200 mt-2 leading-relaxed">{a.perfil}</p>
              {a.realidad && (
                <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">{a.realidad}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'historia' && (
        <div className="mt-4 overflow-x-auto max-h-[460px] rounded-2xl border border-gray-800">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 bg-gray-950 text-gray-300 border-b border-gray-800">
              <tr>
                <th className="py-3 px-3 font-bold">Año</th>
                <th className="py-3 px-3 font-bold">Marca</th>
                <th className="py-3 px-3 font-bold">Transición de Propiedad</th>
                <th className="py-3 px-3 font-bold">Operación / Contexto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80">
              {filteredMoves.map((m, idx) => (
                <tr key={idx} className="hover:bg-gray-800/50">
                  <td className="py-2.5 px-3 font-mono text-[#EAB308] font-bold whitespace-nowrap">
                    {m.anio}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">{m.marca}</td>
                  <td className="py-2.5 px-3 text-gray-300">
                    {m.vendedor} <span className="text-[#0D9488] font-bold">&rarr;</span> {m.comprador}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-gray-400">{m.nota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
