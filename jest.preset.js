const path = require('node:path');
const nxPreset = require('@nx/jest/preset').default;

const nestConfigStub = path.resolve(__dirname, 'tools/test-stubs/nestjs-config.stub.ts');
const nestSwaggerStub = path.resolve(__dirname, 'tools/test-stubs/nestjs-swagger.stub.ts');
const nestPassportStub = path.resolve(__dirname, 'tools/test-stubs/nestjs-passport.stub.ts');
const nestJwtStub = path.resolve(__dirname, 'tools/test-stubs/nestjs-jwt.stub.ts');
const nestHttpClientStub = path.resolve(__dirname, 'tools/test-stubs/nestjs-http-client.stub.ts');

module.exports = {
  ...nxPreset,
  moduleNameMapper: {
    ...(nxPreset.moduleNameMapper || {}),
    '^@nestjs/config$': nestConfigStub,
    '^@nestjs/swagger$': nestSwaggerStub,
    '^@nestjs/passport$': nestPassportStub,
    '^@nestjs/jwt$': nestJwtStub,
    '^@nestjs/http-client$': nestHttpClientStub,
  },
};
