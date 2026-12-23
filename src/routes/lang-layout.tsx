import { useEffect } from "react";
import { Outlet, useParams } from "react-router";
import { DEFAULT_LANG, isLang } from "@/lib/i18n";
import BookingBar from "@/components/kit/BookingBar";
import LoadingScreen from "@/components/LoadingScreen";
import RouteFailurePage from "@/components/RouteFailurePage";
import { offerBrowserTools } from "@/lib/browser-tools";
import { useSea } from "@/lib/sea";

export default function LangLayout() {
  const { lang } = useParams<{ lang?: string }>();
  useSea();
  useEffect(offerBrowserTools, []);
  if (!isLang(lang)) {
    return <RouteFailurePage language={DEFAULT_LANG} alternateLanguages />;
  }
  // Every <Link> in this layout opts in to the browser's View Transitions API
  // via the `viewTransition` prop: the new page fades in over the last one.
  // <LoadingScreen> covers a slow one. It comes first, so the first paint of a
  // visit already has it.
  return (
    <>
      <LoadingScreen />
      <Outlet />
      <BookingBar />
    </>
  );
}
