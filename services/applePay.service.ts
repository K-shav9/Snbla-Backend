import fs from "fs";
import https from "https";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

// Load Apple Pay Merchant Identity Certificate securely
// const agent = new https.Agent({
//     pfx: fs.readFileSync(process.env.MERCHANT_CERT_PATH as string),
//     passphrase: process.env.MERCHANT_CERT_PASSPHRASE as string,
//     minVersion: 'TLSv1.2'
// });
const agent = {};

interface ApplePayValidationRequest {
  validationURL: string;
}

export interface ApplePayPaymentData {
  data: string; // Encrypted payment data
  signature: string; // Apple-signed signature
  transactionId: string; // Unique transaction identifier
  version: string; // Encryption version (e.g., "EC_v1" or "Ed_v1")
}

/**
 * Extracts payment details from an Apple Pay token
 * @param {ApplePayPaymentData} paymentData - The Apple Pay token received from iOS
 * @returns {Promise<any>} - Extracted payment details or error
 */
export async function extractApplePayPaymentDetails(
  paymentData: ApplePayPaymentData
): Promise<any> {
  const { data, signature, transactionId, version } = paymentData;

  if (!data || !signature || !transactionId || !version) {
    throw new Error("Missing required Apple Pay payment details");
  }

  // Apple’s Verification URL
  const appleValidationURL = "https://sandbox.itunes.apple.com/verifyReceipt"; // Use production URL in live mode

  // async function validateApplePay(transactionId) {
  try {
    // Send request to Apple's receipt validation server
    const response = await fetch(appleValidationURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        "receipt-data": transactionId, // Send transaction ID for verification
        password: "YOUR_SHARED_SECRET", // Replace with your Apple shared secret
      }),
    });

    const result = await response.json();

    if (result.status === 0) {
      console.log("Apple Pay Transaction Verified:", result);
      //   saveTransactionToDatabase(result);
    } else {
      console.error("Apple Pay Verification Failed:", result);
    }
  } catch (error) {
    console.error("⚠️ Error Validating Apple Pay:", error);
  }
}

export async function validateApplePaySession({
  validationURL,
}: ApplePayValidationRequest): Promise<any> {
  if (!validationURL || !validationURL.startsWith("https://")) {
    throw new Error("Invalid validation URL");
  }

  console.log(`Validating Apple Pay session: ${validationURL}`);

  const payload = {
    merchantIdentifier: process.env.MERCHANT_ID, // Apple Pay Merchant ID
    displayName: process.env.MERCHANT_DISPLAY_NAME, // Store Name
    initiative: "web", // 'web' for Web Apple Pay, 'ios' for iOS SDK
    initiativeContext: process.env.MERCHANT_DOMAIN, // Your domain
  };

  try {
    const response = await fetch(validationURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      agent,
    });

    if (!response.ok) {
      console.error(`Apple Pay validation failed: ${response.status}`);
      throw new Error("Apple Pay validation request failed");
    }

    return await response.json();
  } catch (error) {
    console.error("Merchant validation error:", error);
    throw new Error("Merchant validation failed");
  }
}
