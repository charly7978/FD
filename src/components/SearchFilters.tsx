import { Search, SlidersHorizontal, X, Zap } from 'lucide-react';
import { useState, useCallback, useRef, useEffect } from 'react';
import { SearchParams, INITIAL_SEARCH } from '../lib/supabase';

interface SearchFiltersProps {
  onFilterChange: (filters: SearchParams) => void;
  brands: string[];
  opportunityCount: number;
  totalCount: number;
}

export function SearchFilters({ onFilterChange, brands, opportunityCount, totalCount }: SearchFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [filters, setFilters] = useState<SearchParams>({ ...INITIAL_SEARCH });
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const emitChange = useCallback(
    (next: SearchParams, immediate = false) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (immediate) {
        onFilterChange({ ...next, page: 1 });
      } else {
        debounceRef.current = setTimeout(() => {
          onFilterChange({ ...next, page: 1 });
        }, 350);
      }
    },
    [onFilterChange]
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleChange = (field: keyof SearchParams, value: string | boolean) => {
    const next = { ...filters, [field]: value };
    setFilters(next);
    const debounced = field === 'search' || field === 'yearMin' || field === 'yearMax' || field === 'priceMax' || field === 'kmMax';
    emitChange(next, !debounced);
  };

  const clearFilters = () => {
    const reset = { ...INITIAL_SEARCH };
    setFilters(reset);
    emitChange(reset, true);
  };

  const hasActiveFilters = Object.entries(filters).some(
    ([key, val]) => val !== '' && val !== false && key !== 'sortBy' && key !== 'page'
  );

  const activeFilterCount = Object.entries(filters).filter(
    ([key, val]) => val !== '' && val !== false && key !== 'sortBy' && key !== 'page' && key !== 'search'
  ).length;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar marca, modelo o descripcion..."
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all text-sm"
          />
        </div>

        <select
          value={filters.brand}
          onChange={(e) => handleChange('brand', e.target.value)}
          className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm min-w-[160px]"
        >
          <option value="">Todas las marcas</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>{brand}</option>
          ))}
        </select>

        <select
          value={filters.sortBy}
          onChange={(e) => handleChange('sortBy', e.target.value)}
          className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm min-w-[160px]"
        >
          <option value="score">Mayor oportunidad</option>
          <option value="price_asc">Menor precio</option>
          <option value="price_desc">Mayor precio</option>
          <option value="km_asc">Menor kilometraje</option>
          <option value="newest">Mas reciente</option>
          <option value="discount">Mayor descuento</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-4">
        <button
          onClick={() => handleChange('onlyOpportunities', !filters.onlyOpportunities)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
            filters.onlyOpportunities
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          Oportunidades ({opportunityCount})
        </button>

        {['sedan', 'suv', 'pickup', 'hatchback'].map((cat) => (
          <button
            key={cat}
            onClick={() => handleChange('category', filters.category === cat ? '' : cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filters.category === cat
                ? 'bg-gray-900 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {cat === 'sedan' ? 'Sedan' : cat === 'suv' ? 'SUV' : cat === 'pickup' ? 'Pickup' : 'Hatchback'}
          </button>
        ))}

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ml-auto ${
            showAdvanced || activeFilterCount > 0
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filtros
          {activeFilterCount > 0 && (
            <span className="bg-white/20 text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-0.5">
              {activeFilterCount}
            </span>
          )}
        </button>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 px-3 py-2 rounded-full text-xs font-medium text-red-600 hover:bg-red-50 transition-all"
          >
            <X className="w-3.5 h-3.5" />
            Limpiar
          </button>
        )}
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-4 border-t border-gray-100 animate-fade-in">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Ano desde</label>
            <input
              type="number"
              placeholder="2015"
              value={filters.yearMin}
              onChange={(e) => handleChange('yearMin', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Ano hasta</label>
            <input
              type="number"
              placeholder="2024"
              value={filters.yearMax}
              onChange={(e) => handleChange('yearMax', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Precio max</label>
            <input
              type="number"
              placeholder="20000000"
              value={filters.priceMax}
              onChange={(e) => handleChange('priceMax', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">KM max</label>
            <input
              type="number"
              placeholder="100000"
              value={filters.kmMax}
              onChange={(e) => handleChange('kmMax', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Estado</label>
            <select
              value={filters.condition}
              onChange={(e) => handleChange('condition', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              <option value="excelente">Excelente</option>
              <option value="muy_bueno">Muy Bueno</option>
              <option value="bueno">Bueno</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Transmision</label>
            <select
              value={filters.transmission}
              onChange={(e) => handleChange('transmission', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas</option>
              <option value="automatica">Automatica</option>
              <option value="manual">Manual</option>
              <option value="cvt">CVT</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Combustible</label>
            <select
              value={filters.fuelType}
              onChange={(e) => handleChange('fuelType', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              <option value="nafta">Nafta</option>
              <option value="diesel">Diesel</option>
              <option value="gnc">GNC</option>
              <option value="hibrido">Hibrido</option>
              <option value="electrico">Electrico</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Provincia</label>
            <select
              value={filters.province}
              onChange={(e) => handleChange('province', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas</option>
              <option value="Buenos Aires">Buenos Aires</option>
              <option value="CABA">CABA</option>
              <option value="Cordoba">Cordoba</option>
              <option value="Santa Fe">Santa Fe</option>
              <option value="Mendoza">Mendoza</option>
              <option value="Tucuman">Tucuman</option>
              <option value="Entre Rios">Entre Rios</option>
              <option value="Salta">Salta</option>
              <option value="Misiones">Misiones</option>
              <option value="Neuquen">Neuquen</option>
            </select>
          </div>
        </div>
      )}

      {totalCount > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-50">
          <p className="text-xs text-gray-400">
            {totalCount} publicaciones activas en el mercado
          </p>
        </div>
      )}
    </div>
  );
}
