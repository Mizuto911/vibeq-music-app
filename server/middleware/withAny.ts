import * as z from "zod";
import Payload from "@/utils/payloadType";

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
      }
      console.error(String(e));
      return { success: false, error: String(e) };
    }
  };
}
