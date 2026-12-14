import { DocumentBuilder } from '@nestjs/swagger';

export const SWAGGER_SECURITY_SCHEMES = {
  ACCESS_TOKEN: 'access-token',
  REFRESH_TOKEN: 'refresh-token',
} as const;

export function createSwaggerConfig(refreshCookieName: string) {
  return new DocumentBuilder()
    .setTitle('LearnHub API')
    .setDescription('LearnHub Learning Management System API')
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Access token',
      },
      SWAGGER_SECURITY_SCHEMES.ACCESS_TOKEN,
    )
    .addCookieAuth(
      refreshCookieName,
      {
        type: 'apiKey',
        in: 'cookie',
      },
      SWAGGER_SECURITY_SCHEMES.REFRESH_TOKEN,
    )
    .build();
}
