import React, { useId } from "react"

import { useAccordionContext, type AccordionVariant } from "./AppAccordion"
import UIAccordionHeader from "@/components/shared/molecules/UIAccordionHeader"
import UIAccordionContent from "@/components/shared/molecules/UIAccordionContent"

type AppAccordionItemProps = {
  value: string
  disabled?: boolean
  className?: string
  children: React.ReactNode
}

const itemClass: Record<AccordionVariant, string> = {
  default: "",
  separated: "border rounded-lg overflow-hidden",
  ghost: "",
  filled: "bg-gray-100 dark:bg-white/10 border-b last:border-b-0",
  flat: "",
}

function AppAccordionItem({
  value,
  disabled = false,
  className = "",
  children,
}: AppAccordionItemProps) {
  const { isOpen, toggle, variant, size, iconPosition } = useAccordionContext()
  const open = isOpen(value)

  const id = useId()
  const headerId = `${id}-header`
  const panelId = `${id}-panel`

  let header: React.ReactNode = null
  let content: React.ReactNode = null

  React.Children.forEach(children, (child: any) => {
    if (child?.type?.displayName === "AccordionHeader") {
      header = child.props.children
    }
    if (child?.type?.displayName === "AccordionContent") {
      content = child.props.children
    }
  })

  const filledOpen = variant === "filled" && open ? "bg-white dark:bg-dark-surface" : ""

  return (
    <div
      className={`${itemClass[variant]} ${filledOpen} ${className}`.replace(/\s+/g, " ").trim()}
      data-state={open ? "open" : "closed"}
      data-disabled={disabled || undefined}
    >
      <UIAccordionHeader
        id={headerId}
        panelId={panelId}
        isOpen={open}
        disabled={disabled}
        size={size}
        iconPosition={iconPosition}
        onClick={() => toggle(value)}
      >
        {header}
      </UIAccordionHeader>

      <UIAccordionContent
        id={panelId}
        labelledBy={headerId}
        isOpen={open}
        size={size}
        bordered={variant !== "ghost"}
      >
        {content}
      </UIAccordionContent>
    </div>
  )
}

export default AppAccordionItem
