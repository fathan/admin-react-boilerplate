import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class", "data-theme-color", "data-sidebar"] });
  return () => observer.disconnect();
};

const getAppearanceKey = () => {
  const { classList, dataset } = document.documentElement;
  return [classList.contains("dark"), dataset["themeColor"], dataset["sidebar"]].join("|");
};

/** Nilai yang benar-benar dipakai browser untuk elemen ini. Dibaca ulang saat tampilan aplikasi diganti. */
export const useComputedValue = (ref: RefObject<HTMLElement>, read: (style: CSSStyleDeclaration, element: HTMLElement) => string) => {
  const appearance = useSyncExternalStore(subscribe, getAppearanceKey);
  const [value, setValue] = useState("");
  const readRef = useRef(read);
  readRef.current = read;

  useEffect(() => {
    if (ref.current) setValue(readRef.current(getComputedStyle(ref.current), ref.current));
  }, [ref, appearance]);

  return value;
};
