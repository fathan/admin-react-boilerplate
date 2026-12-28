import { ChevronDown } from "lucide-react"

import type {
  AccordionIconPosition,
  AccordionSize,
} from "@/components/shared/organisms/AppAccordion/AppAccordion"

type UIAccordionHeaderProps = {
  children: React.ReactNode
  isOpen: boolean
  onClick: () => void
  id?: string
  panelId?: string
  disabled?: boolean
  size?: AccordionSize
  iconPosition?: AccordionIconPosition
}

const sizeClass: Record<AccordionSize, string> = {
  sm: "px-3 py-2 text-sm",
  md: "px-4 py-3 text-base",
  lg: "px-5 py-4 text-lg",
}

const UIAccordionHeader = ({
  children,
  isOpen,
  onClick,
  id,
  panelId,
  disabled = false,
  size = "md",
  iconPosition = "end",
}: UIAccordionHeaderProps) => {
  const icon = (
    <ChevronDown
      aria-hidden="true"
      className={`h-4 w-4 shrink-0 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${
        isOpen ? "rotate-180" : ""
      }`}
    />
  )

  return (
    <button
      type="button"
      id={id}
      aria-expanded={isOpen}
      aria-controls={panelId}
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center gap-3 text-left font-medium text-gray-800 dark:text-gray-100 outline-none transition-colors hover:bg-gray-50 dark:hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-primary-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent ${sizeClass[size]}`}
    >
      {iconPosition === "start" && icon}
      <span className="flex-1">{children}</span>
      {iconPosition === "end" && icon}
    </button>
  )
}

export default UIAccordionHeader
