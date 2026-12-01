'use client';

import { useEffect } from 'react';

import { usePathname, useRouter } from 'next/navigation';

import { ArrowLeftIcon } from '@/components/ui/icons';
import { useI18n } from '@/i18n/i18n-provider';

/**
 * How many pages the visitor opened inside the site in this tab. «Back» goes
 * to the previous page only when there is one on the site; otherwise (the page
 * was opened from a link or a search) it goes to the home page, instead of
 * leaving the site.
 */
let depth = 0;
let poppedByBrowser = false;
let lastPath: string | null = null;

/**
 * «Back» button on every page except the home page and the admin panel (it
 * has its own menu). In an installed app there is no browser back button, so
 * this one is the way back.
 */
export function BackButton() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onPop = () => {
      poppedByBrowser = true;
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (lastPath !== null && lastPath !== pathname) {
      depth = poppedByBrowser ? Math.max(0, depth - 1) : depth + 1;
      poppedByBrowser = false;
    }
    lastPath = pathname;
  }, [pathname]);

  const isHome = new RegExp(`^/${locale}/?$`).test(pathname);
  if (isHome || /^\/(ky|ru)\/admin(\/|$)/.test(pathname)) return null;

  const goBack = () => {
    if (depth > 0) router.back();
    else router.push(`/${locale}`);
  };

  return (
    <div className="container pt-3 sm:pt-4">
      <button
        type="button"
        onClick={goBack}
        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-nk-beige bg-white/80 pl-3 pr-4 text-sm font-medium text-nk-forest shadow-sm transition hover:bg-white hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nk-gold"
      >
        <ArrowLeftIcon width={18} height={18} />
        {t.common.back}
      </button>
    </div>
  );
}
