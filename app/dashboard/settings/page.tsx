"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Settings, Globe, Building2, Users2, Cpu, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("countries")

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Configuración</h1>
        <p className="text-muted-foreground mt-2">
          Administra la configuración de tu cuenta
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Menu */}
        <Card className="md:w-64 h-fit">
          <CardContent className="p-4">
            <nav className="space-y-2">
              <Button
                variant={activeTab === "countries" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setActiveTab("countries")}
              >
                <Globe className="mr-2 h-4 w-4" />
                Países
              </Button>
              <Button
                variant={activeTab === "cities" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setActiveTab("cities")}
              >
                <Building2 className="mr-2 h-4 w-4" />
                Ciudades
              </Button>
              <Button
                variant={activeTab === "populations" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setActiveTab("populations")}
              >
                <Users2 className="mr-2 h-4 w-4" />
                Poblaciones
              </Button>
              <Button
                variant={activeTab === "ollama" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setActiveTab("ollama")}
              >
                <Cpu className="mr-2 h-4 w-4" />
                Ollama
              </Button>
              <Button
                variant={activeTab === "users" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setActiveTab("users")}
              >
                <UserPlus className="mr-2 h-4 w-4" />
                Usuarios
              </Button>
              <Button
                variant={activeTab === "general" ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setActiveTab("general")}
              >
                <Settings className="mr-2 h-4 w-4" />
                General
              </Button>
            </nav>
          </CardContent>
        </Card>

        {/* Content Area */}
        <div className="flex-1">
          {activeTab === "countries" && (
            <iframe
              src="/dashboard/settings/countries"
              className="w-full h-[calc(100vh-200px)] border-0"
              title="Países"
            />
          )}
          
          {activeTab === "cities" && (
            <iframe
              src="/dashboard/settings/cities"
              className="w-full h-[calc(100vh-200px)] border-0"
              title="Ciudades"
            />
          )}
          
          {activeTab === "populations" && (
            <iframe
              src="/dashboard/settings/populations"
              className="w-full h-[calc(100vh-200px)] border-0"
              title="Poblaciones"
            />
          )}
          
          {activeTab === "ollama" && (
            <iframe
              src="/dashboard/settings/ollama"
              className="w-full h-[calc(100vh-200px)] border-0"
              title="Configuración Ollama"
            />
          )}
          
          {activeTab === "users" && (
            <iframe
              src="/dashboard/settings/users"
              className="w-full h-[calc(100vh-200px)] border-0"
              title="Gestión de Usuarios"
            />
          )}
          
          {activeTab === "general" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Configuración General
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Configuración de perfil, preferencias de email, integraciones y más estarán disponibles pronto.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
