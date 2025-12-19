import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail, Users, BarChart3, TrendingUp } from "lucide-react"

async function getDashboardData(userId: string) {
  const [campaignsCount, contactsCount, totalEmails] = await Promise.all([
    prisma.campaign.count({
      where: { userId }
    }),
    prisma.contact.count({
      where: { userId, status: "SUBSCRIBED" }
    }),
    prisma.email.count({
      where: {
        campaign: {
          userId
        }
      }
    })
  ])

  const openedEmails = await prisma.email.count({
    where: {
      campaign: {
        userId
      },
      opened: true
    }
  })

  const openRate = totalEmails > 0 ? ((openedEmails / totalEmails) * 100).toFixed(1) : "0"

  return {
    campaignsCount,
    contactsCount,
    totalEmails,
    openRate
  }
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    return null
  }

  const data = await getDashboardData(session.user.id)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Bienvenido de vuelta, {session.user.name || session.user.email}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Campañas
            </CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.campaignsCount}</div>
            <p className="text-xs text-muted-foreground">
              Campañas creadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Contactos Activos
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.contactsCount}</div>
            <p className="text-xs text-muted-foreground">
              Suscriptores
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Emails Enviados
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalEmails}</div>
            <p className="text-xs text-muted-foreground">
              En total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Tasa de Apertura
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.openRate}%</div>
            <p className="text-xs text-muted-foreground">
              De emails abiertos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Primeros Pasos</CardTitle>
            <CardDescription>
              Completa estos pasos para empezar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start space-x-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                1
              </div>
              <div className="flex-1">
                <h4 className="font-medium">Añade contactos</h4>
                <p className="text-sm text-muted-foreground">
                  Importa o añade manualmente tus suscriptores
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                2
              </div>
              <div className="flex-1">
                <h4 className="font-medium">Crea una campaña</h4>
                <p className="text-sm text-muted-foreground">
                  Diseña tu primer email marketing
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                3
              </div>
              <div className="flex-1">
                <h4 className="font-medium">Envía tu campaña</h4>
                <p className="text-sm text-muted-foreground">
                  Programa o envía inmediatamente
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recursos</CardTitle>
            <CardDescription>
              Aprende más sobre email marketing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium">📚 Guía de inicio rápido</h4>
              <p className="text-sm text-muted-foreground">
                Todo lo que necesitas saber para empezar
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">✨ Mejores prácticas</h4>
              <p className="text-sm text-muted-foreground">
                Consejos para mejorar tus tasas de apertura
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">🎨 Plantillas de ejemplo</h4>
              <p className="text-sm text-muted-foreground">
                Inspírate con nuestras plantillas
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
