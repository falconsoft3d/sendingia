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

    const { name, country } = await req.json()

    if (!name) {
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 }
      )
    }

    const existingCity = await prisma.city.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!existingCity) {
      return NextResponse.json(
        { error: "Ciudad no encontrada" },
        { status: 404 }
      )
    }

    const city = await prisma.city.update({
      where: { id: params.id },
      data: {
        name,
        country: country || null,
      }
    })

    return NextResponse.json(city)
  } catch (error) {
    console.error("Error al actualizar ciudad:", error)
    return NextResponse.json(
      { error: "Error al actualizar ciudad" },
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

    const existingCity = await prisma.city.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!existingCity) {
      return NextResponse.json(
        { error: "Ciudad no encontrada" },
        { status: 404 }
      )
    }

    await prisma.city.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: "Ciudad eliminada" })
  } catch (error) {
    console.error("Error al eliminar ciudad:", error)
    return NextResponse.json(
      { error: "Error al eliminar ciudad" },
      { status: 500 }
    )
  }
}
