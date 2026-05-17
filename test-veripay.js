const crypto = require('crypto');
const https = require('https');

// Kredensial Sandbox
const API_KEY = "125|dlxuIZkH3LiR8sMHfAS9m4S7PAPgqM4Es2jwncJD17b3220e";
const SECRET_KEY = "GOMXLLN9O43ZM2HWFFGNRI52E3QUHOFB";
const BASE_URL = "veripay.site"; // Hostname only

const generateSignature = (method, timestamp) => {
    // Percobaan 2: key + timestamp (Reverting to original)
    const payload = API_KEY + timestamp;
    
    // Percobaan 1: timestamp + key (Gagal)
    // const payload = timestamp + API_KEY;
    
    console.log("Payload Signature:", payload);
    
    return crypto
        .createHmac("sha256", SECRET_KEY)
        .update(payload)
        .digest("base64");
};

const testAuth = () => {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = generateSignature("POST", timestamp);

    const postData = JSON.stringify({
        order_id: `TEST-${Date.now()}`,
        amount: 50000,
        return_url: "https://google.com",
        description: "Test Payment Description",
        product_detail: [
            {
                name: "Jasa Joki Skripsi",
                price: 50000,
                qty: 1
            }
        ],
        customer_detail: {
            name: "Test Customer",
            email: "test@example.com",
            phone: "08123456789"
        }
    });

    const options = {
        hostname: BASE_URL,
        path: '/api/v1/merchant/payments',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`,
            'x-api-key': API_KEY,
            'x-timestamp': timestamp,
            'x-signature': signature,
            'Content-Length': Buffer.byteLength(postData)
        }
    };

    console.log("Request Payload:", postData);
    console.log("Request Headers:", options.headers);

    const req = https.request(options, (res) => {
        console.log(`\nStatus Code: ${res.statusCode}`);
        
        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });

        res.on('end', () => {
            console.log('Response Body:', data);
        });
    });

    req.on('error', (e) => {
        console.error(`Problem with request: ${e.message}`);
    });

    req.write(postData);
    req.end();
};

testAuth();
