import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3 } from "lucide-react"

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Analíticas</h1>
        <p className="text-muted-foreground mt-2">
          Métricas y estadísticas de tus campañas
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Próximamente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Las analíticas detalladas estarán disponibles pronto. Podrás ver métricas como tasas de apertura, clics, conversiones y más.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
