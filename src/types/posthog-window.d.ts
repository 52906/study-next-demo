type PosthogBrowserClient = {
  register: (properties: Record<string, unknown>) => void;
  capture: (
    event: string,
    properties?: Record<string, unknown>,
  ) => void;
  captureException: (
    error: unknown,
    properties?: Record<string, unknown>,
  ) => void;
  identify: (
    distinctId: string,
    userPropertiesToSet?: Record<string, unknown>,
  ) => void;
  get_distinct_id: () => string;
  reset: () => void;
};

declare global {
  interface Window {
    posthog: PosthogBrowserClient;
  }
}

export {};
