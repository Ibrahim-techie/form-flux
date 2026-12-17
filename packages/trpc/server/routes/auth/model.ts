import { z } from "zod";

export const createUserWithEmailAndPasswordInputModel = z.object({
  fullName: z.string().min(1).max(100).describe("Full name of the user"),
  email: z.email().describe("Email address of the user"),
  password: z.string().min(8).max(100).describe("Password of the user"),
});

export const createUserWithEmailAndPasswordOutputModel = z.object({
  id: z.string().describe("Unique identifier of the user"),
  fullName: z.string().min(1).max(100).describe("Full name of the user"),
  email: z.email().describe("Email address of the user"),
});

export const signinWithEmailAndPasswordInputModel = z.object({
  email: z.email().describe("Email address of the user"),
  password: z.string().min(8).max(100).describe("Password of the user"),
});


export const signinWithEmailAndPasswordOutputModel = z.object({
  id: z.string().describe("Unique identifier of the user"),
});