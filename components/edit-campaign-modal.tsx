"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Send, Loader2 } from "lucide-react"

interface Campaign {
  id: string
  name: string
  subject: string
  content: string
  status: string
}

interface EditCampaignModalProps {
  campaign: Campaign
  onClose: () => void
  onSave: () => void
}

export function EditCampaignModal({ campaign, onClose, onSave }: EditCampaignModalProps) {
  const [formData, setFormData] = useState({
    name: campaign.name,
    subject: campaign.subject,
    content: campaign.content,
    status: campaign.status
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isSendingTest, setIsSendingTest] = useState(false)
  const [testEmail, setTestEmail] = useState("")
  const [showTestInput, setShowTestInput] = useState(false)
  const [error, setError] = useState("")
  const [testMessage, setTestMessage] = useState<{ type: "success" | "error", text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      const response = await fetch(`/api/campaigns/${campaign.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        onSave()
        onClose()
      } else {
        const data = await response.json()
        setError(data.error || "Error al actualizar campaña")
      }
    } catch (error) {
      setError("Error al actualizar campaña")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("¿Estás seguro de eliminar esta campaña?")) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/campaigns/${campaign.id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        onSave()
        onClose()
      } else {
        setError("Error al eliminar campaña")
      }
    } catch (error) {
      setError("Error al eliminar campaña")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendTest = async () => {
    if (!testEmail) {
      setTestMessage({ type: "error", text: "Ingresa un email para enviar la prueba" })
      return
    }

    setIsSendingTest(true)
    setTestMessage(null)

    try {
      const response = await fetch(`/api/campaigns/${campaign.id}/test`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          testEmail,
          name: formData.name,
          subject: formData.subject,
          content: formData.content
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setTestMessage({ type: "success", text: `Email de prueba enviado a ${testEmail}` })
        setTestEmail("")
        setShowTestInput(false)
        setTimeout(() => setTestMessage(null), 3000)
      } else {
        setTestMessage({ type: "error", text: data.error || "Error al enviar email de prueba" })
      }
    } catch (error) {
      setTestMessage({ type: "error", text: "Error al enviar email de prueba" })
    } finally {
      setIsSendingTest(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold">Editar Campaña</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={isLoading}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
              {error}
            </div>
          )}

          {testMessage && (
            <div className={`text-sm p-3 rounded-md ${
              testMessage.type === "success" 
                ? "bg-green-50 text-green-800 border border-green-200" 
                : "bg-red-50 text-red-800 border border-red-200"
            }`}>
              {testMessage.text}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="edit-name">Nombre de la campaña *</Label>
            <Input
              id="edit-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-subject">Asunto del email *</Label>
            <Input
              id="edit-subject"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-content">Contenido *</Label>
            <textarea
              id="edit-content"
              className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-status">Estado</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger id="edit-status" disabled={isLoading}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DRAFT">Borrador</SelectItem>
                <SelectItem value="SCHEDULED">Programada</SelectItem>
                <SelectItem value="SENDING">Enviando</SelectItem>
                <SelectItem value="SENT">Enviada</SelectItem>
                <SelectItem value="PAUSED">Pausada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Test Email Section */}
          <div className="border-t pt-4">
            <div className="space-y-2">
              <Label>Enviar email de prueba</Label>
              <p className="text-xs text-muted-foreground mb-2">
                Prueba cómo se verá el email antes de enviarlo a tus contactos
              </p>
              {!showTestInput ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowTestInput(true)}
                  disabled={isLoading || isSendingTest}
                >
                  <Send className="mr-2 h-4 w-4" />
                  Probar Campaña
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="tu@email.com"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    disabled={isSendingTest}
                  />
                  <Button
                    type="button"
                    onClick={handleSendTest}
                    disabled={isSendingTest || !testEmail}
                  >
                    {isSendingTest ? (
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
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setShowTestInput(false)
                      setTestEmail("")
                    }}
                    disabled={isSendingTest}
                  >
                    Cancelar
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Guardando..." : "Guardar Cambios"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isLoading}
              className="ml-auto"
            >
              Eliminar
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
