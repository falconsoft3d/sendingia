"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Building2, Edit, Trash2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface City {
  id: string
  name: string
  country?: string
  createdAt: string
}

export default function CitiesPage() {
  const [cities, setCities] = useState<City[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showNewCity, setShowNewCity] = useState(false)
  const [editingCity, setEditingCity] = useState<City | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    country: ""
  })

  useEffect(() => {
    fetchCities()
  }, [])

  const fetchCities = async () => {
    try {
      const response = await fetch("/api/cities")
      const data = await response.json()
      setCities(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("Error fetching cities:", error)
      setCities([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = editingCity ? `/api/cities/${editingCity.id}` : "/api/cities"
      const method = editingCity ? "PUT" : "POST"
      
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setFormData({ name: "", country: "" })
        setShowNewCity(false)
        setEditingCity(null)
        fetchCities()
      } else {
        const data = await response.json()
        console.error("Error al guardar ciudad:", data)
        alert(data.error || "Error al guardar ciudad")
      }
    } catch (error) {
      console.error("Error saving city:", error)
      alert("Error al guardar ciudad")
    }
  }

  const handleEdit = (city: City) => {
    setEditingCity(city)
    setFormData({
      name: city.name,
      country: city.country || ""
    })
    setShowNewCity(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar esta ciudad?")) return

    try {
      const response = await fetch(`/api/cities/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        fetchCities()
      }
    } catch (error) {
      console.error("Error deleting city:", error)
    }
  }

  const handleCancel = () => {
    setShowNewCity(false)
    setEditingCity(null)
    setFormData({ name: "", country: "" })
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
            <Building2 className="h-6 w-6" />
            Gestión de Ciudades
          </h2>
          <p className="text-muted-foreground mt-1">
            Administra las ciudades disponibles en el sistema
          </p>
        </div>
        {!showNewCity && (
          <Button onClick={() => setShowNewCity(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Ciudad
          </Button>
        )}
      </div>

      {/* New/Edit City Form */}
      {showNewCity && (
        <Card>
          <CardHeader>
            <CardTitle>{editingCity ? "Editar Ciudad" : "Añadir Nueva Ciudad"}</CardTitle>
            <CardDescription>
              Completa los detalles de la ciudad
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre de la Ciudad *</Label>
                  <Input
                    id="name"
                    placeholder="Ej: Madrid"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">País</Label>
                  <Input
                    id="country"
                    placeholder="Ej: España"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">
                  {editingCity ? "Actualizar Ciudad" : "Añadir Ciudad"}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Cities List */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Ciudades</CardTitle>
          <CardDescription>
            {cities.length} ciudad{cities.length !== 1 ? 'es' : ''} registrada{cities.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {cities.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay ciudades</h3>
              <p className="text-muted-foreground mb-4">
                Añade tu primera ciudad para empezar
              </p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>País</TableHead>
                    <TableHead>Fecha de Creación</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cities.map((city) => (
                    <TableRow key={city.id}>
                      <TableCell className="font-medium">{city.name}</TableCell>
                      <TableCell>
                        {city.country || <span className="text-muted-foreground text-sm">-</span>}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(city.createdAt).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(city)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(city.id)}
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
