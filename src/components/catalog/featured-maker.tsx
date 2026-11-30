'use client';

import Link from 'next/link';
import type { ManufacturerProfile } from '@/domain/manufacturers';
import { nicheName } from '@/domain/niches';
import { useT } from '@/i18n/client';
import { CategoryBadge } from './category-icon';

/** Card linking to a featured manufacturer's profile page (vendor directory, marketplace). */
export function FeaturedMakerCard({ m }: { m: ManufacturerProfile }) {
  const t = useT();
  return (
    <Link href={`/manufacturers/${m.slug}`} className="maker-card">
      {/* eslint-disable-next-line @next/next/no-img-element -- static profile photo */}
      <img src={m.ranges[0]?.images[0] ?? m.hero} alt="" loading="lazy" />
      <div className="maker-card-body">
        <span className="maker-card-tag">
          <CategoryBadge niche={m.niche} size={22} /> {t(nicheName(m.niche))} · {m.city}
        </span>
        <b>{m.name}</b>
        <p>{m.tagline}</p>
        <span className="maker-card-meta">
          {t('Since')} {m.since} · {m.certifications[0]}
        </span>
        <span className="path-go">{t('View company profile')} →</span>
      </div>
    </Link>
  );
}
