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

    const { name, city, count } = await req.json()

    if (!name) {
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 }
      )
    }

    const existingPopulation = await prisma.population.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!existingPopulation) {
      return NextResponse.json(
        { error: "Población no encontrada" },
        { status: 404 }
      )
    }

    const population = await prisma.population.update({
      where: { id: params.id },
      data: {
        name,
        city: city || null,
        count: count || null,
      }
    })

    return NextResponse.json(population)
  } catch (error) {
    console.error("Error al actualizar población:", error)
    return NextResponse.json(
      { error: "Error al actualizar población" },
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

    const existingPopulation = await prisma.population.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!existingPopulation) {
      return NextResponse.json(
        { error: "Población no encontrada" },
        { status: 404 }
      )
    }

    await prisma.population.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: "Población eliminada" })
  } catch (error) {
    console.error("Error al eliminar población:", error)
    return NextResponse.json(
      { error: "Error al eliminar población" },
      { status: 500 }
    )
  }
}
