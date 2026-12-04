import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DashboardPage from "./page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/dashboard",
}));

describe("DashboardPage", () => {
  it("renders the main dashboard heading and summary cards", async () => {
    render(<DashboardPage />);

    expect(screen.getByText("Career dashboard")).toBeInTheDocument();
    expect(screen.getByText("Applications")).toBeInTheDocument();
    expect(screen.getByText("Tasks")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Pipeline & follow-ups")).toBeInTheDocument();
    });
  });
});
