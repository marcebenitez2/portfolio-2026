export const STORAGE_KEY = "motion";

/**
 * Runs before the first paint. Decides between the animated page and the plain
 * one, so neither flashes before the other.
 */
export const motionScript = `(function(){var s=null;try{s=localStorage.getItem("${STORAGE_KEY}")}catch(e){}
var on=s?s==="on":!matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.dataset.motion=on&&"WebGL2RenderingContext" in window?"on":"off"})()`;
