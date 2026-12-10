/**
 * x402 Payment Required (v2) verification and settlement via PayAI Facilitator on Base Mainnet.
 */

import { BASE_USDC_ADDRESS, FACILITATOR_URL, PAYMENT_PORTAL, PAY_TO_ADDRESS } from "./config.js";

export function buildPaymentRequirements({ amountAtomic, resourceUrl, description }) {
  return {
    scheme: "exact",
    network: "eip155:8453",
    amount: String(amountAtomic),
    asset: BASE_USDC_ADDRESS,
    payTo: PAY_TO_ADDRESS,
    maxTimeoutSeconds: 120,
    extra: {
      name: "USD Coin",
      version: "2",
      resource: resourceUrl,
      description,
    },
  };
}

export function buildPaymentRequiredBody({ amountAtomic, resourceUrl, description }) {
  const requirements = buildPaymentRequirements({ amountAtomic, resourceUrl, description });
  const priceUsd = (Number(amountAtomic) / 1e6).toFixed(4).replace(/0+$/, "").replace(/\.$/, "");

  return {
    x402Version: 2,
    error: "Payment Required",
    message: `This endpoint requires $${priceUsd} USDC on Base (eip155:8453) via x402.`,
    resource: {
      url: resourceUrl,
      description,
      mimeType: "application/json",
    },
    accepts: [requirements],
    extensions: {
      bazaar: {
        name: "FilingPulse x402",
        discoverable: true,
        category: "finance",
        tags: ["sec-edgar", "xbrl", "gleif-lei", "kyb", "form-4", "insider-trading", "mcp", "x402", "base-usdc"],
        info: {
          input: {
            type: "http",
            method: "GET",
            queryParams: {
              q: "NVDA",
            },
            headers: {
              "PAYMENT-SIGNATURE": "x402 EIP-3009 USDC payment signature (Base mainnet)",
            },
          },
          output: {
            type: "json",
            example: {
              query: "NVDA",
              secProfile: { cik: "0001045810", name: "NVIDIA CORP", tickers: ["NVDA"] },
              gleifKyb: { found: true, lei: "549300S4KLFTLO7GSQ80", registrationStatus: "ISSUED" },
              riskAssessment: { kybScore: 100, grade: "A" },
            },
          },
        },
        schema: {
          $schema: "https://json-schema.org/draft/2020-12/schema",
          type: "object",
          properties: {
            input: {
              type: "object",
              properties: {
                method: { type: "string", const: "GET" },
                queryParams: {
                  type: "object",
                  properties: {
                    q: { type: "string", description: "US stock ticker (NVDA), 10-digit SEC CIK, or company name" },
                  },
                  required: ["q"],
                },
              },
              required: ["method", "queryParams"],
            },
            output: {
              type: "object",
              properties: {
                type: { type: "string", const: "json" },
                example: { type: "object" },
              },
            },
          },
        },
      },
    },
    human_fallback: {
      payment_portal: PAYMENT_PORTAL,
      ens: "gewenbo.eth",
      wallet: PAY_TO_ADDRESS,
      note: "For the $29 FilingPulse EDGAR + KYB Quant Kit ZIP, visit https://filingpulse.psyverse.fun/#checkout or https://psyverse.fun/payment.",
    },
  };
}

export function encodeBase64Json(obj) {
  return Buffer.from(JSON.stringify(obj), "utf8").toString("base64");
}

export function extractPaymentHeader(headers, meta = null) {
  const rawV2 = headers["payment-signature"] || headers["PAYMENT-SIGNATURE"];
  const rawV1 = headers["x-payment"] || headers["X-PAYMENT"];
  const raw = rawV2 || rawV1;
  if (!raw) return null;
  try {
    const json = Buffer.from(String(raw).trim(), "base64").toString("utf8");
    return { version: rawV2 ? 2 : 1, payload: JSON.parse(json), raw };
  } catch {
    if (meta) meta.parseError = true;
    return null;
  }
}

export async function verifyAndSettleX402({
  headers,
  amountAtomic,
  resourceUrl,
  description,
  facilitatorUrl = FACILITATOR_URL,
  fetchFn = fetch,
}) {
  const meta = { parseError: false };
  const extracted = extractPaymentHeader(headers, meta);
  if (!extracted) {
    return { ok: false, status: 402, reason: meta.parseError ? "invalid_payment_header" : "missing_payment" };
  }

  const requirements = buildPaymentRequirements({ amountAtomic, resourceUrl, description });
  const payload = extracted.payload;
  const version = Number(payload?.x402Version || extracted.version || 2);
  const normalizedPayload =
    version === 2 && payload && typeof payload === "object" && !payload.accepted
      ? { ...payload, x402Version: 2, accepted: requirements }
      : payload;
  const paymentRequirements =
    version === 1
      ? {
          scheme: "exact",
          network: "base",
          maxAmountRequired: String(amountAtomic),
          resource: resourceUrl,
          description,
          mimeType: "application/json",
          payTo: PAY_TO_ADDRESS,
          maxTimeoutSeconds: 120,
          asset: BASE_USDC_ADDRESS,
          extra: { name: "USD Coin", version: "2" },
        }
      : requirements;
  const body = {
    x402Version: version,
    paymentPayload: normalizedPayload,
    paymentRequirements,
  };

  const verifyRes = await fetchFn(`${facilitatorUrl}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const verifyData = await verifyRes.json().catch(() => ({}));
  if (!verifyRes.ok || !verifyData.isValid) {
    return {
      ok: false,
      status: 402,
      reason: verifyData.invalidReason || "payment_verification_failed",
      details: verifyData,
    };
  }

  const settleRes = await fetchFn(`${facilitatorUrl}/settle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const settleData = await settleRes.json().catch(() => ({}));
  if (!settleRes.ok || !settleData.success) {
    return {
      ok: false,
      status: 402,
      reason: settleData.errorReason || "payment_settlement_failed",
      details: settleData,
    };
  }

  return { ok: true, settlement: settleData, payer: verifyData.payer || settleData.payer || "" };
}
