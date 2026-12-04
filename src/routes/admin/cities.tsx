import { createFileRoute } from "@tanstack/react-router"
import { AdminCitiesPage } from "#/components/admin/admin-cities-page"

export const Route = createFileRoute("/admin/cities")({
  component: AdminCitiesPage,
})
