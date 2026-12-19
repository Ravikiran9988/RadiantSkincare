const axios = require('axios');
const nodemailer = require('nodemailer');

let cachedTransporter = null;

function getSmtpTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    return null;
  }

  cachedTransporter = nodemailer.createTransport({
    service: 'Gmail',
    pool: true,
    auth: { user, pass },
  });

  return cachedTransporter;
}

/**
 * Sends transactional email using Resend API (preferred when RESEND_API_KEY is set),
 * falling back to Nodemailer SMTP when EMAIL_USER/EMAIL_PASS are configured.
 */
const sendEmail = async (to, subject, text, html = null) => {
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const fromAddress =
    (process.env.EMAIL_FROM || '').trim() ||
    'Radiant Skincare <onboarding@resend.dev>';

  if (resendKey && resendKey !== 'your_resend_api_key') {
    const payload = {
      from: fromAddress,
      to: Array.isArray(to) ? to : [to],
      subject,
      text,
    };
    if (html) payload.html = html;

    await axios.post('https://api.resend.com/emails', payload, {
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
    return { provider: 'resend' };
  }

  const transporter = getSmtpTransporter();
  if (transporter) {
    await transporter.sendMail({
      from: `"Radiant Skincare" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      ...(html ? { html } : {}),
    });
    return { provider: 'smtp' };
  }

  throw new Error(
    'Email provider not configured: set RESEND_API_KEY (recommended) or EMAIL_USER/EMAIL_PASS in Backend .env'
  );
};

module.exports = sendEmail;
