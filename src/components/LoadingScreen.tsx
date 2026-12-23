import { useLoadingScreen } from "@/lib/loading-screen";

/** The logo on one plain colour, while a page loads (src/lib/loading-screen.ts). */
export default function LoadingScreen() {
  useLoadingScreen();
  return (
    <div className="loading-screen" aria-hidden="true">
      <span className="loading-screen__logo" />
    </div>
  );
}
