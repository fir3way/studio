"use server";

import { z } from "zod";
import { refineCrawledText } from "@/ai/flows/refine-crawled-text";

const crawlSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." }),
});

// A simple regex to extract URLs from the mock sitemap
const extractUrlsFromSitemap = (sitemapContent: string): string[] => {
    const urlRegex = /<loc>(.*?)<\/loc>/g;
    const matches = sitemapContent.match(urlRegex) || [];
    return matches.map(match => match.replace(/<\/?loc>/g, ''));
}

const MOCK_SITEMAP_DB: { [key: string]: string } = {
  "https://moreplatesmoredates.com/post-sitemap.xml": `
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
      <url><loc>https://moreplatesmoredates.com/never-run-out-of-things-to-say/</loc></url>
      <url><loc>https://moreplatesmoredates.com/make-your-fragrances-twice-as-strong/</loc></url>
      <url><loc>https://moreplatesmoredates.com/5-biggest-myths-bodybuilding/</loc></url>
      <url><loc>https://moreplatesmoredates.com/number-1-thing-determining-how-much-muscle-you-can-gain/</loc></url>
      <url><loc>https://moreplatesmoredates.com/top-10-things-you-should-have-in-your-gym-bag/</loc></url>
      <url><loc>https://moreplatesmoredates.com/my-top-10-most-complimented-colognes/</loc></url>
      <url><loc>https://moreplatesmoredates.com/diet-friendly-protein-pancakes/</loc></url>
      <url><loc>https://moreplatesmoredates.com/cardio-101-the-best-way-to-do-cardio/</loc></url>
      <url><loc>https://moreplatesmoredates.com/14-delicious-tricks-to-get-shredded-easily/</loc></url>
      <url><loc>https://moreplatesmoredates.com/top-10-best-summer-fragrances-for-men-2017/</loc></url>
      <url><loc>https://moreplatesmoredates.com/top-3-best-clubbing-fragrances-2017/</loc></url>
      <url><loc>https://moreplatesmoredates.com/fragrance-battle-sexiest-mens-fragrances/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-not-get-nervous-on-dates/</loc></url>
      <url><loc>https://moreplatesmoredates.com/top-5-aesthetic-halloween-costumes/</loc></url>
      <url><loc>https://moreplatesmoredates.com/keep-gains-while-getting-drunk/</loc></url>
      <url><loc>https://moreplatesmoredates.com/why-eating-a-pro-bodybuilder-diet-wont-make-you-look-like-one/</loc></url>
      <url><loc>https://moreplatesmoredates.com/jeremy-fragrance-review-contest/</loc></url>
      <url><loc>https://moreplatesmoredates.com/best-pre-workout-meal/</loc></url>
      <url><loc>https://moreplatesmoredates.com/the-only-health-supplements-that-arent-a-waste-of-money/</loc></url>
      <url><loc>https://moreplatesmoredates.com/fat-strong-ripped-weak/</loc></url>
      <url><loc>https://moreplatesmoredates.com/what-is-the-best-creed-aventus-clone/</loc></url>
      <url><loc>https://moreplatesmoredates.com/starting-out-at-the-gym/</loc></url>
      <url><loc>https://moreplatesmoredates.com/manage-dating-finances-school-bodybuilding/</loc></url>
      <url><loc>https://moreplatesmoredates.com/best-diet-shake-ever/</loc></url>
      <url><loc>https://moreplatesmoredates.com/best-anti-aging-serum-for-men/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-long-should-a-steroid-cycle-be/</loc></url>
      <url><loc>https://moreplatesmoredates.com/are-the-gains-from-a-steroid-cycle-maintainable/</loc></url>
      <url><loc>https://moreplatesmoredates.com/invictus-aqua-reformulation-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/vertical-diet-log-introduction/</loc></url>
      <url><loc>https://moreplatesmoredates.com/vertical-diet-log-week-1-update/</loc></url>
      <url><loc>https://moreplatesmoredates.com/vertical-diet-log-week-2-and-3-update/</loc></url>
      <url><loc>https://moreplatesmoredates.com/vertical-diet-log-week-6-update/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-know-if-youre-prone-to-hair-loss/</loc></url>
      <url><loc>https://moreplatesmoredates.com/magic-wand-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/aromatase-inhibitor-while-on-steroids/</loc></url>
      <url><loc>https://moreplatesmoredates.com/synthol-vs-hyaluronic-acid-site-enhancement/</loc></url>
      <url><loc>https://moreplatesmoredates.com/brad-castleberry-fake-weights/</loc></url>
      <url><loc>https://moreplatesmoredates.com/most-complimented-fragrances-2017/</loc></url>
      <url><loc>https://moreplatesmoredates.com/top-5-things-needed-to-gain-muscle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/connor-murphy-lost-his-gains-and-his-hair/</loc></url>
      <url><loc>https://moreplatesmoredates.com/the-secret-to-building-huge-legs/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-increase-your-appetite/</loc></url>
      <url><loc>https://moreplatesmoredates.com/clenbuterol-overview/</loc></url>
      <url><loc>https://moreplatesmoredates.com/finasteride-gynecomastia/</loc></url>
      <url><loc>https://moreplatesmoredates.com/hair-loss-guide-for-newbies/</loc></url>
      <url><loc>https://moreplatesmoredates.com/gain-muscle-and-lose-fat-at-the-same-time/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-get-rid-of-gyno-without-surgery/</loc></url>
      <url><loc>https://moreplatesmoredates.com/dan-bilzerian-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/kevin-levrones-steroid-cycles/</loc></url>
      <url><loc>https://moreplatesmoredates.com/deca-only-for-hrt/</loc></url>
      <url><loc>https://moreplatesmoredates.com/dorian-yates-first-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/steroids-finasteride-will-prevent-hair-loss-from/</loc></url>
      <url><loc>https://moreplatesmoredates.com/flex-wheeler-myostatin-deficiency/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-much-do-natural-testosterone-levels-decrease-per-year/</loc></url>
      <url><loc>https://moreplatesmoredates.com/why-you-still-arent-shredded-eating-less-than-2000-calories-per-day/</loc></url>
      <url><loc>https://moreplatesmoredates.com/chris-hemsworths-steroid-cycle-for-thor/</loc></url>
      <url><loc>https://moreplatesmoredates.com/does-trenbolone-cause-alzheimers-disease-what-the-data-shows/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-break-through-a-plateau-on-a-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/topical-estrogen-cream-for-hair-loss-prevention/</loc></url>
      <url><loc>https://moreplatesmoredates.com/why-you-should-never-do-a-quad-injection/</loc></url>
      <url><loc>https://moreplatesmoredates.com/lactobacillus-reuteri-atcc-pta-6475-probiotic-hair-loss/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-build-capped-3d-delts/</loc></url>
      <url><loc>https://moreplatesmoredates.com/why-your-hair-loss-prevention-topicals-might-not-be-working-sebum/</loc></url>
      <url><loc>https://moreplatesmoredates.com/derek-chris-react-to-his-first-steroid-cycle-logged-on-bodybuilding-com/</loc></url>
      <url><loc>https://moreplatesmoredates.com/fouad-abiad-the-research-station/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-test-for-male-pattern-baldness-or-telogen-effluvium/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-get-more-vascular/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-many-mcg-of-t3-and-t4-do-you-naturally-produce/</loc></url>
      <url><loc>https://moreplatesmoredates.com/blood-work-on-100-mg-testosterone-per-week/</loc></url>
      <url><loc>https://moreplatesmoredates.com/julian-smith-bulked-for-6-years/</loc></url>
      <url><loc>https://moreplatesmoredates.com/post-finasteride-syndrome/</loc></url>
      <url><loc>https://moreplatesmoredates.com/calum-von-moger-muscle-memory/</loc></url>
      <url><loc>https://moreplatesmoredates.com/mouth-tape-for-mewing-with-sleep-apnea-and-ideal-body-position/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-tell-if-you-are-mewing-correctly/</loc></url>
      <url><loc>https://moreplatesmoredates.com/mewing-while-exercising-and-sleeping/</loc></url>
      <url><loc>https://moreplatesmoredates.com/surgery-for-mewing/</loc></url>
      <url><loc>https://moreplatesmoredates.com/deviated-septum-or-inflamed-turbinates-the-cause-of-mouth-breathing/</loc></url>
      <url><loc>https://moreplatesmoredates.com/can-a-chiropractor-fix-a-deviated-septum/</loc></url>
      <url><loc>https://moreplatesmoredates.com/nandrolone-analog-birth-control-deca-only-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/days-per-week-i-workout-to-maintain-my-physique/</loc></url>
      <url><loc>https://moreplatesmoredates.com/oral-castor-oil-for-hair-loss-prevention/</loc></url>
      <url><loc>https://moreplatesmoredates.com/my-igf-1-level-on-3-iu-of-pharma-grade-gh/</loc></url>
      <url><loc>https://moreplatesmoredates.com/highest-steroid-dosages-used-by-ifbb-pros-in-the-90s/</loc></url>
      <url><loc>https://moreplatesmoredates.com/dennis-newmans-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/chris-cormiers-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/when-bodybuilders-retire/</loc></url>
      <url><loc>https://moreplatesmoredates.com/should-you-weigh-your-meat-cooked-or-uncooked/</loc></url>
      <url><loc>https://moreplatesmoredates.com/aaron-bakers-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/paul-dillets-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/lee-priests-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/ronnie-colemans-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-test-if-your-deca-is-real/</loc></url>
      <url><loc>https://moreplatesmoredates.com/the-highest-steroid-dosage-ever-well-tolerated/</loc></url>
      <url><loc>https://moreplatesmoredates.com/my-number-one-piece-of-advice-if-you-are-going-to-use-steroids/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-much-does-dutasteride-increase-testosterone-levels/</loc></url>
      <url><loc>https://moreplatesmoredates.com/sustanon-trt-prescription-for-only-one-injection-every-three-weeks-in-europe/</loc></url>
      <url><loc>https://moreplatesmoredates.com/chestbrah-hair-loss-from-steroids-before-and-after/</loc></url>
      <url><loc>https://moreplatesmoredates.com/using-t3-while-bulking/</loc></url>
      <url><loc>https://moreplatesmoredates.com/should-you-use-an-oral-steroid-during-your-bulk-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/can-you-maintain-minoxidil-grown-hair-after-stopping/</loc></url>
      <url><loc>https://moreplatesmoredates.com/does-gh-cause-hair-loss/</loc></url>
      <url><loc>https://moreplatesmoredates.com/trenbolone-dosage/</loc></url>
      <url><loc>https://moreplatesmoredates.com/david-sinclair-supplements-for-anti-aging/</loc></url>
      <url><loc>https://moreplatesmoredates.com/scalp-burn-hair-loss-reversal/</loc></url>
      <url><loc>https://moreplatesmoredates.com/the-top-3-places-to-meet-women-even-if-you-have-no-friends/</loc></url>
      <url><loc>https://moreplatesmoredates.com/dnp-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/first-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-get-blood-work-in-canada/</loc></url>
      <url><loc>https://moreplatesmoredates.com/what-causes-alien-gains/</loc></url>
      <url><loc>https://moreplatesmoredates.com/podcast-3-chris-deoudes-good-looking-loser/</loc></url>
      <url><loc>https://moreplatesmoredates.com/high-dose-testosterone-vs-low-dose-testosterone/</loc></url>
      <url><loc>https://moreplatesmoredates.com/minoxidil-does-not-prevent-hair-loss/</loc></url>
      <url><loc>https://moreplatesmoredates.com/steve-cook-admits-hes-not-natural/</loc></url>
      <url><loc>https://moreplatesmoredates.com/the-truth-about-synthol/</loc></url>
      <url><loc>https://moreplatesmoredates.com/brandon-harding-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/why-kinobodys-natty-verified-challenge-will-not-work/</loc></url>
      <url><loc>https://moreplatesmoredates.com/more-body-hair-growth-more-hair-loss-on-your-head/</loc></url>
      <url><loc>https://moreplatesmoredates.com/do-you-need-to-be-sore-after-working-out-to-gain-muscle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/will-melanotan-ii-permanently-darken-your-skin/</loc></url>
      <url><loc>https://moreplatesmoredates.com/natural-bodybuilding-vs-enhanced-bodybuilding-while-cutting/</loc></url>
      <url><loc>https://moreplatesmoredates.com/why-you-shouldnt-take-advice-from-bodybuilders-with-great-genetics/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-maintain-cardiovascular-health-while-bodybuilding/</loc></url>
      <url><loc>https://moreplatesmoredates.com/does-muscle-size-determine-strength/</loc></url>
      <url><loc>https://moreplatesmoredates.com/intermittent-fasting-for-bodybuilding/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-build-social-circles-in-college-with-attractive-women/</loc></url>
      <url><loc>https://moreplatesmoredates.com/get-shredded-eating-mcdonalds-every-day-iifym/</loc></url>
      <url><loc>https://moreplatesmoredates.com/dorian-yates-genetics-and-training-style/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-long-does-it-take-to-look-like-you-lift/</loc></url>
      <url><loc>https://moreplatesmoredates.com/does-insulin-make-you-fat/</loc></url>
      <url><loc>https://moreplatesmoredates.com/accutane-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-increase-your-penis-size-without-pumps-stretchers-or-manual-exercises/</loc></url>
      <url><loc>https://moreplatesmoredates.com/dutasteride-with-testosterone-for-hair-loss-prevention/</loc></url>
      <url><loc>https://moreplatesmoredates.com/calorie-intake-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/mewing-orthotropics/</loc></url>
      <url><loc>https://moreplatesmoredates.com/male-pattern-baldness-vs-shedding/</loc></url>
      <url><loc>https://moreplatesmoredates.com/ment-trestolone-hair-loss-experiment/</loc></url>
      <url><loc>https://moreplatesmoredates.com/vertical-diet-log-week-14-update/</loc></url>
      <url><loc>https://moreplatesmoredates.com/keeping-your-hair-vs-gaining-more-muscle-with-androgenic-steroids/</loc></url>
      <url><loc>https://moreplatesmoredates.com/podcast-2-chris-deoudes-good-looking-loser/</loc></url>
      <url><loc>https://moreplatesmoredates.com/testosterone-causes-hair-loss/</loc></url>
      <url><loc>https://moreplatesmoredates.com/podcast-1-chris-deoudes-good-looking-loser/</loc></url>
      <url><loc>https://moreplatesmoredates.com/gh-gut/</loc></url>
      <url><loc>https://moreplatesmoredates.com/modafinil-what-you-can-actually-expect/</loc></url>
      <url><loc>https://moreplatesmoredates.com/the-most-effective-gh-dose-for-fat-loss-per-administration/</loc></url>
      <url><loc>https://moreplatesmoredates.com/testosterone-is-not-neuroprotective-estrogen-is/</loc></url>
      <url><loc>https://moreplatesmoredates.com/taking-gh-before-going-to-sleep/</loc></url>
      <url><loc>https://moreplatesmoredates.com/sensitive-assay-estradiol-test/</loc></url>
      <url><loc>https://moreplatesmoredates.com/does-finasteride-lower-testosterone-levels/</loc></url>
      <url><loc>https://moreplatesmoredates.com/the-most-accurate-testosterone-blood-test/</loc></url>
      <url><loc>https://moreplatesmoredates.com/is-a-high-protein-diet-dangerous/</loc></url>
      <url><loc>https://moreplatesmoredates.com/arnold-schwarzeneggers-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-different-anabolic-steroids-can-affect-your-immune-system/</loc></url>
      <url><loc>https://moreplatesmoredates.com/dhb-dihydroboldenone/</loc></url>
      <url><loc>https://moreplatesmoredates.com/do-androgen-receptors-downregulate-from-continuous-steroid-use/</loc></url>
      <url><loc>https://moreplatesmoredates.com/beta-males-less-competition-in-the-dating-pool/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-know-if-your-t3-is-real/</loc></url>
      <url><loc>https://moreplatesmoredates.com/t3-cytomel-overview/</loc></url>
      <url><loc>https://moreplatesmoredates.com/phallosan-forte-discount-code/</loc></url>
      <url><loc>https://moreplatesmoredates.com/stan-efferdings-vertical-diet-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/anadrol-dosage-results-comparison/</loc></url>
      <url><loc>https://moreplatesmoredates.com/podcast-4-chris-deoudes-good-looking-loser/</loc></url>
      <url><loc>https://moreplatesmoredates.com/bathmate-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/will-taking-deca-with-finasteride-cause-hair-loss/</loc></url>
      <url><loc>https://moreplatesmoredates.com/gorilla-mind-smooth-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/anabolic-steroid-family-tree/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-test-for-hypothyroidism-with-a-thermometer/</loc></url>
      <url><loc>https://moreplatesmoredates.com/gorilla-mind-coupon-code/</loc></url>
      <url><loc>https://moreplatesmoredates.com/testosterone-dosage-for-bodybuilding/</loc></url>
      <url><loc>https://moreplatesmoredates.com/sleep-apnea-the-silent-killer/</loc></url>
      <url><loc>https://moreplatesmoredates.com/cb-03-01-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/cb-03-01-breezula/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-increase-low-hdl-cholesterol-levels/</loc></url>
      <url><loc>https://moreplatesmoredates.com/reported-side-effects-of-sarms-in-human-trials/</loc></url>
      <url><loc>https://moreplatesmoredates.com/bulk-without-getting-fat-part-2/</loc></url>
      <url><loc>https://moreplatesmoredates.com/bulk-without-getting-fat/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-many-milligrams-of-testosterone-do-men-naturally-produce/</loc></url>
      <url><loc>https://moreplatesmoredates.com/should-you-bulk-or-cut/</loc></url>
      <url><loc>https://moreplatesmoredates.com/fat-loss-face-transformation-25-percent-to-5-percent-body-fat/</loc></url>
      <url><loc>https://moreplatesmoredates.com/could-i-have-achieved-my-physique-with-only-trt-dosages/</loc></url>
      <url><loc>https://moreplatesmoredates.com/stay-shredded-year-round/</loc></url>
      <url><loc>https://moreplatesmoredates.com/out-train-a-bad-diet/</loc></url>
      <url><loc>https://moreplatesmoredates.com/mk-677-best-hgh-alternative/</loc></url>
      <url><loc>https://moreplatesmoredates.com/mk-677-frequently-asked-questions/</loc></url>
      <url><loc>https://moreplatesmoredates.com/phallosan-forte-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/yk11-overview/</loc></url>
      <url><loc>https://moreplatesmoredates.com/mk677-doesnt-cause-hypoglycemia/</loc></url>
      <url><loc>https://moreplatesmoredates.com/high-dose-mk-677-vs-low-dose-mk-677-results/</loc></url>
      <url><loc>https://moreplatesmoredates.com/purpose-of-steroids-and-sarms-during-a-cut/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-much-muscle-can-you-gain-from-a-steroid-cycle/</loc></url>
      <url><loc>https://moreplatesmoredates.com/s23-overview/</loc></url>
      <url><loc>https://moreplatesmoredates.com/replicate-high-dose-pharma-grade-gh/</loc></url>
      <url><loc>https://moreplatesmoredates.com/ac-262536-sarm-overview/</loc></url>
      <url><loc>https://moreplatesmoredates.com/acp-105-sarm-overview/</loc></url>
      <url><loc>https://moreplatesmoredates.com/sarms-liquid-vs-capsules/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-much-time-should-you-take-off-between-steroid-cycles-after-pct/</loc></url>
      <url><loc>https://moreplatesmoredates.com/do-sarms-cause-hair-loss/</loc></url>
      <url><loc>https://moreplatesmoredates.com/does-cardarine-cause-cancer/</loc></url>
      <url><loc>https://moreplatesmoredates.com/the-real-half-life-of-s4/</loc></url>
      <url><loc>https://moreplatesmoredates.com/are-sarms-side-effect-free/</loc></url>
      <url><loc>https://moreplatesmoredates.com/can-mk677-cause-brain-damage/</loc></url>
      <url><loc>https://moreplatesmoredates.com/topical-sarms-for-hair-loss-prevention/</loc></url>
      <url><loc>https://moreplatesmoredates.com/injectable-sarms-review-lgd-4033-magnalone/</loc></url>
      <url><loc>https://moreplatesmoredates.com/4-exercises-to-add-to-your-routine-for-a-big-back/</loc></url>
      <url><loc>https://moreplatesmoredates.com/gorilla-mode-nitric-pre-workout-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/gorilla-mode-preworkout-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/melanotan-ii/</loc></url>
      <url><loc>https://moreplatesmoredates.com/martina-big-melanotan-ii-injections/</loc></url>
      <url><loc>https://moreplatesmoredates.com/mens-winter-style-guide-coats/</loc></url>
      <url><loc>https://moreplatesmoredates.com/lgd-4033-overview/</loc></url>
      <url><loc>https://moreplatesmoredates.com/cardarine-overview/</loc></url>
      <url><loc>https://moreplatesmoredates.com/andarine-s4/</loc></url>
      <url><loc>https://moreplatesmoredates.com/the-first-product-you-should-use-for-hair-loss-prevention/</loc></url>
      <url><loc>https://moreplatesmoredates.com/will-your-hair-recover-after-stopping-minoxidil/</loc></url>
      <url><loc>https://moreplatesmoredates.com/ru58841-vs-finasteride-for-hair-loss-prevention-which-is-better/</loc></url>
      <url><loc>https://moreplatesmoredates.com/ru58841-results-after-3-years/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-make-a-ru58841-kb-solution/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-make-ru58841-minoxidil-solution/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-store-ru58841/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-make-a-ru58841-solution/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-attractive-do-you-need-to-be/</loc></url>
      <url><loc>https://moreplatesmoredates.com/ru58841/</loc></url>
      <url><loc>https://moreplatesmoredates.com/gorilla-mind-respawn-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/crazy-sarms-cycle-transformation/</loc></url>
      <url><loc>https://moreplatesmoredates.com/get-aesthetic-v-taper-tiny-waist/</loc></url>
      <url><loc>https://moreplatesmoredates.com/oral-castor-oil-for-hair-loss-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/best-hair-loss-prevention-shampoo/</loc></url>
      <url><loc>https://moreplatesmoredates.com/does-boldenone-aromatize-into-estradiol-or-act-as-an-aromatase-inhibitor/</loc></url>
      <url><loc>https://moreplatesmoredates.com/rad140-testolone-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-long-do-kits-of-gh-and-peptides-last-before-degrading/</loc></url>
      <url><loc>https://moreplatesmoredates.com/most-important-factor-affecting-attracting-women/</loc></url>
      <url><loc>https://moreplatesmoredates.com/how-to-reverse-diet/</loc></url>
      <url><loc>https://moreplatesmoredates.com/get-shredded-for-beginners/</loc></url>
      <url><loc>https://moreplatesmoredates.com/ostarine-results/</loc></url>
      <url><loc>https://moreplatesmoredates.com/phenibut-review/</loc></url>
      <url><loc>https://moreplatesmoredates.com/gorilla-mode-stim-review/</loc></url>
    </urlset>
  `,
};

const MOCK_PAGES_DB: { [key: string]: { content: string; urls: string[] } } = Array.from({ length: 268 }).reduce((acc: { [key: string]: { content: string; urls: string[] } }, _, i) => {
  const url = Object.keys(MOCK_SITEMAP_DB).length > 0 ? extractUrlsFromSitemap(MOCK_SITEMAP_DB[Object.keys(MOCK_SITEMAP_DB)[0]])[i] : `https://moreplatesmoredates.com/post-${i + 1}/`;
  if(url) {
    acc[url] = {
      content: `
  # Mock Content for ${url.split('/').slice(-2,-1)}
  This is some placeholder text for the post. 
  
  ## Section 1
  This is the first section of the article. It contains some interesting information.
  
  ### Subsection 1.1
  More details can be found here.
  
  <footer>
    <p>Some footer content, navigation links, and a cookie disclaimer that should be removed.</p>
  </footer>
      `,
      urls: [],
    };
  }
  return acc;
}, {});


export async function crawlWebsite(url: string) {
  try {
    const validatedUrl = crawlSchema.parse({ url });

    // Check if the URL is a sitemap
    if (validatedUrl.url.endsWith('.xml')) {
      // Simulate fetching sitemap
      const sitemapContent = MOCK_SITEMAP_DB[validatedUrl.url];
      if (!sitemapContent) {
        throw new Error("Sitemap not found in mock database.");
      }

      const urlsToCrawl = extractUrlsFromSitemap(sitemapContent);
      let aggregatedContent = "";
      
      // Simulate crawling each URL from the sitemap
      for (const pageUrl of urlsToCrawl) {
        await new Promise((resolve) => setTimeout(resolve, 50)); // Simulate network delay
        const pageData = MOCK_PAGES_DB[pageUrl];
        if (pageData) {
          aggregatedContent += pageData.content + "\n\n---\n\n";
        }
      }

      if(!aggregatedContent) {
        return {
          data: null,
          error: "Could not extract any content from the sitemap's URLs.",
        }
      }

      const { refinedText } = await refineCrawledText({ text: aggregatedContent });

      return {
        data: {
          text: refinedText,
          urls: urlsToCrawl,
        },
        error: null,
      };

    } else {
        // Fallback to original logic for non-sitemap URLs
        const normalizedUrl = new URL(validatedUrl.url).origin;
        await new Promise((resolve) => setTimeout(resolve, 1000));
        
        const mainPage = MOCK_PAGES_DB[validatedUrl.url] || MOCK_PAGES_DB[Object.keys(MOCK_PAGES_DB)[0]];
        if (!mainPage) {
             return { data: null, error: "Could not find content for the specified URL." };
        }
        const rawText = mainPage.content;
        const allUrls = [...mainPage.urls];

        const { refinedText } = await refineCrawledText({ text: rawText });

        return {
        data: {
            text: refinedText,
            urls: allUrls,
        },
        error: null,
        };
    }

  } catch (error) {
    if (error instanceof z.ZodError) {
      return { data: null, error: error.errors[0].message };
    }
    console.error("Crawl error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to reap the website. The server encountered an issue.";
    return { data: null, error: errorMessage };
  }
}
