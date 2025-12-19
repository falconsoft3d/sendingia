import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      )
    }

    const { contactIds } = await request.json()

    if (!contactIds || !Array.isArray(contactIds) || contactIds.length === 0) {
      return NextResponse.json(
        { error: "IDs de contactos inválidos" },
        { status: 400 }
      )
    }

    // Eliminar múltiples contactos que pertenecen al usuario
    const result = await prisma.contact.deleteMany({
      where: {
        id: {
          in: contactIds
        },
        userId: session.user.id
      }
    })

    return NextResponse.json({ 
      success: true,
      deleted: result.count
    })
  } catch (error) {
    console.error("Error deleting contacts:", error)
    return NextResponse.json(
      { error: "Error al eliminar los contactos" },
      { status: 500 }
    )
  }
}
