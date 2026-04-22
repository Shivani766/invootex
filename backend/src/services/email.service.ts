import { env } from '../config/env';

export async function sendPasswordResetEmail(opts: { to: string; resetUrl: string }) {
  // MVP-friendly: if SMTP is not configured, do not fail the request.
  // In production, wire up Nodemailer/Resend/SendGrid here.
  if (!env.SMTP_HOST || !env.EMAIL_FROM) {
    if (env.NODE_ENV === 'development') {
      console.log(`Password reset for ${opts.to}: ${opts.resetUrl}`);
    }
    return;
  }

  // TODO: implement provider-backed email sending in a later pass.
}

