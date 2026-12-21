
const crypto = require("crypto");

const BASE_URL = (process.env.SSENTEZO_BASE_URL || "").replace(/\/$/, "");
const FRONTEND_URL = process.env.FRONTEND_URL || "https://kisakyemarket.online";

function reply(statusCode, data) {
    return {
        statusCode,
        headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": FRONTEND_URL,
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
        },
        body: JSON.stringify(data)
    };
}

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

function normalizePhone(number) {
    let phone = String(number || "").replace(/[\s-]/g, "");

    if (phone.startsWith("+256")) {
        phone = phone.slice(1);
    }

    if (phone.startsWith("0")) {
        phone = "256" + phone.slice(1);
    }

    return /^256[237]\d{8}$/.test(phone) ? phone : null;
}

exports.handler = async (event) => {
    if (event.httpMethod === "OPTIONS") {
        return reply(200, { success: true });
    }

    const path = event.path.replace(
        /^\/\.netlify\/functions\/ssentezo/,
        ""
    );

    if (event.httpMethod === "GET" && path === "/api/payment/status") {
        return reply(200, {
            server: "online",
            provider: "Ssentezo Wallet",
            networks: ["MTN Mobile Money", "Airtel Money"],
            configured: Boolean(
                process.env.SSENTEZO_API_USERNAME &&
                process.env.SSENTEZO_API_KEY &&
                BASE_URL
            )
        });
    }

    if (
        event.httpMethod === "POST" &&
        path === "/api/ssentezo/request-payment"
    ) {
        try {
            const body = JSON.parse(event.body || "{}");
            const phone = normalizePhone(body.payerNumber);
            const plans = {
    daily: { amount: 1000, days: 1 },
    weekly: { amount: 2500, days: 7 },
    monthly: { amount: 4500, days: 30 }
};

const planName = String(body.plan || "").toLowerCase();
const selectedPlan = plans[planName];

if (!selectedPlan) {
    return reply(400, {
        success: false,
        message: "Please select a valid subscription plan."
    });
}

const amount = selectedPlan.amount;
const durationDays = selectedPlan.days;



           
            const externalReference = "KSK-" + crypto.randomUUID();

            const response = await fetch(`${BASE_URL}/deposit`, {
                method: "POST",
                headers: {
                    Authorization: getAuthHeader(),
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify({
                    externalReference,
                    msisdn: phone,
                    amount,
                    currency: "UGX",
                    reason: `Kisakye Marketplace ${planName} subscription`
                })
            });

            const data = await response.json();

            if (!response.ok || data.response !== "OK") {
    const providerMessage =
        typeof data.error === "string"
            ? data.error
            : data.error?.message ||
              data.message ||
              data.description ||
              `Ssentezo returned HTTP ${response.status}.`;

    console.error("Ssentezo payment rejected:", {
        httpStatus: response.status,
        providerResponse: data.response,
        message: providerMessage
    });

    return reply(502, {
        success: false,
        message: providerMessage
    });
}

            return reply(202, {
                success: true,
                message: "Payment prompt requested. Approve it on your phone.",
                externalReference,
amount,
plan: planName,
durationDays,
status: data.data?.transactionStatus || "PENDING"
            });

        } catch (error) {
            console.error("Payment request error:", error.message);
            return reply(500, {
                success: false,
                message: "Payment request failed."
            });
        }
    }

    const statusMatch = path.match(
        /^\/api\/ssentezo\/payment-status\/(KSK-[a-f0-9-]{36})$/i
    );

    if (event.httpMethod === "GET" && statusMatch) {
        try {
            const reference = statusMatch[1];

            const response = await fetch(
                `${BASE_URL}/get_status/${encodeURIComponent(reference)}`,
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
                return reply(502, {
                    success: false,
                    message: data.error?.message ||
                        "Unable to verify payment."
                });
            }

            const transaction = data.data || {};

            return reply(200, {
                success: true,
                externalReference: transaction.externalReference,
                status: transaction.transactionStatus,
                amount: transaction.amount,
                currency: transaction.currency,
                phone: transaction.msisdn
            });

        } catch (error) {
            console.error("Payment status error:", error.message);
            return reply(500, {
                success: false,
                message: "Payment verification failed."
            });
        }
    }

    return reply(404, {
        success: false,
        message: "Endpoint not found."
    });
};
