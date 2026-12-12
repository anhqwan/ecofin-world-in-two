/** Original EcoFin wordmark. One text silhouette; the glass finish is painted on that same glyph. */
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
    <span className={`inline-block font-display font-bold leading-[0.9] tracking-[-0.045em] ${cls} ${className}`}>
      <span className="wordmark-glass">
        Eco<span className="italic font-semibold">Fin</span>
      </span>
    </span>
  );
}
