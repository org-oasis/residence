import { Outlet, useParams } from "react-router";
import { DEFAULT_LANG, isLang } from "@/lib/i18n";
import BookingBar from "@/components/kit/BookingBar";
import RouteFailurePage from "@/components/RouteFailurePage";
import { useSea } from "@/lib/sea";

export default function LangLayout() {
  const { lang } = useParams<{ lang?: string }>();
  useSea();
  if (!isLang(lang)) {
    return <RouteFailurePage language={DEFAULT_LANG} alternateLanguages />;
  }
  // Inter-route animations are handled by the browser View Transitions API:
  // every <Link> in this layout opts in via the `viewTransition` prop.
  // No JS animation timing, no double-flash on hydration, no key-based remount.
  return (
    <>
      <Outlet />
      <BookingBar />
    </>
  );
}
