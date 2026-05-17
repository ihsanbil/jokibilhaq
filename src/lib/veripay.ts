import crypto from "crypto";
import axios from "axios";

// Hardcoded for debugging to match test-veripay.js success
// Credentials should come from env variables
const VERIPAY_API_KEY = process.env.VERIPAY_API_KEY || "";
const VERIPAY_SECRET_KEY = process.env.VERIPAY_SECRET_KEY || "";
const VERIPAY_BASE_URL = "https://veripay.site/api/v1";

export const generateSignature = (timestamp: string) => {
  // Verified via test-veripay.js: correct order is API_KEY + timestamp
  console.log("DEBUG: Generating Signature");
  console.log("DEBUG: API_KEY present:", !!VERIPAY_API_KEY);
  console.log("DEBUG: API_KEY length:", VERIPAY_API_KEY.length);
  console.log("DEBUG: Timestamp:", timestamp);
  
  const payload = VERIPAY_API_KEY + timestamp;
  console.log("DEBUG: Payload to sign:", payload);

  const signature = crypto
    .createHmac("sha256", VERIPAY_SECRET_KEY)
    .update(payload)
    .digest("base64");
    
  console.log("DEBUG: Generated Signature:", signature);
  return signature;
};

export const getVeripayHeaders = () => {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = generateSignature(timestamp);

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${VERIPAY_API_KEY}`,
    "x-api-key": VERIPAY_API_KEY,
    "x-timestamp": timestamp,
    "x-signature": signature,
  };
};

export const createPaymentRequest = async (
  orderId: string, 
  amount: number, 
  description?: string,
  customer?: { name: string; email?: string; phone?: string }
) => {
    const url = `${VERIPAY_BASE_URL}/merchant/payments`;
    const headers = getVeripayHeaders();
    
    const body = {
        order_id: orderId,
        amount: amount,
        description: description || "Pembayaran Joki Bilhaq",
        return_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/success`,
        // Required by Veripay
        product_detail: [
            {
                name: description || "Jasa Joki Skripsi",
                price: amount,
                qty: 1
            }
        ],
        customer_detail: {
            name: customer?.name || "Customer",
            email: customer?.email || "customer@jokibilhaq.site",
            phone: customer?.phone || "08000000000"
        }
    };

    console.log("Creating Payment at:", url);
    console.log("Body:", JSON.stringify(body, null, 2));

    try {
        const response = await axios.post(url, body, { headers });
        console.log("Veripay Response:", response.data);
        return response.data;
    } catch (error: any) {
        console.error("Veripay Error:", error.response?.data || error.message);
        throw error;
    }
}

export const getMerchantBalance = async () => {
    // HYPOTHETICAL ENDPOINT: /merchant/balance
    const url = `${VERIPAY_BASE_URL}/merchant/balance`;
    const headers = getVeripayHeaders();

    try {
        const response = await axios.get(url, { headers });
        return response.data; // Expected { balance: number }
    } catch (error: any) {
        console.error("Veripay Balance Error:", error.message);
        return { balance: 0 }; // Fallback
    }
}

export const requestWithdrawal = async (amount: number, bankDetails: { bank: string, number: string }) => {
    // HYPOTHETICAL ENDPOINT: /merchant/withdraw
    const url = `${VERIPAY_BASE_URL}/merchant/withdraw`;
    const headers = getVeripayHeaders();
    
    const body = {
        amount: amount,
        bank_name: bankDetails.bank,
        account_number: bankDetails.number
    };

    try {
        const response = await axios.post(url, body, { headers });
        return response.data;
    } catch (error: any) {
        console.error("Veripay Withdraw Error:", error.response?.data || error.message);
        throw error;
    }
}
