import crypto from 'crypto';

import bcrypt from 'bcryptjs';

import { User } from './user.model';

export async function getUserById(userId: string) {
  return User.findOne({ _id: userId, isDeleted: false }).lean();
}

export async function updateUserById(userId: string, patch: Record<string, unknown>) {
  return User.findOneAndUpdate({ _id: userId, isDeleted: false }, patch, { returnDocument: 'after' }).lean();
}

export async function softDeleteUserById(userId: string) {
  return User.findOneAndUpdate(
    { _id: userId, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), sessions: [] },
    { returnDocument: 'after' }
  ).lean();
}

export function sha256Hex(input: string) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export async function setPassword(userId: string, newPassword: string) {
  const passwordHash = await bcrypt.hash(newPassword, 10);
  return User.updateOne(
    { _id: userId, isDeleted: false },
    { passwordHash, passwordResetTokenHash: undefined, passwordResetExpiresAt: undefined, sessions: [] }
  );
}

