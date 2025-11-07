import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  timeSlot: {
    type: String,
    enum: ['morning', 'late-morning', 'afternoon', 'evening', 'night'],
    required: true
  },
  notificationDate: {
    type: Date,
    required: true,
    index: true
  },
  sentAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index to prevent duplicate notifications for same patient, slot, and date
notificationSchema.index({ patientId: 1, timeSlot: 1, notificationDate: 1 }, { unique: true });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;

