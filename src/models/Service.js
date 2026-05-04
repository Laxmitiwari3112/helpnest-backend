import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a service title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide a description'],
    },
    category: {
      type: String,
      required: [true, 'Please specify a category'],
      enum: [
        'cleaning',
        'plumbing',
        'electrical',
        'carpentry',
        'tutoring',
        'fitness',
        'design',
        'writing',
        'photography',
        'other',
      ],
    },
    price: {
      type: Number,
      required: [true, 'Please provide a price'],
      min: 0,
    },
    duration: {
      type: Number,
      default: 60,
    },
    professionalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    images: [
      {
        type: String,
      },
    ],
  },
  { timestamps: true }
);

serviceSchema.index({ professionalId: 1 });
serviceSchema.index({ category: 1 });

export default mongoose.model('Service', serviceSchema);
