import requests
import json
import os

def fetch_dune_data(query_id, api_key):
    # Dune API to get results of a query
    # Note: This endpoint gets the results of the *last execution*. 
    # If the query hasn't run recently, data might be stale.
    url = f"https://api.dune.com/api/v1/query/{query_id}/results"
    headers = {"X-Dune-Api-Key": api_key}
    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        data = response.json()
        return data
    except requests.exceptions.RequestException as e:
        return {"error": str(e)}

if __name__ == "__main__":
    # Configuration
    QUERY_ID = 6672017
    # Prefer environment variable, fall back to the provided key
    API_KEY = os.environ.get("DUNE_API_KEY", "hfVATcjeymQ5vYePiJNYXPFJKXY95vO1")
    
    result = fetch_dune_data(QUERY_ID, API_KEY)
    print(json.dumps(result, indent=2))
