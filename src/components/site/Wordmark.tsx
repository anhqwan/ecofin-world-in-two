/** EcoFin wordmark: Playfair Display set tight, navy→cobalt gradient, with a translucent
 * sky "F" echo offset behind the cap for a subtle layered effect. */
export function Wordmark({
  size = "lg",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const cls =
    size === "lg"
      ? "text-[3.6rem] sm:text-[5.6rem]"
      : size === "md"
        ? "text-[2.2rem]"
        : "text-[1.6rem]";
  return (
    <span
      className={`relative inline-block font-display font-bold leading-[0.9] tracking-[-0.045em] ${cls} ${className}`}
    >
      <span aria-hidden className="absolute left-[0.04em] top-[0.04em] select-none text-sky/45">
        Eco<span className="italic">Fin</span>
      </span>
      <span className="wordmark-text relative">
        Eco<span className="italic font-semibold">Fin</span>
      </span>
    </span>
  );
}
