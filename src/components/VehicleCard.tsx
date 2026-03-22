import {
  MapPin,
  Gauge,
  Calendar,
  TrendingDown,
  Zap,
  ExternalLink,
  Clock,
  ShieldCheck,
  Fuel,
  Settings2,
} from 'lucide-react';
import { Listing, VehicleModel } from '../lib/supabase';
import { OpportunityScore } from './OpportunityScore';
import { formatPriceFull, timeAgo, getConditionLabel, getSourceLabel } from '../lib/formatters';

type ListingWithModel = Listing & { vehicle_models?: VehicleModel };

interface VehicleCardProps {
  listing: ListingWithModel;
  onSelect: (listing: ListingWithModel) => void;
  index: number;
}

export function VehicleCard({ listing, onSelect, index }: VehicleCardProps) {
  const conditionStyles: Record<string, string> = {
    excelente: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    muy_bueno: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    bueno: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    regular: 'bg-gray-50 text-gray-600 ring-1 ring-gray-200',
  };

  const sourceColors: Record<string, string> = {
    mercadolibre: 'bg-yellow-400 text-yellow-900',
    deautos: 'bg-red-500 text-white',
    kavak: 'bg-orange-500 text-white',
    autocosmos: 'bg-blue-600 text-white',
    olx: 'bg-teal-500 text-white',
    autopista: 'bg-blue-500 text-white',
    manual: 'bg-gray-400 text-white',
  };

  const confidence = Math.round(listing.confidence_score || 0);
  const hasEnrichment = listing.transmission !== 'unknown' || listing.fuel_type !== 'unknown';

  const images = Array.isArray(listing.images) ? listing.images : [];
  const heroImage = images[0];

  return (
    <div
      className="animate-slide-up group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer border border-gray-100 hover:border-gray-200"
      style={{ animationDelay: `${index * 60}ms` }}
      onClick={() => onSelect(listing)}
    >
      {heroImage && (
        <div className="relative h-44 overflow-hidden bg-gray-100">
          <img
            src={heroImage}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          {listing.is_opportunity && (
            <div className="absolute top-3 left-3 bg-emerald-600/90 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-lg">
              <Zap className="w-3.5 h-3.5" />
              <span className="text-xs font-bold tracking-wide uppercase">
                -{Math.round(listing.discount_percentage)}%
              </span>
            </div>
          )}
          {listing.opportunity_score > 0 && (
            <div className="absolute top-3 right-3">
              <OpportunityScore score={listing.opportunity_score} size="md" />
            </div>
          )}
        </div>
      )}

      {!heroImage && listing.is_opportunity && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-2.5 flex items-center gap-2">
          <Zap className="w-4 h-4" />
          <span className="text-sm font-semibold tracking-wide uppercase">
            Oportunidad detectada
          </span>
          <span className="ml-auto text-xs bg-white/20 px-2 py-0.5 rounded-full">
            -{Math.round(listing.discount_percentage)}%
          </span>
        </div>
      )}

      <div className="p-5">
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span
              className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                sourceColors[listing.source] || sourceColors.manual
              }`}
            >
              {getSourceLabel(listing.source)}
            </span>
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo(listing.created_at)}
            </span>
            {confidence > 0 && (
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                  confidence >= 60
                    ? 'bg-emerald-50 text-emerald-600'
                    : confidence >= 30
                    ? 'bg-amber-50 text-amber-600'
                    : 'bg-gray-50 text-gray-500'
                }`}
              >
                <ShieldCheck className="w-3 h-3" />
                {confidence}%
              </span>
            )}
            {!heroImage && listing.opportunity_score > 0 && (
              <div className="ml-auto">
                <OpportunityScore score={listing.opportunity_score} size="md" />
              </div>
            )}
          </div>
          <h3 className="text-base font-bold text-gray-900 leading-tight line-clamp-2 group-hover:text-blue-700 transition-colors">
            {listing.title}
          </h3>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-gray-50 rounded-lg px-3 py-2 text-center">
            <Calendar className="w-3.5 h-3.5 text-gray-400 mx-auto mb-0.5" />
            <span className="text-sm font-semibold text-gray-800">{listing.year}</span>
          </div>
          <div className="bg-gray-50 rounded-lg px-3 py-2 text-center">
            <Gauge className="w-3.5 h-3.5 text-gray-400 mx-auto mb-0.5" />
            <span className="text-sm font-semibold text-gray-800">
              {(listing.kilometers / 1000).toFixed(0)}k
            </span>
          </div>
          <div
            className={`rounded-lg px-3 py-2 text-center ${
              conditionStyles[listing.condition] || conditionStyles.bueno
            }`}
          >
            <span className="text-xs font-semibold">{getConditionLabel(listing.condition)}</span>
          </div>
        </div>

        {hasEnrichment && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {listing.transmission && listing.transmission !== 'unknown' && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-md">
                <Settings2 className="w-3 h-3" />
                {listing.transmission === 'automatica' ? 'AT' : listing.transmission === 'manual' ? 'MT' : listing.transmission.toUpperCase()}
              </span>
            )}
            {listing.fuel_type && listing.fuel_type !== 'unknown' && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-md">
                <Fuel className="w-3 h-3" />
                {listing.fuel_type}
              </span>
            )}
            {listing.trim_name && (
              <span className="text-[10px] font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-md">
                {listing.trim_name}
              </span>
            )}
          </div>
        )}

        {listing.description && (
          <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2">
            {listing.description}
          </p>
        )}

        <div className="flex items-end justify-between pt-3 border-t border-gray-100">
          <div>
            <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
              {formatPriceFull(listing.price)}
            </p>
            {listing.discount_percentage > 0 && (
              <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-0.5">
                <TrendingDown className="w-3 h-3" />
                {Math.round(listing.discount_percentage)}% por debajo del mercado
              </p>
            )}
          </div>
          <div className="flex items-center gap-1 text-gray-400">
            <MapPin className="w-3.5 h-3.5" />
            <span className="text-xs">{listing.location?.split(' - ')[0] || ''}</span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-4">
        <button className="w-full bg-gray-900 hover:bg-gray-800 text-white py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 group-hover:bg-blue-700">
          Ver detalles
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
