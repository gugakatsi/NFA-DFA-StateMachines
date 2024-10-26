module.exports = {
  watchman: false,
  testEnvironment: 'node', // or 'jsdom' if you're testing frontend code
  setupFiles: ['./jest.setup.js'],
  testMatch: [
    '**/tests/**/*.test.js', // Match all test files in the /tests folder
    '**/__tests__/**/*.[jt]s?(x)', // Default test matching
    '**/?(*.)+(spec|test).[jt]s?(x)', // Match any .test.js or .spec.js files
  ],
};
