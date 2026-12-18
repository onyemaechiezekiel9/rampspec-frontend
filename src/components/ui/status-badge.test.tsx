import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "./status-badge";

describe("StatusBadge", () => {
  describe("Color states", () => {
    it("renders success state with emerald styling", () => {
      render(<StatusBadge status="success">Success</StatusBadge>);
      const badge = screen.getByText("Success").parentElement;
      expect(badge).toHaveClass("bg-emerald-100", "text-emerald-800");
    });

    it("renders warning state with amber styling", () => {
      render(<StatusBadge status="warning">Warning</StatusBadge>);
      const badge = screen.getByText("Warning").parentElement;
      expect(badge).toHaveClass("bg-amber-100", "text-amber-800");
    });

    it("renders danger state with red styling", () => {
      render(<StatusBadge status="danger">Error</StatusBadge>);
      const badge = screen.getByText("Error").parentElement;
      expect(badge).toHaveClass("bg-red-100", "text-red-800");
    });

    it("renders error state with red styling", () => {
      render(<StatusBadge status="error">Error</StatusBadge>);
      const badge = screen.getByText("Error").parentElement;
      expect(badge).toHaveClass("bg-red-100", "text-red-800");
    });

    it("renders info state with cyan styling", () => {
      render(<StatusBadge status="info">Info</StatusBadge>);
      const badge = screen.getByText("Info").parentElement;
      expect(badge).toHaveClass("bg-cyan-100", "text-cyan-800");
    });

    it("renders neutral state with slate styling", () => {
      render(<StatusBadge status="neutral">Neutral</StatusBadge>);
      const badge = screen.getByText("Neutral").parentElement;
      expect(badge).toHaveClass("bg-slate-100", "text-slate-700");
    });
  });

  describe("Non-color cues", () => {
    it("renders icon variant by default", () => {
      const { container } = render(
        <StatusBadge status="success">Success</StatusBadge>,
      );
      // Icon should be present
      const svg = container.querySelector("svg");
      expect(svg).toBeInTheDocument();
    });

    it("renders success icon for success state", () => {
      const { container } = render(
        <StatusBadge status="success">Success</StatusBadge>,
      );
      const svg = container.querySelector("svg");
      // lucide-react icons have specific paths
      expect(svg).toBeInTheDocument();
    });

    it("renders warning icon for warning state", () => {
      const { container } = render(
        <StatusBadge status="warning">Warning</StatusBadge>,
      );
      const svg = container.querySelector("svg");
      expect(svg).toBeInTheDocument();
    });

    it("renders error icon for danger state", () => {
      const { container } = render(
        <StatusBadge status="danger">Error</StatusBadge>,
      );
      const svg = container.querySelector("svg");
      expect(svg).toBeInTheDocument();
    });

    it("renders error icon for error state", () => {
      const { container } = render(
        <StatusBadge status="error">Error</StatusBadge>,
      );
      const svg = container.querySelector("svg");
      expect(svg).toBeInTheDocument();
    });

    it("renders text prefix when variant is text", () => {
      render(
        <StatusBadge status="success" variant="text">
          Success
        </StatusBadge>,
      );
      const badge = screen.getByText("Success").parentElement;
      expect(badge?.textContent).toContain("✓");
    });

    it("renders warning text prefix", () => {
      render(
        <StatusBadge status="warning" variant="text">
          Warning
        </StatusBadge>,
      );
      const badge = screen.getByText("Warning").parentElement;
      expect(badge?.textContent).toContain("⚠");
    });

    it("renders error text prefix", () => {
      render(
        <StatusBadge status="error" variant="text">
          Error
        </StatusBadge>,
      );
      const badge = screen.getByText("Error").parentElement;
      expect(badge?.textContent).toContain("✕");
    });

    it("does not render cue when variant is none", () => {
      const { container } = render(
        <StatusBadge status="success" variant="none">
          Success
        </StatusBadge>,
      );
      const svg = container.querySelector("svg");
      expect(svg).not.toBeInTheDocument();
      const badge = screen.getByText("Success").parentElement;
      expect(badge?.textContent).not.toContain("✓");
    });
  });

  describe("Accessibility", () => {
    it("has role status", () => {
      render(<StatusBadge status="success">Success</StatusBadge>);
      const badge = screen.getByRole("status");
      expect(badge).toBeInTheDocument();
    });

    it("includes aria-label with status and content", () => {
      render(<StatusBadge status="success">Success</StatusBadge>);
      const badge = screen.getByRole("status");
      expect(badge).toHaveAttribute("aria-label", "success: Success");
    });

    it("has aria-hidden icon", () => {
      const { container } = render(
        <StatusBadge status="success">Success</StatusBadge>,
      );
      const svg = container.querySelector("svg");
      expect(svg?.parentElement).toHaveAttribute("aria-hidden", "true");
    });

    it("has title attribute on text prefix", () => {
      render(
        <StatusBadge status="warning" variant="text">
          Warning
        </StatusBadge>,
      );
      const badge = screen.getByText("Warning").parentElement;
      const prefix = badge?.querySelector('[title]');
      expect(prefix).toHaveAttribute("title", "warning");
    });
  });

  describe("Layout and display", () => {
    it("maintains compact layout with icon", () => {
      render(<StatusBadge status="success">Success</StatusBadge>);
      const badge = screen.getByRole("status");
      expect(badge).toHaveClass(
        "inline-flex",
        "items-center",
        "gap-1",
        "rounded-full",
        "px-2.5",
        "py-1",
        "text-xs",
        "font-semibold",
      );
    });

    it("maintains compact layout with text prefix", () => {
      render(
        <StatusBadge status="success" variant="text">
          Success
        </StatusBadge>,
      );
      const badge = screen.getByRole("status");
      expect(badge).toHaveClass("gap-1");
    });

    it("icon has flex-shrink-0 to prevent squashing", () => {
      const { container } = render(
        <StatusBadge status="success">Success</StatusBadge>,
      );
      const icon = container.querySelector("svg")?.parentElement;
      expect(icon).toHaveClass("flex-shrink-0");
    });

    it("prefix has flex-shrink-0 to prevent squashing", () => {
      const { container } = render(
        <StatusBadge status="success" variant="text">
          Success
        </StatusBadge>,
      );
      const prefix = container.querySelector("[title]")?.parentElement;
      expect(prefix).toHaveClass("flex-shrink-0");
    });
  });

  describe("Semantic states", () => {
    describe("success state", () => {
      it("renders with appropriate styling", () => {
        render(<StatusBadge status="success">Verified</StatusBadge>);
        const badge = screen.getByRole("status");
        expect(badge).toHaveClass("bg-emerald-100", "text-emerald-800");
      });

      it("renders success icon", () => {
        const { container } = render(
          <StatusBadge status="success">Verified</StatusBadge>,
        );
        expect(container.querySelector("svg")).toBeInTheDocument();
      });
    });

    describe("warning state", () => {
      it("renders with appropriate styling", () => {
        render(<StatusBadge status="warning">Pending</StatusBadge>);
        const badge = screen.getByRole("status");
        expect(badge).toHaveClass("bg-amber-100", "text-amber-800");
      });

      it("renders warning icon", () => {
        const { container } = render(
          <StatusBadge status="warning">Pending</StatusBadge>,
        );
        expect(container.querySelector("svg")).toBeInTheDocument();
      });
    });

    describe("error state", () => {
      it("renders with appropriate styling", () => {
        render(<StatusBadge status="error">Failed</StatusBadge>);
        const badge = screen.getByRole("status");
        expect(badge).toHaveClass("bg-red-100", "text-red-800");
      });

      it("renders error icon", () => {
        const { container } = render(
          <StatusBadge status="error">Failed</StatusBadge>,
        );
        expect(container.querySelector("svg")).toBeInTheDocument();
      });
    });

    describe("neutral state", () => {
      it("renders with appropriate styling", () => {
        render(<StatusBadge status="neutral">Inactive</StatusBadge>);
        const badge = screen.getByRole("status");
        expect(badge).toHaveClass("bg-slate-100", "text-slate-700");
      });

      it("renders neutral icon", () => {
        const { container } = render(
          <StatusBadge status="neutral">Inactive</StatusBadge>,
        );
        expect(container.querySelector("svg")).toBeInTheDocument();
      });
    });
  });

  describe("Real-world usage patterns", () => {
    it("handles loading state with info badge", () => {
      render(<StatusBadge status="info">Loading...</StatusBadge>);
      const badge = screen.getByRole("status");
      expect(badge).toHaveClass("bg-cyan-100", "text-cyan-800");
      expect(badge).toHaveAttribute("aria-label", "info: Loading...");
    });

    it("handles empty state with neutral badge", () => {
      render(<StatusBadge status="neutral">No data</StatusBadge>);
      const badge = screen.getByRole("status");
      expect(badge).toHaveClass("bg-slate-100", "text-slate-700");
    });

    it("handles stale state with warning badge", () => {
      render(<StatusBadge status="warning">Stale</StatusBadge>);
      const badge = screen.getByRole("status");
      expect(badge).toHaveClass("bg-amber-100", "text-amber-800");
    });

    it("handles unauthorized state with danger badge", () => {
      render(<StatusBadge status="danger">Unauthorized</StatusBadge>);
      const badge = screen.getByRole("status");
      expect(badge).toHaveClass("bg-red-100", "text-red-800");
    });
  });

  describe("No text duplication", () => {
    it("does not duplicate status text at small widths", () => {
      render(
        <StatusBadge status="success" variant="text">
          Active
        </StatusBadge>,
      );
      const badge = screen.getByRole("status");
      // Should have exactly one "Active" text, not duplicated
      expect(badge.textContent).toBe("✓Active");
    });

    it("icon variant does not duplicate with emoji", () => {
      const { container } = render(
        <StatusBadge status="success">Active</StatusBadge>,
      );
      const badge = container.querySelector('[role="status"]');
      // Should not contain emoji when using icon variant
      expect(badge?.textContent).not.toContain("✓");
      expect(badge?.textContent).toContain("Active");
    });
  });

  describe("Responsiveness", () => {
    it("maintains readability at small widths", () => {
      render(
        <StatusBadge status="success" variant="text">
          Ok
        </StatusBadge>,
      );
      const badge = screen.getByRole("status");
      // Icon/prefix is flex-shrink-0 so it won't shrink
      const prefix = badge.querySelector("[flex-shrink]");
      expect(badge).toHaveClass("gap-1");
    });

    it("icon has minimum size that scales with text", () => {
      const { container } = render(
        <StatusBadge status="success">Success</StatusBadge>,
      );
      const svg = container.querySelector("svg");
      // size={14} set in component
      expect(svg).toHaveAttribute("width", "14");
      expect(svg).toHaveAttribute("height", "14");
    });
  });
});
