const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

async function sendLeadNotification({ subject, html, text }) {
  const to = process.env.NOTIFY_EMAIL || 'leads@apexbuild.example.com';
  const mailer = getTransporter();
  if (!mailer) {
    console.log(`[NOTIFY:LOG] ${subject} -> ${to} | ${text || ''}`);
    return { delivered: false, mode: 'logged' };
  }
  try {
    await mailer.sendMail({
      from: `"ApexBuild Notifications" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html,
    });
    return { delivered: true, mode: 'smtp' };
  } catch (err) {
    console.warn(`[NOTIFY:ERR] Failed to send email notification: ${err.message}`);
    return { delivered: false, mode: 'error' };
  }
}

module.exports = { sendLeadNotification };
