import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "ghost";
};

export function Button({
  variant = "ghost",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const look =
    variant === "primary" ? "bg-accent text-accent-ink" : "bg-card text-ink";
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border-2 border-line px-4 font-bold shadow-[var(--shadow)] ${look} ${className}`}
      {...props}
    />
  );
}
