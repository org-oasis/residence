import type { CSSProperties } from "react";
import { Link } from "react-router";
import { ArrowRight } from "@/components/icons";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import { fill } from "@/components/home/format";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";
import { clusterLabel } from "@/lib/blog-clusters";
import type { GuideCard } from "@/data/guides";

interface GuideRailProps {
  id: string;
  title: string;
  lead: string;
  guides: readonly GuideCard[];
  /** A tinted band, so the rail reads apart from a plain neighbour. */
  tint?: boolean;
}

/**
 * Blog guides as a row of photo cards: a snapping rail on phones, a grid
 * from tablets up. Real internal links with the article's own title and
 * photograph, so the page carries topical depth without repeating the blog.
 */
export default function GuideRail({ id, title, lead, guides, tint = false }: GuideRailProps) {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  if (guides.length === 0) return null;

  return (
    <section className={tint ? "kit-section band-tint" : "kit-section"} aria-labelledby={id}>
      <div className="container">
        <div className="guides-head">
          <div className="section-head rv">
            <h2 id={id} className="h-section">
              {title}
            </h2>
            <p className="lead">{lead}</p>
          </div>
          <Link viewTransition to={loc("/blog")} className="text-link draw-underline guides-all">
            {t.kit.guides.all}
            <ArrowRight className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
        </div>
        <ul className="guides rv-stagger" data-count={guides.length}>
          {guides.map((guide, i) => (
            <li key={guide.slug} style={{ "--i": i } as CSSProperties}>
              <Link viewTransition to={loc(`/blog/${guide.slug}`)} className="guide hover-lift">
                <span className="guide__photo hover-zoom">
                  <ResponsiveImage
                    src={guide.heroImage}
                    // Decorative here: the guide's title names the link, and the
                    // photo keeps its full description on the article itself.
                    alt=""
                    sizes="(min-width: 64rem) 25vw, (min-width: 40rem) 45vw, 80vw"
                  />
                </span>
                <span className="guide__body">
                  <span className="guide__tag">{clusterLabel(guide.cluster, language)}</span>
                  <h3 className="guide__title">{guide.title}</h3>
                  <span className="guide__time">{fill(t.kit.guides.minutes, { n: guide.readingMinutes })}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
