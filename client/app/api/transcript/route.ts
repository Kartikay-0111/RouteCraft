import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { transcript } = body

    if (!transcript) {
      return NextResponse.json(
        { error: "Transcript is required" },
        { status: 400 }
      )
    }

    console.log("Transcript received:")
    console.log(transcript)

    return NextResponse.json({
      message: "Transcript received successfully",
      transcript,
    })

  } catch (error) {
    console.error("API Error:", error)
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}