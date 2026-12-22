import { Link } from "react-router";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocalizedHref } from "@/lib/i18n";
import { allApartments } from "@/data/appData";
import { peakRateDzd, SEASON_RATES_DZD, TIER_CAPACITY, tierForType, type TierKey } from "@/data/pricing";
import { DZD_UNIT, fill, formatNumber } from "@/components/home/format";
import { nameOf, thumbOf } from "./apartment";

const TIER_ORDER: readonly TierKey[] = ["studio", "f2", "f2jacuzzi", "f3"];

/**
 * The seven apartments folded into their four kinds, side by side: guests,
 * surface, how many there are, what only that kind has, and the lowest and
 * highest nightly rates of the year. Every figure is read from src/data.
 */
interface CompareTableProps {
  headingId: string;
  /** The kind of the apartment being read, marked in the table. */
  current?: TierKey;
}

export default function CompareTable({ headingId, current }: CompareTableProps) {
  const { t, language } = useLanguage();
  const loc = useLocalizedHref();
  const c = t.kit.compare;

  const rows = TIER_ORDER.map((tier) => {
    const members = allApartments.filter((a) => tierForType(a.type) === tier);
    const sizes = members.map((a) => a.size);
    const min = Math.min(...sizes);
    const max = Math.max(...sizes);
    const first = members[0];
    return {
      tier,
      first,
      label: members.length > 1 ? first.type : nameOf(t, first),
      size: fill(t.landing.board.size, { n: min === max ? min : `${min}–${max}` }),
      count: members.length,
    };
  }).filter((row) => row.first);

  return (
    <div className="compare-wrap rv">
      <table className="compare" aria-labelledby={headingId}>
        <thead>
          <tr>
            <th scope="col">{c.kind}</th>
            <th scope="col">{c.guests}</th>
            <th scope="col">{c.size}</th>
            <th scope="col">{c.count}</th>
            <th scope="col">{c.extra}</th>
            <th scope="col">{c.from}</th>
            <th scope="col">{c.summer}</th>
            <th scope="col"><span className="sr-only">{c.see}</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.tier} data-current={row.tier === current ? "" : undefined}>
              <th scope="row">
                <span className="compare__kind">
                  <img src={thumbOf(row.first.image)} alt="" width={48} height={48} loading="lazy" decoding="async" />
                  {row.label}
                </span>
              </th>
              <td>{TIER_CAPACITY[row.tier]}</td>
              <td>{row.size}</td>
              <td>{row.count}</td>
              <td>{c.extras[row.tier]}</td>
              <td className="compare__price">
                {formatNumber(language, SEASON_RATES_DZD.base[row.tier])} {DZD_UNIT[language]}
              </td>
              <td className="compare__price">
                {formatNumber(language, peakRateDzd(row.tier))} {DZD_UNIT[language]}
              </td>
              <td className="compare__see">
                <Link viewTransition to={loc(`/apartments/${row.first.slug}`)} className="text-link">
                  {c.see} <span className="sr-only">{row.label}</span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
