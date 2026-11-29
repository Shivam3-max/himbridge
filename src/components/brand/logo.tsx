/* eslint-disable @next/next/no-img-element -- small static brand images; no optimisation pipeline needed */

/** Full "HIMBRIDGE GLOBAL" wordmark (navy + gold). Height is set in CSS (.brand-logo). */
export function Logo({ className = 'brand-logo', white = false }: { className?: string; white?: boolean }) {
  return (
    <img
      className={className}
      src={white ? '/brand/logo-wordmark-white.png' : '/brand/logo-wordmark.png'}
      alt="Himbridge Global"
      width={1600}
      height={415}
      decoding="async"
    />
  );
}

/** The globe mark on its own (icons, compact spaces). */
export function LogoMark({ className = 'brand-mark', size }: { className?: string; size?: number }) {
  return (
    <img
      className={className}
      src="/brand/logo-mark.png"
      alt=""
      aria-hidden="true"
      width={size ?? 1024}
      height={size ? Math.round((size * 801) / 1024) : 801}
      decoding="async"
    />
  );
}
