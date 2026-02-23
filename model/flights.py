from dotenv import load_dotenv
import requests
import json
import os

load_dotenv()

API_KEY = os.getenv("SIGHT_API_KEY")

def get_flight_data(departure_id, arrival_id, outbound_date, api_key):

    url = "https://serpapi.com/search.json"

    params = {
        "engine": "google_flights",
        "departure_id": departure_id,
        "arrival_id": arrival_id,
        "currency": "INR",
        "type": "2",
        "outbound_date": outbound_date,
        "api_key": api_key
    }

    response = requests.get(url, params=params)
    data = response.json()

    best_flights = data.get("best_flights", [])

    for option in best_flights:

        option.pop("airline_logo", None)
        option.pop("carbon_emissions", None)
        option.pop("booking_token", None)

        for flight in option.get("flights", []):
            flight.pop("airline_logo", None)
            flight.pop("legroom", None)
            flight.pop("extensions", None)

    # with open("best_flights.json", "w", encoding="utf-8") as f:
    #     json.dump(best_flights, f, indent=4, ensure_ascii=False)

    return best_flights


if __name__ == "__main__":

    data = get_flight_data(
        "BOM",
        "BLR",
        "2026-04-03",
        API_KEY
    )

    print(data)