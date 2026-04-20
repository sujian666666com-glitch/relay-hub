import { NextRequest } from "next/server";
import { watch, stopWatch, isWatching } from "@relay-hub/core/collectors/monitor";
import { RelayDatabase } from "@relay-hub/core/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

let globalWatcher: Promise<void> | null = null;
let eventQueue: string[] = [];
let eventListeners: Set<(data: string) => void> = new Set();

function broadcastEvent(data: string): void {
  const message = `data: ${data}\n\n`;
  eventQueue.push(message);
  eventListeners.forEach((listener) => listener(message));
}

export async function GET(request: NextRequest) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      // Send initial connection message
      const connectMessage = `data: ${JSON.stringify({ type: "connected", timestamp: new Date().toISOString() })}\n\n`;
      controller.enqueue(encoder.encode(connectMessage));

      // Setup heartbeat interval
      const heartbeatInterval = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(":ping\n\n"));
        } catch (error) {
          clearInterval(heartbeatInterval);
        }
      }, 15000);

      // Add this client to listeners
      const listener = (data: string) => {
        try {
          controller.enqueue(encoder.encode(data));
        } catch (error) {
          // Client disconnected, remove listener
          eventListeners.delete(listener);
        }
      };
      eventListeners.add(listener);

      // Send any queued events
      eventQueue.forEach((data) => {
        try {
          controller.enqueue(encoder.encode(data));
        } catch (error) {
          // Ignore errors for queued events
        }
      });
      eventQueue = []; // Clear queue after sending

      // Start global watcher if not already running
      if (!isWatching()) {
        const db = RelayDatabase.create();
        globalWatcher = watch({
          intervalMs: 5000, // Poll every 5 seconds
          db,
          onChange: (result) => {
            const eventData = JSON.stringify({
              type: "status_change",
              runtimeId: result.runtimeId,
              status: result.status,
              pid: result.pid,
              cpu: result.cpu,
              mem: result.mem,
              startedAt: result.startedAt?.toISOString(),
              timestamp: new Date().toISOString(),
            });
            broadcastEvent(eventData);
          },
        });
      }

      // Cleanup on client disconnect
      request.signal.addEventListener("abort", () => {
        clearInterval(heartbeatInterval);
        eventListeners.delete(listener);

        // If no more listeners, stop watching
        if (eventListeners.size === 0) {
          stopWatch();
          globalWatcher = null;
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
    },
  });
}
