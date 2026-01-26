/**
 * Date and Time utility functions
 */

/**
 * Format a date string to a readable format
 * @param dateString - ISO date string or Date object
 * @returns Formatted date string (e.g., "Jan 26, 2026")
 */
export const formatDate = (dateString: string | Date): string => {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  };
  return date.toLocaleDateString('en-US', options);
};

/**
 * Format a date string to show time
 * @param dateString - ISO date string or Date object
 * @returns Formatted time string (e.g., "7:30 PM")
 */
export const formatTime = (dateString: string | Date): string => {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  };
  return date.toLocaleTimeString('en-US', options);
};

/**
 * Format a date to show both date and time
 * @param dateString - ISO date string or Date object
 * @returns Formatted datetime string (e.g., "Jan 26, 2026 at 7:30 PM")
 */
export const formatDateTime = (dateString: string | Date): string => {
  return `${formatDate(dateString)} at ${formatTime(dateString)}`;
};

/**
 * Get relative time (e.g., "2 hours ago", "in 3 days")
 * @param dateString - ISO date string or Date object
 * @returns Relative time string
 */
export const getRelativeTime = (dateString: string | Date): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = date.getTime() - now.getTime();
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (Math.abs(diffInMinutes) < 1) {
    return 'just now';
  } else if (Math.abs(diffInMinutes) < 60) {
    return diffInMinutes > 0
      ? `in ${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''}`
      : `${Math.abs(diffInMinutes)} minute${Math.abs(diffInMinutes) !== 1 ? 's' : ''} ago`;
  } else if (Math.abs(diffInHours) < 24) {
    return diffInHours > 0
      ? `in ${diffInHours} hour${diffInHours !== 1 ? 's' : ''}`
      : `${Math.abs(diffInHours)} hour${Math.abs(diffInHours) !== 1 ? 's' : ''} ago`;
  } else if (Math.abs(diffInDays) < 7) {
    return diffInDays > 0
      ? `in ${diffInDays} day${diffInDays !== 1 ? 's' : ''}`
      : `${Math.abs(diffInDays)} day${Math.abs(diffInDays) !== 1 ? 's' : ''} ago`;
  } else {
    return formatDate(dateString);
  }
};

/**
 * Check if a date is today
 * @param dateString - ISO date string or Date object
 * @returns boolean
 */
export const isToday = (dateString: string | Date): boolean => {
  const date = new Date(dateString);
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

/**
 * Check if a date is in the past
 * @param dateString - ISO date string or Date object
 * @returns boolean
 */
export const isPast = (dateString: string | Date): boolean => {
  return new Date(dateString) < new Date();
};

/**
 * Format date for API (ISO string)
 * @param date - Date object
 * @returns ISO date string
 */
export const toISOString = (date: Date): string => {
  return date.toISOString();
};
