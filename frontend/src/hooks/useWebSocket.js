import { useState, useEffect, useCallback, useRef } from 'react';
import { USE_MOCK, WS_URL } from '../api/client';
import { getServers, getAlerts } from '../api';
import { INITIAL_SERVERS, INITIAL_ALERTS, simulateServerTick } from '../mock/mockData';

/**
 * Real-time telemetry hook.
 * - In mock mode (VITE_USE_MOCK=true): smoothly updates server metrics every 4 seconds.
 * - In live mode (VITE_USE_MOCK=false): connects to the FastAPI WebSocket at /ws/live
 *   and auto-reconnects if the connection drops.
 */
export default function useWebSocket(intervalMs = 4000) {
  const [servers, setServers] = useState(USE_MOCK ? INITIAL_SERVERS : []);
  const [alerts, setAlerts] = useState(USE_MOCK ? INITIAL_ALERTS : []);
  const [isConnected, setIsConnected] = useState(USE_MOCK);
  const [lastUpdated, setLastUpdated] = useState(new Date().toISOString());
  const wsRef = useRef(null);

  // Optimistic local helper so resolving an alert immediately updates the badge & feed
  const resolveAlertLocal = useCallback((id) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: true } : a)));
  }, []);

  useEffect(() => {
    // MOCK MODE: simulate live telemetry updates every few seconds
    if (USE_MOCK) {
      setIsConnected(true);
      const timer = setInterval(() => {
        setServers((prev) => simulateServerTick(prev));
        setLastUpdated(new Date().toISOString());
      }, intervalMs);
      return () => clearInterval(timer);
    }

    // LIVE MODE: load initial snapshot, then subscribe to WebSocket stream
    let cancelled = false;
    let reconnectTimer = null;

    Promise.all([getServers(), getAlerts()])
      .then(([srv, alt]) => {
        if (!cancelled) {
          setServers(srv);
          setAlerts(alt);
        }
      })
      .catch(() => {
        // Pages handle initial fetch errors via ErrorState
      });

    const connect = () => {
      if (cancelled) return;
      try {
        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!cancelled) setIsConnected(true);
        };

        ws.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload.servers) setServers(payload.servers);
            if (payload.alerts) setAlerts(payload.alerts);
            setLastUpdated(new Date().toISOString());
          } catch {
            // Ignore malformed messages
          }
        };

        ws.onclose = () => {
          if (!cancelled) {
            setIsConnected(false);
            reconnectTimer = setTimeout(connect, 3000);
          }
        };

        ws.onerror = () => ws.close();
      } catch {
        setIsConnected(false);
        reconnectTimer = setTimeout(connect, 3000);
      }
    };

    connect();

    return () => {
      cancelled = true;
      clearTimeout(reconnectTimer);
      wsRef.current?.close();
    };
  }, [intervalMs]);

  return { servers, alerts, setAlerts, isConnected, lastUpdated, resolveAlertLocal };
}
