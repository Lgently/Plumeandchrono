# plume.lifeandgently.com: jury score
Estimate, not affiliated with Awwwards. Independent critic (fresh subagent, evidence only, no source or repo docs read), from 4 pages (home, privacy, terms, 404) on 2026-12-08.

**The idea, as the critic read it:** A calm, serif-led typing and reading practice tool for French, English and Spanish exam prep (A1 to C1), built around a timed typing sprint with a tutor character.
**Critic overall: 6.1** (0.4 Design + 0.3 Usability + 0.2 Creativity + 0.1 Content, on the critic's strict scale)
**Jury estimate: about 7.2** (critic + 1.1, measured on two recent Sites of the Day)
**Band, from the estimate:** Site of the Day range (7.2 and up), with a caveat below.

> **Caveat on the band.** The +1.1 offset comes from two award-winning sites. It has never been measured on a site that did not win, and the critic's own gap is largest where the jury cannot see (accessibility, SEO, performance). This site has a 404 page that is GitHub Pages' default, a Semantics/SEO score of 4 and an Accessibility score of 5. Treat the estimate as a ceiling, not a prediction. The critic's 6.1 is the number to use.

| Criterion | Score | Evidence |
|---|---|---|
| Design (40%) | 6 | +1 for a real system: cream ground, navy ink, one blue accent, serif headings over sans body, 720 px reading column (home/d-00-firstpaint.png, privacy_html/d-00-firstpaint.png). Held at 6: 404/d-00-firstpaint.png is GitHub Pages' default page; privacy_html and terms_html back link has identical rest and hover frames (h-01); the welcome dialog covers the first screen (home/d-01-hero.png). |
| Usability (30%) | 6 | Welcome dialog covers the first screen at both widths (home/d-01-hero.png, m-01-hero.png). Mobile LCP 4664 ms and mobile CLS 0.368 on home (home/report.json vitals). Visible focus everywhere (noVisibleFocus 0, k-01..04). No overflow. Privacy and terms phone frames composed (m-01..m-06). |
| Creativity (20%) | 6 | Wordmark "Plume & Chrono" with blue ampersand and tagline "Write with rhythm. Improvise with ease." (home/d-00-firstpaint.png). The feather and clock pun is specific to the subject but lives only in the logo and tagline. Timer, tabs and chips are standard practice-app UI. No signature moment in the stills. |
| Content (10%) | 7 | Specific copy: "Accuracy weighs more than speed." and "Tap the box and type. The clock starts on your first letter." (home/d-00). Privacy and terms are concrete: local storage only, what the Tally form sends, Cloudflare counts, 10 business days, non-affiliation statements (privacy_html/d-00, terms_html/d-01). Trilingual. Held at 7: "Public beta" label and one em dash (home audit WARN). |

| Developer | Score | Evidence |
|---|---|---|
| Semantics/SEO | 4 | Audit FAIL x2: privacy.html and terms.html have no meta description. Home description 219 chars. No canonical, robots.txt, sitemap or JSON-LD. home/report.json desktop.h1 lists three H1s. Titles are unique per page. |
| Animations/Transitions | 5 | Back link on privacy and terms is noHoverChange (primary target). 404 link changes underline only. Home has no h- pairs (Start and Restart are covered by the dialog). d-91-after-nav shows home with the dialog again, so the page transition cannot be judged. Scroll smooth (scrollFps 58 to 61). |
| Accessibility | 5 | axe serious: home 1 (label-content-name-mismatch on EN/FR/ES buttons); 404 4 (color-contrast on 8 nodes, #797979 on #f1f1f1 at 3.85:1; html-has-lang; link-in-text-block; link-name on .logo-img-1x); privacy and terms 0. No skip link first on any page. Focus visible everywhere. |
| WPO | 4 | Home mobile LCP 4664 ms (element div#source.source), mobile CLS 0.368, desktop CLS 0.144. JS 420 KB gzipped (aim under 300). Fonts 1929 KB as nine TTF files. Privacy and terms are fine (mobile LCP 624 ms and 760 ms, CLS 0). |
| Responsive | 6 | overflowX false on all pages. Privacy and terms phone frames composed in one column. Small targets: terms inline links 96x21 to 190x21 px; 404 links 16 to 17 px tall. Home's phone layout is visible only behind the dialog. |
| Markup/Meta-data | 5 | Privacy and terms lack og:title, og:description, og:image, twitter:card and favicon. Home lacks og:image. No canonical on any page. 404 lacks a lang attribute. |

## Fixes, most score first
1. [Usability] home/d-01-hero.png and m-01-hero.png: the welcome dialog covers the first screen on every load. Show the practice box and passage at first paint; open the dialog only on a first visit and remember dismissal. Also lets the home scroll and hover frames be judged. About +0.7 overall.
2. [Design / Accessibility] 404/d-00-firstpaint.png: GitHub Pages' default page. Add a 404.html with the wordmark, cream ground, serif heading and a link back to "/". Raise the grey text from #797979 to about #595959 (4.5:1 on #f1f1f1). Add lang on html and an accessible name on .logo-img-1x. Removes four serious axe violations.
3. [WPO / Usability] home report vitals: mobile LCP 4664 ms on div#source.source; mobile CLS 0.368. Reserve height for the passage and stats row; preload the body font; convert the nine TTFs to subset WOFF2; code-split JS to under 300 KB gzipped.
4. [Semantics/SEO, Markup] Add meta descriptions to privacy.html and terms.html (audit FAIL). Trim the home description to 50 to 160 characters. Add canonical links, og:title, og:description, og:image and twitter:card to all pages, plus favicon links. Add robots.txt, sitemap.xml and WebSite JSON-LD.
5. [Semantics/SEO] home report desktop.h1: three H1s. Make "Plume & Chrono" the only H1 and demote the module titles to H2.
6. [Animations] privacy and terms back link (h-01 rest and hover identical); 404 "Read the full documentation" (underline only). Give each a response in the site's own voice, such as a 4 px arrow move and an underline draw over 200 ms. Re-shoot the pairs.
7. [Animations] Home primary targets (Start, Restart, language chips) have no h- pairs because the dialog covers them. Once the dialog is fixed, capture them and give Start a response beyond color.
8. [Accessibility] button[data-pcode="en"|"fr"|"es"] on home: the accessible name must include the visible EN, FR or ES. Add a skip link as the first focus stop on all four pages.
9. [Responsive] Give terms inline links (96x21 to 190x21 px) and 404 links (16 to 17 px tall) a 24 px minimum target through padding.
10. [Animations] d-90..92 show no designed transition. Re-shoot with shorter intervals; make the return to home carry a shared element such as the wordmark.
11. [Content] Replace the one em dash on home.

## Measured
- Home: mobile LCP 4664 ms, mobile CLS 0.368, desktop CLS 0.144, settled 6697 ms desktop and 8858 ms mobile, desktop FPS 59, mobile FPS 58.
- Privacy and terms: mobile LCP 624 ms and 760 ms, CLS 0, FPS 60 to 61.
- Serious axe violations: home 1, 404 4, privacy 0, terms 0.
- Overflow: none on any page. Small targets: home 0, privacy 0, terms 2, 404 3.
- noHoverChange: privacy 1, terms 1, 404 0. colorOnly: 404 2, others 0.
- Idle motion: false on all pages (not penalised by itself).
- Audit: 2 FAIL, 32 WARN.

## Limits of this review
- The welcome dialog covers the home page in every home frame, so home below the fold was not judged.
- The practice flow after Start was not captured.
- Page-transition frames (d-90..92) do not show a transition.
- Motion feel and sound are not scored.
- Desktop FPS is a headless floor.
