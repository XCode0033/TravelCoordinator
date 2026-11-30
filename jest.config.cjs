/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest/presets/default-esm',
  extensionsToTreatAsEsm: ['.ts'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transform: {
    '^.+\\.ts$': ['ts-jest', { useESM: true, tsconfig: 'server/tsconfig.json' }],
  },
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: ['<rootDir>/server/tests/**/*.test.ts'],
  setupFiles: ['<rootDir>/server/tests/setupEnv.ts']
};
