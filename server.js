import crypto from 'node:crypto';
import express from 'express';

const app = express();

// Keep rawBody so HMAC signature verification checks the exact bytes sent
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  })
);

const BASE_URL = process.env.SSENTEZO_BASE_URL || 'https://wallet.ssentezo.com/api';
const BASIC_TOKEN = Buffer.from(
  `${process.env.SSENTEZO_API_USER}:${process.env.SSENTEZO_API_KEY}`
).toString('base64');

const PLANS = {
  basic: { name: 'Basic Monthly', amount: 25000, durationDays: 30 },
  pro: { name: 'Pro Monthly', amount: 50000, durationDays: 30 },
};

// Replace these with real database tables
const payments = new Map();       // externalReference -> payment record
const subscriptions = new Map();  // userId -> subscription record
const processedEvents = new Set();// Ssentezo-Event-Id values already handled

// Helper: call Ssentezo REST API
async function ssentezoPost(path, body = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${BASIC_TOKEN}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Ssentezo error (${res.status})`);
  }
  return data;
}

// Helper: verify optional HMAC-SHA256 webhook signature
function verifySignature(req) {
  const secret = process.env.SSENTEZO_WEBHOOK_SECRET;
  if (!secret) return true; // Signing not enabled yet

  const timestamp = req.get('Ssentezo-Timestamp');
  const eventId = req.get('Ssentezo-Event-Id');
  const signature = req.get('Ssentezo-Signature');
  if (!timestamp || !eventId || !signature) return false;

  // Reject timestamps older/newer than 5 minutes
  const skew = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(skew) || skew > 300) return false;

  const expected =
    'v1=' +
    crypto
      .createHmac('sha256', secret)
      .update(`${timestamp}.${eventId}.${req.rawBody}`)
      .digest('hex');

  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// 1. Start a Mobile Money subscription payment
app.post('/api/subscriptions/checkout', async (req, res) => {
  try {
    const { userId, planId, msisdn, name } = req.body;
    const plan = PLANS[planId];
    if (!userId || !plan || !msisdn) {
      return res.status(400).json({ error: 'userId, valid planId, and msisdn are required.' });
    }

    // Must be unique per attempt (even if a request later fails)
    const externalReference = `sub_${userId}_${planId}_${crypto.randomUUID()}`;

    // Save pending record before calling Ssentezo
    payments.set(externalReference, {
      externalReference,
      userId,
      planId,
      amount: plan.amount,
      currency: 'UGX',
      status: 'PENDING',
    });

    const result = await ssentezoPost('/deposit', {
      externalReference,
      msisdn, // e.g. "256772123456" (MTN or Airtel auto-detected)
      amount: plan.amount,
      currency: 'UGX',
      reason: `${plan.name} subscription`,
      name,
      success_callback: `${process.env.APP_PUBLIC_URL}/api/webhooks/ssentezo`,
      failure_callback: `${process.env.APP_PUBLIC_URL}/api/webhooks/ssentezo`,
    });

    return res.status(202).json({
      externalReference,
      message: 'Check your phone and enter your Mobile Money PIN to complete payment.',
      providerStatus: result?.data?.transactionStatus || 'PENDING',
    });
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
});

// 2. Receive callback & ALWAYS re-verify with the status API
app.post('/api/webhooks/ssentezo', async (req, res) => {
  if (!verifySignature(req)) {
    return res.status(401).send('Invalid signature');
  }

  const eventId = req.get('Ssentezo-Event-Id');
  if (eventId && processedEvents.has(eventId)) {
    return res.status(200).json({ ok: true, duplicate: true });
  }

  const externalReference = req.body?.data?.externalReference;
  const payment = payments.get(externalReference);
  if (!payment) {
    // Unknown reference — return 200 so Ssentezo stops retrying, log for review
    return res.status(200).json({ ok: true, ignored: true });
  }

  // Already fulfilled? Don't extend the subscription twice
  if (payment.status === 'SUCCEEDED') {
    if (eventId) processedEvents.add(eventId);
    return res.status(200).json({ ok: true, alreadyFulfilled: true });
  }

  try {
    // Do NOT trust the callback payload directly — confirm via status API
    const statusRes = await ssentezoPost(`/get_status/${encodeURIComponent(externalReference)}`);
    const tx = statusRes?.data || statusRes;
    const txStatus = tx?.transactionStatus;
    const txAmount = Number(tx?.amount);
    const txCurrency = tx?.currency;

    if (
      txStatus === 'SUCCEEDED' &&
      txCurrency === payment.currency &&
      txAmount === payment.amount
    ) {
      payment.status = 'SUCCEEDED';
      const plan = PLANS[payment.planId];
      const existing = subscriptions.get(payment.userId);
      const now = Date.now();
      const baseTime = existing && existing.periodEnd > now ? existing.periodEnd : now;

      subscriptions.set(payment.userId, {
        userId: payment.userId,
        planId: payment.planId,
        status: 'ACTIVE',
        periodEnd: baseTime + plan.durationDays * 24 * 60 * 60 * 1000,
      });
    } else if (txStatus === 'FAILED') {
      payment.status = 'FAILED';
    }

    if (eventId) processedEvents.add(eventId);
    return res.status(200).json({ ok: true, status: payment.status });
  } catch (err) {
    // Return 500 so signed webhooks retry automatically
    return res.status(500).json({ error: 'Verification failed, retry later' });
  }
});

// 3. Daily renewal check (call from a cron job once per day)
function findExpiringSubscriptions(daysAhead = 3) {
  const now = Date.now();
  const cutoff = now + daysAhead * 24 * 60 * 60 * 1000;
  const expiring = [];

  for (const sub of subscriptions.values()) {
    if (sub.status === 'ACTIVE' && sub.periodEnd <= now) {
      sub.status = 'PAST_DUE';
    }
    if (sub.status === 'ACTIVE' && sub.periodEnd <= cutoff) {
      expiring.push(sub); // Email/SMS these users a renewal link (or re-trigger /deposit)
    }
  }
  return expiring;
}

app.listen(process.env.PORT || 3000, () => {
  console.log('Subscription server running');
});
