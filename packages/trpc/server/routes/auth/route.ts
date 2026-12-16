import { z, zodUndefinedModel } from "../../schema";
import { userService } from "../../services";
import { getAuthenticationMethodOutputSchema } from "@repo/services/user/model";
import { publicProcedure, router } from "../../trpc";
import { generatePath } from "../../utils/path-generator";
import {
  authenticateWithEmailAndPasswordInputModel,
  authenticateWithEmailAndPasswordOutputModel,
} from "./model";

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

  authenticateWithEmailAndPassword: publicProcedure
    .meta({
      openapi: { method: "POST", path: getPath("/authenticateWithEmailAndPassword"), tags: TAGS },
    })
    .input(authenticateWithEmailAndPasswordInputModel)
    .output(authenticateWithEmailAndPasswordOutputModel)
    .mutation(async ({ input }) => {
      const { fullName, email, password } = input;
      const user = await userService.createUserWithEmailAndPassword({ fullName, email, password });
      return user;
    }),
});
