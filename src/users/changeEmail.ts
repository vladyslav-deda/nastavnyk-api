import { RegistrationError } from "../registration/errors";
import { userRepository, User } from "./userRepository";
import { matches, validate } from "../validation/rules";
import { EMAIL_PATTERN } from "../validation/patterns";

export function changeEmail(userId: number, newEmail: string): User {
  const user = userRepository.findById(userId);
  if (!user) throw new Error("User not found");

  const email = newEmail.trim().toLowerCase();

  const emailErrors = validate(email, [matches(EMAIL_PATTERN, "must be a valid email")]);
  if (emailErrors.length) throw new RegistrationError("INVALID_INPUT", { email: emailErrors });

  // Той самий email: нічого не змінюємо і не кидаємо помилку.
  // Має стояти до перевірки зайнятості, інакше findByEmail знайде самого користувача.
  if (email === user.email) return user;

  if (userRepository.findByEmail(email)) throw new RegistrationError("EMAIL_TAKEN");

  return userRepository.updateEmail(user.id, email)!;
}
