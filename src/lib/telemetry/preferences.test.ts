import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import {
  getStoredPreference,
  setStoredPreference,
  clearStoredPreference,
  getEffectiveOptOut,
} from "./preferences";

describe("telemetry preferences", () => {
  let localStorageMock: Record<string, string>;

  beforeEach(() => {
    localStorageMock = {};
    // Mock localStorage
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => localStorageMock[key] ?? null,
        setItem: (key: string, value: string) => {
          localStorageMock[key] = value;
        },
        removeItem: (key: string) => {
          delete localStorageMock[key];
        },
        clear: () => {
          localStorageMock = {};
        },
      },
    });
  });

  afterEach(() => {
    localStorageMock = {};
  });

  describe("getStoredPreference", () => {
    it("returns null when preference is not set", () => {
      expect(getStoredPreference()).toBeNull();
    });

    it("returns true when opted out", () => {
      localStorageMock["rampspec:telemetry-opt-out"] = "true";
      expect(getStoredPreference()).toBe(true);
    });

    it("returns false when opted in", () => {
      localStorageMock["rampspec:telemetry-opt-out"] = "false";
      expect(getStoredPreference()).toBe(false);
    });

    it("returns null when window is undefined", () => {
      const originalWindow = global.window;
      // @ts-expect-error - Intentionally testing undefined window
      global.window = undefined;

      expect(getStoredPreference()).toBeNull();

      global.window = originalWindow;
    });

    it("returns null when localStorage is undefined", () => {
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        value: undefined,
      });

      expect(getStoredPreference()).toBeNull();
    });

    it("returns null and logs error when localStorage access fails", () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        get: () => {
          throw new Error("Storage disabled");
        },
      });

      expect(getStoredPreference()).toBeNull();
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Failed to read telemetry preference from localStorage:",
        expect.any(Error)
      );

      consoleErrorSpy.mockRestore();
    });
  });

  describe("setStoredPreference", () => {
    it("stores true value and returns true", () => {
      const result = setStoredPreference(true);
      expect(result).toBe(true);
      expect(localStorageMock["rampspec:telemetry-opt-out"]).toBe("true");
    });

    it("stores false value and returns true", () => {
      const result = setStoredPreference(false);
      expect(result).toBe(true);
      expect(localStorageMock["rampspec:telemetry-opt-out"]).toBe("false");
    });

    it("returns false when window is undefined", () => {
      const originalWindow = global.window;
      // @ts-expect-error - Intentionally testing undefined window
      global.window = undefined;

      const result = setStoredPreference(true);
      expect(result).toBe(false);

      global.window = originalWindow;
    });

    it("returns false when localStorage is undefined", () => {
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        value: undefined,
      });

      const result = setStoredPreference(true);
      expect(result).toBe(false);
    });

    it("returns false and logs error when localStorage write fails", () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        value: {
          setItem: () => {
            throw new Error("Storage full");
          },
        },
      });

      const result = setStoredPreference(true);
      expect(result).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Failed to write telemetry preference to localStorage:",
        expect.any(Error)
      );

      consoleErrorSpy.mockRestore();
    });

    it("overwrites existing preference", () => {
      localStorageMock["rampspec:telemetry-opt-out"] = "false";
      setStoredPreference(true);
      expect(localStorageMock["rampspec:telemetry-opt-out"]).toBe("true");
    });
  });

  describe("clearStoredPreference", () => {
    it("removes preference and returns true", () => {
      localStorageMock["rampspec:telemetry-opt-out"] = "true";
      const result = clearStoredPreference();
      expect(result).toBe(true);
      expect(localStorageMock["rampspec:telemetry-opt-out"]).toBeUndefined();
    });

    it("returns true even when preference does not exist", () => {
      const result = clearStoredPreference();
      expect(result).toBe(true);
    });

    it("returns false when window is undefined", () => {
      const originalWindow = global.window;
      // @ts-expect-error - Intentionally testing undefined window
      global.window = undefined;

      const result = clearStoredPreference();
      expect(result).toBe(false);

      global.window = originalWindow;
    });

    it("returns false when localStorage is undefined", () => {
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        value: undefined,
      });

      const result = clearStoredPreference();
      expect(result).toBe(false);
    });

    it("returns false and logs error when localStorage removal fails", () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        value: {
          removeItem: () => {
            throw new Error("Cannot remove");
          },
        },
      });

      const result = clearStoredPreference();
      expect(result).toBe(false);
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "Failed to clear telemetry preference from localStorage:",
        expect.any(Error)
      );

      consoleErrorSpy.mockRestore();
    });
  });

  describe("getEffectiveOptOut", () => {
    describe("when environment default is true (opt-out enabled)", () => {
      it("returns true regardless of stored preference", () => {
        localStorageMock["rampspec:telemetry-opt-out"] = "false";
        expect(getEffectiveOptOut(true)).toBe(true);
      });

      it("returns true when no stored preference", () => {
        expect(getEffectiveOptOut(true)).toBe(true);
      });
    });

    describe("when environment default is false (opt-in enabled)", () => {
      it("returns true when stored preference is true", () => {
        localStorageMock["rampspec:telemetry-opt-out"] = "true";
        expect(getEffectiveOptOut(false)).toBe(true);
      });

      it("returns false when stored preference is false", () => {
        localStorageMock["rampspec:telemetry-opt-out"] = "false";
        expect(getEffectiveOptOut(false)).toBe(false);
      });

      it("returns false when no stored preference", () => {
        expect(getEffectiveOptOut(false)).toBe(false);
      });
    });

    it("respects environment precedence (opt-out always wins)", () => {
      // Try to opt-in locally when environment is opted out
      localStorageMock["rampspec:telemetry-opt-out"] = "false";
      expect(getEffectiveOptOut(true)).toBe(true);
    });
  });
});
