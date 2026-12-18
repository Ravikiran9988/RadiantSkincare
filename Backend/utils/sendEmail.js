const nodemailer = require('nodemailer');

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    throw new Error('EMAIL_USER and EMAIL_PASS must be configured to send emails');
  }

  cachedTransporter = nodemailer.createTransport({
    service: 'Gmail',
    pool: true,
    auth: { user, pass },
  });

  return cachedTransporter;
}

const sendEmail = async (to, subject, text) => {
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"Radiant Skincare" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
  });
};

module.exports = sendEmail;
