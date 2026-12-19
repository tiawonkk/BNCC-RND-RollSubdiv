import type { RequestStatus } from "./reqpr";

export interface NavbarProps {
  variant?: "portal" | "pr";
  prUserName?: string;
  onLogout?: () => void;
}

export interface StatusBadgeProps {
  status: RequestStatus;
  size?: "sm" | "md";
}

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export interface SkeletonProps {
  rows?: number;
}
