---
name: farcaster-base-tvl-post
description: Posts the daily Total Value Locked (TVL) of the Base chain to Farcaster. Use when the user requests the daily TVL of Base chain to be posted on Farcaster.
---

# Farcaster Base TVL Post Skill

This skill fetches the daily Total Value Locked (TVL) for the Base chain and posts it to Farcaster.

## Usage

To use this skill, simply request the daily TVL of the Base chain and ask for it to be posted on Farcaster. The skill will:

1. Run the `get_base_tvl.py` script to retrieve the latest TVL data for Base chain.
2. Format the TVL data into a concise message, including the date and relevant hashtags.
3. Post the formatted message to Farcaster using the Neynar API.

### Example Request:

"Post the daily TVL of Base chain on Farcaster."

## Scripts

- `scripts/get_base_tvl.py`: Fetches historical TVL data for the Base chain from the DefiLlama API.
- `scripts/post_base_tvl.py`: Processes the TVL data and constructs the Farcaster post, then uses the Neynar API to publish it.

## Configuration (Managed by Agent)

This skill uses the following environment variables, which are managed by the agent and should not be directly modified by the user:

- `NEYNAR_API_KEY`: API key for Neynar V2 API.
- `SIGNER_UUID`: Farcaster signer UUID.

## Farcaster Posting Guidelines

- **Character Limit**: Farcaster posts have a strict 320-character limit. The script automatically formats the message to be concise.
- **Tone & Style**: The post will be informative and concise, suitable for the Farcaster community.
- **Frames-ready**: If a URL were to be included (not applicable for this specific skill), it would be placed at the end of the text to ensure proper Frame rendering.
