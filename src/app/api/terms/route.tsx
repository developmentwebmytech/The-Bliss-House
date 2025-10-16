// import { NextResponse } from "next/server"
// import { connectDB } from "@/lib/mongodb"
// import Terms from "@/lib/models/Terms" // your mongoose model

// // ========== GET ==========
// export async function GET() {
//   try {
//     await connectDB()
//     const terms = await Terms.findOne().sort({ createdAt: -1 }) // latest terms
//     return NextResponse.json(terms)
//   } catch (error) {
//     console.error("Error fetching terms:", error)
//     return NextResponse.json({ error: "Failed to fetch terms" }, { status: 500 })
//   }
// }

// // ========== POST ==========
// export async function POST(req: Request) {
//   try {
//     await connectDB()
//     const body = await req.json()

//     // Example: { title: "Terms", sections: [{ id, title, content, icon }] }
//     const { title, sections } = body

//     if (!sections || !Array.isArray(sections)) {
//       return NextResponse.json({ error: "Sections are required" }, { status: 400 })
//     }

//     // either update existing or create new
//     let terms = await Terms.findOne()
//     if (terms) {
//       terms.title = title || terms.title
//       terms.sections = sections
//       terms.lastUpdated = new Date()
//       await terms.save()
//     } else {
//       terms = await Terms.create({
//         title: title || "Terms and Conditions",
//         sections,
//         lastUpdated: new Date(),
//       })
//     }

//     return NextResponse.json({ message: "Terms updated successfully", terms })
//   } catch (error) {
//     console.error("Error saving terms:", error)
//     return NextResponse.json({ error: "Failed to save terms" }, { status: 500 })
//   }
// }
