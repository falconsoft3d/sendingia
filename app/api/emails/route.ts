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

    const emails = await prisma.email.findMany({
      where: {
        campaign: {
          userId: session.user.id
        }
      },
      include: {
        campaign: {
          select: {
            id: true,
            name: true,
            subject: true
          }
        },
        contact: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: {
        sentAt: 'desc'
      }
    })

    return NextResponse.json(emails)
  } catch (error) {
    console.error("Error fetching emails:", error)
    return NextResponse.json(
      { error: "Error al obtener los emails" },
      { status: 500 }
    )
  }
}
