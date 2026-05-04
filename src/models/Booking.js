import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    professionalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    date: {
      type: Date,
      required: [true, 'Please provide a booking date'],
    },
    time: {
      type: String,
      required: [true, 'Please provide a booking time'],
    },
    duration: {
      type: Number,
      default: 60,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
    totalAmount: {
      type: Number,
      required: [true, 'Please provide total amount'],
      min: 0,
    },
    notes: {
      type: String,
      default: null,
    },
    cancelReason: {
      type: String,
      default: null,
    },
    orderId: {
      type: String,
      default: null,
    },
    paymentId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ professionalId: 1, createdAt: -1 });
bookingSchema.index({ status: 1 });

export default mongoose.model('Booking', bookingSchema);
