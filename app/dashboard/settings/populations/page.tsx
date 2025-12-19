"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Users2, Edit, Trash2, Sparkles } from "lucide-react"
import { toast } from "sonner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface Population {
  id: string
  name: string
  city?: string
  count?: string
  createdAt: string
}

export default function PopulationsPage() {
  const [populations, setPopulations] = useState<Population[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showNewPopulation, setShowNewPopulation] = useState(false)
  const [editingPopulation, setEditingPopulation] = useState<Population | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    city: "",
    count: ""
  })
  const [generatingAI, setGeneratingAI] = useState<string | null>(null)

  useEffect(() => {
    fetchPopulations()
  }, [])

  const fetchPopulations = async () => {
    try {
      const response = await fetch("/api/populations")
      const data = await response.json()
      setPopulations(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("Error fetching populations:", error)
      setPopulations([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = editingPopulation ? `/api/populations/${editingPopulation.id}` : "/api/populations"
      const method = editingPopulation ? "PUT" : "POST"
      
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setFormData({ name: "", city: "", count: "" })
        setShowNewPopulation(false)
        setEditingPopulation(null)
        fetchPopulations()
      }
    } catch (error) {
      console.error("Error saving population:", error)
    }
  }

  const handleEdit = (population: Population) => {
    setEditingPopulation(population)
    setFormData({
      name: population.name,
      city: population.city || "",
      count: population.count || ""
    })
    setShowNewPopulation(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar esta población?")) return

    try {
      const response = await fetch(`/api/populations/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        fetchPopulations()
      }
    } catch (error) {
      console.error("Error deleting population:", error)
    }
  }

  const handleCancel = () => {
    setShowNewPopulation(false)
    setEditingPopulation(null)
    setFormData({ name: "", city: "", count: "" })
  }

  const handleRunAI = async (population: Population) => {
    setGeneratingAI(population.id)
    
    const toastId = toast.loading("1/3 Enviando prompt...")

    try {
      toast.loading("2/3 Esperando respuesta de IA...", { id: toastId })
      
      const response = await fetch("/api/populations/run-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          populationName: population.name,
          populationCity: population.city,
          populationId: population.id
        }),
      })

      const data = await response.json()

      toast.loading("3/3 Guardando log...", { id: toastId })
      
      await new Promise(resolve => setTimeout(resolve, 500))

      if (response.ok) {
        toast.success(
          <div>
            <strong>IA ejecutada exitosamente</strong>
            <p className="text-sm mt-1 max-h-32 overflow-y-auto">{data.result?.substring(0, 200)}...</p>
          </div>,
          { id: toastId, duration: 5000 }
        )
      } else {
        toast.error(`Error: ${data.error || "No se pudo generar la respuesta"}`, { id: toastId })
      }
    } catch (error) {
      console.error("Error running AI:", error)
      toast.error("Error al conectar con el servicio de IA", { id: toastId })
    } finally {
      setGeneratingAI(null)
    }
  }

  if (isLoading) {
    return <div className="p-6">Cargando...</div>
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Users2 className="h-6 w-6" />
            Gestión de Poblaciones
          </h2>
          <p className="text-muted-foreground mt-1">
            Administra las poblaciones disponibles en el sistema
          </p>
        </div>
        {!showNewPopulation && (
          <Button onClick={() => setShowNewPopulation(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Población
          </Button>
        )}
      </div>

      {/* New/Edit Population Form */}
      {showNewPopulation && (
        <Card>
          <CardHeader>
            <CardTitle>{editingPopulation ? "Editar Población" : "Añadir Nueva Población"}</CardTitle>
            <CardDescription>
              Completa los detalles de la población
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre de la Población *</Label>
                  <Input
                    id="name"
                    placeholder="Ej: Centro Histórico"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">Ciudad</Label>
                  <Input
                    id="city"
                    placeholder="Ej: Madrid"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="count">Cantidad de Habitantes</Label>
                  <Input
                    id="count"
                    placeholder="Ej: 50000"
                    value={formData.count}
                    onChange={(e) => setFormData({ ...formData, count: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">
                  {editingPopulation ? "Actualizar Población" : "Añadir Población"}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Populations List */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Poblaciones</CardTitle>
          <CardDescription>
            {populations.length} población{populations.length !== 1 ? 'es' : ''} registrada{populations.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {populations.length === 0 ? (
            <div className="text-center py-12">
              <Users2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay poblaciones</h3>
              <p className="text-muted-foreground mb-4">
                Añade tu primera población para empezar
              </p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Ciudad</TableHead>
                    <TableHead>Habitantes</TableHead>
                    <TableHead>Fecha de Creación</TableHead>
                    <TableHead className="text-center">IA</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {populations.map((population) => (
                    <TableRow key={population.id}>
                      <TableCell className="font-medium">{population.name}</TableCell>
                      <TableCell>
                        {population.city || <span className="text-muted-foreground text-sm">-</span>}
                      </TableCell>
                      <TableCell>
                        {population.count ? (
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-primary/10 text-primary">
                            {Number(population.count).toLocaleString('es-ES')}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(population.createdAt).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRunAI(population)}
                          disabled={generatingAI === population.id}
                        >
                          {generatingAI === population.id ? (
                            <span className="animate-spin">⏳</span>
                          ) : (
                            <Sparkles className="h-4 w-4 text-purple-600" />
                          )}
                        </Button>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(population)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(population.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
