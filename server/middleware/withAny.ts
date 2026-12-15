import * as z from "zod";
import Payload from "@/utils/payloadType";
import { NeonDbError } from "@neondatabase/serverless";
import { AuthError } from "next-auth";

export default function withAny<TOutput>(
  controller: () => Promise<Payload<TOutput>>,
): () => Promise<Payload<TOutput>>;

export default function withAny<TSchema extends z.ZodType, TOutput>(
  controller: (input: z.infer<TSchema>) => Promise<Payload<TOutput>>,
  schema: TSchema,
): (rawInput: z.input<TSchema>) => Promise<Payload<TOutput>>;

export default function withAny<TSchema extends z.ZodType, TOutput>(
  controller: (input?: z.infer<TSchema>) => Promise<Payload<TOutput>>,
  schema?: TSchema,
) {
  return async (rawInput?: z.input<TSchema>): Promise<Payload<TOutput>> => {
    try {
      if (schema) {
        const parsedInput = schema.parse(rawInput);
        return await controller(parsedInput);
      }
      return await controller();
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
