"use server";

import db from "@/db/authDatabase";
import { hashPassword, isPasswordMatch } from "@/utils/pwHash";
import { signIn } from "../auth";
import withAny from "../middleware/withAny";
import { createUserInput, emailPasswordUserInput } from "../schema";

declare module "next-auth" {
  interface User {
    userType: "user" | "admin";
  }
}

export interface DatabaseUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  password: string;
  user_type: "user" | "admin";
}

export const createUser = withAny(async (input) => {
  const hashedPassword = await hashPassword(input.password);

  const [newUser] = (await db`
    INSERT INTO users (name, email, password) 
    VALUES (${input.name}, ${input.email}, ${hashedPassword})
    RETURNING id, name, email, image, user_type
  `) as Omit<DatabaseUser, "password">[];

  return {
    success: true,
    data: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      image: newUser?.image,
      userType: newUser.user_type,
    },
  };
}, createUserInput);

export const getUserFromEmailPassword = withAny(async (input) => {
  const [user] =
    (await db`SELECT * FROM users WHERE email = ${input.email}`) as DatabaseUser[];

  /* 
  User Schema:
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null; 
  */

  if (!user) return { success: false, error: "Incorrect Email or Password" };
  const passwordMatch = await isPasswordMatch(input.password, user.password);
  if (!passwordMatch)
    return { success: false, error: "Incorrect Email or Password" };
  else
    return {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        userType: user.user_type,
      },
    };
}, emailPasswordUserInput);

export const SignInCredentials = withAny(async (input) => {
  await signIn("credentials", {
    email: input.email,
    password: input.password,
    redirect: false,
  });

  return { success: true, data: { message: "Log in successful." } };
}, emailPasswordUserInput);
