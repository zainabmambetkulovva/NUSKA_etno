'use client';

import { useEffect, useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';

import { useI18n } from '@/i18n/i18n-provider';

/** The browser's «install the app» offer (Chrome, Edge, Android). */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const INSTALLED_KEY = 'nuska-installed';
const CLOSED_KEY = 'nuska-install-closed';
/** After the visitor closes the card it does not come back for a week. */
const CLOSED_FOR_MS = 7 * 24 * 60 * 60 * 1000;

const read = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // private mode: the card simply shows again next time
  }
};

const isInstalledApp = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

/**
 * A short card about the site with an «Install» button. It appears only where
 * the site can be installed and disappears for good once it is installed (or
 * when the site is opened as the installed app). On iPhone, where browsers
 * have no install button, the card shows how to add the site to the home screen.
 */
export function InstallCard() {
  const { t } = useI18n();
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    // the service worker is what lets the browser offer the installation
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }

    if (isInstalledApp() || read(INSTALLED_KEY)) return;
    const closedAt = Number(read(CLOSED_KEY) ?? 0);
    if (closedAt && Date.now() - closedAt < CLOSED_FOR_MS) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setVisible(true), 2500);
    };

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
      show();
    };
    const onInstalled = () => {
      write(INSTALLED_KEY, '1');
      setVisible(false);
      setPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
      setIos(true);
      show();
    }
    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const close = () => {
    write(CLOSED_KEY, String(Date.now()));
    setVisible(false);
  };

  const install = async () => {
    if (!prompt) return setHint((open) => !open);
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    setPrompt(null);
    if (outcome === 'accepted') {
      write(INSTALLED_KEY, '1');
      setVisible(false);
    }
  };

  const canShow = visible && (prompt !== null || ios);
  return (
    <AnimatePresence>
      {canShow && (
        <motion.aside
          role="complementary"
          aria-label={t.install.title}
          data-testid="install-card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-3 bottom-[5.75rem] z-40 rounded-3xl border border-white/10 bg-nk-night/95 p-4 text-[#EADFC2] shadow-[0_24px_50px_-20px_rgba(10,20,12,0.8)] backdrop-blur-md sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[380px]"
        >
          <button
            type="button"
            onClick={close}
            aria-label={t.install.close}
            title={t.install.close}
            className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none text-[#EADFC2]/70 transition hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
          <div className="flex items-start gap-3 pr-7">
            <Image
              src="/images/logo-nuska.webp"
              alt=""
              width={48}
              height={45}
              className="mt-0.5 h-11 w-auto shrink-0"
            />
            <div className="min-w-0">
              <p className="font-serif text-lg leading-tight text-white">{t.install.title}</p>
              <p className="mt-1 text-sm leading-snug text-[#EADFC2]/85">{t.install.text}</p>
            </div>
          </div>
          {hint && (
            <p className="mt-3 text-sm leading-snug text-[#EADFC2]/85">{t.install.iosHint}</p>
          )}
          <button
            type="button"
            onClick={() => void install()}
            className="mt-3 flex h-11 w-full items-center justify-center rounded-full bg-gradient-to-b from-[#F3D896] to-[#D6AD62] px-5 text-sm font-semibold text-[#27391F] shadow-[0_10px_24px_-10px_rgba(214,173,98,0.9)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {t.install.button}
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
