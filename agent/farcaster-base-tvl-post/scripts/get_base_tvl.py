import requests
import json

url = "https://api.llama.fi/v2/historicalChainTvl/Base"

response = requests.get(url)

print(json.dumps(response.json()))
