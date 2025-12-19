import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { sendEmail } from "@/lib/email"

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { testEmail, name, subject, content } = await req.json()

    if (!testEmail) {
      return NextResponse.json(
        { error: "Email de prueba es requerido" },
        { status: 400 }
      )
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(testEmail)) {
      return NextResponse.json(
        { error: "Formato de email inválido" },
        { status: 400 }
      )
    }

    // Verificar que la campaña pertenece al usuario
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaña no encontrada" },
        { status: 404 }
      )
    }

    // Enviar email real usando nodemailer
    try {
      await sendEmail({
        to: testEmail,
        subject: subject || campaign.subject,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Email de Prueba: ${name || campaign.name}</h2>
            <div style="margin: 20px 0; padding: 20px; background-color: #f5f5f5; border-radius: 5px;">
              ${(content || campaign.content).replace(/\n/g, '<br>')}
            </div>
            <p style="color: #666; font-size: 12px; margin-top: 30px;">
              Este es un email de prueba enviado desde tu campaña "${name || campaign.name}".
            </p>
          </div>
        `
      })
    } catch (emailError) {
      console.error("Error al enviar email:", emailError)
      return NextResponse.json(
        { error: "Error al enviar el email. Verifica tu configuración SMTP." },
        { status: 500 }
      )
    }

    // Buscar o crear un contacto temporal para el email de prueba
    let contact = await prisma.contact.findFirst({
      where: {
        email: testEmail,
        userId: session.user.id
      }
    })

    // Si no existe el contacto, crearlo automáticamente desde el email de prueba
    if (!contact) {
      const emailParts = testEmail.split('@')
      const emailName = emailParts[0]
      
      contact = await prisma.contact.create({
        data: {
          email: testEmail,
          firstName: emailName,
          lastName: "(Email de prueba)",
          description: `Contacto creado automáticamente desde email de prueba de la campaña: ${name || campaign.name}`,
          userId: session.user.id
        }
      })
    }

    // Registrar el envío de prueba
    const emailRecord = await prisma.email.create({
      data: {
        sentAt: new Date(),
        campaignId: campaign.id,
        contactId: contact.id
      }
    })

    // Ahora enviar el email con el pixel de tracking
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const trackingUrl = `${baseUrl}/api/track/${emailRecord.id}`
    const trackingPixel = `<img src="${trackingUrl}" width="1" height="1" style="display:none;" alt="" />`
    
    console.log("=== ENVIANDO EMAIL DE PRUEBA ===")
    console.log("Email Record ID:", emailRecord.id)
    console.log("Tracking URL:", trackingUrl)
    console.log("Base URL:", baseUrl)
    
    try {
      await sendEmail({
        to: testEmail,
        subject: subject || campaign.subject,
        html: `${(content || campaign.content).replace(/\n/g, '<br>')}${trackingPixel}`
      })
      console.log("✓ Email enviado exitosamente con tracking pixel")
    } catch (emailError) {
      console.error("Error al enviar email:", emailError)
      // Si falla el envío, eliminar el registro
      await prisma.email.delete({ where: { id: emailRecord.id } })
      return NextResponse.json(
        { error: "Error al enviar el email. Verifica tu configuración SMTP." },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `Email de prueba enviado a ${testEmail}`,
      details: {
        to: testEmail,
        subject: subject || campaign.subject,
        preview: (content || campaign.content).substring(0, 100) + "..."
      }
    })

  } catch (error) {
    console.error("Error sending test email:", error)
    return NextResponse.json(
      { error: "Error al enviar email de prueba" },
      { status: 500 }
    )
  }
}
