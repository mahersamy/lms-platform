export * from './lib/identity.module';
export * from './lib/presentation/guards/jwt-auth.guard';
export * from './lib/presentation/decorators/current-user.decorator';
export type {
  AuthenticatedPrincipal,
  RefreshPrincipal,
} from './lib/presentation/auth/principals';
