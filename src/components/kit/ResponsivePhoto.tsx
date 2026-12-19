import { useState, type ComponentProps } from "react";
import { ResponsiveImage } from "@/components/ResponsiveImage";

/** Retry the original photograph if an optimized variant is unavailable. */
export default function ResponsivePhoto({
  onError,
  ...props
}: ComponentProps<typeof ResponsiveImage>) {
  const [originalOnly, setOriginalOnly] = useState(false);

  return (
    <ResponsiveImage
      {...props}
      originalOnly={originalOnly}
      onError={(event) => {
        const image = event.currentTarget;
        if (!originalOnly && image.currentSrc !== image.src) {
          setOriginalOnly(true);
        } else {
          onError?.(event);
        }
      }}
    />
  );
}
