import type { Article } from './types.ts';

export const seo: Article[] = [
  {
    slug: 'seo-tools-small-website',
    title: 'The SEO tools we’d start with on a small website',
    description: 'Four tools, what to use each one for, and where to start before paying for an SEO subscription.',
    sections: [
      { paragraphs: [
        'If you have six pages and a contact form, you can spend an entire afternoon configuring SEO software and still have no idea why nobody finds your services page. Start with one question about a page that matters to the business.',
      ] },
      { heading: 'Start with Search Console', paragraphs: [
        'Open the Performance report and filter it to one service page. Look at the queries that already produce impressions. If they describe a different service from the one you sell, read your page title and opening paragraph together. Would someone who’s never met you understand the offer?',
        'For a page that’s missing from Google, start with URL Inspection. Check the exact URL you want to appear, including the host and path.',
      ] },
      { heading: 'Give the other tools specific jobs', paragraphs: [
        'Use PageSpeed Insights for a slow mobile page. Pick one issue you can reproduce, such as a large hero image, fix it and test the same page again. Use Screaming Frog for site-wide housekeeping, like finding broken links or repeated page titles after a redesign.',
        'Use Google Trends when timing is the question. Compare terms for the same location and period. The chart shows relative interest, so use it to spot patterns like when searches for “summer maths tuition” begin to climb.',
      ] },
      { heading: 'When we’d pay for more', paragraphs: [
        'A paid research tool is easier to justify when you have a specific job for it every week. If this week’s job is working out why your main service page barely gets seen, the free tools already give you somewhere to start.',
      ] },
    ],
    sources: [
      { label: 'Google Search Console Performance report', url: 'https://support.google.com/webmasters/answer/7576553' },
      { label: 'PageSpeed Insights', url: 'https://pagespeed.web.dev/' },
      { label: 'Screaming Frog SEO Spider', url: 'https://www.screamingfrog.co.uk/seo-spider/' },
      { label: 'Google Trends data FAQ', url: 'https://support.google.com/trends/answer/4365533' },
    ],
  },
  {
    slug: 'search-console-quick-wins',
    title: 'How to find your next SEO fix in Search Console',
    description: 'A short routine for choosing one page to improve and checking what happened after the edit.',
    sections: [
      { paragraphs: [
        'A report with 200 search queries feels productive right up until somebody asks what you’re changing. We’d start with a page you already care about, such as the one people land on before they book a consultation.',
      ] },
      { heading: 'Read the query and the page together', paragraphs: [
        'In the Performance report, filter to the page and look at the queries that give it meaningful impressions. Pick one relevant query that gets few clicks. Search it yourself and read the results. Are people being offered a checklist, a comparison or a service they can book?',
        'Imagine a tutoring page gets impressions for “11 plus tutor prices” and the only mention of cost is “contact us”. If you can publish a starting price or explain what affects the quote, do that. Put it where a parent can find it on their phone.',
      ] },
      { heading: 'Write down what you changed', paragraphs: [
        'Keep a simple log with the URL, the date and the question your edit answers. Give the page time to be recrawled and to collect enough impressions to compare. Use comparable date ranges and check the same page and query again.',
        'Search demand can change around school holidays, so look at the numbers alongside whatever else was going on. If the page gets more relevant visitors, check whether they go on to enquire. That’s the number that makes the work worth repeating.',
      ] },
    ],
    sources: [
      { label: 'Google Search Console Performance report', url: 'https://support.google.com/webmasters/answer/7576553' },
    ],
  },
  {
    slug: 'keyword-research-for-service-businesses',
    title: 'Keyword research for a business that sells services',
    description: 'Turn the questions buyers actually ask into search terms and pages you can write.',
    sections: [
      { paragraphs: [
        'One of the best places to start keyword research is the note your sales team sends after a call. If three people asked how quickly you can replace an accountant halfway through the year, there’s a page idea sitting right there.',
      ] },
      { heading: 'Sort questions by what the buyer wants to do', paragraphs: [
        'Open five recent enquiries and copy the wording into a sheet. Group questions that would be satisfied by the same answer. “Can I switch accountants mid-year?” and “How do I move my books to a new accountant?” could fit on one guide. “Small business accountant in Bristol” calls for a service page with different information.',
        'Search a representative phrase in your market. The mix of service pages, explainers and local results shows what Google is currently surfacing for that wording. If your proposed page feels out of place among them, try a more specific phrase or change the page’s format.',
      ] },
      { heading: 'Pick the page you’re best placed to write', paragraphs: [
        'For the accountant, that might be a handover guide with a document list, typical milestones and a clear explanation of who speaks to the old firm. A sales call can tell you which parts require the most reassurance.',
        'A narrow question is worth answering when it comes up with customers you want and you have something concrete to say. Start there and use the language they already recognise.',
      ] },
    ],
    sources: [
      { label: 'Google’s SEO Starter Guide', url: 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide' },
    ],
  },
  {
    slug: 'service-pages-that-answer-buyers',
    title: 'What to put on a service page people find through Google',
    description: 'Give a new visitor enough information to decide whether your service fits.',
    sections: [
      { paragraphs: [
        'When someone lands on your services page from Google, they may have skipped the homepage, the founder story and the carousel you spent two weeks polishing. Read the page as if it’s the first time you’ve heard of the company.',
      ] },
      { heading: 'Say what someone can hire you for', paragraphs: [
        'Put the service and who it’s for near the top. “Bookkeeping for London restaurants” gives a restaurant owner a quick answer. Follow it with a few lines on the work you actually do, like reconciling card payouts or helping a manager prepare for month-end.',
        'Add the details people ask for before getting in touch. A rough timeline, a sensible pricing explanation and an example of the work will usually earn their space. If you sell a fixed package, be clear about what’s included.',
      ] },
      { heading: 'Put the next step where it makes sense', paragraphs: [
        'A visitor who’s just read how onboarding works might be ready for a call. Put the booking link there with a line about what you’ll cover. If most enquiries need photos or a postcode to get a quote, explain that before opening the form.',
        'Before publishing, send the link to someone outside the business. Ask them to tell you what they can buy, who it suits and what happens after they click. Their hesitation will show you where to edit.',
      ] },
    ],
  },
  {
    slug: 'technical-seo-after-a-redesign',
    title: 'The SEO checks we’d run after a website redesign',
    description: 'A practical checklist for redirects, indexing and the pages people already visit.',
    sections: [
      { paragraphs: [
        'The afternoon after a redesign, it’s tempting to keep checking whether the new homepage looks right. Give some of that time to the old URLs. Those are the links people have bookmarked and the ones your partners may still send around.',
      ] },
      { heading: 'Follow the old links', paragraphs: [
        'Take the pages that previously brought in visits or enquiries and open each old URL. When a page moved, use a permanent redirect to the closest replacement. If your bookkeeping page now lives under /services/bookkeeping, send people straight there.',
        'Check that your navigation and in-page links point to the final URLs. Then check that the sitemap lists the versions you want indexed. Open a few directly on your phone and make sure the page content, contact link and form all work.',
      ] },
      { heading: 'Check the live page with Search Console', paragraphs: [
        'Use URL Inspection on the homepage and a couple of valuable service pages. Check the live URL for unintended noindex directives or other accessibility issues from the staging setup. Compare what Search Console says Google has indexed with what the live test sees today.',
        'Revisit the main pages after Google has had time to recrawl. If one drops out, check that URL and its redirect first. Watching those individual pages makes it much easier to tell where a problem started.',
      ] },
    ],
    sources: [
      { label: 'Google Search Central’s guide to site moves', url: 'https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes' },
      { label: 'Google’s URL Inspection guide', url: 'https://support.google.com/webmasters/answer/12482179' },
    ],
  },
  {
    slug: 'internal-links-for-small-sites',
    title: 'An easy way to improve internal links on a small site',
    description: 'Use the questions a reader asks next to decide which pages should link to each other.',
    sections: [
      { paragraphs: [
        'Say you write a guide to the cost of hiring a wedding photographer. Halfway down, you mention that shorter winter weddings often need less coverage. A reader might reasonably ask what your short package includes. That sentence is a good place to link to the package.',
      ] },
      { heading: 'Start with the pages people already visit', paragraphs: [
        'Open your most visited guides and look for sentences where a reader might want an example, a service or a deeper answer. Add a link in the natural place and give it a label they can understand on its own. “Our four-hour photography package” is useful even when someone skims.',
        'Do the same in reverse. The package page could link back to your pricing guide for someone unsure how much coverage they need. A short link in context is often all it takes.',
      ] },
      { heading: 'Give every important page a way in', paragraphs: [
        'Try to reach a new page by clicking through from your homepage without using search. If the only way you can find it is by typing its address, give it a link from a relevant page or category. Google recommends that every page you care about has a link from another page on the site.',
        'A ten-minute sweep is enough for a small site. Pick three important pages, follow the links as a reader and fix the one place you get stuck.',
      ] },
    ],
    sources: [
      { label: 'Google Search Central’s guide to crawlable links', url: 'https://developers.google.com/search/docs/crawling-indexing/links-crawlable' },
    ],
  },
];
