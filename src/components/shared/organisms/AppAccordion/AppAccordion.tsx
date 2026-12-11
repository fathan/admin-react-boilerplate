import React, { createContext, useContext, useState } from "react"

export type AccordionType = "single" | "multiple"
export type AccordionVariant =
  | "default"
  | "separated"
  | "ghost"
  | "filled"
  | "flat"
export type AccordionSize = "sm" | "md" | "lg"
export type AccordionIconPosition = "start" | "end"

type AccordionContextType = {
  isOpen: (value: string) => boolean
  toggle: (value: string) => void
  variant: AccordionVariant
  size: AccordionSize
  iconPosition: AccordionIconPosition
}

const AccordionContext = createContext<AccordionContextType | null>(null)

export const useAccordionContext = () => {
  const context = useContext(AccordionContext)
  if (!context) {
    throw new Error("Must be used inside AppAccordion")
  }
  return context
}

const toArray = (value?: string | string[] | null): string[] => {
  if (value == null) return []
  return Array.isArray(value) ? value : [value]
}

const containerClass: Record<AccordionVariant, string> = {
  default: "border rounded-lg divide-y",
  separated: "flex flex-col gap-2",
  ghost: "flex flex-col",
  filled: "border rounded-lg overflow-hidden",
  flat: "flex flex-col divide-y border-y",
}

export type AppAccordionProps = {
  children: React.ReactNode
  /** "single": hanya satu item terbuka. "multiple": banyak item boleh terbuka. */
  type?: AccordionType
  /** Hanya untuk type "single": item yang terbuka bisa ditutup lagi. */
  collapsible?: boolean
  /** Nilai item yang terbuka (controlled). */
  value?: string | string[]
  /** Nilai item yang terbuka saat pertama render (uncontrolled). */
  defaultValue?: string | string[]
  onValueChange?: (value: string[]) => void
  variant?: AccordionVariant
  size?: AccordionSize
  /** Posisi icon chevron: di kanan (end) atau di kiri (start). */
  iconPosition?: AccordionIconPosition
  className?: string
}

/* 👇 Define compound interface */
export type AppAccordionCompound = React.FC<AppAccordionProps> & {
  Item: React.FC<any>
  Header: React.FC<any>
  Content: React.FC<any>
}

/* 👇 Function BIASA dulu */
const AppAccordionBase: React.FC<AppAccordionProps> = ({
  children,
  type = "single",
  collapsible = true,
  value,
  defaultValue,
  onValueChange,
  variant = "default",
  size = "md",
  iconPosition = "end",
  className = "",
}) => {
  const [internalValue, setInternalValue] = useState<string[]>(() =>
    toArray(defaultValue),
  )

  const isControlled = value !== undefined
  const openValues = isControlled ? toArray(value) : internalValue

  const toggle = (itemValue: string) => {
    const isItemOpen = openValues.includes(itemValue)
    let next: string[]

    if (type === "multiple") {
      next = isItemOpen
        ? openValues.filter((v) => v !== itemValue)
        : [...openValues, itemValue]
    } else if (isItemOpen) {
      if (!collapsible) return
      next = []
    } else {
      next = [itemValue]
    }

    if (!isControlled) setInternalValue(next)
    onValueChange?.(next)
  }

  const context: AccordionContextType = {
    isOpen: (itemValue) => openValues.includes(itemValue),
    toggle,
    variant,
    size,
    iconPosition,
  }

  return (
    <AccordionContext.Provider value={context}>
      <div className={`${containerClass[variant]} ${className}`.trim()}>
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

/* 👇 Cast di akhir */
const AppAccordion = AppAccordionBase as AppAccordionCompound

export default AppAccordion
