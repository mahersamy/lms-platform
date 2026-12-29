/**
 * Jest stub for @nestjs/swagger (v12 is pure ESM — unusable in CommonJS Jest runs).
 * Provides no-op metadata decorators and DocumentBuilder for unit/DI tests.
 */

const noopDecorator = () => () => undefined;

class DocumentBuilder {
  setTitle() { return this; }
  setDescription() { return this; }
  setVersion() { return this; }
  addBearerAuth() { return this; }
  addCookieAuth() { return this; }
  build() { return {}; }
}

const SwaggerModule = {
  createDocument: () => ({}),
  setup: () => undefined,
};

module.exports = {
  ApiTags: noopDecorator,
  ApiOperation: noopDecorator,
  ApiResponse: noopDecorator,
  ApiBearerAuth: noopDecorator,
  ApiCookieAuth: noopDecorator,
  ApiParam: noopDecorator,
  ApiProperty: noopDecorator,
  ApiPropertyOptional: noopDecorator,
  DocumentBuilder,
  SwaggerModule,
};
