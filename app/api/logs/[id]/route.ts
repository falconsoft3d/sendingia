import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Verificar que el log pertenece al usuario
    const log = await prisma.log.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!log) {
      return NextResponse.json(
        { error: "Log no encontrado" },
        { status: 404 }
      )
    }

    await prisma.log.delete({
      where: {
        id: params.id
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting log:", error)
    return NextResponse.json(
      { error: "Error al eliminar log" },
      { status: 500 }
    )
  }
}
