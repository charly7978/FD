import { useEffect, useState, useRef } from 'react';
import { supabase, Listing, VehicleModel } from './lib/supabase';
import { VehicleCard } from './components/VehicleCard';
import { SearchFilters, FilterValues } from './components/SearchFilters';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import { NotificationToastContainer, showToast } from './components/NotificationToast';
import { AiAssistant } from './components/AiAssistant';
import { formatPriceFull } from './lib/formatters';
import {
  Car,
  TrendingDown,
  Zap,
  BarChart3,
  RefreshCw,
  Activity,
  Search,
} from 'lucide-react';

type ListingWithModel = Listing & { vehicle_models?: VehicleModel };

function sortData(data: ListingWithModel[], sortBy: string): ListingWithModel[] {
  const sorted = [...data];
  switch (sortBy) {
    case 'price_asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price_desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'km_asc':
      return sorted.sort((a, b) => a.kilometers - b.kilometers);
    case 'newest':
      return sorted.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    case 'discount':
      return sorted.sort((a, b) => b.discount_percentage - a.discount_percentage);
    case 'score':
    default:
      return sorted.sort((a, b) => b.opportunity_score - a.opportunity_score);
  }
}

function filterData(data: ListingWithModel[], filters: FilterValues): ListingWithModel[] {
  let result = [...data];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.vehicle_models?.brand.toLowerCase().includes(q) ||
        l.vehicle_models?.model.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q)
    );
  }

  if (filters.brand) {
    result = result.filter((l) => l.vehicle_models?.brand === filters.brand);
  }

  if (filters.category) {
    result = result.filter((l) => l.vehicle_models?.category === filters.category);
  }

  if (filters.yearMin) {
    result = result.filter((l) => l.year >= parseInt(filters.yearMin));
  }

  if (filters.yearMax) {
    result = result.filter((l) => l.year <= parseInt(filters.yearMax));
  }

  if (filters.priceMax) {
    result = result.filter((l) => l.price <= parseFloat(filters.priceMax));
  }

  if (filters.kmMax) {
    result = result.filter((l) => l.kilometers <= parseInt(filters.kmMax));
  }

  if (filters.condition) {
    result = result.filter((l) => l.condition === filters.condition);
  }

  if (filters.onlyOpportunities) {
    result = result.filter((l) => l.is_opportunity);
  }

  return sortData(result, filters.sortBy);
}

function App() {
  const [listings, setListings] = useState<ListingWithModel[]>([]);
  const [filtered, setFiltered] = useState<ListingWithModel[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedListing, setSelectedListing] = useState<ListingWithModel | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const filtersRef = useRef<FilterValues | null>(null);

  const stats = {
    total: listings.length,
    opportunities: listings.filter((l) => l.is_opportunity).length,
    avgDiscount: Math.round(
      listings
        .filter((l) => l.is_opportunity && l.discount_percentage > 0)
        .reduce((sum, l, _, arr) => sum + l.discount_percentage / arr.length, 0)
    ),
    totalSavings: listings
      .filter((l) => l.discount_percentage > 0)
      .reduce((sum, l) => sum + l.price * (l.discount_percentage / 100), 0),
  };

  const loadListings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*, vehicle_models(*)')
        .eq('status', 'activo')
        .order('opportunity_score', { ascending: false });

      if (error) throw error;

      const items = data || [];
      setListings(items);
      setLastUpdate(new Date());

      if (filtersRef.current) {
        setFiltered(filterData(items, filtersRef.current));
      } else {
        setFiltered(items);
      }
    } catch (err) {
      console.error('Error loading listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();

    supabase.from('vehicle_models').select('brand').order('brand').then(({ data }) => {
      if (data) {
        setBrands(Array.from(new Set(data.map((v) => v.brand))));
      }
    });

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const channel = supabase
      .channel('listings-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'listings' },
        (payload) => {
          const newListing = payload.new as Listing;
          showToast(
            newListing.is_opportunity
              ? `Nueva oportunidad: ${newListing.title}`
              : `Nueva publicación: ${newListing.title}`,
            newListing.is_opportunity ? 'opportunity' : 'info'
          );

          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('AutoOportunidades', {
              body: newListing.is_opportunity
                ? `OPORTUNIDAD: ${newListing.title}`
                : `Nueva publicación: ${newListing.title}`,
            });
          }

          loadListings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleFilterChange = (filters: FilterValues) => {
    filtersRef.current = filters;
    setFiltered(filterData(listings, filters));
  };

  const handleAiSelectListing = (listingId: string) => {
    const found = listings.find((l) => l.id === listingId);
    if (found) setSelectedListing(found);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NotificationToastContainer />
      <AiAssistant onSelectListing={handleAiSelectListing} />

      {selectedListing && (
        <VehicleDetailModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
        />
      )}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-gray-900 p-2 rounded-xl">
                <Car className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">
                  AutoOportunidades
                </h1>
                <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider hidden sm:block">
                  Mercado automotor argentino
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-400">
                <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                <span>
                  Actualizado {lastUpdate.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <button
                onClick={loadListings}
                disabled={loading}
                className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Actualizar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-medium">Publicaciones Activas</p>
                  <p className="text-3xl font-extrabold mt-1">{stats.total}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-gray-600" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-200 text-xs font-medium">Oportunidades</p>
                  <p className="text-3xl font-extrabold mt-1">{stats.opportunities}</p>
                </div>
                <Zap className="w-8 h-8 text-emerald-300" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-xs font-medium">Descuento Promedio</p>
                  <p className="text-3xl font-extrabold mt-1">{stats.avgDiscount}%</p>
                </div>
                <TrendingDown className="w-8 h-8 text-blue-300" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100 text-xs font-medium">Ahorro Total Detectado</p>
                  <p className="text-2xl font-extrabold mt-1">
                    {formatPriceFull(stats.totalSavings)}
                  </p>
                </div>
                <TrendingDown className="w-8 h-8 text-amber-200" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <SearchFilters
          onFilterChange={handleFilterChange}
          brands={brands}
          opportunityCount={stats.opportunities}
        />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="skeleton h-5 w-2/3 rounded mb-3" />
                <div className="skeleton h-4 w-full rounded mb-2" />
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="skeleton h-14 rounded-lg" />
                  <div className="skeleton h-14 rounded-lg" />
                  <div className="skeleton h-14 rounded-lg" />
                </div>
                <div className="skeleton h-3 w-full rounded mb-2" />
                <div className="skeleton h-3 w-4/5 rounded mb-4" />
                <div className="skeleton h-8 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-700 mb-1">
              No se encontraron resultados
            </h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Ajusta los filtros de búsqueda para encontrar vehículos. El sistema monitorea
              publicaciones de todo el mercado automotor argentino en tiempo real.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500">
                {filtered.length} de {stats.total} publicaciones
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((listing, i) => (
                <VehicleCard
                  key={listing.id}
                  listing={listing}
                  onSelect={setSelectedListing}
                  index={i}
                />
              ))}
            </div>
          </>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-gray-900 p-2 rounded-lg">
                <Car className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">AutoOportunidades</p>
                <p className="text-xs text-gray-500">
                  Sistema inteligente de monitoreo del mercado automotor argentino
                </p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-xs text-gray-400">
              <span>24 modelos monitoreados</span>
              <span>Actualización en tiempo real</span>
              <span>Análisis de mercado automatizado</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
