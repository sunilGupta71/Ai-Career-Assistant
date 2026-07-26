import React from "react";

const Skeleton = ({ className = "h-4 w-full" }) => <div className={`skeleton ${className}`} />;

export const SkeletonBlock = ({ lines = 3 }) => (
  <div className="space-y-3">
    {Array.from({ length: lines }).map((_, i) => (
      <Skeleton key={i} className={`h-4 ${i === lines - 1 ? "w-2/3" : "w-full"}`} />
    ))}
  </div>
);

export default Skeleton;
