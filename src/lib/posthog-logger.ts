import { SeverityNumber, type Logger } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import {
  BatchLogRecordProcessor,
  LoggerProvider,
} from "@opentelemetry/sdk-logs";

/**
 * 专用于 PostHog Logs 的 logger（OTLP 导出）。
 * 只有显式通过这个 logger 发出的日志才会上报，应用已有的日志不会被导出。
 * 如果想把已有日志也送到 PostHog，把对应 logger 的输出接到 getPostHogLogger() 即可。
 */

const SERVICE_NAME = "study-next-demo";

type PostHogLogState = { provider: LoggerProvider | null; logger: Logger | null };

const globalState = globalThis as typeof globalThis & {
  __posthogLogState?: PostHogLogState;
};

function init(): PostHogLogState {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

  if (!token || !host) {
    if (process.env.NODE_ENV !== "production") {
      const missing = !token
        ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
        : "NEXT_PUBLIC_POSTHOG_HOST";
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    return { provider: null, logger: null };
  }

  // 日志用 LoggerProvider 实例取 logger，而不是全局 logs API
  const provider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": SERVICE_NAME }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/+$/, "")}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
      }),
    ],
  });

  return { provider, logger: provider.getLogger(SERVICE_NAME) };
}

function getState(): PostHogLogState {
  if (!globalState.__posthogLogState) {
    try {
      globalState.__posthogLogState = init();
    } catch (error) {
      console.warn("PostHog logs setup failed", error);
      globalState.__posthogLogState = { provider: null, logger: null };
    }
  }
  return globalState.__posthogLogState;
}

export type PostHogLogLevel = "info" | "warn" | "error";

const SEVERITY: Record<PostHogLogLevel, SeverityNumber> = {
  info: SeverityNumber.INFO,
  warn: SeverityNumber.WARN,
  error: SeverityNumber.ERROR,
};

/** 发出一条日志后立即返回，不等待投递；任何错误都不会影响业务。 */
export function postHogLog(
  level: PostHogLogLevel,
  body: string,
  attributes?: Record<string, string | number | boolean>,
): void {
  try {
    getState().logger?.emit({
      body,
      severityNumber: SEVERITY[level],
      severityText: level.toUpperCase(),
      attributes,
    });
  } catch {
    // 日志上报不能影响业务
  }
}

/** 仅在进程关闭时调用，把缓冲的日志发出去。 */
export async function shutdownPostHogLogs(): Promise<void> {
  const provider = globalState.__posthogLogState?.provider;
  if (!provider) return;
  try {
    await provider.shutdown();
  } catch {
    // 忽略关闭时的投递错误
  }
}

/** 进程收到终止信号时 flush 日志，不阻塞启动。 */
export function registerPostHogLogsShutdown(): void {
  const onShutdown = () => {
    void shutdownPostHogLogs();
  };
  process.once("SIGTERM", onShutdown);
  process.once("SIGINT", onShutdown);
}
