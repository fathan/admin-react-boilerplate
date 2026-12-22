import { validateEnv } from "./env.schema";

const validEnv = { VITE_API_URL: "https://api.example.com/v1", VITE_APP_NAME: "Admin", VITE_DEBUG: "false" };

describe("validateEnv", () => {
  it.each(["https://api.example.com/v1", "/api"])("accepts %s as the API address of a release", (url) => {
    expect(() => validateEnv({ ...validEnv, VITE_API_URL: url }, { isRelease: true })).not.toThrow();
  });

  it.each([undefined, "", "api.example.com", "//api.example.com", "ftp://api.example.com"])(
    "rejects %s as an API address",
    (url) => {
      expect(() => validateEnv({ ...validEnv, VITE_API_URL: url }, { isRelease: false })).toThrow(/VITE_API_URL/);
    }
  );

  it.each(["http://localhost:8000/api", "http://127.0.0.1:8000/api", "http://[::1]:8000/api", "http://0.0.0.0/api"])(
    "allows %s during development only",
    (url) => {
      const env = { ...validEnv, VITE_API_URL: url };

      expect(() => validateEnv(env, { isRelease: false })).not.toThrow();
      expect(() => validateEnv(env, { isRelease: true })).toThrow(/VITE_API_URL/);
    }
  );

  it.each(["VITE_DEBUG", "VITE_API_MOCK"])("allows %s=true during development only", (name) => {
    const env = { ...validEnv, [name]: "true" };

    expect(() => validateEnv(env, { isRelease: false })).not.toThrow();
    expect(() => validateEnv(env, { isRelease: true })).toThrow(new RegExp(name));
  });

  it("rejects a flag that is neither true nor false", () => {
    expect(() => validateEnv({ ...validEnv, VITE_DEBUG: "yes" }, { isRelease: false })).toThrow(/VITE_DEBUG/);
  });

  it("reports every problem at once", () => {
    expect(() => validateEnv({ VITE_DEBUG: "yes" }, { isRelease: false })).toThrow(
      /VITE_API_URL[\s\S]*VITE_APP_NAME[\s\S]*VITE_DEBUG/
    );
  });
});
