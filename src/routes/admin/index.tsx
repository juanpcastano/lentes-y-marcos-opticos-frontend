import { createFileRoute, Link } from "@tanstack/react-router"
import {
  Badge,
  Boxes,
  Images,
  MapPin,
  Plug,
  Presentation,
  ShoppingBag,
  Tags,
} from "lucide-react"
import { Button } from "#/components/ui/button"

export const Route = createFileRoute("/admin/")({ component: AdminDashboard })

const sections = [
  {
    title: "Catálogo",
    description: "Productos, taxonomías y contenido visual de la tienda.",
    items: [
      { to: "/admin/products", label: "Productos", icon: Boxes },
      { to: "/admin/categories", label: "Categorías", icon: Tags },
      { to: "/admin/brands", label: "Marcas", icon: Badge },
      { to: "/admin/gallery", label: "Galería", icon: Images },
      { to: "/admin/hero", label: "Hero", icon: Presentation },
      { to: "/admin/integracion", label: "Integración", icon: Plug },
    ],
  },
  {
    title: "Operación",
    description: "Pedidos, entregas y configuración de la operación diaria.",
    items: [
      { to: "/admin/orders", label: "Pedidos", icon: ShoppingBag },
      { to: "/admin/cities", label: "Ciudades", icon: MapPin },
    ],
  },
] as const

function AdminDashboard() {
  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-10">
        <p className="text-sm font-medium text-primary">
          Centro de operaciones
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Resumen</h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Gestiona el catálogo, los pedidos y la operación diaria de la tienda.
        </p>
      </header>

      <div className="flex flex-col gap-10">
        {sections.map((section) => (
          <section key={section.title}>
            <div className="mb-4">
              <h2 className="text-3xl font-semibold">{section.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {section.description}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {section.items.map((item) => (
                <Button
                  key={item.to}
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-24 justify-start px-6 text-2xl"
                >
                  <Link to={item.to}>
                    <item.icon className="size-8 pr-2" />
                    {item.label}
                  </Link>
                </Button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
