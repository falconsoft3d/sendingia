import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { sendEmail } from "@/lib/email"

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const campaignId = params.id

    // Verificar que la campaña pertenece al usuario
    const campaign = await prisma.campaign.findFirst({
      where: {
        id: campaignId,
        userId: session.user.id
      }
    })

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaña no encontrada" },
        { status: 404 }
      )
    }

    // Solo permitir enviar campañas en estado DRAFT
    if (campaign.status !== "DRAFT") {
      return NextResponse.json(
        { error: "Esta campaña ya fue enviada" },
        { status: 400 }
      )
    }

    // Obtener todos los contactos suscritos del usuario
    const contacts = await prisma.contact.findMany({
      where: {
        userId: session.user.id,
        status: "SUBSCRIBED"
      }
    })

    if (contacts.length === 0) {
      return NextResponse.json(
        { error: "No hay contactos suscritos para enviar" },
        { status: 400 }
      )
    }

    console.log(`=== ENVIANDO CAMPAÑA: ${campaign.name} ===`)
    console.log(`Total contactos: ${contacts.length}`)

    // Actualizar estado de la campaña a SENDING
    await prisma.campaign.update({
      where: { id: campaignId },
      data: { status: "SENDING" }
    })

    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    let successCount = 0
    let errorCount = 0

    // Enviar email a cada contacto
    for (const contact of contacts) {
      try {
        // Crear el registro del email primero
        const emailRecord = await prisma.email.create({
          data: {
            sentAt: new Date(),
            campaignId: campaign.id,
            contactId: contact.id
          }
        })

        // Generar tracking pixel único para este email
        const trackingUrl = `${baseUrl}/api/track/${emailRecord.id}`
        const trackingPixel = `<img src="${trackingUrl}" width="1" height="1" style="display:none;" alt="" />`

        // Enviar el email
        await sendEmail({
          to: contact.email,
          subject: campaign.subject,
          html: `${campaign.content.replace(/\n/g, '<br>')}${trackingPixel}`
        })

        successCount++
        console.log(`✓ Email enviado a: ${contact.email}`)
      } catch (error) {
        errorCount++
        console.error(`✗ Error enviando a ${contact.email}:`, error)
        // Si falla el envío, eliminar el registro
        try {
          await prisma.email.deleteMany({
            where: {
              contactId: contact.id,
              campaignId: campaign.id
            }
          })
        } catch (deleteError) {
          console.error("Error eliminando registro:", deleteError)
        }
      }
    }

    // Actualizar la campaña a SENT
    await prisma.campaign.update({
      where: { id: campaignId },
      data: {
        status: "SENT",
        sentAt: new Date()
      }
    })

    console.log(`=== CAMPAÑA COMPLETADA ===`)
    console.log(`Exitosos: ${successCount}`)
    console.log(`Errores: ${errorCount}`)

    return NextResponse.json({
      success: true,
      sent: successCount,
      errors: errorCount,
      total: contacts.length
    })

  } catch (error) {
    console.error("Error sending campaign:", error)
    return NextResponse.json(
      { error: "Error al enviar la campaña" },
      { status: 500 }
    )
  }
}
