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

    const logs = await prisma.log.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(logs)
  } catch (error) {
    console.error("Error fetching logs:", error)
    return NextResponse.json(
      { error: "Error al obtener logs" },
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

    const { title, description } = await req.json()

    if (!title) {
      return NextResponse.json(
        { error: "Título es requerido" },
        { status: 400 }
      )
    }

    const log = await prisma.log.create({
      data: {
        title,
        description: description || null,
        userId: session.user.id
      }
    })

    return NextResponse.json(log)
  } catch (error) {
    console.error("Error creating log:", error)
    return NextResponse.json(
      { error: "Error al crear log" },
      { status: 500 }
    )
  }
}
