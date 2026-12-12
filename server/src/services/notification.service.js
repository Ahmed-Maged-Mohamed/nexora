import { prisma } from '../config/prisma.js';

export async function notify(userId, type, title, message, link = '', db = prisma) {
  return db.notification.create({
    data: { userId, type, title, message, link },
  });
}

export async function notifyMany(userIds, type, title, message, link = '', db = prisma) {
  const uniqueIds = [...new Set(userIds)];
  if (uniqueIds.length === 0) return;
  await db.notification.createMany({
    data: uniqueIds.map((userId) => ({ userId, type, title, message, link })),
  });
}

export async function listNotifications(userId) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

export async function markNotificationRead(userId, id) {
  const updated = await prisma.notification.updateMany({
    where: { id: Number(id), userId },
    data: { isRead: true },
  });
  return updated.count > 0;
}

export async function markAllNotificationsRead(userId) {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}
