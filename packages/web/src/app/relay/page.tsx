"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RelayPageContent } from "@/components/relay-page-content";
import { useI18n } from "@/i18n/provider";
import {
  mapRelayJobDetailFromApi,
  mapRelayJobSummaryFromApi,
  type RelayJobDetailItem,
  type RelayJobDetailResponse,
  type RelayJobSummaryListItem,
  type RelayJobSummaryResponse,
} from "@/lib/api-models";

function RelayPageState({ message, color = "var(--text-secondary)" }: { message: string; color?: string }) {
  const { t } = useI18n();

  return (
    <div className="container">
      <h1 style={{ marginBottom: "1.5rem", fontSize: "1.875rem", fontWeight: 600 }}>
        {t.pages.relay.title}
      </h1>
      <div style={{ textAlign: "center", padding: "3rem", color }}>
        {message}
      </div>
    </div>
  );
}

function RelayPageContentWrapper() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const requestedJobId = searchParams.get("jobId");

  const [jobs, setJobs] = useState<RelayJobSummaryListItem[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | undefined>(requestedJobId ?? undefined);
  const [detail, setDetail] = useState<RelayJobDetailItem>();
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchJobs() {
      try {
        setLoadingList(true);
        setListError(null);

        const params = new URLSearchParams();
        if (status) {
          params.set("status", status);
        }

        const response = await fetch(`/api/relay${params.toString() ? `?${params.toString()}` : ""}`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const payload = await response.json() as RelayJobSummaryResponse[];
        setJobs(payload.map(mapRelayJobSummaryFromApi));
      } catch (error) {
        setListError(error instanceof Error ? error.message : "Failed to load relay jobs");
        setJobs([]);
      } finally {
        setLoadingList(false);
      }
    }

    fetchJobs();
  }, [status]);

  useEffect(() => {
    if (jobs.length === 0) {
      setSelectedJobId(undefined);
      setDetail(undefined);
      return;
    }

    if (requestedJobId && jobs.some((job) => job.jobId === requestedJobId)) {
      setSelectedJobId(requestedJobId);
      return;
    }

    setSelectedJobId((current) => (
      current && jobs.some((job) => job.jobId === current)
        ? current
        : jobs[0]?.jobId
    ));
  }, [jobs, requestedJobId]);

  useEffect(() => {
    async function fetchDetail(jobId: string) {
      try {
        setLoadingDetail(true);
        setDetailError(null);
        const response = await fetch(`/api/relay/${encodeURIComponent(jobId)}`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const payload = await response.json() as RelayJobDetailResponse;
        setDetail(mapRelayJobDetailFromApi(payload));
      } catch (error) {
        setDetail(undefined);
        setDetailError(error instanceof Error ? error.message : "Failed to load relay job detail");
      } finally {
        setLoadingDetail(false);
      }
    }

    if (!selectedJobId) {
      setDetail(undefined);
      return;
    }

    fetchDetail(selectedJobId);
  }, [selectedJobId]);

  function handleSelectJob(jobId: string) {
    setSelectedJobId(jobId);
    const params = new URLSearchParams(searchParams.toString());
    params.set("jobId", jobId);
    router.replace(`/relay?${params.toString()}`);
  }

  if (loadingList) {
    return <RelayPageState message="Loading relay jobs..." />;
  }

  if (listError) {
    return <RelayPageState message={`Error loading relay jobs: ${listError}`} color="var(--error)" />;
  }

  if (jobs.length === 0) {
    return <RelayPageState message="No relay jobs yet. Run relay-hub relay new to create one." />;
  }

  return (
    <RelayPageContent
      jobs={jobs}
      selectedJobId={selectedJobId}
      detail={detail}
      loadingDetail={loadingDetail}
      detailError={detailError}
      onSelectJob={handleSelectJob}
    />
  );
}

export default function RelayPage() {
  return (
    <Suspense fallback={
      <RelayPageState message="Loading..." />
    }>
      <RelayPageContentWrapper />
    </Suspense>
  );
}
