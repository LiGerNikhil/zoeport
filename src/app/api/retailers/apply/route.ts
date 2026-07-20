import { NextResponse } from "next/server"
import { connectToDatabase } from "@/lib/db/connect"
import { User } from "@/lib/db/models/user"
import { Retailer } from "@/lib/db/models/retailer"
import { RetailerCategory } from "@/lib/db/models/retailer-category"
import bcrypt from "bcryptjs"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const {
      fullName, email, password, phone,
      businessName, gstNumber, panNumber, businessType, category, yearsInBusiness, website,
      addressLine1, addressLine2, city, state, country, pincode,
      documents, selectedCategories,
    } = body

    if (!fullName || !email || !password || !businessName || !gstNumber || !panNumber || !businessType || !category || !addressLine1 || !city || !state || !pincode) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 })
    }

    await connectToDatabase()

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      name: fullName,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || "",
      role: "customer",
    })

    const retailer = await Retailer.create({
      user: user._id,
      status: "pending",
      businessName,
      gstNumber,
      panNumber,
      businessType,
      category,
      yearsInBusiness: Number(yearsInBusiness) || 0,
      website: website || "",
      addressLine1,
      addressLine2: addressLine2 || "",
      city,
      state,
      country: country || "India",
      pincode,
      documents: documents || {},
    })

    if (Array.isArray(selectedCategories) && selectedCategories.length > 0) {
      const categoryDocs = selectedCategories.map((categoryId: string) => ({
        retailer: retailer._id,
        category: categoryId,
        status: "pending" as const,
        requestedAt: new Date(),
      }))
      await RetailerCategory.insertMany(categoryDocs)
    }

    return NextResponse.json({
      success: true,
      message: "Application submitted successfully. We will review your application shortly.",
    })
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
  }
}
