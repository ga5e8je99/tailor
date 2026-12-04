import { ConfigService } from '@nestjs/config';

// Fails closed: there is no fallback secret.
export function requireJwtSecret(config: ConfigService): string {
  const secret = config.get<string>('JWT_SECRET');
  if (!secret) throw new Error('JWT_SECRET is not set');
  return secret;
}
