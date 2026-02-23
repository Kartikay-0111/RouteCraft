import os

import requests
import json

def search_hotels_serpapi(
    location,
    check_in,
    check_out,
    api_key,
    adults=2,
    sort_by = 13,
    max_price = 10000, # Max Price in INR is Default
    currency="INR",
    save_to_file=True,
    filename="serpapi_hotels.json"
):

    url = "https://serpapi.com/search"

    params = {
        "engine": "google_hotels",
        "q": location,
        "check_in_date": check_in,
        "check_out_date": check_out,
        "adults": adults,
        "currency": currency,
        "sort_by": sort_by,
        "max_price": max_price,
        "api_key": api_key
    }

    response = requests.get(url, params=params)

    if response.status_code != 200:
        print("Error:", response.status_code)
        print(response.text)
        response.raise_for_status()

    data = response.json()
    
    # Filter and refine results
    raw_properties = data.get("properties", [])
    filtered_hotels = []
    for hotel in raw_properties[:7]:  # Limit to 7 hotels
        check_in = hotel.get("check_in_time")
        check_out = hotel.get("check_out_time")
        
        refined_hotel = {
            "name": hotel.get("name"),
            "rate_per_night": hotel.get("rate_per_night"),
            "total_rate": hotel.get("total_rate"),
            "overall_rating": hotel.get("overall_rating"),
            "description": hotel.get("description"),
            "check_in_time": check_in.replace('\u202f', ' ') if check_in else None,
            "check_out_time": check_out.replace('\u202f', ' ') if check_out else None,
            "amenities": hotel.get("amenities")
        }
        filtered_hotels.append(refined_hotel)
    
    # Return only the refined list
    final_output = {
        # "search_parameters": data.get("search_parameters"),
        "hotels": filtered_hotels
    }

    # Optional save
    # if save_to_file:
    #     with open(filename, "w", encoding="utf-8") as f:
    #         json.dump(final_output, f, indent=4, ensure_ascii=False)
    #     print(f"Saved refined results to {filename}")

    return final_output

if __name__ == "__main__":
    API_KEY = os.getenv("SERP_API_KEY")

    results = search_hotels_serpapi(
        location="Bengaluru",
        check_in="2026-10-01",
        check_out="2026-10-03",
        api_key=API_KEY,
        adults=2,
        sort_by = 13, # Most Reviewed
        max_price = 10000,
        save_to_file=True
    )

    # Print first few hotel results
    print(results["hotels"])