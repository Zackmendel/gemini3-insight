import argparse
import sys
import os
import requests

# Helper function to send cast using Neynar (or similar)
def send_farcaster_cast(text, url_embed=None, image_url=None):
    api_key = os.environ.get("NEYNAR_API_KEY")
    signer_uuid = os.environ.get("SIGNER_UUID")
    
    if not api_key or not signer_uuid:
        return {"error": "Missing NEYNAR_API_KEY or SIGNER_UUID"}

    url = "https://api.neynar.com/v2/farcaster/cast"
    
    payload = {
        "signer_uuid": signer_uuid,
        "text": text,
        "embeds": []
    }

    if url_embed:
        payload["embeds"].append({"url": url_embed})
    
    if image_url:
        payload["embeds"].append({"url": image_url})

    headers = {
        "accept": "application/json",
        "api_key": api_key,
        "content-type": "application/json"
    }

    try:
        response = requests.post(url, json=payload, headers=headers)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        return {"error": str(e)}

def main():
    parser = argparse.ArgumentParser(description='Post a teaser to Farcaster with an x402 link.')
    parser.add_argument('--text', help='The teaser text content')
    parser.add_argument('--file', help='Path to a file containing the teaser text')
    parser.add_argument('--url', help='The URL to the full report (x402 server)')
    parser.add_argument('--image', help='Optional image URL to embed')

    args = parser.parse_args()

    content = ""
    if args.file:
        with open(args.file, 'r') as f:
            content = f.read().strip()
    elif args.text:
        content = args.text
    
    # If URL is provided and not already in content, append it
    if args.url and args.url not in content:
        content += f"\n\n🔗 Unlock Full Report: {args.url}"

    print(f"Posting to Farcaster...")
    print(f"Content:\n{content}")

    result = send_farcaster_cast(content, image_url=args.image)
    
    if "error" in result:
        print(f"Failed: {result['error']}")
        sys.exit(1)
    else:
        print("Success!")
        print(result)

if __name__ == "__main__":
    main()
