import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { name, subject, content, status } = await req.json()

    if (!name || !subject || !content) {
      return NextResponse.json(
        { error: "Nombre, asunto y contenido son requeridos" },
        { status: 400 }
      )
    }

    // Verificar que la campaña pertenece al usuario
    const existingCampaign = await prisma.campaign.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!existingCampaign) {
      return NextResponse.json(
        { error: "Campaña no encontrada" },
        { status: 404 }
      )
    }

    const campaign = await prisma.campaign.update({
      where: { id: params.id },
      data: {
        name,
        subject,
        content,
        status: status || existingCampaign.status,
      }
    })

    return NextResponse.json(campaign)
  } catch (error) {
    console.error("Error al actualizar campaña:", error)
    return NextResponse.json(
      { error: "Error al actualizar campaña" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Verificar que la campaña pertenece al usuario
    const existingCampaign = await prisma.campaign.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!existingCampaign) {
      return NextResponse.json(
        { error: "Campaña no encontrada" },
        { status: 404 }
      )
    }

    await prisma.campaign.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: "Campaña eliminada" })
  } catch (error) {
    console.error("Error al eliminar campaña:", error)
    return NextResponse.json(
      { error: "Error al eliminar campaña" },
      { status: 500 }
    )
  }
}
