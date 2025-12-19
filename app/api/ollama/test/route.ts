import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { host, port } = await req.json()

    if (!host || !port) {
      return NextResponse.json(
        { error: "Host y puerto son requeridos" },
        { status: 400 }
      )
    }

    // Intentar conectar con Ollama
    try {
      const ollamaUrl = `http://${host}:${port}/api/tags`
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 segundos timeout

      const response = await fetch(ollamaUrl, {
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (response.ok) {
        const data = await response.json()
        return NextResponse.json({ 
          success: true, 
          message: "Conexión exitosa con Ollama",
          models: data.models || []
        })
      } else {
        return NextResponse.json({ 
          success: false, 
          message: `Error al conectar: ${response.status} ${response.statusText}` 
        })
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        return NextResponse.json({ 
          success: false, 
          message: "Timeout: No se pudo conectar con Ollama en el tiempo esperado" 
        })
      }
      return NextResponse.json({ 
        success: false, 
        message: `Error de conexión: ${error.message}` 
      })
    }
  } catch (error) {
    console.error("Error al probar conexión con Ollama:", error)
    return NextResponse.json(
      { error: "Error al probar conexión con Ollama" },
      { status: 500 }
    )
  }
}
