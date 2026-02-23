import requests
import json
from dotenv import load_dotenv
import os

load_dotenv()

API_KEY = os.getenv("SERP_API")

# Google Maps uses $, $$, $$$, $$$$ as price levels (not real prices).
# This maps them to approximate INR ranges per person.
PRICE_LEVEL_TO_INR = {
    "$":    "Under ₹500",
    "$$":   "₹500 – ₹1,500",
    "$$$":  "₹1,500 – ₹3,000",
    "$$$$": "Above ₹3,000"
}

def price_level_to_inr(symbol):
    if not symbol:
        return "Not available"
    return PRICE_LEVEL_TO_INR.get(symbol.strip(), symbol)

def get_restaurants(location, api_key, limit=6, filename="restaurants.json"):
    params = {
        "engine": "google_maps",
        "type": "search",
        "q": "restaurants",
        "location": location,
        "z": "14",
        "api_key": api_key
    }

    response = requests.get("https://serpapi.com/search.json", params=params)

    if response.status_code != 200:
        print(f"Error: {response.status_code}")
        return {"restaurants": []}

    data = response.json()
    raw_results = data.get("local_results", [])

    restaurants = []
    for place in raw_results[:limit]:
        raw_price = place.get("price")
        restaurants.append({
            "name": place.get("title"),
            "rating": place.get("rating"),
            "reviews": place.get("reviews"),
            "address": place.get("address"),
            "type": place.get("type"),
            "price_level": raw_price,                       # e.g. "$$$"
            "price_inr": price_level_to_inr(raw_price)     # e.g. "₹1,500 – ₹3,000"
        })

    output = {"restaurants": restaurants}

    # with open(filename, "w", encoding="utf-8") as f:
    #     json.dump(output, f, indent=4, ensure_ascii=False)

    print(f"Saved {len(restaurants)} restaurants to {filename}")
    return output


if __name__ == "__main__":
    results = get_restaurants("Mumbai, Maharashtra, India", API_KEY)
    print(results)