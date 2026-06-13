const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASS,
  },
});

/**
 * Send an OTP email to a user
 * @param {string} to - Recipient email
 * @param {string} otp - 6-digit OTP
 */
const sendOTPEmail = async (to, otp) => {
  const mailOptions = {
    from: `"BiteRush 🍔" <${process.env.EMAIL}>`,
    to,
    subject: "Your BiteRush Password Reset OTP",
    html: `
      <div style="font-family: Inter, sans-serif; background: #0a0a0a; color: #f5f5f5; padding: 40px; border-radius: 12px; max-width: 480px; margin: auto;">
        <h2 style="color: #FF6B35; margin-bottom: 8px;">🍔 BiteRush</h2>
        <h3 style="margin-bottom: 24px;">Password Reset Request</h3>
        <p style="color: #9ca3af; margin-bottom: 24px;">
          You requested to reset your password. Use the OTP below. It expires in <strong style="color: #f5f5f5;">10 minutes</strong>.
        </p>
        <div style="background: #1a1a1a; border: 1px solid #262626; border-radius: 8px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <span style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #FF6B35;">${otp}</span>
        </div>
        <p style="color: #6b7280; font-size: 13px;">
          If you did not request this, please ignore this email. Your account is safe.
        </p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOTPEmail };
