import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CategoryBadge } from '@/components/catalog/category-icon';
import { PageBar } from '@/components/ui/primitives';
import { MANUFACTURERS, manufacturerBySlug } from '@/domain/manufacturers';
import { nicheName } from '@/domain/niches';
import { getI18n } from '@/i18n/server';
import { getCurrentUser } from '@/server/auth/session';

export function generateStaticParams() {
  return MANUFACTURERS.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const m = manufacturerBySlug((await params).slug);
  return m ? { title: `${m.name}, ${m.city}`, description: m.tagline } : {};
}

export default async function ManufacturerPage({ params }: { params: Promise<{ slug: string }> }) {
  const m = manufacturerBySlug((await params).slug);
  if (!m) notFound();
  const [{ t }, me] = await Promise.all([getI18n(), getCurrentUser()]);
  // Enquiries go through Himbridge as a sourcing request, pre-filled with this maker and category.
  const enquiry = `/dashboard/sourcing/new?kind=manufacture&niche=${m.niche}&title=${encodeURIComponent(`Enquiry for ${m.name}`)}`;
  const enquire = me?.role === 'buyer' ? enquiry : `/register?role=buyer&as=brands&next=${encodeURIComponent(enquiry)}`;

  return (
    <>
      <PageBar
        crumbs={[
          ['/vendors', 'Vendor Directory'],
          [null, m.name],
        ]}
        title={m.name}
        lead={m.tagline}
      />

      <section className="maker-hero">
        {/* eslint-disable-next-line @next/next/no-img-element -- art-directed hero */}
        <img src={m.hero} alt="" />
        <div className="wrap maker-hero-in">
          <span className="kicker">
            <CategoryBadge niche={m.niche} size={26} /> {t(nicheName(m.niche))} · {m.city}, {m.state} · {t('Since')} {m.since}
          </span>
          <p className="maker-hero-line">{t('Made in Ludhiana. Private label for the world.')}</p>
          <div className="row-actions" style={{ margin: 0 }}>
            <Link className="btn saffron" href={enquire}>
              {t('Send an enquiry')}
            </Link>
            <a className="btn ghost light" href="#private-label">
              {t('Private-label details')}
            </a>
          </div>
        </div>
      </section>

      <div className="wrap section">
        <div className="maker-stats">
          {m.stats.map(([v, l]) => (
            <div key={l}>
              <b>{v}</b>
              <span>{t(l)}</span>
            </div>
          ))}
        </div>

        <div className="maker-grid">
          <div>
            <h2 className="section-title">{t('About the company')}</h2>
            {m.about.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
            <div className="chip-row">
              {m.certifications.map((c) => (
                <span key={c} className="tag ok">
                  ✔ {c}
                </span>
              ))}
            </div>
          </div>
          <aside className="maker-facts block">
            <div className="block-head">
              <h3>{t('Factory & registrations')}</h3>
            </div>
            <div className="block-body small">
              <p style={{ marginTop: 0 }}>
                <b>{m.name}</b>
                <br />
                {m.address}
              </p>
              <dl className="cl-facts">
                {m.registrations.map(([k, v]) => (
                  <div key={k} style={{ display: 'contents' }}>
                    <dt>{t(k)}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
                <dt>{t('Target markets')}</dt>
                <dd>{m.markets.join(', ')}</dd>
              </dl>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.mapsQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('See the factory on Google Maps')} ↗
              </a>
            </div>
          </aside>
        </div>

        <h2 className="section-title">{t('What they make for international buyers')}</h2>
        <p className="small muted" style={{ marginTop: -6 }}>
          {t(
            'Styles that sell in the UK, EU, US and GCC markets, made to your designs. Photos show the type of product, not finished samples.',
          )}
        </p>
        <div className="range-grid">
          {m.ranges.map((r) => (
            <article key={r.name} className="range-card">
              <div className={`range-photos n${r.images.length}`}>
                {r.images.map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element -- style reference photo
                  <img key={src} src={src} alt="" loading="lazy" />
                ))}
              </div>
              <div className="range-body">
                <b>{r.name}</b>
                <p>{r.items}</p>
              </div>
            </article>
          ))}
        </div>

        <h2 className="section-title">{t('Everything in-house')}</h2>
        <ol className="process-row">
          {m.process.map((p) => (
            <li key={p}>{t(p)}</li>
          ))}
        </ol>

        <div className="maker-grid" id="private-label">
          <div className="block">
            <div className="block-head saffron">
              <h3>{t('Private label & white label')}</h3>
            </div>
            <div className="block-body">
              <ul className="tick-list">
                {m.privateLabel.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <p className="small muted">{t('Minimum order and price are quoted per style, based on fabric, print and quantity.')}</p>
            </div>
          </div>
          <div className="block">
            <div className="block-head">
              <h3>{t('Fabrics they work with')}</h3>
            </div>
            <div className="block-body">
              <ul className="tick-list">
                {m.fabrics.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <h2 className="section-title">{t('Their own brands in India')}</h2>
        <div className="grid g2" style={{ marginBottom: 12 }}>
          {m.brands.map((b) => (
            <div key={b.name} className="benefit">
              <b>{b.name}</b>
              <p className="small">{b.focus}</p>
            </div>
          ))}
        </div>
        <p className="small muted">{t('Reference designs from their domestic range:')}</p>
        <div className="design-strip">
          {m.ownDesigns.map((d) => (
            <figure key={d.src}>
              {/* eslint-disable-next-line @next/next/no-img-element -- maker's own design photo */}
              <img src={d.src} alt={d.caption} loading="lazy" />
              <figcaption>{d.caption}</figcaption>
            </figure>
          ))}
        </div>

        <h2 className="section-title">{t('Supplied to')}</h2>
        <div className="chip-row">
          {m.supplied.map((s) => (
            <span key={s} className="tag">
              {s}
            </span>
          ))}
        </div>
        <p className="tiny muted">{t('Supplied to businesses associated with these names, as stated by the manufacturer.')}</p>

        <div className="cta-strip" style={{ marginTop: 24 }}>
          <div>
            <b>{t('Want this factory to make your collection?')}</b>
            <span className="small muted">
              {t('Send your designs or a reference link. Himbridge coordinates samples, quality checks and shipping to your door.')}
            </span>
          </div>
          <Link className="btn saffron" href={enquire}>
            {t('Send an enquiry')} →
          </Link>
        </div>
      </div>
    </>
  );
}
