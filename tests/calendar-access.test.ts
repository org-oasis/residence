import { describe, expect, test } from "bun:test";
import { isCodeServiceDown, nextAccess, type AccessCheck } from "../src/components/calendar/access";

const owner: AccessCheck = { userId: "owner", result: "allowed" };

describe("calendar access after a recheck", () => {
  test("the first answer stands, whatever it is", () => {
    for (const result of ["allowed", "denied", "failed"] as const) {
      expect(nextAccess(null, { userId: "owner", result })).toEqual({ userId: "owner", result });
    }
  });

  test("a recheck without an answer keeps the same owner's tools open", () => {
    expect(nextAccess(owner, { userId: "owner", result: "failed" })).toBe(owner);
  });

  test("a refusal always closes them", () => {
    expect(nextAccess(owner, { userId: "owner", result: "denied" }).result).toBe("denied");
  });

  test("one user's access is never carried over to another", () => {
    expect(nextAccess(owner, { userId: "guest", result: "failed" })).toEqual({ userId: "guest", result: "failed" });
  });

  test("a failed check never grants what was not granted before", () => {
    const denied: AccessCheck = { userId: "owner", result: "denied" };
    expect(nextAccess(denied, { userId: "owner", result: "failed" }).result).toBe("failed");
  });
});

describe("a refused sign-in code", () => {
  test("is reported when nobody could get one", () => {
    expect(isCodeServiceDown({})).toBe(true);
    expect(isCodeServiceDown({ status: 503 })).toBe(true);
    expect(isCodeServiceDown({ status: 429, code: "over_email_send_rate_limit" })).toBe(true);
    expect(isCodeServiceDown({ status: 422, code: "email_provider_disabled" })).toBe(true);
  });

  test("never tells whether an address has an account", () => {
    expect(isCodeServiceDown({ status: 422, code: "otp_disabled" })).toBe(false);
    expect(isCodeServiceDown({ status: 400, code: "user_not_found" })).toBe(false);
  });
});
