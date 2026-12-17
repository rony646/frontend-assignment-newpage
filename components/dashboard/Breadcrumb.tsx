'use client';

import { FOCUS_RING } from '@/components/ui/focus';
import { breadcrumb, type Crumb } from '@/lib/data/selection';
import { useUrlCatalog, useUrlState } from '@/lib/url/use-url-state';

const SEPARATOR = '/';

export function Breadcrumb() {
  const catalog = useUrlCatalog();
  const url = useUrlState();
  const crumbs = breadcrumb(url, catalog);

  const goTo = (crumb: Crumb) => {
    if (crumb.level === 'portfolio') {
      url.selectRegion(null);
    } else if (crumb.level === 'region') {
      url.selectRegion(crumb.id);
    }
  };

  return (
    <nav aria-label="Drill level">
      <ol className="flex items-center gap-2 text-body text-muted">
        {crumbs.map((crumb, index) => {
          const isCurrent = index === crumbs.length - 1;
          return (
            <li key={crumb.level} className="flex items-center gap-2">
              {index > 0 ? (
                <span aria-hidden className="text-faint">
                  {SEPARATOR}
                </span>
              ) : null}
              {isCurrent ? (
                <span aria-current="page" className="font-semibold text-ink">
                  {crumb.label}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => goTo(crumb)}
                  className={`rounded-small hover:text-ink ${FOCUS_RING}`}
                >
                  {crumb.label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
