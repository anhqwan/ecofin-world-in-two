/** EcoFin wordmark: original serif logo, with no added panel or replacement artwork. */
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
      <span aria-hidden className="absolute inset-0 select-none wordmark-glass-depth">
        Eco<span className="italic font-semibold">Fin</span>
      </span>
      <span className="wordmark-glass relative">
        Eco<span className="italic font-semibold">Fin</span>
        <span aria-hidden className="wordmark-glass-shine absolute inset-0">
          Eco<span className="italic font-semibold">Fin</span>
        </span>
      </span>
    </span>
  );
}
