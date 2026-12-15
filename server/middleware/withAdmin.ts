import * as z from "zod";
import Payload from "@/utils/payloadType";
import getCurrentUser from "@/utils/auth";
import { User } from "next-auth";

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
      } else {
        console.error(String(e));
        return { success: false, error: String(e) };
      }
    }
  };
}
