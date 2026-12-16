import { z } from 'zod';

export const googleLoginSchema = z.object({
  idToken: z.string().trim().min(20, 'Google ID token is required'),
});

export type GoogleLoginDto = z.infer<typeof googleLoginSchema>;

export interface SanitizedAuthUserDto {
  id: string;
  name: string | null;
  email: string;
  role: 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';
  providers: Array<'GOOGLE'>;
}
