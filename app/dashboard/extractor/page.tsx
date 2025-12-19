"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Search, Loader2 } from "lucide-react"
import { toast } from "sonner"

export default function ExtractorPage() {
  const [text, setText] = useState("")
  const [isExtracting, setIsExtracting] = useState(false)

  const handleExtract = async () => {
    if (!text.trim()) {
      toast.error("Ingresa un texto con información de empresas")
      return
    }

    setIsExtracting(true)
    const toastId = toast.loading("1/3 Enviando texto a IA...")

    try {
      toast.loading("2/3 Extrayendo emails y nombres...", { id: toastId })

      const response = await fetch("/api/extractor/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      })

      const data = await response.json()

      toast.loading("3/3 Creando contactos...", { id: toastId })

      await new Promise(resolve => setTimeout(resolve, 500))

      if (response.ok) {
        const count = data.contacts?.length || 0
        toast.success(
          <div>
            <strong>¡Extracción completada!</strong>
            <p className="text-sm mt-1">{count} contacto{count !== 1 ? 's' : ''} creado{count !== 1 ? 's' : ''} exitosamente</p>
          </div>,
          { id: toastId, duration: 5000 }
        )
        setText("")
      } else {
        toast.error(data.error || "Error al extraer información", { id: toastId })
      }
    } catch (error) {
      console.error("Error extracting:", error)
      toast.error("Error al procesar la solicitud", { id: toastId })
    } finally {
      setIsExtracting(false)
    }
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Search className="h-6 w-6" />
          Extractor de Email
        </h2>
        <p className="text-muted-foreground mt-1">
          Extrae emails y nombres de empresas usando IA
        </p>
      </div>

      {/* Main Card */}
      <Card>
        <CardHeader>
          <CardTitle>Pegar Texto con Información de Empresas</CardTitle>
          <CardDescription>
            La IA extraerá automáticamente los emails y nombres de empresas para crear contactos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="text">Texto de empresas *</Label>
            <textarea
              id="text"
              className="flex min-h-[300px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Ej:&#10;&#10;Constructora ABC&#10;Email: contacto@abc.com&#10;Web: www.abc.com&#10;&#10;Empresa XYZ S.L.&#10;info@xyz.es&#10;Teléfono: 123456789"
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={isExtracting}
            />
            <p className="text-xs text-muted-foreground">
              Pega un texto con información de empresas. La IA buscará emails y nombres automáticamente.
            </p>
          </div>

          <Button 
            onClick={handleExtract} 
            disabled={isExtracting || !text.trim()}
            className="w-full"
          >
            {isExtracting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Extrayendo información...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Extraer Emails y Crear Contactos
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>¿Cómo funciona?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            1. <strong>Pega el texto</strong> con información de empresas que contenga emails
          </p>
          <p>
            2. <strong>Busca automáticamente</strong> todos los emails usando el símbolo @
          </p>
          <p>
            3. <strong>Extrae información</strong> del email (nombre de empresa del dominio, web)
          </p>
          <p>
            4. <strong>Crea contactos</strong> directamente en tu lista con la información extraída
          </p>
          <p className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
            <strong>Ejemplo:</strong> Del email "info@empresa.com" se extrae:
            <br />• Nombre: Empresa
            <br />• Web: www.empresa.com
            <br />• Email: info@empresa.com
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
