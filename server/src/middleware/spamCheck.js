const crypto = require('crypto');

const DEV_SPAM_FALLBACK = 'apexbuild_spam_guard_secret_2026';
const isProd = process.env.NODE_ENV === 'production';
const isVercel = Boolean(process.env.VERCEL);

function getChallengeSecret() {
  if (isProd && !process.env.SPAM_SECRET && !process.env.JWT_SECRET) {
    const err = new Error('JWT_SECRET or SPAM_SECRET must be set when NODE_ENV=production.');
    err.status = 500;
    throw err;
  }
  return process.env.SPAM_SECRET || process.env.JWT_SECRET || DEV_SPAM_FALLBACK;
}

if (isProd && !isVercel && !process.env.SPAM_SECRET && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET or SPAM_SECRET must be set when NODE_ENV=production.');
}

function createSpamChallenge() {
  const secret = getChallengeSecret();
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 8) + 1;
  const answer = String(a + b);
  const expiresAt = Date.now() + 30 * 60 * 1000; // 30 minutes
  const nonce = crypto.randomBytes(6).toString('hex');
  const payload = `${answer}:${expiresAt}:${nonce}`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return {
    question: `Security Check: What is ${a} + ${b}?`,
    challengeToken: Buffer.from(`${expiresAt}:${nonce}:${sig}`).toString('base64'),
  };
}

function verifySpamProtection(req, res, next) {
  const { websiteHoneypot, challengeToken, challengeAnswer } = req.body || {};

  // Honeypot field must remain blank
  if (websiteHoneypot && String(websiteHoneypot).trim() !== '') {
    return res.status(400).json({ error: 'Spam protection triggered.' });
  }

  if (!challengeToken || challengeAnswer === undefined || challengeAnswer === '') {
    return res.status(400).json({ error: 'Please complete the security verification check.' });
  }

  let secret;
  try {
    secret = getChallengeSecret();
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }

  try {
    const decoded = Buffer.from(String(challengeToken), 'base64').toString('utf8');
    const [expiresAtStr, nonce, sig] = decoded.split(':');
    const expiresAt = Number(expiresAtStr);
    if (!expiresAt || Date.now() > expiresAt) {
      return res.status(400).json({ error: 'Verification expired. Please refresh the security check.' });
    }
    const expectedPayload = `${String(challengeAnswer).trim()}:${expiresAt}:${nonce}`;
    const expectedSig = crypto.createHmac('sha256', secret).update(expectedPayload).digest('hex');
    if (sig !== expectedSig) {
      return res.status(400).json({ error: 'Incorrect security check answer. Please try again.' });
    }
    return next();
  } catch {
    return res.status(400).json({ error: 'Invalid verification token.' });
  }
}

module.exports = { createSpamChallenge, verifySpamProtection };
