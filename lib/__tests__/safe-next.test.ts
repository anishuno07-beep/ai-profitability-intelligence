import { describe, expect, it } from "vitest";
import { safeNextPath } from "../safe-next";

describe("safeNextPath", () => {
  it("defaults to the dashboard when no destination is supplied", () => {
    expect(safeNextPath(null)).toBe("/dashboard");
  });

  it("keeps valid in-app paths and query strings", () => {
    expect(safeNextPath("/reports?range=month")).toBe("/reports?range=month");
  });

  it("rejects external and protocol-relative destinations", () => {
    expect(safeNextPath("https://example.com")).toBe("/dashboard");
    expect(safeNextPath("//example.com")).toBe("/dashboard");
  });

  it("rejects backslash and control-character paths", () => {
    expect(safeNextPath("/\\\\example.com")).toBe("/dashboard");
    expect(safeNextPath("/dashboard\n")).toBe("/dashboard");
  });

  it("supports an explicit safe fallback", () => {
    expect(safeNextPath("not-a-path", "/")).toBe("/");
  });
});
