import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const contacts = await prisma.contact.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        _count: {
          select: {
            emails: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(contacts)
  } catch (error) {
    console.error("Error al obtener contactos:", error)
    return NextResponse.json(
      { error: "Error al obtener contactos" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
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

    const existingContact = await prisma.contact.findFirst({
      where: {
        email,
        userId: session.user.id
      }
    })

    if (existingContact) {
      return NextResponse.json(
        { error: "El contacto ya existe" },
        { status: 400 }
      )
    }

    const contact = await prisma.contact.create({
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
        userId: session.user.id,
      }
    })

    return NextResponse.json(contact, { status: 201 })
  } catch (error) {
    console.error("Error al crear contacto:", error)
    return NextResponse.json(
      { error: "Error al crear contacto" },
      { status: 500 }
    )
  }
}
