import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import cloudinary from "cloudinary"

function getSignature() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    return null
  }

  cloudinary.v2.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  })

  const timestamp = Math.round(Date.now() / 1000)
  const signature = cloudinary.v2.utils.api_sign_request(
    { timestamp, folder: "zoeport" },
    apiSecret,
  )

  return { timestamp, signature, apiKey, cloudName }
}

export async function GET(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const config = getSignature()
  if (!config) {
    return NextResponse.json(
      { error: "Cloudinary not configured. Set CLOUDINARY_API_SECRET env var." },
      { status: 500 },
    )
  }

  return NextResponse.json(config)
}
