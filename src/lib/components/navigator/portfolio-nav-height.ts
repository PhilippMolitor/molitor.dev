export const PORTFOLIO_NAV_SELECTOR = '[data-portfolio-nav]';
const CSS_VAR = '--portfolio-nav-height';

export function syncPortfolioNavHeightToDocument(): void {
  if (typeof document === 'undefined') return;

  const nodes = document.querySelectorAll<HTMLElement>(PORTFOLIO_NAV_SELECTOR);
  let max = 0;
  nodes.forEach((el) => {
    max = Math.max(max, el.offsetHeight);
  });
  if (max > 0) {
    document.documentElement.style.setProperty(CSS_VAR, `${max}px`);
  } else {
    document.documentElement.style.removeProperty(CSS_VAR);
  }
}

export function clearPortfolioNavHeightOnDocument(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.style.removeProperty(CSS_VAR);
}

export function attachPortfolioNavHeightSync(): () => void {
  if (typeof window === 'undefined' || typeof ResizeObserver === 'undefined') {
    return () => {};
  }

  const update = () => syncPortfolioNavHeightToDocument();

  const nodes = [...document.querySelectorAll<HTMLElement>(PORTFOLIO_NAV_SELECTOR)];
  const ro = new ResizeObserver(update);
  nodes.forEach((el) => ro.observe(el));

  window.addEventListener('resize', update);
  const mql = window.matchMedia('(min-width: 768px)');
  mql.addEventListener('change', update);

  requestAnimationFrame(() => {
    requestAnimationFrame(update);
  });
  update();

  return () => {
    ro.disconnect();
    window.removeEventListener('resize', update);
    mql.removeEventListener('change', update);
    clearPortfolioNavHeightOnDocument();
  };
}
