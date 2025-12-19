"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Cpu, CheckCircle, XCircle, Loader2, Play } from "lucide-react"
import { toast } from "sonner"

interface OllamaConfig {
  host: string
  port: number
  model: string | null
  prompt: string | null
  timeout: number
}

interface OllamaModel {
  name: string
  size?: number
  modified_at?: string
}

export default function OllamaPage() {
  const [config, setConfig] = useState<OllamaConfig>({
    host: "localhost",
    port: 11434,
    model: null,
    prompt: null,
    timeout: 30000
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; models?: OllamaModel[] } | null>(null)
  const [saveMessage, setSaveMessage] = useState<string>("")
  const [availableModels, setAvailableModels] = useState<OllamaModel[]>([])
  const [isTestingPrompt, setIsTestingPrompt] = useState(false)
  const [testPromptInput, setTestPromptInput] = useState("")

  useEffect(() => {
    fetchConfig()
  }, [])

  const fetchConfig = async () => {
    try {
      const response = await fetch("/api/ollama/config")
      const data = await response.json()
      if (data.host && data.port) {
        setConfig({
          host: data.host,
          port: data.port,
          model: data.model || null,
          prompt: data.prompt || null,
          timeout: data.timeout || 30000
        })
      }
    } catch (error) {
      console.error("Error fetching config:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    setSaveMessage("")
    
    try {
      const response = await fetch("/api/ollama/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(config),
      })

      if (response.ok) {
        setSaveMessage("Configuración guardada exitosamente")
        setTimeout(() => setSaveMessage(""), 3000)
      } else {
        const data = await response.json()
        setSaveMessage(data.error || "Error al guardar configuración")
      }
    } catch (error) {
      console.error("Error saving config:", error)
      setSaveMessage("Error al guardar configuración")
    } finally {
      setIsSaving(false)
    }
  }

  const handleTest = async () => {
    setIsTesting(true)
    setTestResult(null)
    
    try {
      const response = await fetch("/api/ollama/test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(config),
      })

      const data = await response.json()
      setTestResult(data)
      
      if (data.success && data.models) {
        setAvailableModels(data.models)
        // Si no hay modelo seleccionado y hay modelos disponibles, seleccionar el primero
        if (!config.model && data.models.length > 0) {
          setConfig({ ...config, model: data.models[0].name })
        }
      }
    } catch (error) {
      console.error("Error testing connection:", error)
      setTestResult({
        success: false,
        message: "Error al probar la conexión"
      })
    } finally {
      setIsTesting(false)
    }
  }

  const handleTestPrompt = async () => {
    if (!config.model) {
      toast.error("Primero selecciona un modelo")
      return
    }

    if (!config.prompt) {
      toast.error("Primero ingresa un prompt")
      return
    }

    setIsTestingPrompt(true)
    const toastId = toast.loading("Probando prompt con Ollama...")

    try {
      // Si hay texto en el campo de prueba, usar solo ese, si no, usar el prompt base
      const fullPrompt = testPromptInput || config.prompt

      const response = await fetch("/api/ollama/test-prompt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          host: config.host,
          port: config.port,
          model: config.model,
          prompt: fullPrompt,
          timeout: config.timeout
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success(
          <div>
            <strong>Prompt ejecutado exitosamente</strong>
            <p className="text-sm mt-1 max-h-32 overflow-y-auto">{data.result?.substring(0, 300)}...</p>
          </div>,
          { id: toastId, duration: 10000 }
        )
      } else {
        toast.error(data.error || "Error al ejecutar el prompt", { id: toastId })
      }
    } catch (error) {
      console.error("Error testing prompt:", error)
      toast.error("Error al probar el prompt", { id: toastId })
    } finally {
      setIsTestingPrompt(false)
    }
  }

  if (isLoading) {
    return <div className="p-6">Cargando...</div>
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Cpu className="h-6 w-6" />
          Configuración de Ollama
        </h2>
        <p className="text-muted-foreground mt-1">
          Configura la conexión con tu servidor Ollama local
        </p>
      </div>

      {/* Configuration Form */}
      <Card>
        <CardHeader>
          <CardTitle>Conexión Ollama</CardTitle>
          <CardDescription>
            Ingresa el host y puerto de tu servidor Ollama
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="host">Host</Label>
              <Input
                id="host"
                placeholder="localhost"
                value={config.host}
                onChange={(e) => setConfig({ ...config, host: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Usa &quot;localhost&quot; o &quot;127.0.0.1&quot; para servidor local
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="port">Puerto</Label>
              <Input
                id="port"
                type="number"
                placeholder="11434"
                value={config.port}
                onChange={(e) => setConfig({ ...config, port: parseInt(e.target.value) || 11434 })}
              />
              <p className="text-xs text-muted-foreground">
                Puerto por defecto: 11434
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="timeout">Tiempo de espera (ms)</Label>
            <Input
              id="timeout"
              type="number"
              placeholder="30000"
              value={config.timeout}
              onChange={(e) => setConfig({ ...config, timeout: parseInt(e.target.value) || 30000 })}
            />
            <p className="text-xs text-muted-foreground">
              Tiempo máximo de espera para respuestas (30000ms = 30 segundos)
            </p>
          </div>

          {availableModels.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="model">Modelo a utilizar</Label>
              <Select value={config.model} onValueChange={(value) => setConfig({ ...config, model: value })}>
                <SelectTrigger id="model">
                  <SelectValue placeholder="Selecciona un modelo" />
                </SelectTrigger>
                <SelectContent>
                  {availableModels.map((model) => (
                    <SelectItem key={model.name} value={model.name}>
                      {model.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Selecciona el modelo que se utilizará para las operaciones
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="prompt">Prompt por defecto</Label>
            <textarea
              id="prompt"
              className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Ej: Eres un asistente que ayuda a generar contenido para campañas de email marketing..."
              value={config.prompt || ""}
              onChange={(e) => setConfig({ ...config, prompt: e.target.value || null })}
            />
            <p className="text-xs text-muted-foreground">
              Prompt que se utilizará por defecto en las operaciones de IA
            </p>
          </div>

          {config.prompt && config.model && (
            <div className="space-y-2 border-t pt-4">
              <Label htmlFor="test-prompt-input">Probar Prompt (opcional)</Label>
              <Input
                id="test-prompt-input"
                placeholder="Ej: En la población: Centro, Madrid"
                value={testPromptInput}
                onChange={(e) => setTestPromptInput(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mb-2">
                Ingresa un texto adicional para probar cómo responde el prompt
              </p>
              <Button 
                variant="secondary" 
                onClick={handleTestPrompt} 
                disabled={isTestingPrompt}
                className="w-full"
              >
                {isTestingPrompt ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Probando Prompt...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Probar Prompt
                  </>
                )}
              </Button>
            </div>
          )}

          {saveMessage && (
            <div className={`p-3 rounded-md text-sm ${
              saveMessage.includes("exitosamente") 
                ? "bg-green-50 text-green-800 border border-green-200" 
                : "bg-red-50 text-red-800 border border-red-200"
            }`}>
              {saveMessage}
            </div>
          )}

          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar Configuración"
              )}
            </Button>
            <Button variant="outline" onClick={handleTest} disabled={isTesting}>
              {isTesting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Probando...
                </>
              ) : (
                "Probar Conexión"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Test Result */}
      {testResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {testResult.success ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Conexión Exitosa
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  Error de Conexión
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className={testResult.success ? "text-green-700" : "text-red-700"}>
              {testResult.message}
            </p>
            {testResult.success && testResult.models && testResult.models.length > 0 && (
              <div className="mt-4">
                <h4 className="font-semibold mb-2">Modelos disponibles ({testResult.models.length}):</h4>
                <ul className="list-disc list-inside space-y-1">
                  {testResult.models.map((model: OllamaModel, index: number) => (
                    <li key={index} className="text-sm text-muted-foreground">
                      {model.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Información</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            <strong>¿Qué es Ollama?</strong> Ollama es un servidor local que ejecuta modelos de lenguaje (LLMs) como Llama, Mistral, etc.
          </p>
          <p>
            <strong>Instalación:</strong> Descarga Ollama desde{" "}
            <a href="https://ollama.ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              ollama.ai
            </a>
          </p>
          <p>
            <strong>URL de conexión:</strong> http://{config.host}:{config.port}
          </p>
          {config.model && (
            <p>
              <strong>Modelo configurado:</strong> {config.model}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
