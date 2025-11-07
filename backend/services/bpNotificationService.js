import User from '../models/User.js';
import BPReading from '../models/BPReading.js';
import Notification from '../models/Notification.js';
import { getCurrentTimeSlot, getStartOfDay, getEndOfDay, getAllTimeSlots } from '../utils/timeSlotHelper.js';
import { sendBPReminderEmail } from '../utils/emailService.js';

/**
 * Check for active time slots and send notifications to patients
 * This function should be called periodically (e.g., every hour)
 */
export async function checkAndSendBPNotifications() {
  try {
    const now = new Date();
    const currentSlot = getCurrentTimeSlot(now);
    
    // If no active time slot, skip
    if (!currentSlot) {
      return { checked: true, activeSlot: null, notificationsSent: 0 };
    }

    const todayStart = getStartOfDay(now);
    const todayEnd = getEndOfDay(now);
    
    // Get all patients
    const patients = await User.find({ role: 'patient', emailVerified: true })
      .select('_id email fullName doctorName');
    
    if (patients.length === 0) {
      return { checked: true, activeSlot: currentSlot, notificationsSent: 0 };
    }

    const slotInfo = getAllTimeSlots().find(s => s.id === currentSlot);
    const slotName = slotInfo?.name || currentSlot;
    const timeRange = slotInfo?.timeRange || '';

    let notificationsSent = 0;
    let errors = [];

    // Check each patient
    for (const patient of patients) {
      try {
        // Check if patient already has a reading for this time slot today
        const existingReading = await BPReading.findOne({
          patientId: patient._id,
          readingDate: {
            $gte: todayStart,
            $lte: todayEnd
          },
          timeSlot: currentSlot
        });

        // If patient already has reading for this slot, skip
        if (existingReading) {
          continue;
        }

        // Check if we already sent a notification for this slot today
        const existingNotification = await Notification.findOne({
          patientId: patient._id,
          timeSlot: currentSlot,
          notificationDate: {
            $gte: todayStart,
            $lte: todayEnd
          }
        });

        // If notification already sent, skip
        if (existingNotification) {
          continue;
        }

        // Send notification email
        const patientName = patient.fullName || patient.doctorName || 'Patient';
        const emailResult = await sendBPReminderEmail(
          patient.email,
          patientName,
          slotName,
          timeRange
        );

        if (emailResult.success) {
          // Record notification
          await Notification.create({
            patientId: patient._id,
            timeSlot: currentSlot,
            notificationDate: todayStart
          });
          notificationsSent++;
        } else {
          errors.push(`Failed to send to ${patient.email}: ${emailResult.error}`);
        }
      } catch (error) {
        console.error(`Error processing patient ${patient._id}:`, error);
        errors.push(`Error for patient ${patient.email}: ${error.message}`);
      }
    }

    return {
      checked: true,
      activeSlot: currentSlot,
      notificationsSent,
      errors: errors.length > 0 ? errors : undefined
    };
  } catch (error) {
    console.error('Error in checkAndSendBPNotifications:', error);
    return {
      checked: false,
      error: error.message
    };
  }
}

/**
 * Initialize the notification scheduler
 * This sets up a cron job to check for time slots every hour
 */
export async function initializeNotificationScheduler() {
  try {
    // Import cron dynamically to avoid issues with ES modules
    const cron = await import('node-cron');
    
    // Run at the start of each time slot (precise timing)
    // Morning: 6:00 AM
    cron.default.schedule('0 6 * * *', async () => {
      console.log(`[${new Date().toISOString()}] Morning slot notification check`);
      const result = await checkAndSendBPNotifications();
      console.log('Notification result:', result);
    });

    // Late Morning: 10:00 AM
    cron.default.schedule('0 10 * * *', async () => {
      console.log(`[${new Date().toISOString()}] Late Morning slot notification check`);
      const result = await checkAndSendBPNotifications();
      console.log('Notification result:', result);
    });

    // Afternoon: 2:00 PM (14:00)
    cron.default.schedule('0 14 * * *', async () => {
      console.log(`[${new Date().toISOString()}] Afternoon slot notification check`);
      const result = await checkAndSendBPNotifications();
      console.log('Notification result:', result);
    });

    // Evening: 6:00 PM (18:00)
    cron.default.schedule('0 18 * * *', async () => {
      console.log(`[${new Date().toISOString()}] Evening slot notification check`);
      const result = await checkAndSendBPNotifications();
      console.log('Notification result:', result);
    });

    // Night: 9:00 PM (21:00)
    cron.default.schedule('0 21 * * *', async () => {
      console.log(`[${new Date().toISOString()}] Night slot notification check`);
      const result = await checkAndSendBPNotifications();
      console.log('Notification result:', result);
    });

    // Also run every hour as a backup check
    cron.default.schedule('0 * * * *', async () => {
      console.log(`[${new Date().toISOString()}] Hourly BP notification check`);
      const result = await checkAndSendBPNotifications();
      if (result.notificationsSent > 0) {
        console.log(`Sent ${result.notificationsSent} notifications`);
      }
    });

    console.log('✅ BP notification scheduler initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize notification scheduler:', error);
    console.error('Make sure node-cron is installed: npm install node-cron');
  }
}

