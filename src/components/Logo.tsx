/** Marca "D" de DASEG redibujada en SVG (antes era un PNG de 800 px). */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M7 4h9c6.6 0 12 5.4 12 12s-5.4 12-12 12H7v-8.6l4.4-3.4L7 12.6V4Zm6.5 6.8V21.2h2.6a5.2 5.2 0 0 0 0-10.4h-2.6Z"
      />
      <path fill="currentColor" d="M7 14.2 9.3 16 7 17.8Z" />
    </svg>
  );
}
