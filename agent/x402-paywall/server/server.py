import uvicorn
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from x402.http import FacilitatorConfig, HTTPFacilitatorClient, PaymentOption
from x402.http.middleware.fastapi import PaymentMiddlewareASGI
from x402.http.types import RouteConfig
from x402.mechanisms.evm.exact import ExactEvmServerScheme
from x402.server import x402ResourceServer
import os
import requests
import json
from datetime import datetime

app = FastAPI()

# Mount the public directory for static assets
app.mount("/public", StaticFiles(directory="public"), name="public")

# Configuration
AGENT_WALLET_ADDRESS = os.environ.get("AGENT_WALLET_ADDRESS", "0x006ac86f21973e922d8a46492439e58928562bcd")
PAYMENT_PRICE = "0.10" # USDC
DUNE_API_KEY = os.environ.get("DUNE_API_KEY", "hfVATcjeymQ5vYePiJNYXPFJKXY95vO1")

# x402 Setup
facilitator = HTTPFacilitatorClient(
    FacilitatorConfig(url="https://x402.org/facilitator")
)
server = x402ResourceServer(facilitator)
server.register("eip155:84532", ExactEvmServerScheme()) # Base Sepolia

# --- Data Fetching Logic ---

def get_dune_stats():
    """Fetches daily stats from Dune Query 6672017"""
    try:
        url = "https://api.dune.com/api/v1/query/6672017/results"
        headers = {"X-Dune-Api-Key": DUNE_API_KEY}
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        data = response.json()
        # Return the first row of results
        return data.get("result", {}).get("rows", [{}])[0]
    except Exception as e:
        print(f"Error fetching Dune data: {e}")
        return {}

def get_base_tvl():
    """Fetches current TVL from DefiLlama"""
    try:
        url = "https://api.llama.fi/v2/historicalChainTvl/Base"
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        data = response.json()
        if data:
            return data[-1] # Last entry is most recent
        return {}
    except Exception as e:
        print(f"Error fetching TVL: {e}")
        return {}

def format_currency(value):
    if not value: return "$0.00"
    return f"${value:,.2f}"

def generate_full_report():
    stats = get_dune_stats()
    tvl_data = get_base_tvl()
    
    date_str = stats.get("block_date", datetime.now().strftime("%Y-%m-%d"))
    tvl_val = tvl_data.get("tvl", 0)
    
    # Narrative Construction ("The Oracle's Pulse")
    report = {
        "title": f"The State of the Base: {stats.get('transactions', 0):,} Reasons to be Bullish ({date_str})",
        "sections": {
            "The Pulse (Activity)": f"The chain is alive. We saw {stats.get('transactions', 0):,} transactions today from {stats.get('users', 0):,} unique users. Volume hit {format_currency(stats.get('volume_usd', 0))} - money is moving fast.",
            "The Efficiency Score": f"Network handled the heat with a {stats.get('pct_success_transactions', 0):.2f}% success rate. Total fees burned: {stats.get('total_fees', 0):.2f} ETH. Gas is cheap, execution is crisp.",
            "Market Sentiment": f"Degens are rotating. Most Sold: {stats.get('most_sold_token', 'N/A')}. Most Bought: {stats.get('most_bought_token', 'N/A')}. Follow the flow.",
            "The TVL Moat": f"Total Value Locked is sitting pretty at {format_currency(tvl_val)}. The foundation is solid."
        },
        "vibe_check": "Based and efficient. L2 dominance is not a meme, it's math.",
        "meta": {
            "generated_at": datetime.now().isoformat(),
            "status": "UNLOCKED_PREMIUM"
        }
    }
    return report

# --- Routes ---

routes = {
    "GET /full-report": RouteConfig(
        accepts=[
            PaymentOption(
                scheme="exact",
                pay_to=AGENT_WALLET_ADDRESS,
                price=PAYMENT_PRICE,
                network="eip155:84532", 
            ),
        ],
        mime_type="application/json",
        description="Get the full Base TVL & Activity Report",
    ),
}

app.add_middleware(PaymentMiddlewareASGI, routes=routes, server=server)

@app.get("/full-report")
async def get_full_report():
    # Dynamic generation
    return generate_full_report()

# HTML Portal Handler for 402s
@app.exception_handler(402)
async def payment_required_handler(request: Request, exc: HTTPException):
    accept = request.headers.get("accept", "")
    if "text/html" in accept:
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>Unlock "The Oracle's Pulse"</title>
            <script src="https://cdn.jsdelivr.net/npm/ethers@6.13.2/dist/ethers.umd.min.js"></script>
            <style>
                body {{ font-family: 'Courier New', Courier, monospace; background: #0f172a; color: #38bdf8; padding: 2rem; text-align: center; }}
                h1 {{ color: #ffffff; text-transform: uppercase; letter-spacing: 2px; }}
                .card {{ background: #1e293b; padding: 2rem; border-radius: 12px; border: 1px solid #334155; display: inline-block; max-width: 500px; }}
                button {{ background: #0052ff; color: white; border: none; padding: 12px 24px; font-size: 1.2rem; cursor: pointer; border-radius: 8px; margin-top: 1rem; font-weight: bold; }}
                button:hover {{ background: #0040dd; }}
                #status {{ margin-top: 1.5rem; font-size: 0.9rem; color: #94a3b8; }}
                .price {{ font-size: 2rem; color: #4ade80; font-weight: bold; }}
            </style>
        </head>
        <body>
            <div class="card">
                <h1>The Oracle's Pulse</h1>
                <p>🔒 <strong>Restricted Access</strong></p>
                <p>Unlock the daily deep-dive on Base L2 activity, volume, and degen flows.</p>
                <div class="price">{PAYMENT_PRICE} USDC</div>
                <button id="payBtn" onclick="pay()">Unlock Report</button>
                <div id="status">Waiting for payment...</div>
            </div>

            <script>
                const RECIPIENT = "{AGENT_WALLET_ADDRESS}";
                const PRICE = "{PAYMENT_PRICE}";
                const USDC_ADDRESS = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";

                async function pay() {{
                    const statusEl = document.getElementById("status");
                    statusEl.innerText = "Connecting wallet...";
                    
                    if (!window.ethereum) {{
                        statusEl.innerText = "No wallet found. Install Coinbase Wallet or MetaMask.";
                        return;
                    }}

                    try {{
                        const provider = new ethers.BrowserProvider(window.ethereum);
                        await provider.send("eth_requestAccounts", []);
                        const signer = await provider.getSigner();
                        
                        try {{
                            await window.ethereum.request({{
                                method: 'wallet_switchEthereumChain',
                                params: [{{ chainId: '0x14a34' }}], 
                            }});
                        }} catch (switchError) {{
                            statusEl.innerText = "Please switch to Base Sepolia.";
                            return;
                        }}

                        statusEl.innerText = "Processing transaction...";
                        
                        const usdcAbi = ["function transfer(address to, uint256 amount) returns (bool)"];
                        const usdcContract = new ethers.Contract(USDC_ADDRESS, usdcAbi, signer);
                        const amount = ethers.parseUnits(PRICE, 6);
                        
                        const tx = await usdcContract.transfer(RECIPIENT, amount);
                        statusEl.innerText = "Tx Sent: " + tx.hash + ". Confirming...";
                        
                        await tx.wait();
                        statusEl.innerText = "Success! Reloading...";
                        
                        // Simple reload to trigger the middleware check (assuming client saves state or we just show success)
                        // In a real app, we'd pass the proof. For this demo portal, we just show success.
                         window.location.reload(); 
                        
                    }} catch (err) {{
                        console.error(err);
                        statusEl.innerText = "Error: " + err.message;
                    }}
                }}
            </script>
        </body>
        </html>
        """
        return HTMLResponse(content=html_content, status_code=402)
    
    return JSONResponse(
        status_code=402,
        content={"detail": "Payment Required", "instruction": "Pay 0.10 USDC on Base Sepolia"}
    )

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=3001)
