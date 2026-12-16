// import { env } from "../env";
// import { googleOAuth2Client } from "../clients/google-oauth";
import { randomBytes, scrypt } from "node:crypto";
import userModel from "../../database/models/user.model";
import {
  createUserwithEmailAndPasswordInputSchema,
  type CreateUserwithEmailAndPasswordInputSchema,
  type GetAuthenticationMethodOutputSchema,
} from "./model";

class UserService {
  public async getAuthenticationMethods(): Promise<
    ReadonlyArray<GetAuthenticationMethodOutputSchema>
  > {
    const supportedAuthenticationProviders: GetAuthenticationMethodOutputSchema[] = [];

    // Google OAuth is temporarily disabled.
    // const isGoogleConfigured = !!(env.GOOGLE_OAUTH_CLIENT_ID && env.GOOGLE_OAUTH_CLIENT_SECRET);
    // if (isGoogleConfigured) {
    //   const url = googleOAuth2Client.generateAuthUrl();
    //   supportedAuthenticationProviders.push({
    //     provider: "GOOGLE_OAUTH",
    //     displayName: "Google",
    //     displayText: "Signin with Google",
    //     authUrl: url,
    //   });
    // }

    return supportedAuthenticationProviders;
  }

  public async createUserWithEmailAndPassword(input: CreateUserwithEmailAndPasswordInputSchema) {
    const { fullName, email, password } = createUserwithEmailAndPasswordInputSchema.parse(input);

    if (await userModel.exists({ email })) {
      throw new Error("User already exists with the given email");
    }

    const salt = randomBytes(16);
    const hash = await new Promise<Buffer>((resolve, reject) => {
      scrypt(password, salt, 64, { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 ** 2 }, (error, key) => {
        if (error) reject(error);
        else resolve(key);
      });
    });

    try {
      const newUser = await userModel.create({
        fullName,
        email,
        password: `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`,
      });

      return { id: newUser.id, fullName: newUser.fullName, email: newUser.email };
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
        throw new Error("User already exists with the given email");
      }
      throw error;
    }
  }
}

export default UserService;