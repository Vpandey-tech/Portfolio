'use client';

import Image from 'next/image';
import Link from 'next/link';

import { thumbnailOptions } from '@/data';

/**
 * @param {Object} props
 * @param {(index: number) => void} props.handlePointerEnter
 * @param {(index: number) => void} props.handlePointerLeave
 * @param {(x: number, y: number) => void} props.moveItems
 */
export function ThumbnailList({
  handlePointerEnter,
  handlePointerLeave,
  moveItems,
}) {
  const items = thumbnailOptions.map(
    ({ href, title, service, image }, index) => {
      const isExternal = href.startsWith('http');
      const id = index;
      return (
        <li
          key={`thumbnail-list-${id}`}
          className='border-t border-solid transition-all last-of-type:border-b group-hover:opacity-90'
          style={{
            paddingInline: 'calc(clamp(1em,3vw,4em) * 2)',
            paddingBlock: 'clamp(1em,3vw,4em)',
          }}
          onPointerEnter={({ clientX, clientY }) => {
            handlePointerEnter(id);
            moveItems(clientX, clientY);
          }}
          onPointerLeave={({ clientX, clientY }) => {
            handlePointerLeave(id);
            moveItems(clientX, clientY);
          }}
        >
          <Link
            href={href}
            className='flex items-center justify-between gap-x-6 gap-y-2 max-lg:flex-wrap'
            {...(isExternal
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {})}
          >
            {/* Touch screens have no hover preview: show the cover inline. */}
            <div className='relative mb-2 aspect-[16/10] w-full overflow-hidden rounded bg-secondary lg:hidden'>
              <Image
                src={image}
                alt={`${title} preview`}
                fill
                sizes='(min-width: 640px) 80vw, 100vw'
                className='object-cover'
              />
            </div>
            <h4
              style={{
                fontSize: 'calc(clamp(3.25em, 7vw, 8em) * 0.75)',
              }}
            >
              {title}
            </h4>
            <p className='text-base font-medium text-muted-foreground lg:text-lg'>
              {service}
            </p>
          </Link>
        </li>
      );
    },
  );

  return <ul className='group'>{items}</ul>;
}
