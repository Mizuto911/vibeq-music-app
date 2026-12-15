import * as z from "zod";
import Payload from "@/utils/payloadType";
import getCurrentUser from "@/utils/auth";
import { User } from "next-auth";
import { NeonDbError } from "@neondatabase/serverless";
import { AuthError } from "next-auth";

type AdminUser =
  | ({
      id: string;
    } & User)
  | null;

export default function withAdmin<TOutput>(
  controller: (user?: AdminUser) => Promise<Payload<TOutput>>,
): () => Promise<Payload<TOutput>>;

export default function withAdmin<TSchema extends z.ZodType, TOutput>(
  controller: (
    input: z.infer<TSchema>,
    user?: AdminUser,
  ) => Promise<Payload<TOutput>>,
  schema: TSchema,
): (rawInput: z.input<TSchema>) => Promise<Payload<TOutput>>;

export default function withAdmin<TSchema extends z.ZodType, TOutput>(
  controller:
    | ((user?: AdminUser) => Promise<Payload<TOutput>>)
    | ((
        input: z.infer<TSchema>,
        user?: AdminUser,
      ) => Promise<Payload<TOutput>>),
  schema?: TSchema,
): (rawInput: z.input<TSchema>) => Promise<Payload<TOutput>> {
  return async (rawInput?: z.input<TSchema>) => {
    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Not authenticated" };
    if (user.userType !== "admin")
      return {
        success: false,
        error: "Not authorized to perform requested action.",
      };

    try {
      if (schema) {
        const parsedInput = schema.parse(rawInput);
        const inputController = controller as (
          input: z.infer<TSchema>,
          user?: AdminUser,
        ) => Promise<Payload<TOutput>>;
        return await inputController(parsedInput, user);
      }
      const noInputController = controller as (
        user?: AdminUser,
      ) => Promise<Payload<TOutput>>;
      return await noInputController(user);
    } catch (e) {
      if (e instanceof z.ZodError) {
        return { success: false, error: "Invalid input data" };
      } else if (e instanceof NeonDbError) {
        if (e.code === "23505") {
          const detail = e.detail || e.message || "";

          if (detail.includes("email") || e.constraint === "users_email_key") {
            return {
              success: false,
              error: "An account with this email already exists.",
            };
          }
          if (
            detail.includes("user_name") ||
            e.constraint === "users_user_name_key"
          ) {
            return { success: false, error: "This username is already taken." };
          }
          return {
            success: false,
            error: "A user with those details already exists.",
          };
        }

        if (e.code === "23502") {
          return { success: false, error: "Missing required database fields." };
        }

        if (e.code === "22001") {
          return { success: false, error: "Username or email is too long." };
        }

        return {
          success: false,
          error: "Failed to create account. Please try again.",
        };
      } else if (e instanceof AuthError) {
        switch (e.type) {
          case "CredentialsSignin":
            return { success: false, error: "Incorrect Email or Password" };
          default:
            return {
              success: false,
              error: "Something went wrong. Please try again later.",
            };
        }
      } else {
        console.error(String(e));
        return { success: false, error: String(e) };
      }
    }
  };
}
