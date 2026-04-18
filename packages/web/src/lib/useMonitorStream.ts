"use client";

import { useEffect, useState, useRef, useCallback } from "react";

interface MonitorEvent {
  type: "connected" | "status_change";
  runtimeId?: string;
  status?: string;
  pid?: number;
  cpu?: number;
  mem?: number;
  startedAt?: string;
  timestamp: string;
}

interface UseMonitorStreamResult {
  events: MonitorEvent[];
  connected: boolean;
  error: string | null;
}

const MAX_RECONNECT_DELAY = 30000; // 30 seconds max
const INITIAL_RECONNECT_DELAY = 1000; // 1 second initial

export function useMonitorStream(): UseMonitorStreamResult {
  const [events, setEvents] = useState<MonitorEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectDelayRef = useRef(INITIAL_RECONNECT_DELAY);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const eventSource = new EventSource("/api/monitor/stream");

    eventSource.onopen = () => {
      setConnected(true);
      setError(null);
      reconnectDelayRef.current = INITIAL_RECONNECT_DELAY; // Reset delay on successful connection
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as MonitorEvent;
        setEvents((prev) => [...prev, data]);
      } catch (parseError) {
        console.error("Failed to parse SSE event:", parseError);
      }
    };

    eventSource.onerror = () => {
      setConnected(false);
      setError("Connection lost. Reconnecting...");

      eventSource.close();

      // Exponential backoff with cap
      const delay = Math.min(reconnectDelayRef.current * 2, MAX_RECONNECT_DELAY);
      reconnectDelayRef.current = delay;

      reconnectTimeoutRef.current = setTimeout(() => {
        connect();
      }, delay);
    };

    eventSourceRef.current = eventSource;
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    setConnected(false);
  }, []);

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return { events, connected, error };
}