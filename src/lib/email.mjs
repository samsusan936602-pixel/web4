const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

function clean(value) {
  return String(value || '').trim();
}

export const supportEmail = clean(process.env.SUPPORT_EMAIL) || 'support@makelora.com';
export const receivingEmail = clean(process.env.RECEIVING_EMAIL) || 'borisallen38@gmail.com';

export async function sendBrevoEmail({ to, subject, text, html = '' }) {
  const apiKey = clean(process.env.BREVO_API_KEY);
  if (!apiKey) throw new Error('BREVO_API_KEY is not configured.');

  const response = await fetch(BREVO_ENDPOINT, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      sender: { name: 'ORSC MAKEYON Support', email: supportEmail },
      to: [{ email: clean(to) }],
      replyTo: { email: supportEmail, name: 'ORSC MAKEYON Support' },
      subject: clean(subject),
      textContent: clean(text),
      htmlContent: html || `<p>${clean(text).replace(/\n/g, '<br />')}</p>`
    })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Brevo send failed (${response.status}): ${detail.slice(0, 300)}`);
  }
  return response.json();
}
