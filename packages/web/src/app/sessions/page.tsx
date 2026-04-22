"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SessionsPageContent } from "@/components/sessions-page-content";
import {
  mapSessionSummaryFromApi,
  type SessionListItem,
  type SessionSummaryResponse,
} from "@/lib/api-models";

function SessionsPageContentWrapper() {
  const searchParams = useSearchParams();
  const runtime = searchParams.get("runtime");
  const [sessions, setSessions] = useState<SessionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSessions() {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (runtime) params.set("runtime", runtime);
        const response = await fetch(`/api/sessions?${params.toString()}`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const data = await response.json() as SessionSummaryResponse[];
        setSessions(data.map(mapSessionSummaryFromApi));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch sessions");
      } finally {
        setLoading(false);
      }
    }

    fetchSessions();
  }, [runtime]);

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
          Loading sessions...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--error)" }}>
          Error loading sessions: {error}
        </div>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="container">
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
          No sessions found. Run relay-hub sync to populate the database.
        </div>
      </div>
    );
  }

  return <SessionsPageContent sessions={sessions} />;
}

export default function SessionsPage() {
  return (
    <Suspense fallback={
      <div className="container">
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
          Loading...
        </div>
      </div>
    }>
      <SessionsPageContentWrapper />
    </Suspense>
  );
}
