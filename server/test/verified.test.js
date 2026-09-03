const test = require("node:test");
const assert = require("node:assert");
const jwt = require("jsonwebtoken");
const UnauthorizedError = require("../errors/unauthorizederror");
exports.verifytoken = (token) => {
  let verifiedtoken;
  const userIdRegex = /^[a-fA-F0-9]{24}$/;
  const sessionIdRegex = /^[a-f0-9]{32}$/i;
  if (!token) {
    throw new UnauthorizedError();
  }
  try {
    verifiedtoken = jwt.verify(token, "Use custom secretkey for testing");
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new UnauthorizedError();
    }
    if (error.name === "JsonWebTokenError") {
      throw new UnauthorizedError();
    }
    throw error;
  }
  if (
    typeof verifiedtoken.userId !== "string" ||
    !userIdRegex.test(verifiedtoken.userId)
  ) {
    throw new UnauthorizedError();
  }
  if (
    typeof verifiedtoken.sessionId !== "string" ||
    !sessionIdRegex.test(verifiedtoken.sessionId)
  ) {
    throw new UnauthorizedError();
  }
  if (
    typeof verifiedtoken.authVersion !== "number" ||
    verifiedtoken.authVersion <= 0 ||
    !Number.isInteger(verifiedtoken.authVersion)
  ) {
    throw new UnauthorizedError();
  }

  if (verifiedtoken.type !== "access") {
    throw new UnauthorizedError();
  }
  return verifiedtoken;
};
test("Authorization Pipeline Error Tests", async (t) => {
  const validPayload = {
    userId: "507f1f77bcf86cd799439011",
    institutionId: "INS-1234ABCD",
    authVersion: 1,
    sessionId: "4a6f8c2e1b3d4f5a6b7c8d9e0f1a2b3c",
    type: "access",
  };

  await t.test("Should pass with a completely valid token", () => {
    const token = jwt.sign(validPayload, "Use custom secretkey for testing");

    // Should NOT throw an error
    assert.doesNotThrow(() => {
      exports.verifytoken(token);
    });
  });

  await t.test("Should throw 401 on a tampered signature", () => {
    const token = jwt.sign(validPayload, "Use custom secretkey for testing");
    const tamperedToken = token + "maliciousExtraData";

    // Assert that the function throws your custom error
    assert.throws(
      () => {
        exports.verifytoken(tamperedToken);
      },
      (err) => {
        assert.strictEqual(err.statusCode, 401);
        return true;
      },
    );
  });

  await t.test("Should throw on an invalid authVersion (decimal 1.5)", () => {
    const invalidPayload = { ...validPayload, authVersion: 1.5 };
    const token = jwt.sign(invalidPayload, "Use custom secretkey for testing");

    assert.throws(
      () => {
        exports.verifytoken(token);
      },
      (err) => {
        assert.strictEqual(err.statusCode, 401);
        return true;
      },
    );
  });

  await t.test("Should throw on a malformed Session ID", () => {
    const invalidPayload = { ...validPayload, sessionId: "too-short" };
    const token = jwt.sign(invalidPayload, "Use custom secretkey for testing");

    assert.throws(
      () => {
        exports.verifytoken(token);
      },
      (err) => {
        assert.strictEqual(err.statusCode, 401);
        return true;
      },
    );
  });

  await t.test("Should throw on a malformed User ID", () => {
    const invalidPayload = { ...validPayload, userId: "not-a-hex-id" };
    const token = jwt.sign(invalidPayload, "Use custom secretkey for testing");

    assert.throws(
      () => {
        exports.verifytoken(token);
      },
      (err) => {
        assert.strictEqual(err.statusCode, 401);
        return true;
      },
    );
  });
});
