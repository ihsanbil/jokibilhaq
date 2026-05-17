import axios from "axios";

export const sendWhatsAppOTP = async (phone: string, code: string) => {
  const token = process.env.FONNTE_TOKEN;

  if (!token) {
    console.warn("⚠️ FONNTE_TOKEN not found. WhatsApp OTP skipped.");
    console.log(`[DEV MODE] WhatsApp OTP for ${phone}: ${code}`);
    return false;
  }

  // Format phone number: Replace 08xx with 628xx if needed, though Fonnte handles diverse formats often.
  // Best practice: Ensure it starts with 62 or 08.
  let target = phone;
  if (target.startsWith("08")) {
    target = "62" + target.substring(1);
  }

  try {
    const response = await axios.post(
      "https://api.fonnte.com/send",
      {
        target: target,
        message: `*Joki Bilhaq*\n\nKode verifikasi Anda adalah: *${code}*\n\nJangan berikan kode ini kepada siapapun.\nKode berlaku 15 menit.`,
      },
      {
        headers: {
          Authorization: token,
        },
      }
    );

    console.log(`✅ WhatsApp OTP sent to ${target}:`, response.data);
    return true;
  } catch (error: any) {
    console.error("❌ Error sending WhatsApp OTP:", error.response?.data || error.message);
    return false;
  }
};
