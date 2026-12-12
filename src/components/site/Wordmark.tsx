/** EcoFin wordmark: clean editorial serif lettering in the original sky-blue identity. */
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
      className={`inline-block font-display font-bold leading-[0.9] tracking-[-0.045em] wordmark-glass ${cls} ${className}`}
    >
      Eco<span className="italic font-semibold">Fin</span>
    </span>
  );
}
