import Notification from '../models/Notification.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export async function getNotifications(req, res, next) {
  try {
    const notifications = await Notification.find({ recipientId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      recipientId: req.user._id,
      isRead: false,
    });

    return sendSuccess(res, {
      message: 'Notifications retrieved',
      data: {
        notifications,
        unreadCount,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipientId: req.user._id },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return next(new AppError('Notification not found', 404));
    }

    return sendSuccess(res, {
      message: 'Notification marked as read',
      data: notification,
    });
  } catch (error) {
    return next(error);
  }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    await Notification.updateMany(
      { recipientId: req.user._id, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    return sendSuccess(res, {
      message: 'All notifications marked as read',
      data: { updated: true },
    });
  } catch (error) {
    return next(error);
  }
}
