# BP Time Slot Notification System

## Overview

The system automatically sends email notifications to patients when their BP reading time slots arrive. This ensures patients don't miss their scheduled readings throughout the day.

## How It Works

### Time Slots
The system monitors 5 time slots daily:
- **Morning**: 6-7 AM
- **Late Morning**: 10-11 AM
- **Afternoon**: 2-3 PM
- **Evening**: 6-7 PM
- **Night**: 9-10 PM

### Notification Logic

1. **Automatic Scheduling**: Cron jobs run at the start of each time slot (6:00, 10:00, 14:00, 18:00, 21:00)
2. **Patient Check**: System finds all verified patients
3. **Reading Check**: For each patient, checks if they already have a reading for the current time slot today
4. **Notification Check**: Verifies if a notification was already sent for this slot today
5. **Email Sending**: Sends reminder email if:
   - Patient hasn't completed the reading for this slot
   - Notification hasn't been sent yet for this slot today

### Prevention of Duplicates

- **Notification Model**: Tracks sent notifications with unique index on `(patientId, timeSlot, notificationDate)`
- **Reading Check**: Skips patients who already have readings for the current slot
- **One Notification Per Slot**: Each patient receives only one notification per time slot per day

## Email Content

The notification email includes:
- Personalized greeting with patient name
- Time slot name and time range
- Direct link to dashboard
- Professional styling

## Configuration

### Environment Variables

Make sure these are set in your `.env` file:

```env
# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL (for dashboard link in emails)
FRONTEND_URL=http://localhost:5173
```

### Cron Schedule

The system uses the following cron schedules:
- `0 6 * * *` - Morning (6:00 AM)
- `0 10 * * *` - Late Morning (10:00 AM)
- `0 14 * * *` - Afternoon (2:00 PM)
- `0 18 * * *` - Evening (6:00 PM)
- `0 21 * * *` - Night (9:00 PM)
- `0 * * * *` - Hourly backup check

## Database Models

### Notification Model
- `patientId`: Reference to patient
- `timeSlot`: Which time slot (morning, late-morning, etc.)
- `notificationDate`: Date of notification (start of day)
- `sentAt`: Timestamp when notification was sent
- Unique index prevents duplicate notifications

## Testing

To test the notification system:

1. **Manual Test**: You can manually trigger the check:
   ```javascript
   import { checkAndSendBPNotifications } from './services/bpNotificationService.js';
   await checkAndSendBPNotifications();
   ```

2. **Check Logs**: The system logs all notification activities:
   - When cron jobs run
   - How many notifications were sent
   - Any errors encountered

## Features

✅ Automatic email reminders at time slot start times
✅ Prevents duplicate notifications
✅ Skips patients who already completed readings
✅ Only sends to verified patients
✅ Professional email templates
✅ Error handling and logging
✅ Hourly backup check for missed slots

## Notes

- Notifications are sent at the **start** of each time slot (e.g., 6:00 AM for Morning)
- Patients who already completed their reading won't receive notifications
- Each patient gets maximum 5 notifications per day (one per slot)
- System automatically resets daily at midnight

