import { createFileRoute, redirect } from "@tanstack/react-router";

// Retired feature from the earlier prototype; EcoFin is news-only.
export const Route = createFileRoute("/knowledge/")({
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
