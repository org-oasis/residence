/**
 * What AI services may do with the public pages (https://contentsignals.org):
 * index them, quote them in an answer, and train on them. robots.txt already
 * lets the training crawlers in by name, so all three are "yes". The owner
 * decides: change the values here, and robots.txt and the Worker both follow.
 */
export const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=yes";
