import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"

import { cn } from "@/lib/utils"

interface TooltipButtonProps extends Omit<React.ComponentPropsWithoutRef<"button">, "content" | "type"> {
  /** The words the button reveals. */
  content: React.ReactNode
  contentClassName?: string
}

/**
 * A button that explains itself on hover, on keyboard focus and on tap. Radix
 * leaves touch out of its tooltips, so a phone would never show the words: here
 * a click toggles them.
 *
 * It brings its own provider. Mounting one at the app root pulled the tooltip
 * code into every page, including the blog, which shows no tooltip at all.
 */
export function TooltipButton({ content, contentClassName, children, onClick, onPointerDown, ...button }: TooltipButtonProps) {
  const [open, setOpen] = React.useState(false)
  // Read when the press starts: focus and Radix both change `open` before the click.
  const wasOpen = React.useRef(false)

  return (
    <TooltipPrimitive.Provider>
      <TooltipPrimitive.Root open={open} onOpenChange={setOpen}>
        <TooltipPrimitive.Trigger
          type="button"
          onPointerDown={(event) => {
            wasOpen.current = open
            onPointerDown?.(event)
          }}
          onClick={(event) => {
            onClick?.(event)
            // Radix closes its tooltip on click: this button decides instead.
            event.preventDefault()
            const isKeyboard = event.detail === 0
            setOpen(isKeyboard ? !open : !wasOpen.current)
          }}
          {...button}
        >
          {children}
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Content
          sideOffset={4}
          collisionPadding={8}
          className={cn(
            "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-xs text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
            contentClassName
          )}
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}
