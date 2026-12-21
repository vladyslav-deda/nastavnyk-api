import { changeEmail } from "./changeEmail";
import { userRepository } from "./userRepository";
import { registerUser } from "../registration/registerUser";
import { RegistrationError } from "../registration/errors";

const password = "s3cret-pass";

beforeEach(() => {
  userRepository.reset();
});

function registerOld() {
  return registerUser({ email: "old@example.com", username: "old_user", password });
}

describe("changeEmail", () => {
  it("changes email to a valid and free one", () => {
    const user = registerOld();

    const updated = changeEmail(user.id, "new@example.com");

    expect(updated.email).toBe("new@example.com");
    expect(userRepository.findById(user.id)?.email).toBe("new@example.com");
    expect(userRepository.findByEmail("old@example.com")).toBeUndefined();
  });

  it("rejects an invalid email and keeps the old one", () => {
    const user = registerOld();

    let error: unknown;
    try {
      changeEmail(user.id, "newexample.com");
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(RegistrationError);
    expect(error).toMatchObject({
      code: "INVALID_INPUT",
      fields: { email: ["must be a valid email"] },
    });
    expect(userRepository.findById(user.id)?.email).toBe("old@example.com");
  });

  it("rejects an email that is already registered and keeps the old one", () => {
    const user = registerOld();
    const other = registerUser({ email: "new@example.com", username: "new_user", password });

    expect(() => changeEmail(user.id, "new@example.com")).toThrow("Email already registered");
    expect(userRepository.findById(user.id)?.email).toBe("old@example.com");
    expect(userRepository.findById(other.id)?.email).toBe("new@example.com");
  });

  it("does nothing and does not throw when the email is the same", () => {
    const user = registerOld();

    expect(changeEmail(user.id, "old@example.com").email).toBe("old@example.com");
    expect(changeEmail(user.id, " Old@Example.com ").email).toBe("old@example.com");
    expect(userRepository.findById(user.id)?.email).toBe("old@example.com");
  });
});
