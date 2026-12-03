const nodemailer = require('nodemailer');

const createTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[Email Service - Dev Mode] To: ${to} | Subject: ${subject}`);
    return { skipped: true };
  }

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'FinWise <noreply@finwise.app>',
    to,
    subject,
    text,
    html,
  });

  return info;
};

module.exports = { sendEmail };
