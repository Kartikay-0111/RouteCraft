from flask import Flask, request, jsonify
from flask_cors import CORS
from agent import generate_itinerary
import os
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

@app.route('/plan', methods=['POST'])
def plan_trip():
    """
    POST endpoint to generate a travel itinerary. 
    This is the only entry point. It waits for the agent to finish.
    Expects JSON body: {"query": "Plan a trip from Mumbai to Pune..."}
    """
    data = request.get_json()
    
    if not data or 'query' not in data:
        return jsonify({"error": "Missing 'query' in request body"}), 400
    
    query = data['query']
    
    try:
        # Generate the itinerary (this blocks until done)
        result = generate_itinerary(query, history=[])
        
        if isinstance(result, dict):
            return jsonify(result), 200
        
        return jsonify({
            "message": "Itinerary generated but parsing failed.",
            "content": result
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("\n🚀 TravelBot API is starting...")
    print("📍 Endpoint: POST http://127.0.0.1:5000/plan")
    app.run(debug=True, port=5000)
