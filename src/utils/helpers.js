/**
 * Format a date string to a more readable format
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date string
 */
export function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString;
    }
  }
  
  /**
   * Format a file size in bytes to a human-readable format
   * @param {number} bytes - Size in bytes
   * @returns {string} - Formatted size string
   */
  export function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    
    return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
  }
  
  /**
   * Generate a score color based on value
   * @param {number} score - Score value (0-100)
   * @returns {string} - CSS color value
   */
  export function getScoreColor(score) {
    if (score >= 80) {
      return '#4CAF50'; // Green
    } else if (score >= 50) {
      return '#FF9800'; // Orange
    } else {
      return '#FF5722'; // Red
    }
  }
  
  /**
   * Truncate text to a specified length
   * @param {string} text - Text to truncate
   * @param {number} length - Maximum length
   * @returns {string} - Truncated text
   */
  export function truncateText(text, length = 100) {
    if (!text || text.length <= length) return text;
    return text.substring(0, length) + '...';
  }
  
  /**
   * Check if a string is a valid JSON
   * @param {string} str - String to check
   * @returns {boolean} - True if valid JSON
   */
  export function isValidJSON(str) {
    try {
      JSON.parse(str);
      return true;
    } catch (error) {
      return false;
    }
  }
  
  /**
   * Generate a random ID
   * @param {number} length - Length of the ID
   * @returns {string} - Random ID
   */
  export function generateId(length = 8) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    return result;
  }