const axios = require('axios');
const nodemailer = require('nodemailer');
const logger = require('./logger');

let cachedTransporter = null;

const RESEND_PLACEHOLDERS = new Set([
  'your_resend_api_key',
  're_your_resend_api_key',
  're_placeholder',
]);

const SMTP_USER_PLACEHOLDERS = new Set([
  'your_email@example.com',
  'your_email@gmail.com',
]);

const SMTP_PASS_PLACEHOLDERS = new Set([
  'your_app_password',
  'your_email_app_password',
]);

function getSmtpTransporter() {
  const user = (process.env.EMAIL_USER || '').trim();
  const pass = process.env.EMAIL_PASS || '';

  if (
    !user ||
    !pass ||
    SMTP_USER_PLACEHOLDERS.has(user.toLowerCase()) ||
    SMTP_PASS_PLACEHOLDERS.has(pass)
  ) {
    return null;
  }

  if (cachedTransporter) return cachedTransporter;

  cachedTransporter = nodemailer.createTransport({
    service: 'Gmail',
    pool: true,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: { user, pass },
  });

  return cachedTransporter;
}

/**
 * Sends transactional email using Resend API (preferred when RESEND_API_KEY is valid),
 * falling back to Nodemailer SMTP when EMAIL_USER/EMAIL_PASS are configured.
 */
const sendEmail = async (to, subject, text, html = null) => {
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const fromAddress =
    (process.env.EMAIL_FROM || '').trim() ||
    'Radiant Skincare <onboarding@resend.dev>';

  const hasValidResendKey =
    Boolean(resendKey) && !RESEND_PLACEHOLDERS.has(resendKey.toLowerCase());

  if (hasValidResendKey) {
    const payload = {
      from: fromAddress,
      to: Array.isArray(to) ? to : [to],
      subject,
      text,
    };
    if (html) payload.html = html;

    try {
      await axios.post('https://api.resend.com/emails', payload, {
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });
      return { provider: 'resend' };
    } catch (resendErr) {
      logger.warn('Resend email delivery failed, checking SMTP fallback', {
        status: resendErr.response?.status || null,
        message: resendErr.message,
      });

      const fallbackTransporter = getSmtpTransporter();
      if (!fallbackTransporter) {
        throw resendErr;
      }
      await fallbackTransporter.sendMail({
        from: `"Radiant Skincare" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        ...(html ? { html } : {}),
      });
      return { provider: 'smtp-fallback' };
    }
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
