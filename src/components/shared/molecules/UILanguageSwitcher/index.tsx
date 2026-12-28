import React, { useRef, useState } from "react";
import { useLanguage } from "@/hooks/shared/useLanguage";

/**
 * UILanguageSwitcher
 *
 * Dropdown untuk switch bahasa EN / ID.
 * Pilihan disimpan otomatis ke localStorage via i18next-browser-languagedetector.
 *
 * @example
 * <UILanguageSwitcher />
 */
interface UILanguageSwitcherProps {
  /** Sisi dropdown yang sejajar dengan tombol. Default: `"end"` (kanan). */
  align?: "start" | "end";
  /** Arah dropdown terbuka. Default: `"down"`. */
  direction?: "up" | "down";
}

const UILanguageSwitcher: React.FC<UILanguageSwitcherProps> = ({ align = "end", direction = "down" }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { currentOption, languages, switchLanguage, isActive } = useLanguage();

  return (
    <div className="relative" ref={ref}>
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 h-10 px-3 rounded-lg text-sm text-gray-600 bg-white border border-gray-200 hover:border-gray-300 transition-colors dark:text-gray-300 dark:bg-white/5 dark:border-white/10 dark:hover:border-white/20"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {/* <span className="text-base leading-none">
          {currentOption.flag}
        </span> */}
        <span className="font-medium">
          {currentOption.label}
        </span>
        <svg
          className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <>
          {/* Backdrop */}
          <div aria-hidden="true" className="fixed inset-0 z-10" onClick={() => setOpen(false)} />

          <div
            role="listbox"
            className={`absolute w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-20 py-1.5 overflow-hidden dark:bg-dark-raised dark:border-white/10 ${
              align === "end" ? "right-0" : "left-0"
            } ${direction === "down" ? "top-full mt-1.5" : "bottom-full mb-1.5"}`}
          >
            {languages.map((lang) => (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={isActive(lang.code)}
                onClick={() => {
                  switchLanguage(lang.code);
                  setOpen(false);
                }}
                className={`
                  w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors
                  ${isActive(lang.code)
                    ? "bg-primary-50 text-primary-700 font-medium dark:bg-digital-blue-500/20 dark:text-digital-blue-300"
                    : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5"
                  }
                `}
              >
                {/* <span className="text-base leading-none">{lang.flag}</span> */}
                <span>{lang.label}</span>
                {isActive(lang.code) && (
                  <svg
                    className="w-3.5 h-3.5 ml-auto text-primary-600 flex-shrink-0 dark:text-digital-blue-300"
                    fill="currentColor" viewBox="0 0 20 20"
                  >
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default UILanguageSwitcher;