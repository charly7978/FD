import { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, Zap, TrendingDown, X, Radar, Check, ChevronRight } from 'lucide-react';
import { Alert, fetchAlerts, markAlertsRead, triggerScan } from '../lib/supabase';
import { timeAgo } from '../lib/formatters';

interface AlertBellProps {
  onSelectListing?: (listingId: string) => void;
}

const alertTypeConfig = {
  new_opportunity: {
    icon: Zap,
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
  },
  price_drop: {
    icon: TrendingDown,
    color: 'text-blue-500',
    bg: 'bg-blue-50',
    border: 'border-blue-100',
  },
  high_score: {
    icon: Zap,
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    border: 'border-amber-100',
  },
};

export function AlertBell({ onSelectListing }: AlertBellProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const loadAlerts = useCallback(async () => {
    try {
      const data = await fetchAlerts(15);
      setAlerts(data.alerts);
      setUnread(data.unread);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadAlerts();
    const interval = setInterval(loadAlerts, 60000);
    return () => clearInterval(interval);
  }, [loadAlerts]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleMarkAllRead = async () => {
    await markAlertsRead();
    setAlerts((prev) => prev.map((a) => ({ ...a, is_read: true })));
    setUnread(0);
  };

  const handleScan = async () => {
    setScanning(true);
    try {
      await triggerScan();
      await loadAlerts();
    } finally {
      setScanning(false);
    }
  };

  const handleAlertClick = (alert: Alert) => {
    if (alert.listing_id && onSelectListing) {
      onSelectListing(alert.listing_id);
      setOpen(false);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setOpen(!open)}
        className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
      >
        <Bell className={`w-5 h-5 ${unread > 0 ? 'text-gray-900' : 'text-gray-500'}`} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full px-1 animate-pulse">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-[380px] max-h-[520px] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50 animate-fade-in">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center gap-2">
              <Radar className="w-4 h-4 text-gray-600" />
              <h3 className="text-sm font-bold text-gray-800">Alertas de Escaneo</h3>
              {unread > 0 && (
                <span className="text-[10px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded-full">
                  {unread}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unread > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-1"
                >
                  <Check className="w-3 h-3" />
                  Marcar leidas
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>

          <div className="px-4 py-2.5 border-b border-gray-100">
            <button
              onClick={handleScan}
              disabled={scanning}
              className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white py-2 rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
            >
              <Radar className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
              {scanning ? 'Escaneando mercado...' : 'Escanear ahora'}
            </button>
            <p className="text-[10px] text-gray-400 text-center mt-1.5">
              Escaneo automatico: 3 veces al dia (08:00, 14:00, 20:00)
            </p>
          </div>

          <div className="overflow-y-auto max-h-[360px]">
            {alerts.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500 font-medium">Sin alertas aun</p>
                <p className="text-xs text-gray-400 mt-1">
                  Las alertas apareceran cuando se detecten oportunidades
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {alerts.map((alert) => {
                  const config = alertTypeConfig[alert.alert_type] || alertTypeConfig.new_opportunity;
                  const Icon = config.icon;

                  return (
                    <button
                      key={alert.id}
                      onClick={() => handleAlertClick(alert)}
                      className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors flex gap-3 items-start ${
                        !alert.is_read ? 'bg-blue-50/30' : ''
                      }`}
                    >
                      <div className={`shrink-0 p-1.5 rounded-lg ${config.bg}`}>
                        <Icon className={`w-4 h-4 ${config.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-xs font-semibold leading-tight ${!alert.is_read ? 'text-gray-900' : 'text-gray-700'}`}>
                            {alert.title}
                          </p>
                          {!alert.is_read && (
                            <span className="shrink-0 w-2 h-2 mt-1 bg-blue-500 rounded-full" />
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">
                          {alert.message}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-1">
                          {timeAgo(alert.created_at)}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300 shrink-0 mt-1" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
