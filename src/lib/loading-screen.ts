import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigation } from "react-router";

/**
 * The loading screen: the logo on one plain colour. It fades in when a page is
 * slow to come and fades out on the page, and it covers the first page of a
 * visit until its photograph is ready. A page that comes at once only fades in
 * over the last one (src/motion.css, section 3).
 *
 * `data-loading` on <html> says where it stands (src/loading-screen.css):
 *  - wait: a page is loading; the screen fades in after LOADING.wait
 *  - done: it fades out
 *  - first: the first page of a visit is covered
 */

export const LOADING = {
  /** A page that loads faster than this never shows the screen, in ms: `--loading-wait`. */
  wait: 260,
  /** How long it takes to fade in or out: `--loading-fade`. */
  fade: 400,
  /** A page that is still loading after this lets the visitor go on with the old one. */
  holdMax: 8000,
  /** The first page stays covered this long from the first frame, for the logo to be seen... */
  firstMin: 600,
  /** ...and never past this, whatever is still loading. */
  firstMax: 1500,
} as const;

/** Kept a little longer than the fade, never cut short by a late frame. */
const REMOVE_AFTER = LOADING.fade + 80;

/** Mount once, in the layout that outlives the pages. */
export function useLoadingScreen(): void {
  const { pathname } = useLocation();
  const next = useNavigation().location?.pathname;
  const isLoading = next !== undefined && next !== pathname;
  const shown = useRef(pathname);
  const waitingSince = useRef<number | null>(null);
  const timer = useRef(0);

  // A layout effect: React Router commits the new page inside the view
  // transition's callback, before the browser takes its picture of that page.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const fadeOut = () => {
      waitingSince.current = null;
      root.dataset.loading = "done";
      timer.current = window.setTimeout(() => { delete root.dataset.loading; }, REMOVE_AFTER);
    };

    if (isLoading) {
      window.clearTimeout(timer.current);
      waitingSince.current = performance.now();
      root.dataset.loading = "wait";
      timer.current = window.setTimeout(fadeOut, LOADING.holdMax);
      return;
    }

    if (shown.current !== pathname) {
      shown.current = pathname;
      // From here on a page only fades in: its words no longer rise as well.
      root.dataset.navigated = "";
    }
    if (waitingSince.current === null) return;
    window.clearTimeout(timer.current);
    if (performance.now() - waitingSince.current > LOADING.wait) {
      fadeOut();
      return;
    }
    waitingSince.current = null;
    delete root.dataset.loading;
  }, [isLoading, pathname]);

  // The error page replaces this layout while a page is loading: no screen may
  // be waiting when the layout returns. The other states end by themselves.
  useLayoutEffect(() => () => {
    const root = document.documentElement;
    if (root.dataset.loading === "wait") delete root.dataset.loading;
  }, []);
}

/**
 * Runs in <head>, before the first paint: covers the first page of a visit,
 * then fades out once the fonts and the first photograph are ready. The first
 * frame comes when the stylesheet has loaded; if that alone took too long, the
 * visitor has waited enough and gets the page at once. Without scripting
 * nothing is ever covered.
 */
export const FIRST_LOAD_SCRIPT = `(function(r){
try{if(sessionStorage.getItem("visited"))return;sessionStorage.setItem("visited","1")}catch(e){return}
if(document.visibilityState==="hidden"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var start=performance.now(),first,gone=false;
function since(){return performance.now()-start}
function leave(){
if(r.dataset.loading!=="first")return;
r.dataset.loading="done";
setTimeout(function(){if(r.dataset.loading==="done")delete r.dataset.loading},${REMOVE_AFTER})}
function go(){if(gone)return;gone=true;setTimeout(leave,Math.max(0,first+${LOADING.firstMin}-since()))}
function ready(){
var photo=document.querySelector('main img[fetchpriority="high"]');
Promise.all([document.fonts.ready,photo&&photo.decode().catch(function(){})]).then(go)}
r.dataset.loading="first";
requestAnimationFrame(function(){
first=since();
if(first>${LOADING.firstMax - LOADING.firstMin}){delete r.dataset.loading;return}
setTimeout(go,${LOADING.firstMax}-first);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ready);else ready()})
})(document.documentElement)`;
