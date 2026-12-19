
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
require("dotenv").config();

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL
}));

app.use(express.json());

const BASE_URL = process.env.SSENTEZO_BASE_URL;

function getAuthHeader() {
    const username = process.env.SSENTEZO_API_USERNAME;
    const apiKey = process.env.SSENTEZO_API_KEY;

    if (!username || !apiKey || !BASE_URL) {
        throw new Error("Ssentezo credentials are not configured.");
    }

    return "Basic " + Buffer.from(
        `${username}:${apiKey}`
    ).toString("base64");
}

// Validate Ugandan mobile numbers
function normalizePhone(number) {
    let phone = String(number || "").replace(/[\s-]/g, "");

    if (phone.startsWith("+256")) {
        phone = phone.slice(1);
    }

    if (phone.startsWith("0")) {
        phone = "256" + phone.slice(1);
    }

    if (!/^256[237]\d{8}$/.test(phone)) {
        return null;
    }

    return phone;
}

// HOME
app.get("/", (req, res) => {
    res.send("Kisakye Marketplace Ssentezo Payment Server is running!");
});

// SERVER STATUS
app.get("/api/payment/status", (req, res) => {
    res.json({
        server: "online",
        provider: "Ssentezo Wallet",
        networks: ["MTN Mobile Money", "Airtel Money"],
        configured: Boolean(
            process.env.SSENTEZO_API_USERNAME &&
            process.env.SSENTEZO_API_KEY &&
            BASE_URL
        )
    });
});

// REQUEST MOBILE MONEY PAYMENT
app.post("/api/ssentezo/request-payment", async (req, res) => {
    try {
        const { payerNumber, amount, plan } = req.body;

        const phone = normalizePhone(payerNumber);
        const paymentAmount = Number(amount);

        if (!phone) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid Ugandan mobile money number."
            });
        }

        if (
            !Number.isSafeInteger(paymentAmount) ||
            paymentAmount < 500 ||
            paymentAmount > 7000000
        ) {
            return res.status(400).json({
                success: false,
                message: "Amount must be between UGX 500 and UGX 7,000,000."
            });
        }

        const externalReference =
            "KSK-" + crypto.randomUUID();

        const response = await fetch(
            `${BASE_URL}/api/deposit`,
            {
                method: "POST",
                headers: {
                    Authorization: getAuthHeader(),
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify({
                    externalReference,
                    msisdn: phone,
                    amount: paymentAmount,
                    currency: "UGX",
                    reason: "Kisakye Marketplace payment"
                })
            }
        );

        const data = await response.json();

        if (!response.ok || data.response !== "OK") {
            return res.status(502).json({
                success: false,
                message: data.error?.message ||
                    "Ssentezo could not initiate payment."
            });
        }

        res.status(202).json({
            success: true,
            message: "Payment prompt requested. Approve it on your phone.",
            externalReference,
            amount: paymentAmount,
            plan: plan || null,
            status: data.data?.transactionStatus || "PENDING"
        });

    } catch (error) {
        console.error("Ssentezo payment error:", error.message);

        res.status(500).json({
            success: false,
            message: "Payment request failed."
        });
    }
});

// CHECK PAYMENT STATUS
app.get("/api/ssentezo/payment-status/:reference", async (req, res) => {
    try {
        const reference = req.params.reference;

        if (!/^KSK-[a-f0-9-]{36}$/i.test(reference)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment reference."
            });
        }

        const response = await fetch(
            `${BASE_URL}/api/get_status/${encodeURIComponent(reference)}`,
            {
                method: "POST",
                headers: {
                    Authorization: getAuthHeader(),
                    "Content-Type": "application/json",
                    Accept: "application/json"
                }
            }
        );

        const data = await response.json();

        if (!response.ok || data.response !== "OK") {
            return res.status(502).json({
                success: false,
                message: data.error?.message ||
                    "Unable to verify payment."
            });
        }

        const transaction = data.data || {};

        res.json({
            success: true,
            externalReference: transaction.externalReference,
            status: transaction.transactionStatus,
            amount: transaction.amount,
            currency: transaction.currency,
            phone: transaction.msisdn
        });

    } catch (error) {
        console.error("Ssentezo status error:", error.message);

        res.status(500).json({
            success: false,
            message: "Payment verification failed."
        });
    }
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Kisakye payment server running on port ${PORT}`);
});
