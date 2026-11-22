const path = require('node:path');
const nxPreset = require('@nx/jest/preset').default;

const nestConfigStub = path.resolve(__dirname, 'tools/test-stubs/nestjs-config.stub.ts');

module.exports = {
  ...nxPreset,
  moduleNameMapper: {
    ...(nxPreset.moduleNameMapper || {}),
    '^@nestjs/config$': nestConfigStub,
  },
};
