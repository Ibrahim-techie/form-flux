import { z } from "zod";

export const getAuthenticationMethodOutputSchema = z.object({
  provider: z.enum(["GOOGLE_OAUTH"]),
  displayName: z.string().optional(),
  displayText: z.string().optional(),
  authUrl: z.string(),
});
export type GetAuthenticationMethodOutputSchema = z.infer<
  typeof getAuthenticationMethodOutputSchema
>;

export const createUserwithEmailAndPasswordInputSchema = z.object({
  fullName: z.string().min(1),
  email: z.email(),
  password: z.string().min(6),
});
export type CreateUserwithEmailAndPasswordInputSchema = z.infer<
  typeof createUserwithEmailAndPasswordInputSchema
>;

export const generateUserTokenPayload = z.object({
  id: z.string().describe("The unique identifier of the user"),
});
export type GenerateUserTokenPayload = z.infer<typeof generateUserTokenPayload>;

export const signinUserWithEmailAndPasswordInputSchema = z.object({
  email: z.email().describe("The email address of the user"),
  password: z.string().min(8).describe("The password of the user"),
});
export type SigninUserWithEmailAndPasswordInputSchema = z.infer<typeof signinUserWithEmailAndPasswordInputSchema>;
