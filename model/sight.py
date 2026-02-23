import requests
import json
from dotenv import load_dotenv
import os

load_dotenv()

SERP_API_KEY = os.getenv("SIGHT_API_KEY")

def get_sightseeing_data(destination, api_key):

    url = "https://serpapi.com/search.json"
    search_params = {
        "engine": "tripadvisor",
        "q": destination,
        "api_key": api_key
    }

    search_response = requests.get(url, params=search_params)
    search_data = search_response.json()

    places = search_data.get("places", [])

    if not places:
        return {"error": "No place found"}

    place_id = places[0].get("place_id")
    place_params = {
        "engine": "tripadvisor_place",
        "place_id": place_id,
        "api_key": api_key
    }

    response = requests.get(url, params=place_params)
    data = response.json()

    place_result = data.get("place_result", data)  # fallback to data if place_result missing

    # Keep only the relevant fields
    attractions = place_result.get("attraction_suggestions", {})

    # Remove links and thumbnails from each attraction item
    for item in attractions.get("items", []):
        item.pop("link", None)
        item.pop("serpapi_link", None)
        item.pop("thumbnail", None)

    # Remove the top-level link from attraction_suggestions section
    attractions.pop("link", None)

    filtered_result = {
        "type": place_result.get("type"),
        "name": place_result.get("name"),
        "attraction_suggestions": attractions
    }

    with open("sightseeing.json", "w", encoding="utf-8") as f:
        json.dump(filtered_result, f, indent=4, ensure_ascii=False)

    return filtered_result

if __name__ == "__main__":
    data = get_sightseeing_data("Bangalore", SERP_API_KEY)
    print(data)