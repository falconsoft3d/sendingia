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

    const populations = await prisma.population.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json(populations)
  } catch (error) {
    console.error("Error al obtener poblaciones:", error)
    return NextResponse.json(
      { error: "Error al obtener poblaciones" },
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

    const { name, city, count } = await req.json()

    if (!name) {
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 }
      )
    }

    const existingPopulation = await prisma.population.findFirst({
      where: {
        name,
        userId: session.user.id
      }
    })

    if (existingPopulation) {
      return NextResponse.json(
        { error: "La población ya existe" },
        { status: 400 }
      )
    }

    const population = await prisma.population.create({
      data: {
        name,
        city: city || null,
        count: count || null,
        userId: session.user.id,
      }
    })

    return NextResponse.json(population, { status: 201 })
  } catch (error) {
    console.error("Error al crear población:", error)
    return NextResponse.json(
      { error: "Error al crear población" },
      { status: 500 }
    )
  }
}
