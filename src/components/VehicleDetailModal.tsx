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
import { useEffect, useState } from 'react';

interface VehicleDetailModalProps {
  listing: Listing & { vehicle_models?: VehicleModel };
  onClose: () => void;
}

export function VehicleDetailModal({ listing, onClose }: VehicleDetailModalProps) {
  const [marketPrice, setMarketPrice] = useState<MarketPrice | null>(null);

  useEffect(() => {
    loadMarketPrice();
  }, [listing]);

  const loadMarketPrice = async () => {
    if (!listing.vehicle_model_id) return;
    const { data } = await supabase
      .from('market_prices')
      .select('*')
      .eq('vehicle_model_id', listing.vehicle_model_id)
      .eq('year', listing.year)
      .order('last_updated', { ascending: false })
      .limit(1)
      .maybeSingle();
    setMarketPrice(data);
  };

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

  const savings = marketPrice
    ? marketPrice.avg_price - listing.price
    : 0;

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
                </p>
              </div>
              <div className="ml-auto">
                <OpportunityScore score={listing.opportunity_score} size="lg" />
              </div>
            </div>
          </div>
        )}

        <div className="p-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase text-gray-400">
              {getSourceLabel(listing.source)}
            </span>
            <span className="text-gray-300">|</span>
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo(listing.created_at)}
            </span>
          </div>

          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">{listing.title}</h2>

          <div className="flex items-center gap-2 mb-6">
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
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <Calendar className="w-5 h-5 text-gray-400 mx-auto mb-1" />
              <p className="text-lg font-bold text-gray-900">{listing.year}</p>
              <p className="text-xs text-gray-500">Año</p>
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
              <p className="text-sm font-bold text-gray-900">{listing.location.split(' - ')[0]}</p>
              <p className="text-xs text-gray-500">Ubicación</p>
            </div>
          </div>

          {listing.description && (
            <div className="mb-6">
              <h3 className="text-sm font-bold text-gray-800 mb-2">Descripción</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{listing.description}</p>
            </div>
          )}

          <div className="bg-gray-50 rounded-xl p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <h3 className="text-sm font-bold text-gray-800">Análisis de Mercado</h3>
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

                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${Math.max(5, Math.min(100, (listing.price / marketPrice.max_price) * 100))}%`,
                        backgroundColor:
                          listing.discount_percentage > 15
                            ? '#059669'
                            : listing.discount_percentage > 0
                            ? '#2563eb'
                            : '#d97706',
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
                          {Math.round(listing.discount_percentage)}% por debajo del promedio ({marketPrice.sample_count} muestras analizadas)
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {listing.source_url && (
            <a
              href={listing.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
            >
              Ver publicación en {getSourceLabel(listing.source)}
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
