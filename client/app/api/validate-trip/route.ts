import { NextResponse } from "next/server"

export async function POST(req: Request) {
    try {
        const { prompt } = await req.json()

        // This is a simple logic-based extraction for the hackathon.
        // In reality, this would be a prompt to an LLM like: "Extract trip attributes from this text..."

        const text = prompt.toLowerCase()

        const attributes: Record<string, string | number | null> = {
            start_location: null,
            end_location: null,
            days: null,
            people: null,
        }

        // 1. Detect location (Mock simple extraction)
        const commonCities = ["mumbai", "delhi", "goa", "shimla", "manali", "agra", "jaipur", "bangalore", "pune", "hyderabad", "chennai"]
        const words = text.split(/\s+/)
        const foundCities = commonCities.filter(city => text.includes(city))

        // Logical guessing for demo
        if (foundCities.length >= 2) {
            attributes.start_location = foundCities[0]
            attributes.end_location = foundCities[foundCities.length - 1]
        } else if (foundCities.length === 1) {
            attributes.end_location = foundCities[0]
        }

        // 2. Detect days
        const daysMatch = text.match(/(\d+)\s*day/) || text.match(/for\s*(\d+)\s*day/)
        if (daysMatch) attributes.days = parseInt(daysMatch[1])

        // 3. Detect people
        const peopleMatch = text.match(/for\s*(\d+)\s*people/) || text.match(/for\s*(\d+)/) || text.match(/(\d+)\s*traveller/)
        if (peopleMatch) attributes.people = parseInt(peopleMatch[1])
        if (text.includes("couple")) attributes.people = 2
        if (text.includes("solo")) attributes.people = 1

        // Check if any required are missing
        const missing = []
        if (!attributes.start_location) missing.push("start location")
        if (!attributes.end_location) missing.push("end location")
        if (!attributes.days) missing.push("number of days")
        if (!attributes.people) missing.push("number of people")

        if (missing.length > 0) {
            // Generate a friendly follow-up question
            const question = `Great idea! To finish your itinerary, could you tell me your ${missing.join(", ")}?`
            return NextResponse.json({
                status: "incomplete",
                missing_attributes: missing,
                extracted: attributes,
                follow_up_question: question
            })
        }

        return NextResponse.json({
            status: "complete",
            extracted: attributes
        })
    } catch (error) {
        return NextResponse.json({ error: "Validation failed" }, { status: 500 })
    }
}
