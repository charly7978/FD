import {
  X,
  MapPin,
  Gauge,
  Calendar,
  TrendingDown,
  Zap,
  ExternalLink,
  Clock,
  Shield,
  BarChart3,
  Car,
  ShieldCheck,
  Target,
  Sparkles,
  Timer,
  AlertTriangle,
  Fuel,
  Settings2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Listing, VehicleModel, MarketPrice, supabase } from '../lib/supabase';
import { OpportunityScore } from './OpportunityScore';
import {
  formatPriceFull,
  formatKm,
  timeAgo,
  getConditionLabel,
  getSourceLabel,
  getCategoryLabel,
} from '../lib/formatters';
import { useEffect, useState, useCallback } from 'react';

type ListingWithModel = Listing & { vehicle_models?: VehicleModel };

interface VehicleDetailModalProps {
  listing: ListingWithModel;
  onClose: () => void;
}

function ScoreBar({ label, icon: Icon, value, color }: { label: string; icon: any; value: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <Icon className={`w-4 h-4 shrink-0 ${color}`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-gray-600">{label}</span>
          <span className="text-xs font-bold text-gray-800">{Math.round(value)}/100</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${Math.max(2, value)}%`,
              backgroundColor: value >= 60 ? '#059669' : value >= 40 ? '#2563eb' : value >= 20 ? '#d97706' : '#6b7280',
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function VehicleDetailModal({ listing, onClose }: VehicleDetailModalProps) {
  const [marketPrice, setMarketPrice] = useState<MarketPrice | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const images = Array.isArray(listing.images) ? listing.images.filter(Boolean) : [];

  const nextImage = useCallback(() => {
    if (images.length > 1) setActiveImage((p) => (p + 1) % images.length);
  }, [images.length]);

  const prevImage = useCallback(() => {
    if (images.length > 1) setActiveImage((p) => (p - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!listing.vehicle_model_id) return;
    supabase
      .from('market_prices')
      .select('*')
      .eq('vehicle_model_id', listing.vehicle_model_id)
      .eq('year', listing.year)
      .order('last_updated', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setMarketPrice(data));
  }, [listing]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const savings = marketPrice ? marketPrice.avg_price - listing.price : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-white/80 backdrop-blur p-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        {listing.is_opportunity && (
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-4 rounded-t-3xl">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-xl">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-lg">Oportunidad Detectada</p>
                <p className="text-emerald-100 text-sm">
                  {Math.round(listing.discount_percentage)}% por debajo del precio de mercado
                  {listing.confidence_score > 0 && ` | Confianza: ${Math.round(listing.confidence_score)}%`}
                </p>
              </div>
              <div className="ml-auto">
                <OpportunityScore score={listing.opportunity_score} size="lg" />
              </div>
            </div>
          </div>
        )}

        {images.length > 0 && (
          <div className="relative bg-gray-900">
            <img
              src={images[activeImage]}
              alt={`${listing.title} - ${activeImage + 1}`}
              className="w-full h-64 sm:h-72 object-cover"
            />
            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); prevImage(); }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-1.5 rounded-full transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); nextImage(); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-1.5 rounded-full transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      onClick={(e) => { e.stopPropagation(); setActiveImage(i); }}
                      className={`w-2 h-2 rounded-full transition-all ${
                        i === activeImage ? 'bg-white w-4' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        <div className="p-6">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-xs font-semibold uppercase text-gray-400">
              {getSourceLabel(listing.source)}
            </span>
            <span className="text-gray-300">|</span>
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo(listing.created_at)}
            </span>
            {listing.seller_type && listing.seller_type !== 'particular' && (
              <>
                <span className="text-gray-300">|</span>
                <span className="text-xs text-gray-400">{listing.seller_type}</span>
              </>
            )}
          </div>

          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">{listing.title}</h2>

          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <Car className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">
              {listing.vehicle_models?.brand} {listing.vehicle_models?.model}
            </span>
            {listing.vehicle_models?.category && (
              <>
                <span className="text-gray-300">|</span>
                <span className="text-sm text-gray-600">
                  {getCategoryLabel(listing.vehicle_models.category)}
                </span>
              </>
            )}
            {listing.transmission && listing.transmission !== 'unknown' && (
              <>
                <span className="text-gray-300">|</span>
                <span className="text-sm text-gray-600 flex items-center gap-1">
                  <Settings2 className="w-3.5 h-3.5" />
                  {listing.transmission}
                </span>
              </>
            )}
            {listing.fuel_type && listing.fuel_type !== 'unknown' && (
              <>
                <span className="text-gray-300">|</span>
                <span className="text-sm text-gray-600 flex items-center gap-1">
                  <Fuel className="w-3.5 h-3.5" />
                  {listing.fuel_type}
                </span>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <Calendar className="w-5 h-5 text-gray-400 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-900">{listing.year}</p>
              <p className="text-xs text-gray-500">Ano</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <Gauge className="w-5 h-5 text-gray-400 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-900">{formatKm(listing.kilometers)}</p>
              <p className="text-xs text-gray-500">Kilometraje</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <Shield className="w-5 h-5 text-gray-400 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-900">{getConditionLabel(listing.condition)}</p>
              <p className="text-xs text-gray-500">Estado</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <MapPin className="w-5 h-5 text-gray-400 mx-auto mb-1" />
              <p className="text-sm font-bold text-gray-900">{listing.location?.split(' - ')[0] || ''}</p>
              <p className="text-xs text-gray-500">Ubicacion</p>
            </div>
          </div>

          {listing.description && (
            <div className="mb-6">
              <h3 className="text-sm font-bold text-gray-800 mb-2">Descripcion</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{listing.description}</p>
            </div>
          )}

          <div className="bg-gray-50 rounded-xl p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-gray-800">Analisis de Mercado</h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Precio publicado</span>
                <span className="text-xl font-extrabold text-gray-900">
                  {formatPriceFull(listing.price)}
                </span>
              </div>

              {marketPrice && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Precio promedio de mercado</span>
                    <span className="text-sm font-semibold text-gray-700">
                      {formatPriceFull(marketPrice.avg_price)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Rango de mercado</span>
                    <span className="text-sm text-gray-500">
                      {formatPriceFull(marketPrice.min_price)} - {formatPriceFull(marketPrice.max_price)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Muestra</span>
                    <span className="text-sm text-gray-500">{marketPrice.sample_count} publicaciones</span>
                  </div>

                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${Math.max(5, Math.min(100, (listing.price / marketPrice.max_price) * 100))}%`,
                        backgroundColor:
                          listing.discount_percentage > 15 ? '#059669' : listing.discount_percentage > 0 ? '#2563eb' : '#d97706',
                      }}
                    />
                  </div>

                  {savings > 0 && (
                    <div className="flex items-center gap-2 bg-emerald-50 rounded-lg px-4 py-3 mt-2">
                      <TrendingDown className="w-5 h-5 text-emerald-600" />
                      <div>
                        <p className="text-sm font-bold text-emerald-700">
                          Ahorro estimado: {formatPriceFull(savings)}
                        </p>
                        <p className="text-xs text-emerald-600">
                          {Math.round(listing.discount_percentage)}% por debajo del promedio ({marketPrice.sample_count} muestras)
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="bg-blue-50 rounded-xl p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-gray-800">Score Multicapa</h3>
              <span className="ml-auto text-xs text-gray-500">
                Final: {Math.round(listing.opportunity_score)}/100
              </span>
            </div>

            <div className="space-y-3">
              <ScoreBar label="Ajuste al mercado (40%)" icon={Target} value={listing.market_fit_score || 0} color="text-emerald-500" />
              <ScoreBar label="Confianza estadistica (20%)" icon={ShieldCheck} value={listing.confidence_score || 0} color="text-blue-500" />
              <ScoreBar label="Riesgo vendedor (15%)" icon={AlertTriangle} value={listing.seller_risk_score || 0} color="text-amber-500" />
              <ScoreBar label="Frescura (15%)" icon={Timer} value={listing.freshness_score || 0} color="text-cyan-500" />
              <ScoreBar label="Calidad del aviso (10%)" icon={Sparkles} value={listing.listing_quality_score || 0} color="text-rose-500" />
            </div>

            <p className="text-[11px] text-gray-500 mt-3 leading-relaxed">
              El score combina precio relativo al mercado, cantidad de datos comparables,
              senales de riesgo del vendedor, antigüedad de la publicacion y completitud de la informacion.
            </p>
          </div>

          {listing.source_url && (
            <a
              href={listing.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
            >
              Buscar en {getSourceLabel(listing.source)}
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
