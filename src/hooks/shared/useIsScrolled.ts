import { useEffect, useState } from "react";

/** `true` ketika halaman sudah di-scroll melewati `threshold` (px). */
export const useIsScrolled = (threshold = 8) => {
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > threshold);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > threshold);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, [threshold]);

  return isScrolled;
};
