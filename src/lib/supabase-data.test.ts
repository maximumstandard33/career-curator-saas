import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createUuid, isUuid } from "@/lib/demo-state";

const mockGetUser = vi.fn();
const mockFrom = vi.fn();

vi.mock("@/lib/supabase", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
    from: mockFrom,
  }),
}));

import {
  getCurrentUserProfile,
  readJobsForCurrentUser,
  saveJobsForCurrentUser,
} from "@/lib/supabase-data";

describe("UUID helpers", () => {
  it("generates valid RFC 4122 UUIDs", () => {
    const id = createUuid();
    expect(isUuid(id)).toBe(true);
    expect(isUuid("job-12345")).toBe(false);
  });
});

describe("supabase-data error handling and sync", () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const originalKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalKey;
  });

  it("throws instead of returning demo data when Supabase read fails", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } }, error: null });
    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          order: () => Promise.resolve({ data: null, error: new Error("DB error") }),
        }),
      }),
    });

    await expect(readJobsForCurrentUser()).rejects.toThrow("DB error");
  });

  it("returns null profile when no auth session exists", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: { name: "AuthSessionMissingError", message: "Auth session missing!" },
    });

    await expect(getCurrentUserProfile()).resolves.toBeNull();
  });

  it("rejects non-UUID job IDs before writing to Supabase", async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } }, error: null });

    await expect(
      saveJobsForCurrentUser([
        {
          id: "job-123",
          company: "Acme",
          role: "Frontend Developer",
          status: "Applied",
          location: "Remote",
          salary: "",
          url: "",
          application_date: "2026-12-01",
          follow_up_date: "",
          notes: "",
          created_at: "2026-12-01T00:00:00.000Z",
        },
      ]),
    ).rejects.toThrow('Invalid UUID "job-123" for jobs.');
  });

  it("deletes all user rows cleanly when saving an empty jobs list", async () => {
    const mockIn = vi.fn().mockResolvedValue({ error: null });
    const mockDeleteEq = vi.fn().mockReturnValue({ in: mockIn });
    const mockSelectEq = vi.fn().mockResolvedValue({
      data: [{ id: "11111111-1111-4111-8111-111111111111" }],
      error: null,
    });

    mockGetUser.mockResolvedValue({ data: { user: { id: "user-1" } }, error: null });
    mockFrom.mockReturnValue({
      select: () => ({ eq: mockSelectEq }),
      delete: () => ({ eq: mockDeleteEq }),
    });

    await expect(saveJobsForCurrentUser([])).resolves.toBeUndefined();
    expect(mockDeleteEq).toHaveBeenCalledWith("user_id", "user-1");
    expect(mockIn).toHaveBeenCalledWith("id", ["11111111-1111-4111-8111-111111111111"]);
  });
});
