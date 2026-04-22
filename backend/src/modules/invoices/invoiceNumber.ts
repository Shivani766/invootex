import { Types } from 'mongoose';
import { InvoiceCounter } from './invoiceCounter.model';

export async function nextInvoiceNumber(userId: string, now = new Date()) {
  const year = now.getUTCFullYear();
  const counter = await InvoiceCounter.findOneAndUpdate(
    { userId: new Types.ObjectId(userId), year },
    { $inc: { sequence: 1 } },
    { upsert: true, returnDocument: 'after' }
  );

  const seq = counter.sequence;
  const padded = String(seq).padStart(3, '0');
  return `INV-${year}-${padded}`;
}

