type PosthogBrowserClient = {
  register: (properties: Record<string, unknown>) => void;
  capture: (
    event: string,
    properties?: Record<string, unknown>,
  ) => void;
};

declare global {
  interface Window {
    posthog: PosthogBrowserClient;
  }
}

export {};
