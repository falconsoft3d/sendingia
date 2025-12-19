import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Pixel de tracking transparente 1x1
const TRACKING_PIXEL = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
)

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const emailId = params.id
    console.log("=== TRACKING PIXEL REQUEST ===")
    console.log("Email ID:", emailId)
    console.log("Request URL:", request.url)
    console.log("User-Agent:", request.headers.get('user-agent'))

    // Buscar el email primero
    const email = await prisma.email.findUnique({
      where: { id: emailId }
    })

    if (!email) {
      console.error("Email no encontrado:", emailId)
      return new NextResponse(TRACKING_PIXEL, {
        headers: { 'Content-Type': 'image/gif' }
      })
    }

    console.log("Email encontrado - Ya abierto:", email.opened)

    // Actualizar el registro del email como abierto solo si no lo está
    if (!email.opened) {
      await prisma.email.update({
        where: { id: emailId },
        data: {
          opened: true,
          openedAt: new Date()
        }
      })
      console.log("✓ Email marcado como ABIERTO:", emailId, "at", new Date().toISOString())
    } else {
      console.log("Email ya estaba marcado como abierto desde:", email.openedAt)
    }

    // Devolver el pixel de tracking transparente
    return new NextResponse(TRACKING_PIXEL, {
      headers: {
        'Content-Type': 'image/gif',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    })
  } catch (error) {
    console.error("ERROR tracking email open:", error)
    // Incluso si hay error, devolver el pixel para no romper el email
    return new NextResponse(TRACKING_PIXEL, {
      headers: {
        'Content-Type': 'image/gif'
      }
    })
  }
}
