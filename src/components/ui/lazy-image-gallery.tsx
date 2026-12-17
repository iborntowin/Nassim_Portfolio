"use client"

import Image from 'next/image'
import { ProjectImage } from '@/lib/projects-data'

interface LazyImageGalleryProps {
  images: ProjectImage[]
  shouldReduceMotion?: boolean
}

export default function LazyImageGallery({ images }: LazyImageGalleryProps) {
  if (images.length === 0) return null

  return (
    <div className="mb-16">
      <h2 className="text-3xl font-bold text-[var(--color-text-primary)] mb-8 text-center">
        Project gallery
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {images.map((image, index) => (
          <figure
            key={`${image.src}-${index}`}
            className={`group relative ${image.wide ? 'md:col-span-2' : ''}`}
          >
            <a
              href={image.src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open full size: ${image.alt}`}
              className="relative block overflow-hidden rounded-xl border border-[var(--color-secondary-background)] bg-[var(--color-secondary-background)]/60"
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={1600}
                height={image.wide ? 1000 : 800}
                sizes={image.wide ? '(max-width: 1024px) 100vw, 1152px' : '(max-width: 768px) 100vw, 50vw'}
                className={`w-full transition-transform duration-500 group-hover:scale-[1.02] ${
                  image.wide ? 'h-auto' : 'h-64 object-contain'
                }`}
                loading="lazy"
              />
            </a>
            {image.caption && (
              <figcaption className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                {image.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </div>
  )
}
