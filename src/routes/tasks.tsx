import { createFileRoute, redirect } from "@tanstack/react-router";

// Task To-do List was removed (owner decision 2026-12-01). Keep the path so old
// bookmarks and notifications land on the dashboard instead of a 404.
export const Route = createFileRoute("/tasks")({
  beforeLoad: () => { throw redirect({ to: "/" }); },
});
