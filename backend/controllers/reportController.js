import AccountReport from '../models/AccountReport.js';
import User from '../models/User.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { emitToAdmins } from '../socket/socketManager.js';

export async function createAccountReport(req, res, next) {
  try {
    const { reportedUserId, reason, details = '' } = req.body;

    if (reportedUserId === req.user._id.toString()) {
      return next(new AppError('You cannot report your own account', 400));
    }

    const targetUser = await User.findById(reportedUserId);
    if (!targetUser) {
      return next(new AppError('Reported user account not found', 404));
    }

    const report = await AccountReport.create({
      reportedUserId,
      reporterUserId: req.user._id,
      reason: reason.trim(),
      details: details.trim(),
    });

    emitToAdmins('admin:report_created', {
      reportId: report._id,
      reportedUserId,
      reason: report.reason,
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Account report submitted for administrator review',
      data: report,
    });
  } catch (error) {
    return next(error);
  }
}
