import { Link } from "react-router";
import { ArrowRight, Clock, MapPin } from "@/components/icons";
import Waves from "@/components/beaches/Waves";
import { useLanguage } from "@/contexts/LanguageContext";
import { contactInfo, googleMapsUrl } from "@/data/appData";
import { beachesBy } from "@/data/beaches";
import { useLocalizedHref } from "@/lib/i18n";
import { formatNumber } from "./format";

const PRIVATE_COUNT = beachesBy("private").length;
const WILD_COUNT = beachesBy("wild").length;

/**
 * Filfila: the address and the arrival times, and beside them the long beach
 * a walk away and the twelve others around, on a palm panel where the sun sinks into
 * the sea as the page scrolls past. Nothing moves unless the reader scrolls.
 */
export default function HomeWhere() {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const w = t.landing.where;
  const h = t.beaches.home;

  return (
    <section className="home-section" aria-labelledby="where-title">
      <div className="container where__grid">
        <div>
          <h2 id="where-title" className="h-section">
            {w.title}
          </h2>
          <p className="lead" style={{ marginTop: "1rem" }}>
            {w.lead}
          </p>
          <div className="where__facts">
            <div className="where__fact">
              <MapPin aria-hidden="true" />
              <div>
                <span className="sr-only">{w.address} </span>
                <address>
                  {contactInfo.address.street}, {contactInfo.address.locality}, {contactInfo.address.region}
                </address>
              </div>
            </div>
            <p className="where__fact">
              <Clock aria-hidden="true" />
              <span>
                {w.arrival}
                <br />
                {w.departure}
              </span>
            </p>
          </div>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link draw-underline"
            style={{ marginTop: "1.5rem" }}
          >
            {w.openMap}
            <ArrowRight aria-hidden="true" />
          </a>
        </div>

        <aside className="tide" aria-labelledby="tide-title">
          <span className="tide__sun" aria-hidden="true" />
          <h3 id="tide-title" className="tide__title">
            {h.title}
          </h3>
          <ul className="tide__stats">
            <li>
              <strong>{formatNumber(language, PRIVATE_COUNT)}</strong>
              <span>{h.privateLabel}</span>
              <small>{h.privateStat}</small>
            </li>
            <li>
              <strong>{formatNumber(language, WILD_COUNT)}</strong>
              <span>{h.wildLabel}</span>
              <small>{h.wildStat}</small>
            </li>
          </ul>
          <Link viewTransition to={loc("/attractions")} className="btn btn--sun press tide__link">
            {h.link}
            <ArrowRight className="rtl:-scale-x-100" aria-hidden="true" />
          </Link>
          <Waves className="tide__waves" />
        </aside>
      </div>
    </section>
  );
}
