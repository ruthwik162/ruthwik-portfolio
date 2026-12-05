"use client";

interface ArrowIconProps {
  direction?: "up-right" | "left" | "right";
  className?: string;
}

export function ArrowIcon({
  direction = "up-right",
  className = "",
}: ArrowIconProps) {
  if (direction === "left") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        className={`inline-block w-[0.9em] h-[0.9em] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.87,0,0.13,1)] group-hover:-translate-x-0.5 ${className}`}
      >
        <path
          d="M13.5 8H3M3 8L7.5 3.5M3 8L7.5 12.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
    );
  }

  if (direction === "right") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        className={`inline-block w-[0.9em] h-[0.9em] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.87,0,0.13,1)] group-hover:translate-x-0.5 ${className}`}
      >
        <path
          d="M2.5 8H13M13 8L8.5 3.5M13 8L8.5 12.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className={`inline-block w-[0.86em] h-[0.86em] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.87,0,0.13,1)] group-hover:translate-x-[2px] group-hover:-translate-y-[2px] ${className}`}
    >
      <path
        d="M4 12L12 4M12 4H5.5M12 4V10.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
