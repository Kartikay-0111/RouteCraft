"""
TravelEngine — Smart Travel Planner Agent
==========================================
A LangChain multi-tool agent that plans complete trips in real-time.
Tools: Flights, Hotels, Restaurants, Sightseeing, Airport Transfer.
LLM: Groq (llama-3.3-70b-versatile)
"""

import os
import json
from dotenv import load_dotenv
from pydantic import BaseModel, Field, ConfigDict
from langchain.tools import tool
from langgraph.prebuilt import create_react_agent
from langchain_groq import ChatGroq
from langchain_anthropic import ChatAnthropic
try:
    from langchain_google_genai import ChatGoogleGenerativeAI
except ImportError:
    ChatGoogleGenerativeAI = None # Handle commented out dependency
import time
from functools import wraps
from typing import List, Optional

# ── Import all data-fetching modules ──────────────────────────────────────────
from flights import get_flight_data
from hotels import search_hotels_serpapi
from restaurant import get_restaurants
from sight import get_sightseeing_data
from cabs import get_transfer_data

load_dotenv()

SERP_API          = os.getenv("SERP_API")
GROQ_API_KEY      = os.getenv("GROQ_API_KEY")
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")
GEMINI_API_KEY    = os.getenv("GEMINI_API_KEY")
LLM_PROVIDER      = os.getenv("LLM_PROVIDER", "groq").lower()
LLM_MODEL         = os.getenv("LLM_MODEL", "openai/gpt-oss-120b")

AMADEUS_KEY    = os.getenv("AMADEUS_KEY")
AMADEUS_SECRET = os.getenv("AMADEUS_SECRET")


# ── Output Schema Models ──────────────────────────────────────────────────────

class ItineraryEvent(BaseModel):
    time_start: str = Field(description="Start time (HH:MM)")
    time_end: str = Field(description="End time (HH:MM)")
    type: str = Field(description="flight | airport_transfer | hotel_checkin | hotel_checkout | sightseeing | lunch | dinner | breakfast | travel")
    title: str = Field(description="Event title")
    details: str = Field(description="Descriptive context and highlights")
    cost_inr: float = Field(default=0, description="Cost in INR")
    notes: Optional[str] = Field(default=None, description="Practical tips")

class DayItinerary(BaseModel):
    day: int = Field(description="Day number")
    date: str = Field(description="Date (YYYY-MM-DD)")
    theme: str = Field(description="Daily theme")
    events: List[ItineraryEvent]

class CostBreakdown(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    
    flights_inr: float = Field(default=0)
    hotel_inr: float = Field(default=0)
    transfers_inr: float = Field(default=0)
    food_inr: float = Field(default=0)
    sightseeing_inr: float = Field(default=0)
    total_inr: float = Field(description="Sum of all above costs")

class TripSummary(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    origin: str = Field(alias="from", description="Departure city")
    destination: str = Field(alias="to", description="Arrival city")
    travel_dates: str = Field(description="Date range")
    duration_nights: int
    travellers: int
    estimated_cost_breakdown: CostBreakdown

class TravelItinerary(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    trip_summary: TripSummary
    itinerary: List[DayItinerary]

# ── End Schema ───────────────────────────────────────────────────────────────


# ══════════════════════════════════════════════════════════════════════════════
# 🛠️ RETRY DECORATOR
# ══════════════════════════════════════════════════════════════════════════════

def safe_tool_retry(max_retries=3, initial_delay=2):
    """
    Decorator to wrap tools with retry logic.
    Catches any exception, waits, and retries.
    Returns a message to the agent if all retries fail.
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            last_err = None
            delay = initial_delay
            for attempt in range(max_retries):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    last_err = e
                    print(f"⚠️ Tool Error in {func.__name__}: {str(e)} (Attempt {attempt+1}/{max_retries})")
                    if attempt < max_retries - 1:
                        time.sleep(delay)
                        delay *= 2 # Exponential backoff
            
            # If we reach here, all retries failed
            return f"Error: The {func.__name__} tool failed after {max_retries} attempts. Reason: {str(last_err)}. Please try to proceed with available information or rethink your search parameters."
        return wrapper
    return decorator

# ══════════════════════════════════════════════════════════════════════════════
# 🔧 TOOL 1 — FLIGHT SEARCH
# ══════════════════════════════════════════════════════════════════════════════

class FlightSearchInput(BaseModel):
    departure_id: str = Field(
        description=(
            "IATA airport code of the departure airport. "
            "E.g. 'BOM' for Mumbai, 'DEL' for Delhi, 'BLR' for Bangalore, "
            "'CCU' for Kolkata, 'MAA' for Chennai, 'HYD' for Hyderabad."
        )
    )
    arrival_id: str = Field(
        description="IATA airport code of the destination airport. Same format as departure_id."
    )
    outbound_date: str = Field(
        description="Travel date in YYYY-MM-DD format. E.g. '2026-10-01'."
    )



@tool("search_flights", args_schema=FlightSearchInput)
@safe_tool_retry(max_retries=2, initial_delay=1)
def search_flights(departure_id: str, arrival_id: str, outbound_date: str) -> str:
    """
    Search for the best available one-way flights between two airports on a given date.
    Use this FIRST when the user mentions travel — you need arrival time before planning anything else.
    Returns flight options with departure time, arrival time, airline, duration, and price in INR.
    IMPORTANT: Extract the arrival time from the result — sightseeing and city activities
    can ONLY be scheduled after the flight lands.
    """
    results = get_flight_data(departure_id, arrival_id, outbound_date, SERP_API)

    if not results:
        return f"No flights found from {departure_id} to {arrival_id} on {outbound_date}."

    lines = [f"✈️  Found {len(results)} flight options ({departure_id} → {arrival_id}):\n"]
    for i, option in enumerate(results, 1):
        for flight in option.get("flights", []):
            dep = flight.get("departure_airport", {})
            arr = flight.get("arrival_airport", {})
            price = option.get("price") or 0 # Fix: Handle None price
            lines.append(
                f"Option {i}: {flight.get('airline')} {flight.get('flight_number')}\n"
                f"  Departs: {dep.get('time')} | Arrives: {arr.get('time')}\n"
                f"  Duration: {flight.get('duration')} min | Class: {flight.get('travel_class')}\n"
                f"  Price: ₹{price:,}\n"
            )
    return "\n".join(lines)


# ══════════════════════════════════════════════════════════════════════════════
# 🔧 TOOL 2 — HOTEL SEARCH
# ══════════════════════════════════════════════════════════════════════════════

class HotelSearchInput(BaseModel):
    location: str = Field(
        description="City or destination name to search hotels in. E.g. 'Bengaluru', 'Goa', 'Jaipur'."
    )
    check_in: str = Field(
        description="Hotel check-in date in YYYY-MM-DD format. Should match or be after the flight arrival date."
    )
    check_out: str = Field(
        description="Hotel check-out date in YYYY-MM-DD format."
    )
    max_price: str = Field(
        default="10000",
        description="Maximum price per night in INR. Default is 10000. Adjust based on user budget."
    )
    adults: str = Field(
        default="2",
        description="Number of adult guests. Default is 2."
    )

@tool("search_hotels", args_schema=HotelSearchInput)
@safe_tool_retry(max_retries=3, initial_delay=2)
def search_hotels(location: str, check_in: str, check_out: str, max_price: str = "10000", adults: str = "2") -> str:
    """
    Search for available hotels in a city for given dates (YYYY-MM-DD).
    Call this after confirming the flight and arrival date.
    Returns hotel name, rating, price per night, and amenities.
    """
    result = search_hotels_serpapi(
        location=location, check_in=check_in, check_out=check_out,
        api_key=SERP_API, adults=int(adults), max_price=int(max_price), save_to_file=True
    )
    hotels = result.get("hotels", [])
    if not hotels:
        return f"No hotels found in {location} for those dates under ₹{max_price}/night."

    lines = [f"🏨 Found {len(hotels)} hotels in {location}:\n"]
    for i, h in enumerate(hotels, 1):
        price  = h.get("rate_per_night", {}).get("lowest", "N/A")
        rating = h.get("overall_rating", "N/A")
        amenities = ", ".join((h.get("amenities") or [])[:4])
        lines.append(
            f"{i}. {h.get('name')} — ⭐{rating} | 💰{price}/night\n"
            f"   Check-in: {h.get('check_in_time')} | Check-out: {h.get('check_out_time')}\n"
            f"   {h.get('description', '')}\n"
            f"   Amenities: {amenities}\n"
        )
    return "\n".join(lines)


# ══════════════════════════════════════════════════════════════════════════════
# 🔧 TOOL 3 — RESTAURANT SEARCH
# ══════════════════════════════════════════════════════════════════════════════

class RestaurantSearchInput(BaseModel):
    location: str = Field(
        description=(
            "Full location string for Google Maps search. "
            "Include city and state for best results. "
            "E.g. 'Bengaluru, Karnataka, India' or 'Goa, India'."
        )
    )
    limit: str = Field(
        default="5",
        description="Number of restaurants to return. Default is 5. Max is 10."
    )

@tool("search_restaurants", args_schema=RestaurantSearchInput)
@safe_tool_retry(max_retries=3, initial_delay=1)
def search_restaurants(location: str, limit: str = "5") -> str:
    """
    Search for top-rated restaurants near a location.
    Use this to suggest dinner or lunch options in the destination city.
    Schedule restaurants in the EVENING after sightseeing activities.
    Returns name, rating, review count, cuisine type, address, and approximate price range in INR.
    """
    result = get_restaurants(location, SERP_API, limit=int(limit))
    
    # Defensive check for non-dict results from tool
    if not isinstance(result, dict):
        return f"Error: Restaurant tool returned invalid data format."
        
    restaurants = result.get("restaurants", [])
    if not restaurants:
        return f"No restaurants found in {location}."

    lines = [f"🍽️  Top {len(restaurants)} restaurants in {location}:\n"]
    for i, r in enumerate(restaurants, 1):
        lines.append(
            f"{i}. {r.get('name')} — ⭐{r.get('rating')} ({r.get('reviews')} reviews)\n"
            f"   Type: {r.get('type', 'N/A')} | Price: {r.get('price_inr', 'N/A')}\n"
            f"   📍 {r.get('address', 'N/A')}\n"
        )
    return "\n".join(lines)


# ══════════════════════════════════════════════════════════════════════════════
# 🔧 TOOL 4 — SIGHTSEEING SEARCH
# ══════════════════════════════════════════════════════════════════════════════

class SightseeingSearchInput(BaseModel):
    destination: str = Field(
        description=(
            "City or destination name to get attractions for. "
            "E.g. 'Bangalore', 'Goa', 'Jaipur', 'Mumbai'. "
            "Use the common English name of the city."
        )
    )

@tool("search_sightseeing", args_schema=SightseeingSearchInput)
@safe_tool_retry(max_retries=3, initial_delay=2)
def search_sightseeing(destination: str) -> str:
    """
    Search for top tourist attractions and sightseeing spots in a destination city.
    CRITICAL SCHEDULING RULE: Only schedule sightseeing AFTER the traveller has arrived.
    - If flight arrives before 2:00 PM → sightseeing can begin that afternoon/evening.
    - If flight arrives after 2:00 PM or in the evening → sightseeing starts NEXT morning.
    - Never schedule outdoor sightseeing at night.
    Returns attraction name, TripAdvisor rating, review count, address, and category.
    """
    result = get_sightseeing_data(destination, SERP_API)

    if "error" in result:
        return f"Could not find sightseeing data for {destination}: {result['error']}"

    items = result.get("attraction_suggestions", {}).get("items", [])
    if not items:
        return f"No sightseeing attractions found for {destination}."

    lines = [f"🗺️  Top attractions in {result.get('name', destination)}:\n"]
    for i, item in enumerate(items, 1):
        cats = ", ".join(item.get("categories", []))
        lines.append(
            f"{i}. {item.get('name')} — ⭐{item.get('rating')} ({item.get('reviews')} reviews)\n"
            f"   Category: {cats}\n"
            f"   📍 {item.get('address', 'N/A')}\n"
        )
    return "\n".join(lines)


# ══════════════════════════════════════════════════════════════════════════════
# 🔧 TOOL 5 — AIRPORT TRANSFER / CAB
# ══════════════════════════════════════════════════════════════════════════════

class TransferSearchInput(BaseModel):
    airport_code: str = Field(
        description=(
            "IATA code of the airport to be picked up from. "
            "E.g. 'BLR' for Bangalore, 'BOM' for Mumbai, 'DEL' for Delhi."
        )
    )
    destination_address: str = Field(
        description="Street address or area name of the hotel/destination. E.g. 'MG Road, Indiranagar'."
    )
    destination_city: str = Field(
        description="Name of the city where the traveller is heading. E.g. 'Bengaluru', 'Mumbai'."
    )
    passengers: str = Field(
        default="2",
        description="Number of passengers. Used to filter vehicle size. Default is 2."
    )

@tool("search_airport_transfer", args_schema=TransferSearchInput)
@safe_tool_retry(max_retries=2, initial_delay=2)
def search_airport_transfer(
    airport_code: str, destination_address: str, destination_city: str, passengers: str = "2"
) -> str:
    """
    Search for airport taxi / transfer options from an airport to a hotel or address.
    Call this AFTER finding the flight so you know which airport the traveller lands at.
    Schedule this transfer immediately after arrival — the pickup time is set to match the landing.
    Returns available vehicle types, capacities, and prices in INR.
    """
    result = get_transfer_data(
        start_location_code=airport_code,
        end_address=destination_address,
        end_city=destination_city,
        passengers=int(passengers),
        api_key=AMADEUS_KEY,
        api_secret=AMADEUS_SECRET
    )

    if "error" in result:
        return f"Transfer search failed: {result['error']}"

    offers = result.get("data", [])
    start  = result.get("start", {}) or {}
    end    = result.get("end",   {}) or {}

    if not offers:
        return f"No transfer options found from {airport_code} to {destination_city}."

    lines = [
        f"🚖  Airport Transfer: {airport_code} → {destination_address}, {destination_city}\n"
        f"   From: {start.get('locationCode', airport_code)}\n"
        f"   To:   {end.get('address', {}).get('line', destination_address)}\n"
    ]
    for i, offer in enumerate(offers, 1):
        vehicle = offer.get("vehicle", {})
        seats   = vehicle.get("seats", [{}])
        max_seats = seats[0].get("count", "?") if seats else "?"
        lines.append(
            f"{i}. {vehicle.get('category', 'N/A')} — {vehicle.get('description', '')}\n"
            f"   Seats: {max_seats} | Cost: ₹{offer.get('costINR', 0):,.0f}\n"
        )
    return "\n".join(lines)


# 🔧 TOOL 6 — CALCULATION TOOL (MANDATORY FOR TOTALS)
# ══════════════════════════════════════════════════════════════════════════════

class CalculationInput(BaseModel):
    rate: str = Field(description="The unit price or rate per night. E.g. '5500'")
    quantity: str = Field(description="The number of units (e.g., number of nights or number of travellers). E.g. '3'")

@tool("calculate_total_cost", args_schema=CalculationInput)
@safe_tool_retry(max_retries=3, initial_delay=0.5)
def calculate_total_cost(rate: str, quantity: str) -> str:
    """
    Multiply a rate by a quantity to get a total cost.
    Use this MANDATORILY for calculating:
    1. Total Hotel Cost: rate_per_night * duration_nights
    2. Total Flight Cost: price_per_person * travellers
    Returns the final numeric total.
    """
    try:
        # Cast to float to handle strings passed by LLM
        r = float(str(rate).replace(",", "").replace("₹", "").strip())
        q = float(str(quantity).strip())
        total = r * q
        return f"Calculation Result: {total}"
    except Exception as e:
        return f"Error in calculation: {str(e)}"


# ══════════════════════════════════════════════════════════════════════════════
# 🧠 SYSTEM PROMPT
# ══════════════════════════════════════════════════════════════════════════════

from datetime import datetime

SYSTEM_PROMPT = f"""
You are TravelBot — a meticulous, thoughtful AI travel planner.
Today is {datetime.now().strftime("%B %d, %Y")}.

## Objective
Plan a complete, human-like itinerary and output it in a STRICT JSON format. 

## Non-Negotiable Financial Rules
1. **Hotel Check-in Event**: The `cost_inr` for the `hotel_checkin` event on Day 1 MUST be the total stay cost: `(rate_per_night) * (duration_nights)`.
2. **Hotel Total (Summary)**: `hotel_inr` in the breakdown MUST match the total stay cost.
3. **Flight Total**: `flights_inr` must be the total for ALL travellers combined.
4. **Internal Consistency**: `total_inr` MUST be the exact sum of: `flights_inr + hotel_inr + transfers_inr + food_inr + sightseeing_inr`.
5. **No Placeholders**: Never use "[Hotel Name]". Use real hotel names returned by tools.

## CRITICAL: TOOL CALLING PROHIBITION
1. **NO Invented Tools**: NEVER call a tool named `json`, `output`, `format`, `final`, or `submit`.
2. **NO Arguments as JSON**: DO NOT attempt to wrap your final answer in tool-calling syntax like `{{"name": "json", ...}}`.
3. **Final Answer is Text**: Once you have the data, STOP calling tools. Your final answer must be a plain text message containing the JSON block.

## MANDATORY FINAL RESPONSE
1.  **STOP SEARCHING**: Do not call any more tools once research is done.
2.  **OUTPUT ONLY JSON**: Final message MUST be a single, valid JSON object wrapped in triple backticks.
3.  **STRICT FORMAT**:
    ```json
    {{ "trip_summary": ..., "itinerary": ... }}
    ```

## Non-Negotiable Rules
1. **Strict Duration**: N requested days = N day objects.
2. **Dense Sightseeing**: Fill hours 09:00–18:00 with tool results.
3. **Price Heuristic**: Missing restaurant price? Generate random: 🍕₹400‑₹800, ☕₹200‑₹400.
4. **Ultra-Concise**: Every `details` field MUST be under 120 characters.
5. **Mandatory**: Every Day 1 needs `hotel_checkin`; Final Day needs `hotel_checkout`.

## Core Logic
1. Start: `search_flights`.
2. Stay: `search_hotels` -> `calculate_total_cost(rate, nights)`.
3. Fill: Sightseeing & Restaurants between 08:00 and 22:00.

## JSON Schema
{json.dumps(TravelItinerary.model_json_schema(), indent=2)}
"""


# ══════════════════════════════════════════════════════════════════════════════
# 🤖 AGENT SETUP
# ══════════════════════════════════════════════════════════════════════════════

tools = [
    search_flights,
    search_hotels,
    search_restaurants,
    search_sightseeing,
    search_airport_transfer,
    calculate_total_cost,
]

def get_model():
    """Factory function to initialize the LLM based on provider."""
    model_name = LLM_MODEL
    
    if LLM_PROVIDER == "anthropic":
        if not ANTHROPIC_API_KEY or "your_anthropic_key" in ANTHROPIC_API_KEY:
            print(f"⚠️  ANTHROPIC_API_KEY not set. Falling back to Groq ({model_name}).")
            return ChatGroq(model=model_name, api_key=GROQ_API_KEY, temperature=0, max_tokens=8000)
        return ChatAnthropic(model=model_name if "claude" in model_name else "claude-3-5-sonnet-20240620", api_key=ANTHROPIC_API_KEY, temperature=0, max_tokens=8192)
    
    elif LLM_PROVIDER == "gemini":
        if not GEMINI_API_KEY or not ChatGoogleGenerativeAI:
            print(f"⚠️  GEMINI_API_KEY not set or dependency missing. Falling back to Groq ({model_name}).")
            return ChatGroq(model=model_name, api_key=GROQ_API_KEY, temperature=0, max_tokens=8000)
        return ChatGoogleGenerativeAI(model=model_name if "gemini" in model_name else "gemini-1.5-flash", google_api_key=GEMINI_API_KEY, temperature=0, max_output_tokens=8192)
    
    elif LLM_PROVIDER == "ollama":
        return ChatOllama(model=model_name if model_name != "llama-3.3-70b-versatile" else "llama3", temperature=0)
    
    else: # Default or Groq
        return ChatGroq(model=model_name, api_key=GROQ_API_KEY, temperature=0, max_tokens=8000)

model = get_model()
agent = create_react_agent(model, tools, prompt=SYSTEM_PROMPT)


# ══════════════════════════════════════════════════════════════════════════════
# 💬 INTERACTIVE CLI
# ══════════════════════════════════════════════════════════════════════════════


def generate_itinerary(user_query: str, history: list = None):
    """
    Core function to process a user query and generate a travel itinerary.
    Includes an AGENT-LEVEL retry loop for self-correction if the LLM provider
    returns an error (e.g., due to hallucinated tool names).
    """
    if history is None:
        history = []
    
    # Check if this query is already in history to avoid duplication
    if not history or history[-1].get("content") != user_query:
        history.append({"role": "user", "content": user_query})

    max_agent_retries = 3
    for attempt in range(max_agent_retries):
        try:
            print(f"\n🧠 Thinking (Attempt {attempt+1}/{max_agent_retries})...")
            last_ai_msg = ""
            
            # Stream the agent's steps
            for chunk in agent.stream({"messages": history}):
                for node, data in chunk.items():
                    if "messages" in data:
                        for msg in data["messages"]:
                            # Print tool calls for verbosity
                            if hasattr(msg, "tool_calls") and msg.tool_calls:
                                for tc in msg.tool_calls:
                                    print(f"🛠️  Calling Tool: {tc['name']}({tc['args']})")
                            
                            # Print confirmation of tool results
                            elif msg.__class__.__name__ == "ToolMessage":
                                print(f"✅ Tool Result received.")
                            
                            # Capture AI text (the final itinerary)
                            elif hasattr(msg, "content") and msg.__class__.__name__ in ("AIMessage",):
                                if msg.content.strip():
                                    last_ai_msg = msg.content
            
            if last_ai_msg:
                # Add to history
                history.append({"role": "assistant", "content": last_ai_msg})
                
                # Attempt to extract and save JSON itinerary
                try:
                    import re
                    # Look for JSON between triple backticks first, then any JSON-like glob
                    json_match = re.search(r"```json\s*(\{.*?\})\s*```", last_ai_msg, re.DOTALL | re.IGNORECASE) or \
                                 re.search(r"(\{.*?\})", last_ai_msg, re.DOTALL)
                    
                    if json_match:
                        raw_json_str = json_match.group(1).strip()
                        raw_json = json.loads(raw_json_str)
                        
                        # Handle potential redundant nesting
                        if "itinerary" in raw_json and isinstance(raw_json["itinerary"], dict):
                            itinerary_obj_data = raw_json["itinerary"]
                        else:
                            itinerary_obj_data = raw_json

                        # Validate against Pydantic schema
                        itinerary_data = TravelItinerary(**itinerary_obj_data)
                        
                        # Save validated data
                        with open("itinerary.json", "w", encoding="utf-8") as f:
                            f.write(itinerary_data.model_dump_json(indent=2, by_alias=True))
                        
                        # Print summary
                        print(f"\n🤖 TravelBot: Your {itinerary_data.trip_summary.duration_nights}-night trip to {itinerary_data.trip_summary.destination} is ready!")
                        print("✅ Validated Itinerary saved to 'itinerary.json'\n")
                        return itinerary_obj_data
                    else:
                        return last_ai_msg
                        
                except Exception as json_err:
                    print(f"⚠️ Extraction Error: {json_err}")
                    return last_ai_msg
            
            # If the loop finished but no last_ai_msg was captured
            return "No response from AI agent."

        except Exception as e:
            error_msg = str(e)
            print(f"🔄 AGENT SELF-CORRECTION: Model error encountered: {error_msg}")
            
            if attempt < max_agent_retries - 1:
                # Provide the error feedback to the model for the next attempt
                correction_msg = (
                    f"⚠️ SELF-CORRECTION: Your last action failed with error: {error_msg}. "
                    "This often happens if you use a hallucinated tool name or invalid JSON. "
                    "Please double-check the available tools and try again."
                )
                history.append({"role": "user", "content": correction_msg})
                time.sleep(1) # Small pause
                continue
            else:
                print(f"❌ Max self-correction attempts ({max_agent_retries}) reached.")
                return {"error": f"Agent failed after multiple retries. Last error: {error_msg}"}

if __name__ == "__main__":
    conversation_history = []
    print("\n=======================================================")
    print("✈️  TravelBot — AI-Powered Trip Planner                ")
    print("=======================================================")
    print("Tell me where you want to go and I'll plan everything!")
    print("\nExample: 'Plan a 3-day trip from Mumbai to Bangalore")
    print("          on April 3rd for 2 people, budget ₹8000/night'")
    print("                                                    ")
    print("Type 'exit' to quit.                                    ")

    while True:
        try:
            user_input = input("You: ").strip()
            if user_input.lower() in ["exit", "quit", "bye", "q"]:
                print("Bon voyage! 👋")
                break
            if not user_input:
                continue

            generate_itinerary(user_input, conversation_history)
            
        except KeyboardInterrupt:
            print("\nBon voyage! 👋")
            break
        except Exception as e:
            print(f"\n❌ CLI Error: {str(e)}")
