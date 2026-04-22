import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const lineItemSchema = new Schema(
  {
    description: { type: String, required: true, trim: true },
    qty: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

<<<<<<< Updated upstream
const newItemSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    tax: { type: Number, required: true, min: 0, max: 100, default: 0 },
  },
  { _id: false }
);

=======
>>>>>>> Stashed changes
const invoiceSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },

    invoiceNumber: { type: String, required: true },
    status: { type: String, enum: ['draft', 'published', 'archived'], required: true, default: 'draft', index: true },

    templateId: { type: Schema.Types.ObjectId, required: false },
    font: { type: String, default: '' },
    colorScheme: { type: String, default: '' },

    from: { type: Object, required: true, default: {} },
    to: { type: Object, required: true, default: {} },

<<<<<<< Updated upstream
    // New fields
    businessDetails: { type: Object, default: {} },
    clientDetails: { type: Object, default: {} },
    invoiceDate: { type: Date },
    dueDate: { type: Date },
    items: { type: [newItemSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    taxTotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    paymentDetails: { type: Object, default: {} },
=======
    issueDate: { type: Date },
    dueDate: { type: Date },
>>>>>>> Stashed changes

    lineItems: { type: [lineItemSchema], required: true, default: [] },
    currency: { type: String, required: true, default: 'USD' },

    taxPercent: { type: Number, required: true, default: 0, min: 0, max: 100 },
<<<<<<< Updated upstream
    oldDiscount: {
=======
    discount: {
>>>>>>> Stashed changes
      type: {
        kind: { type: String, enum: ['flat', 'percent'], required: true, default: 'flat' },
        value: { type: Number, required: true, default: 0, min: 0 },
      },
      required: true,
      default: { kind: 'flat', value: 0 },
    },
    totals: {
      type: {
        subTotal: { type: Number, required: true, default: 0 },
        taxAmount: { type: Number, required: true, default: 0 },
        discountAmount: { type: Number, required: true, default: 0 },
        grandTotal: { type: Number, required: true, default: 0 },
      },
      required: true,
      default: { subTotal: 0, taxAmount: 0, discountAmount: 0, grandTotal: 0 },
    },

    notes: { type: String, default: '' },
    terms: { type: String, default: '' },
    signatureData: { type: String, default: '' },

    isDeleted: { type: Boolean, required: true, default: false, index: true },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

invoiceSchema.index({ userId: 1, invoiceNumber: 1 }, { unique: true });
invoiceSchema.index({ userId: 1, createdAt: -1 });

export type InvoiceDoc = InferSchemaType<typeof invoiceSchema> & { _id: mongoose.Types.ObjectId };

export const Invoice = mongoose.models.Invoice ?? mongoose.model('Invoice', invoiceSchema);

