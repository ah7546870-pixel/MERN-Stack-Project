const cron = require('node-cron');
const RecurringPayment = require('../models/RecurringPayment');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');

const advanceDate = (date, frequency) => {
  const next = new Date(date);
  switch (frequency) {
    case 'daily':
      next.setDate(next.getDate() + 1);
      break;
    case 'weekly':
      next.setDate(next.getDate() + 7);
      break;
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      break;
    case 'yearly':
      next.setFullYear(next.getFullYear() + 1);
      break;
    default:
      next.setMonth(next.getMonth() + 1);
  }
  return next;
};

/**
 * Idempotent processor for due recurring payments.
 */
const processRecurringPayments = async () => {
  try {
    const now = new Date();
    const duePayments = await RecurringPayment.find({
      status: 'active',
      nextPaymentDate: { $lte: now },
    });

    for (const payment of duePayments) {
      // Idempotency check: ensure no transaction was already created for this payment on its due date
      const startOfDueDay = new Date(payment.nextPaymentDate);
      startOfDueDay.setHours(0, 0, 0, 0);
      const endOfDueDay = new Date(payment.nextPaymentDate);
      endOfDueDay.setHours(23, 59, 59, 999);

      const existing = await Transaction.findOne({
        user: payment.user,
        recurringPaymentId: payment._id,
        date: { $gte: startOfDueDay, $lte: endOfDueDay },
      });

      if (!existing) {
        await Transaction.create({
          user: payment.user,
          title: payment.name,
          amount: payment.amount,
          type: 'expense',
          category: payment.category,
          date: payment.nextPaymentDate,
          paymentMethod: payment.paymentMethod || 'UPI',
          description: `Auto-generated from recurring payment (${payment.frequency})`,
          recurringPaymentId: payment._id,
        });

        await Notification.create({
          user: payment.user,
          title: 'Recurring Payment Processed',
          message: `${payment.name} (${payment.amount}) was automatically recorded.`,
          type: 'recurring_reminder',
          metadata: { recurringPaymentId: payment._id },
        });
      }

      payment.lastProcessedDate = payment.nextPaymentDate;
      payment.nextPaymentDate = advanceDate(payment.nextPaymentDate, payment.frequency);
      await payment.save();
    }
  } catch (error) {
    console.error('Error processing recurring payments:', error.message);
  }
};

const startRecurringScheduler = () => {
  // Run every hour at minute 0
  cron.schedule('0 * * * *', () => {
    processRecurringPayments();
  });
};

module.exports = { processRecurringPayments, startRecurringScheduler, advanceDate };
