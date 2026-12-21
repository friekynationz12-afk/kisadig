const SSENTEZO_BASE_URL = "https://wallet.ssentezo.com/api";

const PLANS = {
  daily: { amount: 1000, label: "Daily" },
  weekly: { amount: 2500, label: "Weekly" },
  monthly: { amount: 4500, label: "Monthly" },
};

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json",
};

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ success: false, message: "Use POST." }) };
  }

  try {
    const { payerNumber, plan } = JSON.parse(event.body || "{}");
    const planKey = String(plan || "").toLowerCase();
    const planInfo = PLANS[planKey];
    const rawPhone = String(payerNumber || "").replace(/\D/g, "");
    const msisdn = rawPhone.startsWith("0") ? "256" + rawPhone.slice(1) : rawPhone;

    if (!planInfo) {
      return { statusCode: 400, headers, body: JSON.stringify({ success: false, message: "Invalid plan." }) };
    }
    if (!/^256[0-9]{9}$/.test(msisdn)) {
      return { statusCode: 400, headers, body: JSON.stringify({ success: false, message: "Invalid Ugandan phone number." }) };
    }

    const externalReference = `kisakye_${planKey}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const basic = Buffer.from(
      `${process.env.SSENTEZO_API_USER}:${process.env.SSENTEZO_API_KEY}`
    ).toString("base64");

    const res = await fetch(`${SSENTEZO_BASE_URL}/deposit`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        externalReference,
        msisdn,
        amount: planInfo.amount,
        currency: "UGX",
        reason: `Kisakye ${planInfo.label} Seller Subscription`,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          message: data?.error?.message || data?.message || "Ssentezo rejected the request.",
        }),
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        externalReference,
        amount: planInfo.amount,
        currency: "UGX",
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, message: err.message }),
    };
  }
}
