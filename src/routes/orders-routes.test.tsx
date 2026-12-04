// @vitest-environment jsdom
import { expect, it } from "vitest"
import { createMemoryHistory, createRouter } from "@tanstack/react-router"
import { routeTree } from "#/routeTree.gen"
import { queryClient } from "#/lib/query-client"

it("matches the orders index and detail routes", () => {
  const router = createRouter({
    routeTree,
    context: { queryClient },
    history: createMemoryHistory({ initialEntries: ["/"] }),
  })

  const indexMatches = router.getMatchedRoutes("/myaccount/orders")
  const detailMatches = router.getMatchedRoutes("/myaccount/orders/abc")
  const adminDetailMatches = router.getMatchedRoutes("/admin/orders/abc")

  expect(indexMatches.matchedRoutes.map((route) => route.id)).toContain(
    "/_main-layout/_authenticated/myaccount/orders/",
  )
  expect(detailMatches.matchedRoutes.map((route) => route.id)).toContain(
    "/_main-layout/_authenticated/myaccount/orders/$id",
  )
  expect(adminDetailMatches.matchedRoutes.map((route) => route.id)).toContain(
    "/admin/orders/$id",
  )
})
