import { Search, SlidersHorizontal, X, Zap } from 'lucide-react';
import { useState } from 'react';

export interface FilterValues {
  search: string;
  brand: string;
  category: string;
  yearMin: string;
  yearMax: string;
  priceMax: string;
  kmMax: string;
  condition: string;
  onlyOpportunities: boolean;
  sortBy: string;
}

interface SearchFiltersProps {
  onFilterChange: (filters: FilterValues) => void;
  brands: string[];
  opportunityCount: number;
}

const INITIAL_FILTERS: FilterValues = {
  search: '',
  brand: '',
  category: '',
  yearMin: '',
  yearMax: '',
  priceMax: '',
  kmMax: '',
  condition: '',
  onlyOpportunities: false,
  sortBy: 'score',
};

export function SearchFilters({ onFilterChange, brands, opportunityCount }: SearchFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [filters, setFilters] = useState<FilterValues>(INITIAL_FILTERS);

  const handleChange = (field: keyof FilterValues, value: string | boolean) => {
    const next = { ...filters, [field]: value };
    setFilters(next);
    onFilterChange(next);
  };

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);
    onFilterChange(INITIAL_FILTERS);
  };

  const hasActiveFilters = Object.entries(filters).some(
    ([key, val]) => val !== '' && val !== false && key !== 'sortBy'
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar marca, modelo o descripción..."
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
            <option key={brand} value={brand}>
              {brand}
            </option>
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
          <option value="newest">Más reciente</option>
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
            {cat === 'sedan' ? 'Sedán' : cat === 'suv' ? 'SUV' : cat === 'pickup' ? 'Pickup' : 'Hatchback'}
          </button>
        ))}

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all ml-auto"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filtros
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
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4 pt-4 border-t border-gray-100 animate-fade-in">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Año desde</label>
            <input
              type="number"
              placeholder="2015"
              value={filters.yearMin}
              onChange={(e) => handleChange('yearMin', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Año hasta</label>
            <input
              type="number"
              placeholder="2024"
              value={filters.yearMax}
              onChange={(e) => handleChange('yearMax', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Precio máx</label>
            <input
              type="number"
              placeholder="20000000"
              value={filters.priceMax}
              onChange={(e) => handleChange('priceMax', e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">KM máx</label>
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
        </div>
      )}
    </div>
  );
}
