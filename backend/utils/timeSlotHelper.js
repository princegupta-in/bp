// Helper functions for time slot management

/**
 * Get the current time slot based on the current time
 * @param {Date} date - Optional date to check (defaults to now)
 * @returns {string|null} - The time slot name or null if outside all slots
 */
export function getCurrentTimeSlot(date = new Date()) {
  const hour = date.getHours();
  
  // Morning: 6-7 AM
  if (hour >= 6 && hour < 7) {
    return 'morning';
  }
  // Late Morning: 10-11 AM
  if (hour >= 10 && hour < 11) {
    return 'late-morning';
  }
  // Afternoon: 2-3 PM
  if (hour >= 14 && hour < 15) {
    return 'afternoon';
  }
  // Evening: 6-7 PM
  if (hour >= 18 && hour < 19) {
    return 'evening';
  }
  // Night: 9-10 PM
  if (hour >= 21 && hour < 22) {
    return 'night';
  }
  
  return null;
}

/**
 * Get all time slots
 * @returns {Array} - Array of time slot objects
 */
export function getAllTimeSlots() {
  return [
    { id: 'morning', name: 'Morning', timeRange: '6-7 AM' },
    { id: 'late-morning', name: 'Late Morning', timeRange: '10-11 AM' },
    { id: 'afternoon', name: 'Afternoon', timeRange: '2-3 PM' },
    { id: 'evening', name: 'Evening', timeRange: '6-7 PM' },
    { id: 'night', name: 'Night', timeRange: '9-10 PM' }
  ];
}

/**
 * Get the start of day (midnight) for a given date
 * @param {Date} date - The date
 * @returns {Date} - Start of day
 */
export function getStartOfDay(date = new Date()) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start;
}

/**
 * Get the end of day (23:59:59) for a given date
 * @param {Date} date - The date
 * @returns {Date} - End of day
 */
export function getEndOfDay(date = new Date()) {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return end;
}

/**
 * Check if a time slot is valid for the current time
 * @param {string} timeSlot - The time slot to check
 * @param {Date} date - Optional date to check (defaults to now)
 * @returns {boolean} - True if the slot is valid for current time
 */
export function isValidTimeSlot(timeSlot, date = new Date()) {
  const currentSlot = getCurrentTimeSlot(date);
  return currentSlot === timeSlot;
}

