import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const { email, firstName, lastName, city, country, website, tags, description, population } = await req.json()

    if (!email) {
      return NextResponse.json(
        { error: "El email es requerido" },
        { status: 400 }
      )
    }

    // Verificar que el contacto pertenece al usuario
    const existingContact = await prisma.contact.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!existingContact) {
      return NextResponse.json(
        { error: "Contacto no encontrado" },
        { status: 404 }
      )
    }

    const contact = await prisma.contact.update({
      where: { id: params.id },
      data: {
        email,
        firstName,
        lastName,
        city,
        country,
        website,
        description,
        population,
        tags: tags || [],
      }
    })

    return NextResponse.json(contact)
  } catch (error) {
    console.error("Error al actualizar contacto:", error)
    return NextResponse.json(
      { error: "Error al actualizar contacto" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Verificar que el contacto pertenece al usuario
    const existingContact = await prisma.contact.findFirst({
      where: {
        id: params.id,
        userId: session.user.id
      }
    })

    if (!existingContact) {
      return NextResponse.json(
        { error: "Contacto no encontrado" },
        { status: 404 }
      )
    }

    await prisma.contact.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error al eliminar contacto:", error)
    return NextResponse.json(
      { error: "Error al eliminar contacto" },
      { status: 500 }
    )
  }
}
