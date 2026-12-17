import JWT from "jsonwebtoken";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { env } from "../env";
import userModel from "../../database/models/user.model";

import {
  createUserwithEmailAndPasswordInputSchema,
  signinUserWithEmailAndPasswordInputSchema,
  generateUserTokenPayload,
  type CreateUserwithEmailAndPasswordInputSchema,
  type SigninUserWithEmailAndPasswordInputSchema,
  type GetAuthenticationMethodOutputSchema,
  type GenerateUserTokenPayload,
} from "./model";

class UserService {
  // ==================== AUTH METHODS ====================

  public async getAuthenticationMethods(): Promise<
    ReadonlyArray<GetAuthenticationMethodOutputSchema>
  > {
    return [];
  }

  // ==================== REGISTER ====================

  public async createUserWithEmailAndPassword(
    input: CreateUserwithEmailAndPasswordInputSchema,
  ) {
    const { fullName, email, password } =
      createUserwithEmailAndPasswordInputSchema.parse(input);

    const existingUser = await userModel.exists({ email });

    if (existingUser) {
      throw new Error("User already exists with the given email");
    }

    const hashedPassword = await this.hashPassword(password);

    try {
      const user = await userModel.create({
        fullName,
        email,
        password: hashedPassword,
      });

      const token = await this.generateUserToken({
        id: user.id,
      });

      return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        token,
      };
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        throw new Error("User already exists with the given email");
      }

      throw error;
    }
  }

  // ==================== LOGIN ====================

  public async signinUserWithEmailAndPassword(
    input: SigninUserWithEmailAndPasswordInputSchema,
  ) {
    const { email, password } =
      signinUserWithEmailAndPasswordInputSchema.parse(input);

    const user = await this.getUserByEmail(email);

    if (!user || !user.password) {
      throw new Error("Invalid email or password");
    }

    const isPasswordValid = await this.verifyPassword(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    const token = await this.generateUserToken({
      id: user.id,
    });

   
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      token,
    };
  }

  // ==================== PRIVATE METHODS ====================

  private async getUserByEmail(email: string) {
    return userModel.findOne({ email }).select("+password");
  }

  private async generateUserToken(
    payload: GenerateUserTokenPayload,
  ): Promise<string> {
    const { id } = await generateUserTokenPayload.parseAsync(payload);

    return JWT.sign({ id }, env.JWT_SECRET, {
      algorithm: "HS256",
      expiresIn: "1d",
    });
  }

  private async deriveKey(
    password: string,
    salt: Buffer,
  ): Promise<Buffer> {
    return new Promise<Buffer>((resolve, reject) => {
      scrypt(
        password,
        salt,
        64,
        {
          N: 2 ** 17,
          r: 8,
          p: 1,
          maxmem: 256 * 1024 ** 2,
        },
        (error, key) => {
          if (error) return reject(error);

          resolve(key);
        },
      );
    });
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);

    const hash = await this.deriveKey(password, salt);

    return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
  }

  private async verifyPassword(
    password: string,
    storedPassword: string,
  ): Promise<boolean> {
    const [algorithm, salt, hash, ...rest] = storedPassword.split("$");

    if (
      algorithm !== "scrypt" ||
      !salt ||
      !hash ||
      rest.length > 0 ||
      !/^[a-f0-9]{32}$/i.test(salt) ||
      !/^[a-f0-9]{128}$/i.test(hash)
    ) {
      return false;
    }

    const derivedKey = await this.deriveKey(
      password,
      Buffer.from(salt, "hex"),
    );

    const storedHash = Buffer.from(hash, "hex");

    return timingSafeEqual(derivedKey, storedHash);
  }
}

export default UserService;