module.exports = {
    preset: 'ts-jest', testEnvironment: 'node',
    transform: { '^.+\\.ts$': ['ts-jest', { tsconfig: 'tsconfig.test.json', isolatedModules: true, diagnostics: false }] },
    setupFiles: ['<rootDir>/tests/jest.setup.ts'], maxWorkers: 1,
    modulePathIgnorePatterns: ['<rootDir>/dist/'],
};
