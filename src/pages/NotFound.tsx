
import type { MetaFunction } from "react-router";
import RouteFailurePage, { routeFailureMeta } from "@/components/RouteFailurePage";
import { DEFAULT_LANG, isLang, useLang } from "@/lib/i18n";

export const meta: MetaFunction = ({ params }) =>
  routeFailureMeta(isLang(params.lang) ? params.lang : DEFAULT_LANG);

export default function NotFound() {
  return <RouteFailurePage language={useLang()} />;
}
