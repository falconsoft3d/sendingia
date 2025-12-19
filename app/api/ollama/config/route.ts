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

    let config = await prisma.ollamaConfig.findUnique({
      where: {
        userId: session.user.id
      }
    })

    // Si no existe, crear una con valores por defecto
    if (!config) {
      config = await prisma.ollamaConfig.create({
        data: {
          host: "localhost",
          port: 11434,
          model: null,
          prompt: null,
          timeout: 30000,
          userId: session.user.id,
        }
      })
    }

    return NextResponse.json(config)
  } catch (error) {
    console.error("Error al obtener configuración de Ollama:", error)
    return NextResponse.json(
      { error: "Error al obtener configuración de Ollama" },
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

    const { host, port, model, prompt, timeout } = await req.json()

    if (!host || !port) {
      return NextResponse.json(
        { error: "Host y puerto son requeridos" },
        { status: 400 }
      )
    }

    // Buscar si ya existe una configuración
    const existingConfig = await prisma.ollamaConfig.findUnique({
      where: {
        userId: session.user.id
      }
    })

    let config
    if (existingConfig) {
      // Actualizar
      config = await prisma.ollamaConfig.update({
        where: {
          userId: session.user.id
        },
        data: {
          host,
          port: parseInt(port),
          model: model || null,
          prompt: prompt || null,
          timeout: parseInt(timeout) || 30000,
        }
      })
    } else {
      // Crear
      config = await prisma.ollamaConfig.create({
        data: {
          host,
          port: parseInt(port),
          model: model || null,
          prompt: prompt || null,
          timeout: parseInt(timeout) || 30000,
          userId: session.user.id,
        }
      })
    }

    return NextResponse.json(config)
  } catch (error) {
    console.error("Error al guardar configuración de Ollama:", error)
    return NextResponse.json(
      { error: "Error al guardar configuración de Ollama" },
      { status: 500 }
    )
  }
}
