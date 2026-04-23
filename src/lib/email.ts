import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

const FROM = process.env.EMAIL_FROM || 'noreply@golfhero.com'

export async function sendWelcomeEmail(to: string, name: string) {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: '🏌️ Welcome to GolfHero!',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0f0f1e;color:#fff;padding:40px;border-radius:12px">
        <h1 style="color:#22c55e;margin-bottom:8px">Welcome, ${name}!</h1>
        <p>You're now part of GolfHero — where every swing helps change lives.</p>
        <p>Start entering your scores and you'll be entered into the monthly draw automatically.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display:inline-block;background:#22c55e;color:#000;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px">Go to Dashboard →</a>
        <hr style="border-color:#333;margin:32px 0">
        <p style="color:#888;font-size:12px">GolfHero · Making golf matter</p>
      </div>
    `,
  })
}

export async function sendDrawResultEmail(to: string, name: string, result: { match: string; prize: number }) {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: `🏆 You won the GolfHero Draw! ${result.match}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0f0f1e;color:#fff;padding:40px;border-radius:12px">
        <h1 style="color:#fbbf24">Congratulations, ${name}!</h1>
        <p>You matched <strong>${result.match}</strong> in this month's draw!</p>
        <p style="font-size:32px;color:#22c55e;font-weight:bold">£${result.prize.toFixed(2)}</p>
        <p>Please log in to verify your win and submit your proof of scores.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="display:inline-block;background:#fbbf24;color:#000;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px">Claim Your Prize →</a>
      </div>
    `,
  })
}

export async function sendPayoutEmail(to: string, name: string, amount: number) {
  await transporter.sendMail({
    from: FROM,
    to,
    subject: '💸 Your GolfHero Prize Payment is On Its Way!',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0f0f1e;color:#fff;padding:40px;border-radius:12px">
        <h1 style="color:#22c55e">Payment Confirmed!</h1>
        <p>Hi ${name}, your prize of <strong>£${amount.toFixed(2)}</strong> has been marked for payment.</p>
        <p>You'll receive your funds within 3-5 business days.</p>
      </div>
    `,
  })
}
