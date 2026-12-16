import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { signupFeedback } from "../src/lib/signup-feedback.ts";

describe("Signup email feedback", () => {
  it("does not promise a new email for a repeated confirmed signup", () => {
    const feedback = signupFeedback({ user: { identities: [] }, session: null });
    assert.equal(feedback.title, "Hisobingizni tekshiring");
    assert.match(feedback.description, /yangi tasdiqlash xati yuborilganini bildirmaydi/);
  });
  it("guides an unconfirmed new account to confirmation and resend", () => {
    assert.equal(signupFeedback({ user: { identities: [{}] }, session: null }).title, "Emailingizni tasdiqlang");
  });
  it("does not request email confirmation for an active session", () => {
    assert.equal(signupFeedback({ user: { identities: [{}] }, session: {} }).title, "Hisob tayyor");
  });
  it("does not claim success without a user", () => {
    assert.equal(signupFeedback({ user: null, session: null }).title, "Hisobingizni tekshiring");
  });
});