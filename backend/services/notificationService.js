import nodemailer from 'nodemailer';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { emitToUser } from '../socket/socketManager.js';

let mailTransporter = null;

function getMailTransporter() {
  if (mailTransporter) return mailTransporter;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  mailTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  return mailTransporter;
}

/**
 * Optional email notification helper (only sends if SMTP credentials are configured).
 */
async function sendOptionalEmail(recipientEmail, subject, textBody) {
  const transporter = getMailTransporter();
  if (!transporter || !recipientEmail) return;
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@bloodconnect.local',
      to: recipientEmail,
      subject,
      text: textBody,
    });
  } catch (err) {
    console.warn('[Email Notification] Failed to send optional email:', err.message);
  }
}

/**
 * Future Firebase Cloud Messaging (FCM) hook for Android/iOS Flutter app.
 */
async function sendFcmPushIfConfigured(user, title, message, metadata = {}) {
  if (!process.env.FCM_SERVER_KEY || !user?.fcmToken) {
    return;
  }
  // Ready for firebase-admin / FCM HTTP v1 integration when mobile app is connected.
  console.log(`[FCM Ready] Queued mobile push for user ${user._id}: ${title} - ${message}`, metadata);
}

/**
 * Persist notification to MongoDB, push over Socket.IO to the user's private room,
 * and trigger optional email/FCM hooks.
 */
export async function createAndDispatchNotification({
  recipientId,
  relatedRequestId = null,
  type,
  title,
  message,
  metadata = {},
  sendEmail = false,
}) {
  const notification = await Notification.create({
    recipientId,
    relatedRequestId,
    type,
    title,
    message,
    metadata,
  });

  const payload = {
    id: notification._id,
    recipientId: notification.recipientId,
    relatedRequestId: notification.relatedRequestId,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    metadata: notification.metadata,
    isRead: notification.isRead,
    createdAt: notification.createdAt,
  };

  emitToUser(recipientId, 'notification:new', payload);

  if (sendEmail || process.env.FCM_SERVER_KEY) {
    const user = await User.findById(recipientId).select('+fcmToken');
    if (user) {
      if (sendEmail) {
        await sendOptionalEmail(user.email, `BloodConnect: ${title}`, message);
      }
      await sendFcmPushIfConfigured(user, title, message, metadata);
    }
  }

  return notification;
}
