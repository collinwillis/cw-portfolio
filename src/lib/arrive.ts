import { nav } from '@/src/content/site';
import { THEME } from './theme';

/** The color of the page's top edge at each section, as SmoothScroll gives the browser's bar there (src/lib/theme.ts). */
const EDGE: Record<string, string> = { work: THEME.paper, contact: THEME.dusk };

/**
 * Runs inline in <head> (app/layout.tsx), before anything is painted. A link to a section (/#work, /#contact: the
 * not-found page's menu, a shared link) lands there, so this marks html[data-arrive] with the section. Until the
 * lock's timeline takes over (html[data-motion]), CSS then paints what the page lands on in the frames before it gets
 * there: the Island with its name, and in place of the lock screen a plain cover in the section's color. The browser's
 * bar takes the section's color too. Nothing else changes, so the page settles as on any other load. A reload or a
 * step through history restores the visitor's own place instead, so only a fresh navigation counts.
 */
export const ARRIVE_SCRIPT = `(function(){try{
if(location.pathname!=='/')return;
var entry=performance.getEntriesByType('navigation')[0];
if(!entry||entry.type!=='navigate')return;
var id=location.hash.slice(1);
if(${JSON.stringify(nav.map(section => section.id))}.indexOf(id)<0)return;
document.documentElement.setAttribute('data-arrive',id);
var edge=${JSON.stringify(EDGE)}[id];
if(edge)document.querySelectorAll('meta[name="theme-color"]').forEach(function(meta){meta.content=edge;});
}catch(e){}})();`;
