import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText } from "lucide-react"

export default function TemplatesPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Plantillas</h1>
        <p className="text-muted-foreground mt-2">
          Crea y gestiona plantillas de email reutilizables
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Próximamente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Pronto podrás crear plantillas personalizadas para tus campañas de email.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
