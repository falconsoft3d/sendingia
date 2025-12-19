"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Globe, Edit, Trash2, Sparkles, Loader2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

interface Country {
  id: string
  name: string
  code?: string
  createdAt: string
}

export default function CountriesPage() {
  const [countries, setCountries] = useState<Country[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showNewCountry, setShowNewCountry] = useState(false)
  const [editingCountry, setEditingCountry] = useState<Country | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    code: ""
  })
  const [generatingCities, setGeneratingCities] = useState<string | null>(null)
  const [generateMessage, setGenerateMessage] = useState<{ type: "success" | "error", text: string } | null>(null)

  useEffect(() => {
    fetchCountries()
  }, [])

  const fetchCountries = async () => {
    try {
      const response = await fetch("/api/countries")
      const data = await response.json()
      setCountries(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("Error fetching countries:", error)
      setCountries([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = editingCountry ? `/api/countries/${editingCountry.id}` : "/api/countries"
      const method = editingCountry ? "PUT" : "POST"
      
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setFormData({ name: "", code: "" })
        setShowNewCountry(false)
        setEditingCountry(null)
        fetchCountries()
      }
    } catch (error) {
      console.error("Error saving country:", error)
    }
  }

  const handleEdit = (country: Country) => {
    setEditingCountry(country)
    setFormData({
      name: country.name,
      code: country.code || ""
    })
    setShowNewCountry(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este país?")) return

    try {
      const response = await fetch(`/api/countries/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        fetchCountries()
      }
    } catch (error) {
      console.error("Error deleting country:", error)
    }
  }

  const handleCancel = () => {
    setShowNewCountry(false)
    setEditingCountry(null)
    setFormData({ name: "", code: "" })
  }

  const handleGenerateCities = async (countryId: string, countryName: string) => {
    setGeneratingCities(countryId)
    setGenerateMessage(null)
    
    try {
      const response = await fetch("/api/countries/generate-cities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ countryId, countryName }),
      })

      const data = await response.json()

      if (response.ok) {
        setGenerateMessage({ 
          type: "success", 
          text: `Se generaron ${data.citiesCount} ciudades y ${data.populationsCount} poblaciones para ${countryName}` 
        })
        setTimeout(() => setGenerateMessage(null), 5000)
      } else {
        setGenerateMessage({ 
          type: "error", 
          text: data.error || "Error al generar ciudades" 
        })
        setTimeout(() => setGenerateMessage(null), 5000)
      }
    } catch (error) {
      console.error("Error generating cities:", error)
      setGenerateMessage({ 
        type: "error", 
        text: "Error al generar ciudades" 
      })
      setTimeout(() => setGenerateMessage(null), 5000)
    } finally {
      setGeneratingCities(null)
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
            <Globe className="h-6 w-6" />
            Gestión de Países
          </h2>
          <p className="text-muted-foreground mt-1">
            Administra los países disponibles en el sistema
          </p>
        </div>
        {!showNewCountry && (
          <Button onClick={() => setShowNewCountry(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo País
          </Button>
        )}
      </div>

      {/* New/Edit Country Form */}
      {showNewCountry && (
        <Card>
          <CardHeader>
            <CardTitle>{editingCountry ? "Editar País" : "Añadir Nuevo País"}</CardTitle>
            <CardDescription>
              Completa los detalles del país
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre del País *</Label>
                  <Input
                    id="name"
                    placeholder="Ej: España"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">Código (ISO)</Label>
                  <Input
                    id="code"
                    placeholder="Ej: ES"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    maxLength={3}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">
                  {editingCountry ? "Actualizar País" : "Añadir País"}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Countries List */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Países</CardTitle>
          <CardDescription>
            {countries.length} país{countries.length !== 1 ? 'es' : ''} registrado{countries.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {generateMessage && (
            <div className={`mb-4 p-3 rounded-md text-sm ${
              generateMessage.type === "success" 
                ? "bg-green-50 text-green-800 border border-green-200" 
                : "bg-red-50 text-red-800 border border-red-200"
            }`}>
              {generateMessage.text}
            </div>
          )}
          {countries.length === 0 ? (
            <div className="text-center py-12">
              <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay países</h3>
              <p className="text-muted-foreground mb-4">
                Añade tu primer país para empezar
              </p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Código</TableHead>
                    <TableHead>Fecha de Creación</TableHead>
                    <TableHead>IA</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {countries.map((country) => (
                    <TableRow key={country.id}>
                      <TableCell className="font-medium">{country.name}</TableCell>
                      <TableCell>
                        {country.code ? (
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-primary/10 text-primary">
                            {country.code}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(country.createdAt).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleGenerateCities(country.id, country.name)}
                          disabled={generatingCities === country.id}
                        >
                          {generatingCities === country.id ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-4 w-4" />
                            </>
                          )}
                        </Button>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(country)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(country.id)}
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
