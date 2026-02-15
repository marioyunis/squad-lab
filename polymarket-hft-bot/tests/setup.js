// Test setup file
require('dotenv').config();

// Mock console logs for cleaner test output
const originalConsoleLog = console.log;
console.log = (...args) => {
  // Only log during tests if environment variable is set
  if (process.env.VERBOSE_TESTS === 'true') {
    originalConsoleLog(...args);
  }
};

// Set test timeout
jest.setTimeout(30000);