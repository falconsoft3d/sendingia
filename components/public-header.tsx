import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Mail } from "lucide-react"

export function PublicHeader() {
  return (
    <header className="border-b bg-background">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center space-x-2">
          <Mail className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold">Sendingia</span>
        </Link>
        <nav className="hidden md:flex space-x-6">
          <Link href="/#features" className="text-muted-foreground hover:text-foreground">
            Características
          </Link>
          <Link href="/#pricing" className="text-muted-foreground hover:text-foreground">
            Precios
          </Link>
          <Link href="/#contact" className="text-muted-foreground hover:text-foreground">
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
  )
}
