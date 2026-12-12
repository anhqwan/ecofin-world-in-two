/** EcoFin wordmark: translucent glass-like navy/cobalt lettering with restrained depth. */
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
      <span aria-hidden className="absolute left-[0.035em] top-[0.055em] select-none wordmark-glass-shadow">
        Eco<span className="italic">Fin</span>
      </span>
      <span className="relative inline-block">
        <span className="wordmark-glass relative">
          Eco<span className="italic font-semibold">Fin</span>
        </span>
        <span aria-hidden className="wordmark-glass-flow absolute inset-0">
          Eco<span className="italic font-semibold">Fin</span>
        </span>
      </span>
    </span>
  );
}
