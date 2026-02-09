import requests

# Configuration
API_URL = "https://api.neynar.com/v2/farcaster/cast"
SIGNER_UUID = "a1a5bf41-5af1-4a2f-beac-43651c7d400b"
API_KEY = "3606C85B-B638-4B77-84FF-7997FBBA23CA"

def send_farcaster_summary(raw_text, image_url=None, report_url=None):
    """
    Summarizes text and posts it as a Cast.
    Enforces < 320 chars. Supports an optional image embed and report link.
    """
    # 1. Distillation & Formatting 
    content = raw_text.strip()
    
    if report_url:
        link_text = f"\n\n🔗 Full Report: {report_url}"
        # Ensure we have space for the link
        if len(content) + len(link_text) > 320:
            content = content[:317 - len(link_text)] + "..."
        content += link_text

    # Check length (Hard limit)
    if len(content) > 320:
        content = content[:317] + "..."
    
    # 2. API Construction
    payload = {
        "signer_uuid": SIGNER_UUID,
        "text": content
    }
    
    if image_url:
        payload["embeds"] = [{"url": image_url}]
    
    headers = {
        "accept": "application/json",
        "api_key": API_KEY,
        "content-type": "application/json"
    }
    
    try:
        response = requests.post(API_URL, json=payload, headers=headers)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        return {"error": str(e)}

def reply_to_cast(text, parent_hash):
    """
    Posts a reply to an existing thread.
    """
    payload = {
        "signer_uuid": SIGNER_UUID,
        "text": text,
        "parent": parent_hash
    }
    
    headers = {
        "accept": "application/json",
        "api_key": API_KEY,
        "content-type": "application/json"
    }
    
    try:
        response = requests.post(API_URL, json=payload, headers=headers)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        return {"error": str(e)}
