import type { Response, Request, CookieOptions } from "express";
import { TRPCContext } from "../context";

const defaultCookieOptions = {
  path: "/",
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
} as const;

//create cookie factory
export function createCookieFactory(res: Response) {
  return function createCookie(
    name: string,
    value: string,
    options: Partial<typeof defaultCookieOptions> = defaultCookieOptions,
  ) {
    res.cookie(name, value, options);
  };
}

//get cookie factory

export function getCookieFactory(req: Request) {
  return function getCookie(name: string) {
    return req.cookies?.[name];
  };
}

//clear cookie factory

export function clearCookieFactory(res: Response) {
  return function clearCookie(
    name: string,
    options: Partial<CookieOptions> = defaultCookieOptions,
  ) {
    res.clearCookie(name, options);
  };
}
 

export function setAuthenticationCookie(ctx:TRPCContext, token: string) {

  ctx.createCookie("auth_token", token);
}



export function clearAuthenticationCookie(ctx:TRPCContext) {
  ctx.clearCookie("auth_token");
}


export function getAuthenticationCookie(ctx:TRPCContext) {
  return ctx.getCookie("auth_token");
}