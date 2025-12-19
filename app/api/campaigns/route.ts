import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const campaigns = await prisma.campaign.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        emails: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(campaigns)
  } catch (error) {
    console.error("Error al obtener campañas:", error)
    return NextResponse.json(
      { error: "Error al obtener campañas" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { name, subject, content } = await req.json()

    if (!name || !subject || !content) {
      return NextResponse.json(
        { error: "Nombre, asunto y contenido son requeridos" },
        { status: 400 }
      )
    }

    const campaign = await prisma.campaign.create({
      data: {
        name,
        subject,
        content,
        userId: session.user.id,
      }
    })

    return NextResponse.json(campaign, { status: 201 })
  } catch (error) {
    console.error("Error al crear campaña:", error)
    return NextResponse.json(
      { error: "Error al crear campaña" },
      { status: 500 }
    )
  }
}
