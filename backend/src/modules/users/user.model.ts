import mongoose, { Schema, type InferSchemaType } from 'mongoose';

export type UserPlan = 'free' | 'pro';
export type SignatureType = 'font' | 'draw' | 'none';

const userSessionSchema = new Schema(
  {
    refreshTokenHash: { type: String, required: true },
    createdAt: { type: Date, required: true, default: Date.now },
    lastUsedAt: { type: Date, required: true, default: Date.now },
    userAgent: { type: String },
    ip: { type: String },
    revokedAt: { type: Date },
  },
  { _id: true }
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true, index: true },
    passwordHash: { type: String, required: true },

    plan: { type: String, enum: ['free', 'pro'], required: true, default: 'free' },

    signatureType: { type: String, enum: ['font', 'draw', 'none'], required: true, default: 'none' },
    signatureData: { type: String, default: '' },

    failedLoginCount: { type: Number, required: true, default: 0 },
    lockUntil: { type: Date },

    passwordResetTokenHash: { type: String },
    passwordResetExpiresAt: { type: Date },

    sessions: { type: [userSessionSchema], required: true, default: [] },

    isDeleted: { type: Boolean, required: true, default: false, index: true },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: mongoose.Types.ObjectId };

export const User = mongoose.models.User ?? mongoose.model('User', userSchema);

