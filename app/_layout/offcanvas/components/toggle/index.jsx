'use client';

import { useEffect, useRef, useState } from 'react';

import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';

import { MagneticButton } from '@/components';
import { useOffcanvasToggle } from '@/hooks';
import { cn } from '@/utils';

import classes from './index.module.css';

/**
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {import('react').Dispatch<SetStateAction<boolean>>} props.handleOpen
 */
export function OffcanvasToggle({ isOpen, handleOpen }) {
  /** @type {import('react').MutableRefObject<HTMLDivElement>} */
  const containerRef = useRef(null);
  const pathname = usePathname();
  const [isCompact, setCompact] = useState(false);
  const { scrollYProgress } = useOffcanvasToggle({
    element: containerRef,
    callback: latest => latest <= 1 && !isCompact && handleOpen(false),
  });

  // Below lg the inline navbar is hidden, so inner pages need the toggle
  // from the start. Home keeps the scroll reveal: its hero has its own menu.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const alwaysVisible = isCompact && pathname !== '/';

  return (
    <motion.div
      ref={containerRef}
      className={classes.wrapper}
      initial={false}
      transition={{
        duration: 1,
        ease: [0.76, 0, 0.24, 1],
      }}
      style={{ scale: alwaysVisible ? 1 : scrollYProgress }}
    >
      <MagneticButton
        size='md'
        variant='ghost'
        className='border border-solid border-muted-foreground max-sm:px-4 max-sm:py-5'
        onClick={() => handleOpen(!isOpen)}
      >
        <span
          className={cn([classes.burger], [isOpen && classes.burgerActive])}
        />
        <span className='sr-only'>{isOpen ? 'Close menu' : 'Open menu'}</span>
      </MagneticButton>
    </motion.div>
  );
}
