"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Mail, MailOpen, Clock, CheckCircle, XCircle } from "lucide-react"

interface EmailSent {
  id: string
  sentAt: string
  opened: boolean
  openedAt: string | null
  campaign: {
    id: string
    name: string
    subject: string
  }
  contact: {
    id: string
    email: string
    firstName: string | null
    lastName: string | null
  }
}

export default function EnviosPage() {
  const [emails, setEmails] = useState<EmailSent[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchEmails()
  }, [])

  const fetchEmails = async () => {
    try {
      const response = await fetch("/api/emails")
      const data = await response.json()
      setEmails(data)
    } catch (error) {
      console.error("Error fetching emails:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const stats = {
    total: emails.length,
    opened: emails.filter(e => e.opened).length,
    unopened: emails.filter(e => !e.opened).length,
    openRate: emails.length > 0 ? Math.round((emails.filter(e => e.opened).length / emails.length) * 100) : 0
  }

  if (isLoading) {
    return <div>Cargando...</div>
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Envíos</h1>
        <p className="text-muted-foreground mt-2">
          Seguimiento de emails enviados
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Enviados
            </CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Abiertos
            </CardTitle>
            <MailOpen className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.opened}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Sin Abrir
            </CardTitle>
            <Mail className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.unopened}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Tasa de Apertura
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.openRate}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de envíos */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Envíos</CardTitle>
        </CardHeader>
        <CardContent>
          {emails.length === 0 ? (
            <div className="text-center py-12">
              <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No hay envíos</h3>
              <p className="text-muted-foreground">
                Los emails enviados aparecerán aquí
              </p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaña</TableHead>
                    <TableHead>Destinatario</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Fecha de Envío</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Fecha de Apertura</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {emails.map((email) => (
                    <TableRow key={email.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{email.campaign.name}</span>
                          <span className="text-xs text-muted-foreground">{email.campaign.subject}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {email.contact.firstName || email.contact.lastName
                          ? `${email.contact.firstName || ''} ${email.contact.lastName || ''}`.trim()
                          : '-'}
                      </TableCell>
                      <TableCell>{email.contact.email}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(email.sentAt).toLocaleString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {email.opened ? (
                            <>
                              <MailOpen className="h-4 w-4 text-green-600" />
                              <span className="text-xs text-green-600 font-medium">Abierto</span>
                            </>
                          ) : (
                            <>
                              <Mail className="h-4 w-4 text-gray-400" />
                              <span className="text-xs text-muted-foreground">Sin abrir</span>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {email.openedAt
                          ? new Date(email.openedAt).toLocaleString('es-ES', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                          : '-'}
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
