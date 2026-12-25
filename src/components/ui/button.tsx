import type { ComponentProps } from "react";
import { clsx } from "clsx";

type ButtonProps = ComponentProps<"button"> & { variant: "outline" | "menu" };

export function Button({ variant, className, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap",
        variant === "outline" && "rounded-md",
        "text-sm font-medium ring-offset-background transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        variant === "outline"
          ? "border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
          : "size-11 rounded-full hover:bg-foreground/10 hover:text-current",
        className,
      )}
      {...props}
    />
  );
}
