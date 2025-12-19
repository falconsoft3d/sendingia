import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { populationName, populationCity, populationId } = await req.json()

    if (!populationName) {
      return NextResponse.json(
        { error: "Nombre de población es requerido" },
        { status: 400 }
      )
    }

    // Obtener configuración de Ollama
    const ollamaConfig = await prisma.ollamaConfig.findUnique({
      where: {
        userId: session.user.id
      }
    })

    if (!ollamaConfig) {
      return NextResponse.json(
        { error: "Configuración de Ollama no encontrada. Por favor configura Ollama primero." },
        { status: 400 }
      )
    }

    if (!ollamaConfig.model) {
      return NextResponse.json(
        { error: "No hay modelo configurado. Por favor selecciona un modelo en la configuración de Ollama." },
        { status: 400 }
      )
    }

    // Construir el prompt
    const basePrompt = ollamaConfig.prompt || "Proporciona información relevante sobre:"
    const locationInfo = populationCity 
      ? `En la población: ${populationName}, ${populationCity}`
      : `En la población: ${populationName}`
    const fullPrompt = `${basePrompt}\n\n${locationInfo}`

    console.log("Ejecutando Ollama con prompt:", fullPrompt)

    // Llamar a la API de Ollama
    const ollamaUrl = `http://${ollamaConfig.host}:${ollamaConfig.port}/api/generate`
    
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), ollamaConfig.timeout || 30000)
    
    try {
      const ollamaResponse = await fetch(ollamaUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: ollamaConfig.model,
          prompt: fullPrompt,
          stream: false,
          options: {
            temperature: 0.3, // Más determinístico y rápido
            num_predict: 500, // Limitar tokens de salida
            top_k: 40,
            top_p: 0.9,
          }
        }),
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)

      if (!ollamaResponse.ok) {
        const errorText = await ollamaResponse.text()
        console.error("Error de Ollama:", errorText)
        return NextResponse.json(
          { error: `Error al conectar con Ollama: ${ollamaResponse.statusText}` },
          { status: 500 }
        )
      }

      const ollamaData = await ollamaResponse.json()
      console.log("Respuesta de Ollama recibida")

      // Guardar log del prompt ejecutado
      await prisma.log.create({
        data: {
          title: `IA ejecutada en población: ${populationName}${populationCity ? `, ${populationCity}` : ''}`,
          description: `Prompt enviado:\n${fullPrompt}\n\nRespuesta recibida (primeros 500 caracteres):\n${(ollamaData.response || 'Sin respuesta').substring(0, 500)}...`,
          userId: session.user.id
        }
      })

      return NextResponse.json({
        success: true,
        result: ollamaData.response || "No se recibió respuesta del modelo",
        populationName,
        prompt: fullPrompt
      })
    } catch (fetchError: any) {
      clearTimeout(timeoutId)
      if (fetchError.name === 'AbortError') {
        return NextResponse.json(
          { error: "La solicitud tardó demasiado tiempo. El modelo puede estar muy ocupado o el prompt es muy complejo." },
          { status: 408 }
        )
      }
      throw fetchError
    }

  } catch (error) {
    console.error("Error running AI for population:", error)
    return NextResponse.json(
      { error: "Error al ejecutar IA" },
      { status: 500 }
    )
  }
}
