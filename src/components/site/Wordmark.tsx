/** EcoFin wordmark inside a stationary transparent crystal with moving light inside. */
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
      className={`wordmark-crystal relative inline-block font-display font-bold leading-[0.9] tracking-[-0.045em] ${cls} ${className}`}
    >
      <span aria-hidden className="wordmark-crystal-flow" />
      <span className="wordmark-glass relative z-10">
        Eco<span className="italic font-semibold">Fin</span>
      </span>
    </span>
  );
}
