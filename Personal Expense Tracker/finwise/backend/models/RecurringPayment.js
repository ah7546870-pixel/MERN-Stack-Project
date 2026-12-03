const mongoose = require('mongoose');

const recurringPaymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Payment name is required'],
      trim: true,
      maxlength: [100, 'Payment name cannot exceed 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly'],
      default: 'monthly',
    },
    nextPaymentDate: {
      type: Date,
      required: [true, 'Next payment date is required'],
      index: true,
    },
    lastProcessedDate: {
      type: Date,
      default: null,
    },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Cash', 'Wallet', 'Other'],
      default: 'UPI',
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'cancelled'],
      default: 'active',
      index: true,
    },
  },
  { timestamps: true }
);

recurringPaymentSchema.index({ user: 1, status: 1, nextPaymentDate: 1 });

module.exports = mongoose.model('RecurringPayment', recurringPaymentSchema);
