import type { Article } from './types.ts';

export const metaAds: Article[] = [
  {
    slug: 'growency-meta-ads-testing-method',
    title: 'How we decide what to test in Meta ads',
    description: 'A look at Growency’s approach to creative briefs, spend limits and the decision to scale.',
    sections: [
      { paragraphs: [
        'The first thing we want from a campaign brief is the answer to a fairly awkward question. What can you afford to pay for a sale or qualified lead? Once we have an agreed answer, we can talk about what to make and how much to spend finding out whether it works.',
      ] },
      { heading: 'Give each ad a question to answer', paragraphs: [
        'Imagine we’re working on a sign-up campaign for invoicing software. One ad could show a real invoice being matched to a payment. Another could lead with the relief of closing the books on time. Both point to the same offer, but they ask the buyer to care for different reasons.',
        'We agree on a spend limit and the outcome we’ll judge before the ads run. If the question is which hook works better, we keep the offer and sign-up page steady so the difference is easier to read.',
      ] },
      { heading: 'Decide what earns more budget', paragraphs: [
        'When the results come in, we look at cost and how many relevant conversions produced that cost. A single cheap conversion is a reason to keep looking. If an ad repeatedly meets the target, we can move more budget towards it and see whether performance holds as spend grows.',
        'We keep room for the next idea. A good round of testing should leave us with a decision we can explain and a better question for the next brief.',
      ] },
    ],
  },
  {
    slug: 'meta-ad-library-creative-research',
    title: 'How to use Meta Ad Library for creative research',
    description: 'Build a useful swipe file and turn what you see into an original ad brief.',
    sections: [
      { paragraphs: [
        'Open Meta Ad Library with one question in mind. If you sell a meal-planning app, you might want to know how other brands show the first useful thing someone can do in their product. That’s much easier to research than “find good ads”.',
      ] },
      { heading: 'Look for the decisions behind the ad', paragraphs: [
        'Start with a few brands your customer already knows. Add a couple from a different category that sell to the same audience. For each ad you save, write down the opening line, what the viewer sees first and what they’re asked to do.',
        'If you keep seeing an overhead shot of somebody unpacking groceries, note the job it does. It puts the product in a familiar moment before anyone mentions features. Your version might open on a half-empty fridge on a Tuesday night.',
      ] },
      { heading: 'Leave with a brief you can shoot', paragraphs: [
        'Pick one observation and write a rough first shot, one sentence of copy and the action you want a viewer to take. Take that to the person making the ad. They’ll have something to respond to beyond a folder of screenshots.',
        'A library listing tells you a creative is visible there. The advertiser’s cost per sale and the reasons they’re running it are still unknown. Use the library to generate ideas you can test on your own account.',
      ] },
    ],
    sources: [
      { label: 'Meta Ad Library', url: 'https://business.facebook.com/ads/library/' },
    ],
  },
  {
    slug: 'three-creative-angles-first-meta-test',
    title: 'Three creative angles for your first Meta ad test',
    description: 'Use a real problem, a simple demo and a buyer objection to give a first campaign some variety.',
    sections: [
      { paragraphs: [
        'When the offer is new, coming up with your first few ads can feel like writing three versions of the same headline. Try changing what each ad is about. A good first set gives people different reasons to stop.',
      ] },
      { heading: 'Open on a problem they recognise', paragraphs: [
        'If you sell scheduling software to gyms, show the moment a trainer finds out two clients have been booked into the same slot. Give it the plain language a trainer would use. The problem should read clearly even with the sound off.',
      ] },
      { heading: 'Show one thing the product does', paragraphs: [
        'In the second ad, record a client moving a booking and the calendar updating. Crop to the bit that matters and give it time to register. A viewer should be able to say what happened after watching it once.',
      ] },
      { heading: 'Answer the objection you hear most', paragraphs: [
        'If owners worry about moving existing bookings, use the third ad to walk through the move. Only promise the steps you can actually deliver. You can get the wording for this ad from a sales call or a support email.',
        'Send all three to the same offer, then compare them on the agreed outcome. This is a test of creative concepts. If one concept shows promise, use a later round to test the opening line or first shot on its own.',
      ] },
    ],
    sources: [
      { label: 'Meta’s guide to A/B testing ads', url: 'https://www.facebook.com/business/measurement/ab-testing' },
    ],
  },
  {
    slug: 'meta-ads-tools-small-teams',
    title: 'The Meta ads tools we’d give a small team',
    description: 'A short toolkit for finding ideas, making ads, checking events and reviewing results.',
    sections: [
      { paragraphs: [
        'A small team can run a decent first campaign with a browser, a spreadsheet and a way to make creative. Which tools you add depends on where the work keeps getting stuck.',
      ] },
      { heading: 'Research and make the ad', paragraphs: [
        'Use Meta Ad Library to collect a few opening lines and visual ideas. Keep a short note on why each one caught your attention. For production, use the design editor your team can confidently ship from. A clear product screenshot in a familiar tool is enough to get an idea into review.',
      ] },
      { heading: 'Use the account tools for the account', paragraphs: [
        'Use Ads Manager for campaign setup and reporting. Save a view with spend, delivery and the outcome you agreed on. In Events Manager, check whether the event you expect appears when you complete the actual journey, such as sending a form or finishing a test checkout.',
        'Use a simple sheet to log the creative idea, launch date, cost and decision. Include what the order system or CRM saw when that’s relevant. A month later, this is what lets you answer why you paused a campaign without piecing together a chat thread.',
        'If the same manual step keeps costing time after a few rounds, that’s where we’d look for a dedicated tool.',
      ] },
    ],
    sources: [
      { label: 'Meta Ad Library', url: 'https://business.facebook.com/ads/library/' },
      { label: 'Meta Ads Manager', url: 'https://www.facebook.com/business/tools/ads-manager' },
      { label: 'Meta for Business on Pixel and Conversions API', url: 'https://www.youtube.com/watch?v=sGLWd28YUjk' },
    ],
  },
  {
    slug: 'what-to-check-before-scaling-meta-ads',
    title: 'What we check before putting more money into an ad',
    description: 'A short set of checks for deciding whether a promising ad has earned more spend.',
    sections: [
      { paragraphs: [
        'An ad spends £30 and brings in one sale. If that sale is worth paying £40 for, the first result looks encouraging. You still want to know what happens when a few more customers have the chance to see it.',
      ] },
      { heading: 'Read the cost alongside the count', paragraphs: [
        'Check the spend and number of conversions that produced the headline cost. If the sales cycle takes longer than a day, leave time for recent clicks to turn into outcomes. For lead campaigns, ask which enquiries the sales team would actually take a call with.',
        'It helps to know what happens after the conversion. An ad that attracts people outside your delivery area can look fine in a dashboard while costing the team hours in follow-up.',
      ] },
      { heading: 'Make the next increase easy to review', paragraphs: [
        'Decide how much more you’re prepared to spend and when you’ll check back. Record the change and the target you expect it to meet. As spend increases, look at what the additional budget is producing alongside the overall average.',
        'If cost climbs, check the offer, the page and the quality of recent results before making several changes at once. It’s easier to decide where the next pound goes when you can explain what happened to the last one.',
      ] },
    ],
  },
  {
    slug: 'meta-ads-landing-page-check',
    title: 'Your ad gets clicks. What happens on the landing page?',
    description: 'Follow the path from the ad to the form and find the places a buyer might give up.',
    sections: [
      { paragraphs: [
        'Say your ad offers a free sample lesson. You tap it on your phone and land on a page with three tuition packages, a menu and a general enquiry button. You can probably work out where to go. The person scrolling during lunch may decide it’s too much effort.',
      ] },
      { heading: 'Carry the promise across', paragraphs: [
        'Open the page the way a buyer would, starting from the ad preview on a phone. If the ad offered a sample lesson, look for those words near the top. Explain how long it takes and what the parent needs to provide. Give the main action a label that makes sense immediately.',
        'Go through the form, including the confirmation. Try it on a slower connection. Check whether the keyboard covers a required field or a calendar asks the visitor to fill in details twice.',
      ] },
      { heading: 'Find the first step that breaks', paragraphs: [
        'Compare ad clicks, landing-page activity and confirmed submissions where you can measure them. Check that your tracking matches the real steps. A “lead” event firing when somebody opens the form can send you looking for a copy problem when the count is wrong.',
        'Fix the first obvious point of friction and see whether more people complete the journey. Your next ad test is easier to read when the route after the click is clear.',
      ] },
    ],
  },
];
