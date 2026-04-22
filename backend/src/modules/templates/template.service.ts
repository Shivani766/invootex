import { Template } from './template.model';

const DEFAULT_TEMPLATES = [
  { name: 'Classic', slug: 'classic', availableOnPlan: 'free' as const },
  { name: 'Modern', slug: 'modern', availableOnPlan: 'pro' as const },
  { name: 'Minimal', slug: 'minimal', availableOnPlan: 'pro' as const },
];

export async function seedTemplatesIfEmpty() {
  const count = await Template.countDocuments({});
  if (count > 0) return;
  await Template.insertMany(DEFAULT_TEMPLATES);
}

export async function listTemplatesForPlan(plan: 'free' | 'pro') {
  const plans = plan === 'pro' ? ['free', 'pro'] : ['free'];
  return Template.find({ isActive: true, availableOnPlan: { $in: plans } })
    .sort({ availableOnPlan: 1, name: 1 })
    .lean();
}

