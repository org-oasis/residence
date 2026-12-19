import type { ImgHTMLAttributes } from "react";
import { imageVariants } from "@/lib/image-variants.generated";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src: string;
  alt: string;
  /** Required to let the browser pick the right variant (e.g. "(max-width: 640px) 100vw, 33vw") */
  sizes: string;
  /** Retry the original if the chosen optimized asset is unavailable. */
  originalOnly?: boolean;
};

export function ResponsiveImage({
  src,
  alt,
  sizes,
  width,
  height,
  loading = "lazy",
  decoding = "async",
  originalOnly = false,
  ...rest
}: Props) {
  const [sourceWidth, sourceHeight, ...variants] = Object.prototype.hasOwnProperty.call(imageVariants, src)
    ? imageVariants[src]
    : [];
  const srcSet = !originalOnly && variants.length
    ? [...variants.map((w) => `${src.replace(/\.avif$/, `-${w}w.avif`)} ${w}w`), `${src} ${sourceWidth}w`].join(", ")
    : undefined;

  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      width={width ?? sourceWidth}
      height={height ?? sourceHeight}
      loading={loading}
      decoding={decoding}
      {...rest}
    />
  );
}
