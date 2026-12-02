interface SkeletonLoaderProps {
  count?: number;
}

const SkeletonLoader = ({ count = 3 }: SkeletonLoaderProps) => (
  <div className="space-y-2">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="h-11 animate-pulse rounded-xl bg-surface-2" />
    ))}
  </div>
);

export default SkeletonLoader;
