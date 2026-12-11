import type { AccordionSize } from "@/components/shared/organisms/AppAccordion/AppAccordion"

type UIAccordionContentProps = {
  children: React.ReactNode
  isOpen: boolean
  id?: string
  labelledBy?: string
  size?: AccordionSize
  bordered?: boolean
}

const sizeClass: Record<AccordionSize, string> = {
  sm: "px-3 pb-3 text-sm",
  md: "px-4 pb-4 text-base",
  lg: "px-5 pb-5 text-lg",
}

/* Animasi buka/tutup memakai transisi grid-template-rows */
const UIAccordionContent = ({
  children,
  isOpen,
  id,
  labelledBy,
  size = "md",
  bordered = true,
}: UIAccordionContentProps) => {
  return (
    <div
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      aria-hidden={!isOpen}
      className={`grid transition-[grid-template-rows,visibility] duration-200 ease-out ${
        isOpen ? "grid-rows-[1fr] visible" : "grid-rows-[0fr] invisible"
      }`}
    >
      <div className="overflow-hidden">
        <div className={`${bordered ? "border-t" : ""} pt-3 ${sizeClass[size]}`}>
          {children}
        </div>
      </div>
    </div>
  )
}

export default UIAccordionContent
