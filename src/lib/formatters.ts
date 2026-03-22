export function formatPrice(price: number): string {
  if (price >= 1000000) {
    const millions = price / 1000000;
    if (millions >= 10) {
      return `$${millions.toFixed(1).replace('.0', '')}M`;
    }
    return `$${millions.toFixed(2).replace(/\.?0+$/, '')}M`;
  }
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatPriceFull(price: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatKm(km: number): string {
  return new Intl.NumberFormat('es-AR').format(km) + ' km';
}

export function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Recién publicado';
  if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `Hace ${Math.floor(seconds / 86400)} días`;
  return date.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
}

export function getConditionLabel(condition: string): string {
  const labels: Record<string, string> = {
    excelente: 'Excelente',
    muy_bueno: 'Muy Bueno',
    bueno: 'Bueno',
    regular: 'Regular',
  };
  return labels[condition] || condition;
}

export function getSourceLabel(source: string): string {
  const labels: Record<string, string> = {
    mercadolibre: 'MercadoLibre',
    deautos: 'DeAutos',
    kavak: 'Kavak',
    autocosmos: 'AutoCosmos',
    olx: 'OLX',
    autopista: 'AutoPista',
    manual: 'Directo',
  };
  return labels[source] || source;
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    sedan: 'Sedán',
    suv: 'SUV',
    pickup: 'Pickup',
    hatchback: 'Hatchback',
  };
  return labels[category] || category;
}
