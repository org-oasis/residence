import { ChevronDown } from "@/components/icons";
import { useLanguage } from "@/contexts/LanguageContext";
import { DZD_UNIT, formatNumber } from "@/components/home/format";
import { SEASON_DISPLAY_ORDER, rateDzd, tierForType } from "@/data/pricing";

export default function SeasonalPricing({ type }: { type: string }) {
  const { t, language } = useLanguage();
  const tier = tierForType(type);

  return (
    <details className="catalog-rates">
      <summary>
        {t.apartments.seasonalPricing}
        <ChevronDown aria-hidden="true" />
      </summary>
      <ul>
        {SEASON_DISPLAY_ORDER.map((season) => (
          <li key={season}>
            <span>{t.apartments.seasons[season]}</span>
            <bdi>{formatNumber(language, rateDzd(tier, season))} {DZD_UNIT[language]}</bdi>
          </li>
        ))}
      </ul>
      <p>{t.apartments.weeklyDiscount}</p>
    </details>
  );
}
