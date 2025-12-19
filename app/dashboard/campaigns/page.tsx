"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Mail, Calendar, FileText, Edit, Send, Loader2 } from "lucide-react"
import { EditCampaignModal } from "@/components/edit-campaign-modal"

interface Campaign {
  id: string
  name: string
  subject: string
  content: string
  status: string
  createdAt: string
  _count?: {
    emails: number
  }
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showNewCampaign, setShowNewCampaign] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null)
  const [sendingCampaignId, setSendingCampaignId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    content: ""
  })

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const response = await fetch("/api/campaigns")
      const data = await response.json()
      setCampaigns(data)
    } catch (error) {
      console.error("Error fetching campaigns:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch("/api/campaigns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setFormData({ name: "", subject: "", content: "" })
        setShowNewCampaign(false)
        fetchCampaigns()
      }
    } catch (error) {
      console.error("Error creating campaign:", error)
    }
  }

  const handleSendCampaign = async (campaignId: string) => {
    if (!confirm("¿Estás seguro de que deseas enviar esta campaña a todos los contactos suscritos?")) {
      return
    }

    setSendingCampaignId(campaignId)
    try {
      const response = await fetch(`/api/campaigns/${campaignId}/send`, {
        method: "POST",
      })

      if (response.ok) {
        const result = await response.json()
        alert(`Campaña enviada exitosamente a ${result.sent} contactos`)
        fetchCampaigns()
      } else {
        const error = await response.json()
        alert(`Error: ${error.error}`)
      }
    } catch (error) {
      console.error("Error sending campaign:", error)
      alert("Error al enviar la campaña")
    } finally {
      setSendingCampaignId(null)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "DRAFT":
        return "bg-gray-100 text-gray-800"
      case "SENT":
        return "bg-green-100 text-green-800"
      case "SENDING":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      DRAFT: "Borrador",
      SENT: "Enviada",
      SENDING: "Enviando",
      SCHEDULED: "Programada",
      PAUSED: "Pausada"
    }
    return statusMap[status] || status
  }

  if (isLoading) {
    return <div>Cargando...</div>
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Campañas</h1>
          <p className="text-muted-foreground mt-2">
            Gestiona tus campañas de email marketing
          </p>
        </div>
        <Button onClick={() => setShowNewCampaign(!showNewCampaign)}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Campaña
        </Button>
      </div>

      {/* New Campaign Form */}
      {showNewCampaign && (
        <Card>
          <CardHeader>
            <CardTitle>Crear Nueva Campaña</CardTitle>
            <CardDescription>
              Completa los detalles de tu campaña
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre de la campaña</Label>
                <Input
                  id="name"
                  placeholder="Ej: Newsletter Mensual"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Asunto del email</Label>
                <Input
                  id="subject"
                  placeholder="Ej: Novedades de este mes"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Contenido</Label>
                <textarea
                  id="content"
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Contenido del email..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit">Crear Campaña</Button>
                <Button type="button" variant="outline" onClick={() => setShowNewCampaign(false)}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Campaigns List */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {campaigns.map((campaign) => (
          <Card key={campaign.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <Mail className="h-8 w-8 text-primary" />
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(campaign.status)}`}>
                  {getStatusText(campaign.status)}
                </span>
              </div>
              <CardTitle className="mt-4">{campaign.name}</CardTitle>
              <CardDescription>{campaign.subject}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex items-center text-muted-foreground">
                  <Calendar className="mr-2 h-4 w-4" />
                  {new Date(campaign.createdAt).toLocaleDateString('es-ES')}
                </div>
                <div className="flex items-center text-muted-foreground">
                  <FileText className="mr-2 h-4 w-4" />
                  {campaign._count?.emails || 0} emails enviados
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setEditingCampaign(campaign)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </Button>
                {campaign.status === "DRAFT" && (
                  <Button 
                    className="flex-1" 
                    onClick={() => handleSendCampaign(campaign.id)}
                    disabled={sendingCampaignId === campaign.id}
                  >
                    {sendingCampaignId === campaign.id ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Enviar
                      </>
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {campaigns.length === 0 && !showNewCampaign && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Mail className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No hay campañas</h3>
            <p className="text-muted-foreground mb-4">
              Crea tu primera campaña para empezar
            </p>
            <Button onClick={() => setShowNewCampaign(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Crear Campaña
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Edit Campaign Modal */}
      {editingCampaign && (
        <EditCampaignModal
          campaign={editingCampaign}
          onClose={() => setEditingCampaign(null)}
          onSave={() => {
            fetchCampaigns()
            setEditingCampaign(null)
          }}
        />
      )}
    </div>
  )
}
