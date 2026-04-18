const fs = require('fs');
const path = require('path');

const logFilePath = path.join(__dirname, 'logs', 'ids_log.txt');

const sqlInjectionPatterns = [
  /\bselect\b/i,
  /\bunion\b/i,
  /\bor\b/i,
  /--/,
  /#/,
  /\bdrop\b/i,
  /\binsert\b/i,
  /\bupdate\b/i
];

function detectSQLInjection(input) {
  if (typeof input !== 'string') {
    return false;
  }

  return sqlInjectionPatterns.some((pattern) => pattern.test(input));
}

function logIDSEvent(ipAddress, description, rawInput) {
  const timestamp = new Date().toISOString();
  const safeIp = ipAddress || 'unknown-ip';
  const safeDescription = description || 'Suspicious input detected';
  const inputPreview = typeof rawInput === 'string' ? rawInput.replace(/\n/g, ' ') : '';
  const logLine = `[${timestamp}] [IP: ${safeIp}] [DESC: ${safeDescription}] [INPUT: ${inputPreview}]\n`;

  fs.appendFileSync(logFilePath, logLine, 'utf8');
}

module.exports = {
  detectSQLInjection,
  logIDSEvent,
  logFilePath
};
