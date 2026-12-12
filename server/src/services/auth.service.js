import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';

const USER_PUBLIC_SELECT = {
  id: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  studentProfile: true,
  companyProfile: true,
};

export async function registerUser({ email, password, role, name }) {
  const normalizedEmail = email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.');
  }

  // NFR-01: bcrypt cost >= 10
  const passwordHash = await bcrypt.hash(password, 10);

  return prisma.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      role,
      ...(role === 'STUDENT'
        ? { studentProfile: { create: { fullName: name } } }
        : { companyProfile: { create: { companyName: name } } }),
    },
    select: USER_PUBLIC_SELECT,
  });
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { studentProfile: true, companyProfile: true },
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }
  if (user.status === 'SUSPENDED') {
    throw new AppError(403, 'ACCOUNT_SUSPENDED', 'Your account has been suspended.');
  }

  // Never return passwordHash (NFR-15)
  const safeUser = { ...user };
  delete safeUser.passwordHash;
  return safeUser;
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new AppError(400, 'WRONG_PASSWORD', 'Current password is incorrect.');
  }
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
}

export async function updateStudentProfile(userId, data) {
  return prisma.studentProfile.update({
    where: { userId },
    data,
  });
}

export async function updateCompanyProfile(userId, data) {
  return prisma.companyProfile.update({
    where: { userId },
    data,
  });
}
