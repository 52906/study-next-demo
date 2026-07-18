type AbVariantBadgeProps = {
  experiment: string;
  variant: string;
};

/**
 * 仅开发环境显示：方便确认当前落在 A 还是 B。
 * 生产构建不会渲染，避免真实用户看到实验标记。
 */
export function AbVariantBadge({ experiment, variant }: AbVariantBadgeProps) {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return (
    <span
      className="rounded-full border border-amber-300/60 bg-amber-400/20 px-3 py-1 text-xs font-medium text-amber-100"
      title={`A/B experiment: ${experiment}`}
    >
      A/B {variant.toUpperCase()}
    </span>
  );
}
