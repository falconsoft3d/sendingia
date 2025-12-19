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

    const { text } = await req.json()

    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: "Texto es requerido" },
        { status: 400 }
      )
    }

    console.log("=== EXTRACCIÓN DE EMAILS INICIADA ===")
    console.log("Longitud del texto:", text.length, "caracteres")

    // Expresión regular para encontrar emails
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
    const foundEmails = text.match(emailRegex) || []
    
    console.log("Emails encontrados:", foundEmails.length)

    if (foundEmails.length === 0) {
      return NextResponse.json(
        { error: "No se encontraron emails en el texto" },
        { status: 400 }
      )
    }

    // Eliminar duplicados
    const uniqueEmails = [...new Set(foundEmails)]
    console.log("Emails únicos:", uniqueEmails.length)

    // Crear contactos
    const createdContacts = []
    const errors = []

    for (const email of uniqueEmails) {
      try {
        // Verificar si ya existe el contacto
        const existingContact = await prisma.contact.findFirst({
          where: {
            email: email,
            userId: session.user.id
          }
        })

        if (existingContact) {
          console.log("Contacto ya existe:", email)
          errors.push(`${email} ya existe`)
          continue
        }

        // Extraer información del email
        const emailParts = email.split('@')
        const domain = emailParts[1]
        const localPart = emailParts[0]
        
        // Nombre de la empresa desde el dominio (sin el TLD)
        const domainParts = domain.split('.')
        const companyName = domainParts[0].charAt(0).toUpperCase() + domainParts[0].slice(1)
        
        // Web desde el dominio
        const website = `www.${domain}`

        // Verificar si el sitio web está activo
        let isWebsiteActive = false
        try {
          console.log("Verificando sitio web:", website)
          const websiteCheck = await fetch(`http://${website}`, {
            method: 'HEAD',
            signal: AbortSignal.timeout(5000) // timeout de 5 segundos
          })
          isWebsiteActive = websiteCheck.ok || websiteCheck.status < 500
          console.log("Estado del sitio:", websiteCheck.status, isWebsiteActive ? "✓ Activo" : "✗ Inactivo")
        } catch (error) {
          // Intentar con https
          try {
            const websiteCheck = await fetch(`https://${website}`, {
              method: 'HEAD',
              signal: AbortSignal.timeout(5000)
            })
            isWebsiteActive = websiteCheck.ok || websiteCheck.status < 500
            console.log("Estado del sitio (https):", websiteCheck.status, isWebsiteActive ? "✓ Activo" : "✗ Inactivo")
          } catch (httpsError) {
            console.log("Sitio web no accesible:", website)
            isWebsiteActive = false
          }
        }

        // Solo crear el contacto si el sitio web está activo
        if (!isWebsiteActive) {
          console.log("Contacto NO creado (sitio inactivo):", email, "→", companyName)
          errors.push(`${email} - Sitio web inactivo o cerrado`)
          continue
        }

        // Crear el contacto
        const contact = await prisma.contact.create({
          data: {
            email: email,
            firstName: companyName,
            website: website,
            description: `Extraído automáticamente del texto`,
            userId: session.user.id
          }
        })

        createdContacts.push(contact)
        console.log("Contacto creado:", email, "→", companyName, "✓ Sitio activo")
      } catch (error: any) {
        console.error("Error creando contacto:", email, error)
        if (error.code === 'P2002') {
          errors.push(`${email} duplicado`)
        } else {
          errors.push(`${email}: ${error.message}`)
        }
      }
    }

    // Guardar log
    await prisma.log.create({
      data: {
        title: `Extracción de emails: ${createdContacts.length} contactos creados`,
        description: `Texto procesado (${text.length} caracteres)\nEmails encontrados: ${uniqueEmails.length}\nContactos creados: ${createdContacts.length}\nErrores: ${errors.length}\n\n${errors.length > 0 ? 'Errores:\n' + errors.join('\n') : ''}`,
        userId: session.user.id
      }
    })

    console.log("=== EXTRACCIÓN COMPLETADA ===")
    console.log("Contactos creados:", createdContacts.length)
    console.log("Errores:", errors.length)

    return NextResponse.json({
      success: true,
      contacts: createdContacts,
      errors,
      total: uniqueEmails.length,
      created: createdContacts.length
    })

  } catch (error) {
    console.error("Error extracting emails:", error)
    return NextResponse.json(
      { error: "Error al extraer información" },
      { status: 500 }
    )
  }
}
