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

    const cities = await prisma.city.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json(cities)
  } catch (error) {
    console.error("Error al obtener ciudades:", error)
    return NextResponse.json(
      { error: "Error al obtener ciudades" },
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

    const { name, country } = await req.json()

    if (!name) {
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 }
      )
    }

    const existingCity = await prisma.city.findFirst({
      where: {
        name,
        userId: session.user.id
      }
    })

    if (existingCity) {
      return NextResponse.json(
        { error: "La ciudad ya existe" },
        { status: 400 }
      )
    }

    const city = await prisma.city.create({
      data: {
        name,
        country: country || null,
        userId: session.user.id,
      }
    })

    return NextResponse.json(city, { status: 201 })
  } catch (error) {
    console.error("Error al crear ciudad:", error)
    return NextResponse.json(
      { error: "Error al crear ciudad" },
      { status: 500 }
    )
  }
}
