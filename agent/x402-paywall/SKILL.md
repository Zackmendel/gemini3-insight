---
name: x402-paywall
description: Deploys a paywalled content server (x402 standard) and posts a teaser to Farcaster. Use when the user wants to sell a full report for USDC on Base.
---

# x402 Paywall Skill

This skill allows you to monetize content by:
1.  Running a local Node.js server that implements the x402 "Payment Required" protocol.
2.  Posting a teaser message to Farcaster with a link to the paywalled content.

## Prerequisites

- **Node.js**: Required to run the payment server.
- **Farcaster Auth**: `NEYNAR_API_KEY` and `SIGNER_UUID` must be set in the environment.
- **Wallet**: An agent wallet address to receive USDC.

## Components

### 1. Payment Server (`server/`)
An Express.js server that serves the full report only after verifying a USDC payment on Base Sepolia.

**Setup:**
1.  Navigate to `server/`: `cd x402-paywall/server`
2.  Install dependencies: `npm install`
3.  Configure `.env` (or set env vars):
    - `AGENT_WALLET_ADDRESS`: Your receiving wallet.
    - `RPC_URL`: Base Sepolia RPC (e.g., https://sepolia.base.org).
    - `PORT`: Server port (default 3000).

**Run:**
`node index.js`

### 2. Teaser Poster (`scripts/post_teaser.py`)
A Python script that posts a summary to Farcaster with the link to your running server.

**Usage:**
`python3 scripts/post_teaser.py --text "My Teaser Text" --url "http://<your-server-ip>:3000/full-report"`

## Workflow
1.  Start the server.
2.  Ensure it is accessible (locally or via tunnel/public IP).
3.  Run the teaser script to drive traffic to the link.
