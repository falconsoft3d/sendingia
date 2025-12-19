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

    const { name, code } = await req.json()

    if (!name) {
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 }
      )
    }

    // Verificar que el país pertenece al usuario
    const existingCountry = await prisma.country.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!existingCountry) {
      return NextResponse.json(
        { error: "País no encontrado" },
        { status: 404 }
      )
    }

    const country = await prisma.country.update({
      where: { id: params.id },
      data: {
        name,
        code: code || null,
      }
    })

    return NextResponse.json(country)
  } catch (error) {
    console.error("Error al actualizar país:", error)
    return NextResponse.json(
      { error: "Error al actualizar país" },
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

    // Verificar que el país pertenece al usuario
    const existingCountry = await prisma.country.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!existingCountry) {
      return NextResponse.json(
        { error: "País no encontrado" },
        { status: 404 }
      )
    }

    await prisma.country.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: "País eliminado" })
  } catch (error) {
    console.error("Error al eliminar país:", error)
    return NextResponse.json(
      { error: "Error al eliminar país" },
      { status: 500 }
    )
  }
}
