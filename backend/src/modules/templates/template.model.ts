import mongoose, { Schema, type InferSchemaType } from 'mongoose';

export type TemplatePlan = 'free' | 'pro';

const templateSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true, index: true },
    previewUrl: { type: String, default: '' },
    availableOnPlan: { type: String, enum: ['free', 'pro'], required: true, default: 'free' },
    defaultFont: { type: String, default: 'DM Sans' },
    defaultColorScheme: { type: String, default: 'royal' },
    isActive: { type: Boolean, required: true, default: true, index: true },
  },
  { timestamps: true }
);

export type TemplateDoc = InferSchemaType<typeof templateSchema> & { _id: mongoose.Types.ObjectId };

export const Template = mongoose.models.Template ?? mongoose.model('Template', templateSchema);

