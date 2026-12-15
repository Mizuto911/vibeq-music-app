import * as z from "zod";
import Payload from "@/utils/payloadType";
import getCurrentUser from "@/utils/auth";
import { User } from "next-auth";

type DefaultUser =
  | ({
      id: string;
    } & User)
  | null;

export default function withUser<TOutput>(
  controller: (user?: DefaultUser) => Promise<Payload<TOutput>>,
): () => Promise<Payload<TOutput>>;

export default function withUser<TSchema extends z.ZodType, TOutput>(
  controller: (
    input: z.infer<TSchema>,
    user?: DefaultUser,
  ) => Promise<Payload<TOutput>>,
  schema: TSchema,
): (rawInput: z.input<TSchema>) => Promise<Payload<TOutput>>;

export default function withUser<TSchema extends z.ZodType, TOutput>(
  controller:
    | ((user?: DefaultUser) => Promise<Payload<TOutput>>)
    | ((
        input: z.infer<TSchema>,
        user?: DefaultUser,
      ) => Promise<Payload<TOutput>>),
  schema?: TSchema,
) {
  return async (
    rawInput?: z.input<TSchema> | FormData,
  ): Promise<Payload<TOutput>> => {
    const user = await getCurrentUser();
    if (!user) return { success: false, error: "Not authenticated" };

    try {
      if (schema) {
        const parsedInput = schema.parse(rawInput);
        const inputController = controller as (
          input: z.infer<TSchema>,
          user?: DefaultUser,
        ) => Promise<Payload<TOutput>>;
        return await inputController(parsedInput);
      }
      const noInputController = controller as (
        user?: DefaultUser,
      ) => Promise<Payload<TOutput>>;
      return await noInputController(user);
    } catch (e) {
      if (e instanceof z.ZodError) {
        return { success: false, error: "Invalid input data" };
      }
      console.error(String(e));
      return { success: false, error: String(e) };
    }
  };
}
