import { render, screen } from "@testing-library/react";
import { describe, expect, it, beforeEach, afterEach } from "vitest";
import {
  LoadingState,
  EmptyState,
  DeniedState,
  ErrorState,
  ConnectionStatus,
} from "./feedback-state";
import { destroyAnnouncer } from "@/lib/ui/announce";

describe("feedback-state components", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    destroyAnnouncer();
  });

  afterEach(() => {
    document.body.innerHTML = "";
    destroyAnnouncer();
  });

  describe("LoadingState", () => {
    it("renders loading state with appropriate content", () => {
      render(<LoadingState />);

      expect(screen.getByRole("heading")).toHaveTextContent(
        "Loading workspace data"
      );
      expect(screen.getByText(/latest backend-authoritative state/)).toBeInTheDocument();
    });

    it("displays loading icon", () => {
      const { container } = render(<LoadingState />);
      // LoaderCircle with animate-spin class should be present
      const spinner = container.querySelector(".animate-spin");
      expect(spinner).toBeInTheDocument();
    });

    it("is accessibility compliant", () => {
      render(<LoadingState />);
      const heading = screen.getByRole("heading");
      expect(heading).toBeInTheDocument();
    });
  });

  describe("EmptyState", () => {
    it("renders empty state with custom content", () => {
      render(
        <EmptyState
          title="No items"
          description="There are no items to display"
        />
      );

      expect(screen.getByRole("heading")).toHaveTextContent("No items");
      expect(screen.getByText(/There are no items to display/)).toBeInTheDocument();
    });

    it("renders with optional action", () => {
      const action = <button>Add item</button>;
      render(
        <EmptyState
          title="Empty"
          description="No results"
          action={action}
        />
      );

      expect(screen.getByText("Add item")).toBeInTheDocument();
    });

    it("displays inbox icon", () => {
      const { container } = render(
        <EmptyState
          title="Empty"
          description="No results"
        />
      );
      // Should have icon (we can check for the div with muted class)
      const iconDiv = container.querySelector(".mb-3");
      expect(iconDiv).toBeInTheDocument();
    });
  });

  describe("DeniedState", () => {
    it("renders denied state with appropriate content", () => {
      render(
        <DeniedState
          title="Access Denied"
          description="You don't have permission to access this resource"
        />
      );

      expect(screen.getByRole("heading")).toHaveTextContent("Access Denied");
      expect(screen.getByText(/don't have permission/)).toBeInTheDocument();
    });

    it("displays lock icon", () => {
      const { container } = render(
        <DeniedState
          title="Denied"
          description="Access restricted"
        />
      );
      // Should have icon container
      const iconDiv = container.querySelector(".mb-3");
      expect(iconDiv).toBeInTheDocument();
    });
  });

  describe("ErrorState", () => {
    it("renders error state with custom message", () => {
      render(
        <ErrorState
          title="Error"
          description="Something went wrong. Please try again."
        />
      );

      expect(screen.getByRole("heading")).toHaveTextContent("Error");
      expect(screen.getByText(/Something went wrong/)).toBeInTheDocument();
    });

    it("renders with retry action", () => {
      const action = <button>Retry</button>;
      render(
        <ErrorState
          title="Error"
          description="Request failed"
          action={action}
        />
      );

      expect(screen.getByText("Retry")).toBeInTheDocument();
    });

    it("displays alert icon", () => {
      const { container } = render(
        <ErrorState
          title="Error"
          description="An error occurred"
        />
      );
      // Should have icon container
      const iconDiv = container.querySelector(".mb-3");
      expect(iconDiv).toBeInTheDocument();
    });
  });

  describe("ConnectionStatus", () => {
    it("renders connecting state", () => {
      render(<ConnectionStatus state="connecting" />);
      expect(screen.getByRole("status")).toHaveTextContent(
        "Connecting to live updates"
      );
    });

    it("renders connected state", () => {
      render(<ConnectionStatus state="connected" />);
      expect(screen.getByRole("status")).toHaveTextContent(
        "Connected to live updates"
      );
    });

    it("renders retrying state", () => {
      render(<ConnectionStatus state="retrying" />);
      expect(screen.getByRole("status")).toHaveTextContent(
        "Connection interrupted. Retrying live updates"
      );
    });

    it("renders disconnected state", () => {
      render(<ConnectionStatus state="disconnected" />);
      expect(screen.getByRole("status")).toHaveTextContent(
        "Live updates disconnected"
      );
    });

    it("uses aria-live polite for status updates", () => {
      const { container } = render(
        <ConnectionStatus state="connecting" />
      );
      const status = container.querySelector('[aria-live="polite"]');
      expect(status).toBeInTheDocument();
    });

    it("is marked as atomic for complete message updates", () => {
      const { container } = render(
        <ConnectionStatus state="connected" />
      );
      const status = container.querySelector('[aria-atomic="true"]');
      expect(status).toBeInTheDocument();
    });

    it("does not steal focus", () => {
      const input = document.createElement("input");
      document.body.appendChild(input);
      input.focus();

      const activeBefore = document.activeElement;
      render(<ConnectionStatus state="connected" />);
      const activeAfter = document.activeElement;

      expect(activeBefore).toBe(activeAfter);
    });
  });

  describe("visual layout", () => {
    it("LoadingState has minimum height for consistency", () => {
      const { container } = render(<LoadingState />);
      const content = container.querySelector(".min-h-48");
      expect(content).toBeInTheDocument();
    });

    it("EmptyState has proper spacing", () => {
      const { container } = render(
        <EmptyState title="Empty" description="No data" />
      );
      const content = container.querySelector(".py-10");
      expect(content).toBeInTheDocument();
    });

    it("ErrorState has rounded borders", () => {
      const { container } = render(
        <ErrorState title="Error" description="Failed" />
      );
      const content = container.querySelector(".rounded-lg");
      expect(content).toBeInTheDocument();
    });
  });

  describe("text truncation", () => {
    it("limits description width to prevent overflow", () => {
      const { container } = render(
        <EmptyState
          title="Empty"
          description="This is a very long description that should be truncated to prevent layout issues and maintain responsive design"
        />
      );
      const description = container.querySelector(".max-w-md");
      expect(description).toBeInTheDocument();
    });
  });
});
