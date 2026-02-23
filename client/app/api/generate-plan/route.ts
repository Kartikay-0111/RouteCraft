import { NextResponse } from "next/server"

// Mock API — always returns the hardcoded Mumbai → Delhi trip JSON
// In production, this would call an AI service with the user's prompt

const MOCK_TRIP_JSON = {
    trip_summary: {
        from: "Mumbai",
        to: "Delhi",
        travel_dates: "Oct 1 - Oct 5, 2026",
        duration_nights: 4,
        travellers: 2,
        estimated_cost_breakdown: {
            flights_inr: 12254,
            hotel_inr: 28352,
            transfers_inr: 2061,
            food_inr: 20000,
            sightseeing_inr: 500,
            total_inr: 99167,
        },
    },
    itinerary: [
        {
            day: 1,
            date: "2026-10-01",
            theme: "Arrival Day",
            events: [
                {
                    time_start: "09:00",
                    time_end: "11:15",
                    type: "flight",
                    title: "IndiGo 6E 355 — Mumbai (BOM) → Delhi (DEL)",
                    details: "Airbus A321neo | Economy class | Duration: 135 min",
                    cost_inr: 6127,
                    notes: "Arrive DEL at 11:15.",
                },
                {
                    time_start: "12:00",
                    time_end: "13:30",
                    type: "lunch",
                    title: "Lunch near Airport",
                    details: "Try local cuisine at Dilli Haat or Saravana Bhawan",
                    cost_inr: 750,
                    notes: "Light meal after landing.",
                },
                {
                    time_start: "14:00",
                    time_end: "15:00",
                    type: "hotel_checkin",
                    title: "Check-in at Hotel Hari Piorko",
                    details: "⭐4.1 | ₹2,366/night | Free breakfast | Near New Delhi Railway Station",
                    cost_inr: 2366,
                    notes: "Check-in 14:00. Paharganj area.",
                },
                {
                    time_start: "15:30",
                    time_end: "17:30",
                    type: "sightseeing",
                    title: "Qutub Minar",
                    details: "⭐4.5 | 13,528 reviews | UNESCO World Heritage Site",
                    cost_inr: 0,
                    notes: "Entry ₹10/person for Indian nationals. 73m tall minaret.",
                },
                {
                    time_start: "19:30",
                    time_end: "21:30",
                    type: "dinner",
                    title: "Dinner at Magic Delight",
                    details: "⭐4.7 | North Indian & Mughlai cuisine | Budget-friendly",
                    cost_inr: 300,
                    notes: "Reserve table. Try butter chicken & naan.",
                },
            ],
        },
        {
            day: 2,
            date: "2026-10-02",
            theme: "Heritage & Spirituality",
            events: [
                {
                    time_start: "08:00",
                    time_end: "09:00",
                    type: "breakfast",
                    title: "Breakfast at Hotel",
                    details: "Complimentary buffet breakfast",
                    cost_inr: 0,
                    notes: "Included in room tariff.",
                },
                {
                    time_start: "09:30",
                    time_end: "11:30",
                    type: "sightseeing",
                    title: "Swaminarayan Akshardham",
                    details: "⭐4.6 | Stunning temple complex with exhibitions & water show",
                    cost_inr: 0,
                    notes: "Free entry. No phones/cameras allowed inside.",
                },
                {
                    time_start: "12:00",
                    time_end: "13:30",
                    type: "lunch",
                    title: "Lunch at Premchand Temple Cafe",
                    details: "Vegetarian thali near Akshardham",
                    cost_inr: 750,
                    notes: "Pure vegetarian restaurant.",
                },
                {
                    time_start: "14:00",
                    time_end: "16:00",
                    type: "sightseeing",
                    title: "Humayun's Tomb",
                    details: "⭐4.5 | Mughal architecture masterpiece | Precursor to Taj Mahal",
                    cost_inr: 0,
                    notes: "Entry ₹35/person. Beautiful gardens.",
                },
                {
                    time_start: "19:30",
                    time_end: "21:30",
                    type: "dinner",
                    title: "Dinner at Spice Art",
                    details: "⭐4.5 | Multi-cuisine restaurant | CP area",
                    cost_inr: 1000,
                    notes: "Try the kebab platter and biryani.",
                },
            ],
        },
        {
            day: 3,
            date: "2026-10-03",
            theme: "Culture & Gardens",
            events: [
                {
                    time_start: "08:00",
                    time_end: "09:00",
                    type: "breakfast",
                    title: "Breakfast at Hotel",
                    details: "Complimentary buffet breakfast",
                    cost_inr: 0,
                    notes: "",
                },
                {
                    time_start: "09:30",
                    time_end: "11:30",
                    type: "sightseeing",
                    title: "Gurudwara Bangla Sahib",
                    details: "⭐4.7 | Iconic Sikh temple | Golden dome | Community kitchen",
                    cost_inr: 0,
                    notes: "Cover your head. Free langar (community meal) available.",
                },
                {
                    time_start: "12:00",
                    time_end: "13:30",
                    type: "lunch",
                    title: "Lunch at Wenger's Deli",
                    details: "Heritage bakery & cafe since 1926 | Connaught Place",
                    cost_inr: 750,
                    notes: "Famous for patties and pastries.",
                },
                {
                    time_start: "14:00",
                    time_end: "16:00",
                    type: "sightseeing",
                    title: "Lodhi Garden",
                    details: "⭐4.5 | 90-acre urban park with 15th-century monuments",
                    cost_inr: 0,
                    notes: "Perfect for an afternoon stroll. Free entry.",
                },
                {
                    time_start: "19:30",
                    time_end: "21:30",
                    type: "dinner",
                    title: "Dinner at Miraco",
                    details: "⭐4.7 | Italian-Indian fusion | Trendy rooftop",
                    cost_inr: 1000,
                    notes: "Book ahead for rooftop seating.",
                },
            ],
        },
        {
            day: 4,
            date: "2026-10-04",
            theme: "Landmarks & Shopping",
            events: [
                {
                    time_start: "08:00",
                    time_end: "09:00",
                    type: "breakfast",
                    title: "Breakfast at Hotel",
                    details: "Complimentary buffet breakfast",
                    cost_inr: 0,
                    notes: "",
                },
                {
                    time_start: "09:30",
                    time_end: "11:30",
                    type: "sightseeing",
                    title: "India Gate & Rajpath",
                    details: "⭐4.2 | War memorial | Kartavya Path | Iconic Delhi landmark",
                    cost_inr: 0,
                    notes: "Early morning is best to avoid crowds.",
                },
                {
                    time_start: "12:00",
                    time_end: "13:30",
                    type: "lunch",
                    title: "Lunch at Paranthe Wali Gali",
                    details: "Famous street food lane in Chandni Chowk",
                    cost_inr: 750,
                    notes: "Try different parantha varieties. Cash only.",
                },
                {
                    time_start: "14:00",
                    time_end: "16:00",
                    type: "sightseeing",
                    title: "Shopping at Janpath Market",
                    details: "Handicrafts, souvenirs, clothing | Bargaining expected",
                    cost_inr: 1500,
                    notes: "Great for souvenirs and traditional items.",
                },
                {
                    time_start: "19:30",
                    time_end: "21:30",
                    type: "dinner",
                    title: "Dinner at Burger Bistro",
                    details: "⭐4.7 | Gourmet burgers & shakes | Casual dining",
                    cost_inr: 500,
                    notes: "Last night dinner — enjoy!",
                },
            ],
        },
        {
            day: 5,
            date: "2026-10-05",
            theme: "Return Journey",
            events: [
                {
                    time_start: "08:00",
                    time_end: "09:00",
                    type: "breakfast",
                    title: "Breakfast at Hotel",
                    details: "Complimentary buffet breakfast",
                    cost_inr: 0,
                    notes: "Last breakfast at hotel.",
                },
                {
                    time_start: "10:00",
                    time_end: "11:00",
                    type: "hotel_checkout",
                    title: "Check-out from Hotel Hari Piorko",
                    details: "⭐4.1 | ₹2,366/night | Check-out by 11:00 AM",
                    cost_inr: 0,
                    notes: "Settle any extras. Keep luggage at reception if needed.",
                },
                {
                    time_start: "11:00",
                    time_end: "12:00",
                    type: "airport_transfer",
                    title: "Airport Transfer to DEL",
                    details: "SIXT ride | Sedan | Seats: 3 | Estimated: 45 min",
                    cost_inr: 2061,
                    notes: "Pre-book via SIXT app. Account for Delhi traffic.",
                },
                {
                    time_start: "14:00",
                    time_end: "16:15",
                    type: "flight",
                    title: "IndiGo 6E 356 — Delhi (DEL) → Mumbai (BOM)",
                    details: "Airbus A321neo | Economy class | Duration: 135 min",
                    cost_inr: 6127,
                    notes: "Arrive BOM at 16:15. Trip complete!",
                },
            ],
        },
    ],
}

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const query =
            typeof body?.query === "string"
                ? body.query
                : typeof body?.prompt === "string"
                  ? body.prompt
                  : ""

        if (!query.trim()) {
            return NextResponse.json(
                { error: "Missing required field: query" },
                { status: 400 }
            )
        }

        // Send request to external Python endpoint
        const response = await fetch("http://127.0.0.1:5000/plan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: query.trim() }),
        })

        if (!response.ok) {
            const upstreamError = await response.text()
            return NextResponse.json(
                {
                    error: `External API error (${response.status})`,
                    details: upstreamError || response.statusText,
                },
                { status: 502 }
            )
        }

        const tripData = await response.json()
        return NextResponse.json(tripData)
    } catch (error) {
        const details =
            error instanceof Error ? error.message : "Unknown server error"

        return NextResponse.json(
            { error: "Failed to generate plan", details },
            { status: 500 }
        )
    }
}