import Link from "next/link"
import { Mail } from "lucide-react"

export function PublicFooter() {
  return (
    <footer className="border-t py-12 bg-background">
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
              <li><Link href="/#features" className="hover:text-foreground">Características</Link></li>
              <li><Link href="/#pricing" className="hover:text-foreground">Precios</Link></li>
              <li><Link href="/login" className="hover:text-foreground">Iniciar Sesión</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Empresa</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/#about" className="hover:text-foreground">Sobre Nosotros</Link></li>
              <li><Link href="/#contact" className="hover:text-foreground">Contacto</Link></li>
              <li><Link href="/#blog" className="hover:text-foreground">Blog</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/#privacy" className="hover:text-foreground">Privacidad</Link></li>
              <li><Link href="/#terms" className="hover:text-foreground">Términos</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>© 2025 Sendingia. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  )
}
