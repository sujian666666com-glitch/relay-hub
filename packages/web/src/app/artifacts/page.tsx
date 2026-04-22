"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArtifactsPageContent } from "@/components/artifacts-page-content";
import {
  mapArtifactRefFromApi,
  type ArtifactListItem,
  type ArtifactRefResponse,
} from "@/lib/api-models";

function ArtifactsPageContentWrapper() {
  const searchParams = useSearchParams();
  const [artifacts, setArtifacts] = useState<ArtifactListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const runtime = searchParams.get("runtime");
  const kind = searchParams.get("kind");

  useEffect(() => {
    async function fetchArtifacts() {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (runtime) params.set("runtime", runtime);
        if (kind) params.set("kind", kind);

        const response = await fetch(`/api/artifacts?${params.toString()}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch artifacts: ${response.statusText}`);
        }

        const data = await response.json() as ArtifactRefResponse[];
        setArtifacts(data.map(mapArtifactRefFromApi));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchArtifacts();
  }, [runtime, kind]);

  if (loading) {
    return (
      <div className="container" style={{ padding: "2rem", textAlign: "center" }}>
        <div>Loading artifacts...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ padding: "2rem", textAlign: "center", color: "var(--error)" }}>
        <div>Error: {error}</div>
      </div>
    );
  }

  if (artifacts.length === 0) {
    return (
      <div className="container" style={{ padding: "2rem", textAlign: "center", color: "var(--text-secondary)" }}>
        <div>No artifacts found</div>
      </div>
    );
  }

  return <ArtifactsPageContent artifacts={artifacts} />;
}

export default function ArtifactsPage() {
  return (
    <Suspense fallback={
      <div className="container" style={{ padding: "2rem", textAlign: "center" }}>
        <div>Loading...</div>
      </div>
    }>
      <ArtifactsPageContentWrapper />
    </Suspense>
  );
}
