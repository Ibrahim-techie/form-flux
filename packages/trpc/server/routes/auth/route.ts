import { z, zodUndefinedModel } from "../../schema";
import { userService } from "../../services";
import { getAuthenticationMethodOutputSchema } from "@repo/services/user/model";
import { publicProcedure, router } from "../../trpc";
import { generatePath } from "../../utils/path-generator";
import {
  createUserWithEmailAndPasswordInputModel,
  createUserWithEmailAndPasswordOutputModel,
  signinWithEmailAndPasswordInputModel,
  signinWithEmailAndPasswordOutputModel,
} from "./model";
import { setAuthenticationCookie } from "../../utils/cookie";

const TAGS = ["Authentication"];
const getPath = generatePath("/authentication");

export const authRouter = router({
  getSupportedAuthenticationProviders: publicProcedure
    .meta({ openapi: { method: "GET", path: getPath("/supported-providers"), tags: TAGS } })
    .input(zodUndefinedModel)
    .output(z.readonly(z.array(getAuthenticationMethodOutputSchema)))
    .query(async () => {
      const supportedMethods = await userService.getAuthenticationMethods();
      return supportedMethods;
    }),

  createUserWithEmailAndPassword: publicProcedure
    .meta({
      openapi: { method: "POST", path: getPath("/createUserWithEmailAndPassword"), tags: TAGS },
    })
    .input(createUserWithEmailAndPasswordInputModel)
    .output(createUserWithEmailAndPasswordOutputModel)
    .mutation(async ({ input, ctx }) => {
      const { fullName, email, password } = input;
      const user = await userService.createUserWithEmailAndPassword({ fullName, email, password });
      setAuthenticationCookie(ctx, user.token);

      //avoid returning the token in the response for security reasons
      return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
      };
    }),

  signinWithEmailAndPassword: publicProcedure
    .meta({
      openapi: { method: "POST", path: getPath("/signinWithEmailAndPassword"), tags: TAGS },
    })
    .input(signinWithEmailAndPasswordInputModel)
    .output(signinWithEmailAndPasswordOutputModel)
    .mutation(async ({ input, ctx }) => {
      const { email, password } = input;
      const user = await userService.signinUserWithEmailAndPassword({ email, password });
      setAuthenticationCookie(ctx, user.token);

      //avoid returning the token in the response for security reasons

    
      return {
        id: user.id,
      };
    }),
});
