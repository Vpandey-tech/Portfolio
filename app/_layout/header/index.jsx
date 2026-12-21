'use client';

import { useCallback, useContext, useEffect, useState } from 'react';

import Link from 'next/link';

import { navItems, socialMedias } from '@/data';
import { cn } from '@/utils';

import { TransitionContext } from '../transition';

const NAME = 'Vivek';
const SURNAME = 'Pandey';

const NAV_LINKS = navItems
  .filter(({ href }) => href !== '/')
  .map(({ href, title }) => ({
    href,
    title: title.charAt(0).toUpperCase() + title.slice(1),
  }));

const SOCIAL_LINKS = socialMedias.filter(({ title }) =>
  ['GitHub', 'LinkedIn', 'Instagram'].includes(title),
);

const EASE_DRAWER = '[transition-timing-function:cubic-bezier(0.76,0,0.24,1)]';
const EASE_SOFT = '[transition-timing-function:cubic-bezier(0.22,1,0.36,1)]';
const FOCUS =
  'rounded-sm outline-none focus-visible:ring-1 focus-visible:ring-cream focus-visible:ring-offset-4 focus-visible:ring-offset-transparent';

/** @param {number} ms */
const delay = ms => ({ animationDelay: `${ms}ms` });

/** @param {{ href: string; children: import('react').ReactNode; className?: string; tabIndex?: number; onClick?: () => void }} props */
function SmartLink({ href, children, className, tabIndex, onClick }) {
  const isExternal = /^(https?:|mailto:)/.test(href);
  if (isExternal) {
    return (
      <a
        href={href}
        target='_blank'
        rel='noopener noreferrer'
        className={className}
        tabIndex={tabIndex}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }
  return (
    <Link
      href={href}
      className={className}
      tabIndex={tabIndex}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}

/**
 * Art-directed hero layer: phones get a 9:16 head-and-shoulders crop, larger
 * screens the 16:10 frame. Only the matching file is downloaded.
 * @param {{ desktop: string; mobile: string; alt: string }} props
 */
function HeroPicture({ desktop, mobile, alt }) {
  return (
    <picture>
      <source media='(max-width: 639px)' srcSet={mobile} type='image/webp' />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={desktop}
        alt={alt}
        fetchPriority='high'
        decoding='async'
        className='absolute inset-0 size-full object-cover'
      />
    </picture>
  );
}

export function Header() {
  const { isLoading } = useContext(TransitionContext);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState('2026');

  const close = useCallback(() => setOpen(false), []);

  // Hold the entrance until the preloader curtain starts lifting.
  useEffect(() => {
    if (isLoading) return undefined;
    const t = setTimeout(() => setReady(true), 350);
    return () => clearTimeout(t);
  }, [isLoading]);

  useEffect(() => {
    setYear(String(new Date().getFullYear()));
  }, []);

  // Drawer: lock scroll, close on Escape and when leaving the mobile layout.
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = e => e.key === 'Escape' && setOpen(false);
    const mq = window.matchMedia('(min-width: 640px)');
    const onMq = e => e.matches && setOpen(false);

    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
    };
  }, [open]);

  const tab = open ? 0 : -1;

  return (
    <section
      className={cn(
        'hero relative h-screen w-full overflow-hidden bg-[#949899] text-cream supports-[height:100dvh]:h-[100dvh]',
        ready && 'is-ready',
      )}
    >
      <h1 className='sr-only'>
        {NAME} {SURNAME} — Full Stack Developer &amp; AI Engineer
      </h1>

      {/* Background: full photo on warm charcoal */}
      <div className='anim-fade-in absolute inset-0'>
        <HeroPicture
          desktop='/images/hero-bg-v3.webp'
          mobile='/images/hero-bg-mobile-v3.webp'
          alt=''
        />
      </div>

      {/* Scrolling name, sits behind the portrait cutout */}
      <div
        className='anim-fade-up absolute inset-x-0 top-[25vh] z-10 overflow-hidden sm:top-[23vh]'
        style={delay(500)}
        aria-hidden='true'
      >
        <div className='hero-marquee flex w-max whitespace-nowrap text-[16vh] leading-none text-cream sm:text-[26vh]'>
          {[0, 1, 2, 3].map(i => (
            <span key={i} className='pr-[6vw]'>
              {NAME} &mdash; {SURNAME}&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* Cream rule */}
      <div
        className='anim-line absolute inset-x-6 bottom-[5.5rem] z-30 h-0.5 bg-cream sm:inset-x-10 sm:bottom-28 sm:z-10'
        style={delay(1200)}
        aria-hidden='true'
      />

      {/* Front portrait cutout */}
      <div
        className='anim-rise-in pointer-events-none absolute inset-0 z-20'
        style={delay(300)}
      >
        <HeroPicture
          desktop='/images/hero-cutout-v3.webp'
          mobile='/images/hero-cutout-mobile-v3.webp'
          alt={`Portrait of ${NAME} ${SURNAME}`}
        />
      </div>

      {/* Header chrome */}
      <header className='absolute inset-x-0 top-0 z-30 flex items-start justify-between px-6 pt-6 [text-shadow:0_1px_2px_rgba(0,0,0,0.18)] sm:px-10 sm:pt-8'>
        <div className='anim-fade-up' style={delay(800)}>
          <Link href='/' className={cn('text-lg tracking-wide', FOCUS)}>
            {NAME}
          </Link>
        </div>

        <div className='hidden items-start gap-16 sm:flex lg:gap-24'>
          <span className='anim-fade-up text-sm' style={delay(900)}>
            {year}
          </span>

          <nav aria-label='Primary'>
            <ul className='flex flex-col gap-0.5 text-sm'>
              {NAV_LINKS.map(({ href, title }, i) => (
                <li
                  key={href}
                  className='anim-fade-up'
                  style={delay(1000 + i * 80)}
                >
                  <SmartLink
                    href={href}
                    className={cn(
                      'transition-opacity duration-300 hover:opacity-60',
                      FOCUS,
                    )}
                  >
                    {title}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </nav>

          <ul className='flex flex-col gap-0.5 text-sm' aria-label='Social'>
            {SOCIAL_LINKS.map(({ href, title }, i) => (
              <li
                key={href}
                className='anim-fade-up'
                style={delay(1150 + i * 80)}
              >
                <SmartLink
                  href={href}
                  className={cn(
                    'transition-opacity duration-300 hover:opacity-60',
                    FOCUS,
                  )}
                >
                  {title}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* Footer blurb: above the portrait on mobile, below it on desktop */}
      <div className='absolute inset-x-0 bottom-0 z-30 flex items-end justify-between px-6 pb-5 text-[13px] leading-relaxed [text-shadow:0_1px_2px_rgba(0,0,0,0.18)] sm:z-10 sm:px-10 sm:pb-8 sm:text-sm'>
        <p className='anim-fade-up' style={delay(1400)}>
          <span className='block'>Full Stack Developer</span>
          <span className='block'>AI Engineer</span>
          <span className='block'>Based in Mumbai, India</span>
        </p>
        <p className='anim-fade-up text-right' style={delay(1550)}>
          <span className='block'>Got an idea?</span>
          <Link
            href='/contact'
            className={cn(
              'inline-block py-1 transition-opacity duration-300 hover:opacity-60',
              FOCUS,
            )}
          >
            Let&rsquo;s build it &rarr;
          </Link>
        </p>
      </div>

      {/* Mobile menu toggle (morphs into a close icon) */}
      <div
        className='anim-fade-up absolute right-5 top-[18px] z-50 sm:hidden'
        style={delay(900)}
      >
        <button
          type='button'
          onClick={() => setOpen(v => !v)}
          aria-expanded={open}
          aria-controls='hero-drawer'
          aria-label={open ? 'Close menu' : 'Open menu'}
          className={cn(
            'flex h-11 w-11 cursor-pointer items-center justify-center',
            FOCUS,
          )}
        >
          <span className='relative block h-4 w-6'>
            <span
              className={cn(
                'absolute left-0 top-0 h-0.5 w-full bg-cream transition-transform duration-500',
                EASE_DRAWER,
                open && 'translate-y-[7px] rotate-45',
              )}
            />
            <span
              className={cn(
                'absolute left-0 top-[7px] h-0.5 w-full bg-cream transition-opacity duration-300',
                open && 'opacity-0',
              )}
            />
            <span
              className={cn(
                'absolute bottom-0 left-0 h-0.5 w-full bg-cream transition-transform duration-500',
                EASE_DRAWER,
                open && '-translate-y-[7px] -rotate-45',
              )}
            />
          </span>
        </button>
      </div>

      {/* Mobile drawer */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-500 sm:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={close}
        aria-hidden='true'
      />
      <aside
        id='hero-drawer'
        role='dialog'
        aria-modal='true'
        aria-label='Site menu'
        aria-hidden={!open}
        className={cn(
          'fixed inset-y-0 right-0 z-40 flex w-[80%] max-w-sm flex-col justify-between overflow-y-auto bg-[#141414] px-8 pb-10 pt-24 text-cream transition-transform [transition-duration:600ms] sm:hidden',
          EASE_DRAWER,
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div>
          <p
            className={cn(
              'mb-6 text-[11px] uppercase tracking-[0.2em] text-cream/50 transition-all duration-700',
              EASE_SOFT,
              open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
            )}
            style={{ transitionDelay: open ? '250ms' : '0ms' }}
          >
            Site Index
          </p>
          <ul className='flex flex-col gap-2'>
            {[{ href: '/', title: 'Home' }, ...NAV_LINKS].map(
              ({ href, title }, i) => (
                <li
                  key={href}
                  className={cn(
                    'transition-all duration-700',
                    EASE_SOFT,
                    open
                      ? 'translate-y-0 opacity-100'
                      : 'translate-y-6 opacity-0',
                  )}
                  style={{
                    transitionDelay: open ? `${300 + i * 80}ms` : '0ms',
                  }}
                >
                  <SmartLink
                    href={href}
                    tabIndex={tab}
                    onClick={close}
                    className={cn(
                      'inline-block py-1 text-4xl leading-tight',
                      FOCUS,
                    )}
                  >
                    {title}
                  </SmartLink>
                </li>
              ),
            )}
          </ul>
        </div>

        <div className='mt-12'>
          <p
            className={cn(
              'mb-4 text-[11px] uppercase tracking-[0.2em] text-cream/50 transition-all duration-700',
              EASE_SOFT,
              open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
            )}
            style={{ transitionDelay: open ? '500ms' : '0ms' }}
          >
            Find Me
          </p>
          <ul className='flex flex-wrap gap-x-5 gap-y-2 text-sm'>
            {SOCIAL_LINKS.map(({ href, title }, i) => (
              <li
                key={href}
                className={cn(
                  'transition-all duration-700',
                  EASE_SOFT,
                  open
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-4 opacity-0',
                )}
                style={{ transitionDelay: open ? `${550 + i * 60}ms` : '0ms' }}
              >
                <SmartLink
                  href={href}
                  tabIndex={tab}
                  className={cn('inline-flex min-h-11 items-center', FOCUS)}
                >
                  {title}
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </section>
  );
}
