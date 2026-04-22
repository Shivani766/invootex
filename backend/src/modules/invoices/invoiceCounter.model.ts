import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const invoiceCounterSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    year: { type: Number, required: true, index: true },
    sequence: { type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

invoiceCounterSchema.index({ userId: 1, year: 1 }, { unique: true });

export type InvoiceCounterDoc = InferSchemaType<typeof invoiceCounterSchema> & { _id: mongoose.Types.ObjectId };

export const InvoiceCounter = mongoose.models.InvoiceCounter ?? mongoose.model('InvoiceCounter', invoiceCounterSchema);

