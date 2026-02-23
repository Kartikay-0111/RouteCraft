import requests
import json
import os
from datetime import datetime, timedelta


def get_transfer_data(
    start_location_code,
    end_address,
    end_city,
    passengers,
    api_key,
    api_secret,
    eur_to_inr=90
):

    auth_url = "https://test.api.amadeus.com/v1/security/oauth2/token"

    auth_data = {
        "grant_type": "client_credentials",
        "client_id": api_key,
        "client_secret": api_secret
    }

    auth_response = requests.post(auth_url, data=auth_data)
    token = auth_response.json().get("access_token")

    if not token:
        return {"error": "Failed to generate access token"}

    pickup_time = (
        datetime.now() + timedelta(days=2)
    ).strftime("%Y-%m-%dT%H:%M:%S")

    transfer_url = "https://test.api.amadeus.com/v1/shopping/transfer-offers"

    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }

    body = {
        "startLocationCode": start_location_code,
        "endAddressLine": end_address,
        "endCityName": end_city,
        "endCountryCode": "IN",
        "startDateTime": pickup_time,
        "passengers": passengers
    }

    response = requests.post(
        transfer_url,
        headers=headers,
        json=body
    )

    data = response.json()
    cleaned_list = []

    start_info = None
    end_info = None

    for offer in data.get("data", [])[:4]:

        if start_info is None:
            start_info = offer.get("start")

        if end_info is None:
            end_info = offer.get("end")

        eur_price = 0
        if "quotation" in offer:
            eur_price = float(
                offer["quotation"].get("monetaryAmount", 0)
            )

        cost_inr = round(eur_price * eur_to_inr, 2)
        offer.pop("start",None)
        offer.pop("end",None)
        offer.pop("converted", None)
        offer.pop("quotation", None)
        offer.pop("type", None)
        offer.pop("transferType", None)
        offer.pop("extraServices", None)
        offer.pop("serviceProvider", None)
        offer.pop("methodsOfPaymentAccepted", None)
        offer.pop("cancellationRules", None)
        offer.pop("conditionSummary", None)
        offer.pop("supportedPaymentInstruments", None)
        offer.pop("equipment", None)

        offer["costINR"] = cost_inr

        if "vehicle" in offer:
            offer["vehicle"].pop("code", None)
            offer["vehicle"].pop("imageURL", None)

        cleaned_list.append(offer)

    cleaned_data = {
        "start": start_info,
        "end": end_info,
        "data": cleaned_list
    }

    # with open("transport_full_data.json", "w", encoding="utf-8") as f:
    #     json.dump(cleaned_data, f, indent=4)

    return cleaned_data

if __name__ == "__main__":

    API_KEY = os.getenv("AMADEUS_KEY")
    API_SECRET = os.getenv("AMADEUS_SECRET")

    if not API_KEY or not API_SECRET:
        raise ValueError("Set AMADEUS_KEY and AMADEUS_SECRET in your environment.")

    transfers = get_transfer_data(
        "BOM",
        "Kandivali East",
        "Mumbai",
        2,
        API_KEY,
        API_SECRET
    )

    print(transfers)