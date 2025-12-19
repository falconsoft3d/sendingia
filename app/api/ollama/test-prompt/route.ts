import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const { host, port, model, prompt, timeout } = await req.json()

    console.log("=== PRUEBA DE PROMPT INICIADA ===")
    console.log("Host:", host)
    console.log("Puerto:", port)
    console.log("Modelo:", model)
    console.log("Timeout:", timeout, "ms")
    console.log("Prompt enviado:", prompt)

    if (!host || !port || !model || !prompt) {
      console.log("❌ Faltan parámetros requeridos")
      return NextResponse.json(
        { error: "Host, puerto, modelo y prompt son requeridos" },
        { status: 400 }
      )
    }

    const ollamaUrl = `http://${host}:${port}/api/generate`
    console.log("URL de Ollama:", ollamaUrl)
    
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeout || 30000)
    
    console.log("⏳ Enviando solicitud a Ollama...")
    
    try {
      const requestBody = {
        model,
        prompt,
        stream: false,
        options: {
          temperature: 0.3,
          num_predict: 500,
          top_k: 40,
          top_p: 0.9,
        }
      }
      console.log("Body de la solicitud:", JSON.stringify(requestBody, null, 2))
      
      const ollamaResponse = await fetch(ollamaUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      })
      
      clearTimeout(timeoutId)
      console.log("✅ Respuesta recibida de Ollama, status:", ollamaResponse.status)

      if (!ollamaResponse.ok) {
        const errorText = await ollamaResponse.text()
        console.error("❌ Error de Ollama:", errorText)
        return NextResponse.json(
          { error: `Error al conectar con Ollama: ${ollamaResponse.statusText}` },
          { status: 500 }
        )
      }

      const ollamaData = await ollamaResponse.json()
      console.log("📦 Datos recibidos de Ollama:")
      console.log("- Longitud de respuesta:", ollamaData.response?.length || 0, "caracteres")
      console.log("- Respuesta completa:", ollamaData.response)
      console.log("=== FIN DE PRUEBA DE PROMPT ===")

      return NextResponse.json({
        success: true,
        result: ollamaData.response || "No se recibió respuesta del modelo",
        prompt
      })
    } catch (fetchError: any) {
      clearTimeout(timeoutId)
      console.error("❌ Error en fetch:", fetchError.message)
      if (fetchError.name === 'AbortError') {
        console.log("⏱️ Timeout alcanzado (30 segundos)")
        return NextResponse.json(
          { error: "La solicitud tardó demasiado tiempo (30s). El modelo puede estar ocupado." },
          { status: 408 }
        )
      }
      throw fetchError
    }
  } catch (error) {
    console.error("❌ Error general testing prompt:", error)
    return NextResponse.json(
      { error: "Error al probar el prompt" },
      { status: 500 }
    )
  }
}
