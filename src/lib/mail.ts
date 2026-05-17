import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 465,
  secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendVerificationEmail = async (email: string, code: string) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn("⚠️ SMTP credentials not found. Email verification skipped.");
    console.log(`[DEV MODE] Verification Code for ${email}: ${code}`);
    return false;
  }

  const mailOptions = {
    from: process.env.FROM_EMAIL || '"Joki Bilhaq" <no-reply@jokibilhaq.com>',
    to: email,
    subject: "Kode Verifikasi Akun - Joki Bilhaq",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #3b82f6; text-align: center;">Verifikasi Akun Anda</h2>
        <p style="text-align: center; color: #555;">Terima kasih telah mendaftar di Joki Bilhaq. Gunakan kode di bawah ini untuk memverifikasi akun Anda:</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1e293b; background: #f1f5f9; padding: 10px 20px; border-radius: 8px;">${code}</span>
        </div>

        <p style="text-align: center; color: #888; font-size: 12px;">Kode ini berlaku selama 15 menit. Jangan berikan kode ini kepada siapapun.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="text-align: center; color: #aaa; font-size: 10px;">&copy; ${new Date().getFullYear()} Joki Bilhaq Team</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Verification email sent to ${email}`);
    return true;
  } catch (error) {
    console.error("❌ Error sending email:", error);
    return false;
  }
};
