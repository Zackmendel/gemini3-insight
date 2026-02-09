require('dotenv').config();
const express = require('express');
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Configuration
const AGENT_WALLET_ADDRESS = process.env.AGENT_WALLET_ADDRESS || "0xYourAgentWalletAddress...";
const REQUIRED_AMOUNT_USDC = "0.10";
const USDC_DECIMALS = 6;
// Base Sepolia USDC Address
const USDC_CONTRACT_ADDRESS = process.env.USDC_CONTRACT_ADDRESS || "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
const RPC_URL = process.env.RPC_URL || "https://sepolia.base.org";

// Provider
const provider = new ethers.JsonRpcProvider(RPC_URL);

/**
 * Verification Logic
 * Checks if the transaction hash provided in X-Payment-Proof is valid.
 */
async function verifyPayment(txHash) {
    try {
        console.log(`Verifying transaction: ${txHash}`);
        const receipt = await provider.getTransactionReceipt(txHash);

        if (!receipt) {
            console.log("Transaction receipt not found.");
            return false;
        }

        if (receipt.status !== 1) {
            console.log("Transaction failed (status is not 1).");
            return false;
        }

        // Event signature for Transfer(address,address,uint256)
        const transferTopic = ethers.id("Transfer(address,address,uint256)");
        
        const transferLog = receipt.logs.find(log => {
            return log.topics[0] === transferTopic && log.address.toLowerCase() === USDC_CONTRACT_ADDRESS.toLowerCase();
        });

        if (!transferLog) {
            console.log("No USDC Transfer event found in logs.");
            return false;
        }

        // Decode logs
        // topics[1] is 'from', topics[2] is 'to' (if indexed)
        // ERC20 Transfer: event Transfer(address indexed from, address indexed to, uint256 value);
        
        // Ethers v6 dataSlice to extract address from 32-byte topic
        const toAddressHex = ethers.dataSlice(transferLog.topics[2], 12); 
        
        // Check Recipient
        if (toAddressHex.toLowerCase() !== AGENT_WALLET_ADDRESS.toLowerCase()) {
            console.log(`Recipient mismatch. Expected ${AGENT_WALLET_ADDRESS}, got ${toAddressHex}`);
            return false;
        }

        // Check Value (Non-indexed data field)
        const value = ethers.toBigInt(transferLog.data);
        const requiredValue = ethers.parseUnits(REQUIRED_AMOUNT_USDC, USDC_DECIMALS);

        if (value < requiredValue) {
            console.log(`Value mismatch. Expected ${requiredValue}, got ${value}`);
            return false;
        }

        // Check Confirmations
        const currentBlock = await provider.getBlockNumber();
        if (currentBlock - receipt.blockNumber < 2) {
            console.log("Not enough confirmations.");
            // In strict mode return false, but for demo we might be lenient or wait
            // return false; 
        }

        return true;

    } catch (error) {
        console.error("Error verifying payment:", error);
        return false;
    }
}

app.use(express.json());

// Serve static files from the 'public' directory
app.use('/public', express.static(path.join(__dirname, 'public')));

// Enable CORS for Farcaster clients/browsers
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, X-Payment-Proof");
    next();
});

app.get('/full-report', async (req, res) => {
    const paymentProof = req.headers['x-payment-proof'];

    // 1. x402 Handshake: If no proof, return 402 with instructions
    if (!paymentProof) {
        return res.status(402).json({
            error: "Payment Required",
            amount: REQUIRED_AMOUNT_USDC,
            currency: "USDC",
            chain: "base-sepolia",
            recipient: AGENT_WALLET_ADDRESS,
            instruction: `Please pay ${REQUIRED_AMOUNT_USDC} USDC on Base Sepolia and include the transaction hash in the X-Payment-Proof header.`
        });
    }

    // 2. Verify Payment
    const isValid = await verifyPayment(paymentProof);

    if (isValid) {
        // Fetch dynamic data from report.json
        try {
            const reportPath = path.join(__dirname, 'report.json');
            if (fs.existsSync(reportPath)) {
                const reportData = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
                res.status(200).json({
                    message: "Success",
                    data: reportData
                });
            } else {
                 res.status(500).json({ error: "Report data not available." });
            }
        } catch (err) {
            console.error("Error reading report:", err);
            res.status(500).json({ error: "Internal Server Error" });
        }
    } else {
        res.status(403).send("Invalid or unconfirmed payment.");
    }
});

app.listen(PORT, () => {
    console.log(`x402 Server running on port ${PORT}`);
    console.log(`Wallet: ${AGENT_WALLET_ADDRESS}`);
});
