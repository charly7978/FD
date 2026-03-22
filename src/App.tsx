import { useEffect, useState, useCallback, useRef } from 'react';
import {
  supabase,
  Listing,
  VehicleModel,
  DashboardStats,
  SearchParams,
  SearchResult,
  INITIAL_SEARCH,
  fetchDashboardStats,
  searchListings,
  fetchBrands,
} from './lib/supabase';
import { VehicleCard } from './components/VehicleCard';
import { SearchFilters } from './components/SearchFilters';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import { NotificationToastContainer, showToast } from './components/NotificationToast';
import { AiAssistant } from './components/AiAssistant';
import { AlertBell } from './components/AlertBell';
import { formatPriceFull } from './lib/formatters';
import {
  Car,
  TrendingDown,
  Zap,
  BarChart3,
  RefreshCw,
  Activity,
  Search,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

type ListingWithModel = Listing & { vehicle_models?: VehicleModel };

function App() {
  const [result, setResult] = useState<SearchResult>({
    data: [],
    total: 0,
    page: 1,
    per_page: 24,
    total_pages: 0,
  });
  const [brands, setBrands] = useState<string[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    opportunities: 0,
    avg_discount: 0,
    total_savings: 0,
    brands_count: 0,
    avg_confidence: 0,
    freshest_listing: '',
    last_ingestion: null,
  });
  const [loading, setLoading] = useState(true);
  const [selectedListing, setSelectedListing] = useState<ListingWithModel | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const searchParamsRef = useRef<SearchParams>({ ...INITIAL_SEARCH });
  const abortRef = useRef<AbortController>();

  const executeSearch = useCallback(async (params: SearchParams) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    try {
      const searchResult = await searchListings(params);
      setResult(searchResult);
      setLastUpdate(new Date());
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStats = useCallback(async () => {
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Stats error:', err);
    }
  }, []);

  const loadBrands = useCallback(async () => {
    try {
      const data = await fetchBrands();
      setBrands(data);
    } catch (err) {
      console.error('Brands error:', err);
    }
  }, []);

  const refresh = useCallback(() => {
    executeSearch(searchParamsRef.current);
    loadStats();
  }, [executeSearch, loadStats]);

  useEffect(() => {
    executeSearch(INITIAL_SEARCH);
    loadStats();
    loadBrands();

    const channel = supabase
      .channel('listings-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'listings' },
        (payload) => {
          const newListing = payload.new as Listing;
          showToast(
            newListing.is_opportunity
              ? `Nueva oportunidad: ${newListing.title}`
              : `Nueva publicacion: ${newListing.title}`,
            newListing.is_opportunity ? 'opportunity' : 'info'
          );

          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('AutoOportunidades', {
              body: newListing.is_opportunity
                ? `OPORTUNIDAD: ${newListing.title}`
                : `Nueva publicacion: ${newListing.title}`,
            });
          }

          loadStats();
          if (searchParamsRef.current.page === 1) {
            executeSearch(searchParamsRef.current);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'listings' },
        () => {
          loadStats();
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload) => {
          const alert = payload.new as { title?: string; alert_type?: string };
          showToast(
            alert.title || 'Nueva alerta de escaneo',
            alert.alert_type === 'new_opportunity' ? 'opportunity' : 'info'
          );

          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('AutoOportunidades - Escaneo', {
              body: alert.title || 'Se detecto una nueva oportunidad',
            });
          }
        }
      )
      .subscribe();

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      supabase.removeChannel(channel);
    };
  }, [executeSearch, loadStats, loadBrands]);

  const handleFilterChange = useCallback(
    (filters: SearchParams) => {
      searchParamsRef.current = filters;
      executeSearch(filters);
    },
    [executeSearch]
  );

  const handlePageChange = useCallback(
    (page: number) => {
      const next = { ...searchParamsRef.current, page };
      searchParamsRef.current = next;
      executeSearch(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [executeSearch]
  );

  const handleAiSelectListing = useCallback(
    (listingId: string) => {
      const found = result.data.find((l) => l.id === listingId);
      if (found) {
        setSelectedListing(found);
      } else {
        supabase
          .from('listings')
          .select('*, vehicle_models(*)')
          .eq('id', listingId)
          .maybeSingle()
          .then(({ data }) => {
            if (data) setSelectedListing(data);
          });
      }
    },
    [result.data]
  );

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

            <div className="flex items-center gap-3">
              {stats.avg_confidence > 0 && (
                <div className="hidden lg:flex items-center gap-1.5 text-xs text-gray-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                  <span>Confianza: {Math.round(stats.avg_confidence)}%</span>
                </div>
              )}
              <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-400">
                <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                <span>
                  {lastUpdate.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <AlertBell onSelectListing={handleAiSelectListing} />
              <button
                onClick={refresh}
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
                  <p className="text-3xl font-extrabold mt-1">{Math.round(stats.avg_discount)}%</p>
                </div>
                <TrendingDown className="w-8 h-8 text-blue-300" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100 text-xs font-medium">Ahorro Total Detectado</p>
                  <p className="text-2xl font-extrabold mt-1">
                    {formatPriceFull(stats.total_savings)}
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
          totalCount={stats.total}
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
        ) : result.data.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-700 mb-1">
              No se encontraron resultados
            </h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Ajusta los filtros de busqueda para encontrar vehiculos. El sistema monitorea
              publicaciones de todo el mercado automotor argentino en tiempo real.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500">
                {result.total} resultados
                {result.total_pages > 1 && (
                  <span className="text-gray-400">
                    {' '} - Pagina {result.page} de {result.total_pages}
                  </span>
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {result.data.map((listing, i) => (
                <VehicleCard
                  key={listing.id}
                  listing={listing}
                  onSelect={setSelectedListing}
                  index={i}
                />
              ))}
            </div>

            {result.total_pages > 1 && (
              <Pagination
                page={result.page}
                totalPages={result.total_pages}
                onPageChange={handlePageChange}
              />
            )}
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
              <span>{stats.brands_count || 0} marcas monitoreadas</span>
              <span>Actualizacion en tiempo real</span>
              <span>Analisis de mercado automatizado</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  const pages: (number | string)[] = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('...');
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <ChevronLeft className="w-4 h-4" />
        Anterior
      </button>

      <div className="flex items-center gap-1">
        {pages.map((p, i) =>
          typeof p === 'string' ? (
            <span key={`ellipsis-${i}`} className="px-2 text-gray-400 text-sm">
              ...
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all ${
                p === page
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {p}
            </button>
          )
        )}
      </div>

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        Siguiente
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

export default App;
