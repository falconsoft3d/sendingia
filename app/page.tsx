import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Mail, BarChart3, Users, Zap, ArrowRight, CheckCircle2 } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Mail className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">Sendingia</span>
          </div>
          <nav className="hidden md:flex space-x-6">
            <Link href="#features" className="text-muted-foreground hover:text-foreground">
              Características
            </Link>
            <Link href="#pricing" className="text-muted-foreground hover:text-foreground">
              Precios
            </Link>
            <Link href="#contact" className="text-muted-foreground hover:text-foreground">
              Contacto
            </Link>
          </nav>
          <div className="flex items-center space-x-4">
            <Link href="/login">
              <Button variant="ghost">Iniciar Sesión</Button>
            </Link>
            <Link href="/register">
              <Button>Empezar Gratis</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Email Marketing
            <span className="block text-primary">Simple y Poderoso</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Crea, envía y analiza campañas de email marketing profesionales. 
            Llega a tu audiencia de manera efectiva.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto">
                Crear Cuenta Gratis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Ver Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Todo lo que necesitas para tener éxito
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-background p-6 rounded-lg shadow-sm">
              <Mail className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Campañas Ilimitadas</h3>
              <p className="text-muted-foreground">
                Crea y envía campañas de email sin límites.
              </p>
            </div>
            <div className="bg-background p-6 rounded-lg shadow-sm">
              <Users className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Gestión de Contactos</h3>
              <p className="text-muted-foreground">
                Organiza y segmenta tu audiencia fácilmente.
              </p>
            </div>
            <div className="bg-background p-6 rounded-lg shadow-sm">
              <BarChart3 className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Análisis Detallados</h3>
              <p className="text-muted-foreground">
                Métricas en tiempo real de tus campañas.
              </p>
            </div>
            <div className="bg-background p-6 rounded-lg shadow-sm">
              <Zap className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Automatización</h3>
              <p className="text-muted-foreground">
                Programa tus emails para envío automático.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                ¿Por qué elegir Sendingia?
              </h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-1">Fácil de usar</h4>
                    <p className="text-muted-foreground">
                      Interfaz intuitiva sin curva de aprendizaje
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-1">Entrega garantizada</h4>
                    <p className="text-muted-foreground">
                      Alta tasa de entregabilidad en las bandejas de entrada
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-1">Soporte 24/7</h4>
                    <p className="text-muted-foreground">
                      Estamos aquí para ayudarte cuando lo necesites
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-primary/20 to-primary/5 p-12 rounded-lg">
              <div className="text-center">
                <p className="text-6xl font-bold text-primary mb-2">99.9%</p>
                <p className="text-xl font-semibold mb-4">Tasa de Entrega</p>
                <p className="text-muted-foreground">
                  Nuestros emails llegan a su destino
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            ¿Listo para empezar?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Únete a miles de empresas que confían en Sendingia
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary">
              Crear Cuenta Gratis
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Mail className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold">Sendingia</span>
              </div>
              <p className="text-sm text-muted-foreground">
                La plataforma de email marketing más simple y efectiva.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Producto</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#features">Características</Link></li>
                <li><Link href="#pricing">Precios</Link></li>
                <li><Link href="/login">Iniciar Sesión</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Empresa</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#about">Sobre Nosotros</Link></li>
                <li><Link href="#contact">Contacto</Link></li>
                <li><Link href="#blog">Blog</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#privacy">Privacidad</Link></li>
                <li><Link href="#terms">Términos</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>© 2025 Sendingia. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
