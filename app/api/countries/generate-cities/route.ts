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

    const { countryId, countryName } = await req.json()

    if (!countryId || !countryName) {
      return NextResponse.json(
        { error: "Country ID y nombre son requeridos" },
        { status: 400 }
      )
    }

    // Obtener configuración de Ollama
    const ollamaConfig = await prisma.ollamaConfig.findUnique({
      where: { userId: session.user.id }
    })

    if (!ollamaConfig) {
      return NextResponse.json(
        { error: "Configuración de Ollama no encontrada. Por favor configura Ollama en Configuración." },
        { status: 400 }
      )
    }

    const { host, port, model } = ollamaConfig

    if (!model) {
      return NextResponse.json(
        { error: "No se ha seleccionado un modelo de Ollama. Por favor selecciona un modelo en Configuración." },
        { status: 400 }
      )
    }

    // Preparar el prompt para Ollama
    const prompt = `Lista las 20 ciudades más importantes de ${countryName} con su población actual en este formato JSON:
{"cities":[{"name":"Madrid","population":3223000},{"name":"Barcelona","population":1620000}]}

Responde solo con el objeto JSON, sin explicaciones adicionales.`

    // Llamar a Ollama
    const ollamaUrl = `http://${host}:${port}/api/generate`
    const ollamaResponse = await fetch(ollamaUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.3
        }
      }),
    })

    if (!ollamaResponse.ok) {
      throw new Error("Error al conectar con Ollama")
    }

    const ollamaData = await ollamaResponse.json()
    let citiesData

    try {
      // Parsear la respuesta de Ollama
      let responseText = ollamaData.response
      
      console.log("Respuesta original de Ollama:", responseText)

      // Intentar encontrar JSON en la respuesta
      // Buscar el primer { y el último }
      const firstBrace = responseText.indexOf('{')
      const lastBrace = responseText.lastIndexOf('}')
      
      if (firstBrace !== -1 && lastBrace !== -1) {
        responseText = responseText.substring(firstBrace, lastBrace + 1)
      }

      // Limpiar caracteres problemáticos
      responseText = responseText.trim()
      
      console.log("JSON extraído:", responseText)

      citiesData = JSON.parse(responseText)
    } catch (parseError) {
      console.error("Error parsing Ollama response:", parseError)
      console.error("Respuesta completa:", ollamaData.response)
      return NextResponse.json(
        { 
          error: "Error al procesar la respuesta de Ollama. El modelo no respondió en el formato correcto.",
          details: ollamaData.response?.substring(0, 500)
        },
        { status: 500 }
      )
    }

    if (!citiesData.cities || !Array.isArray(citiesData.cities)) {
      return NextResponse.json(
        { error: "Formato de respuesta inválido de Ollama" },
        { status: 500 }
      )
    }

    // Guardar ciudades y poblaciones en la base de datos
    let citiesCount = 0
    let populationsCount = 0

    for (const cityData of citiesData.cities) {
      try {
        // Crear la ciudad
        const city = await prisma.city.create({
          data: {
            name: cityData.name,
            country: countryName,
            userId: session.user.id
          }
        })
        citiesCount++

        // Crear la población asociada
        if (cityData.population) {
          await prisma.population.create({
            data: {
              name: `Población de ${cityData.name}`,
              city: cityData.name,
              count: cityData.population,
              userId: session.user.id
            }
          })
          populationsCount++
        }
      } catch (error: any) {
        // Si hay error de unicidad, continuar con la siguiente ciudad
        if (error.code === 'P2002') {
          console.log(`Ciudad ${cityData.name} ya existe, saltando...`)
          continue
        }
        throw error
      }
    }

    return NextResponse.json({
      success: true,
      citiesCount,
      populationsCount,
      message: `Se generaron ${citiesCount} ciudades y ${populationsCount} poblaciones`
    })

  } catch (error) {
    console.error("Error generating cities:", error)
    return NextResponse.json(
      { error: "Error al generar ciudades y poblaciones" },
      { status: 500 }
    )
  }
}
