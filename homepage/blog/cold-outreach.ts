import type { Article } from './types.ts';

export const coldOutreach: Article[] = [
  {
    slug: 'growency-cold-outreach-method',
    title: 'How we approach a cold outreach campaign',
    description: 'Start with who’s a good fit, find a real reason to write and use replies to improve the next batch.',
    sections: [
      { paragraphs: [
        'Before anyone writes a subject line, we want to know what a good conversation looks like. If the offer is a service for finance teams that process hundreds of invoices, a reply from a business handling ten a month can be friendly and still be the wrong result.',
      ] },
      { heading: 'Explain the fit in one sentence', paragraphs: [
        'Start with the company and the person responsible for the problem. Then look for a detail that makes the offer timely. An operations team hiring its first finance lead may be setting up processes it used to manage informally. That gives you a better reason to get in touch than their industry alone.',
        'Review a short batch before anything goes out. If a reason sounds flimsy when you read it aloud, take another look at the company or leave it out. Keep a source for the detail so someone else can check it.',
      ] },
      { heading: 'Read the replies before widening the list', paragraphs: [
        'Track what people actually say. “Wrong person”, “we already have this” and “can you send an example?” point to three different changes. If several replies mention that another team owns the problem, update the list criteria before rewriting the whole email.',
        'Pause scheduled follow-ups when a person replies so you can read their answer and handle it properly. A small first batch gives you room to do that and makes the next batch easier to plan.',
      ] },
    ],
  },
  {
    slug: 'build-a-small-b2b-prospect-list',
    title: 'How to build a B2B prospect list you can actually review',
    description: 'Start with a sensible group of accounts and make the reason for each row visible.',
    sections: [
      { paragraphs: [
        'A thousand rows can make a campaign look ready. Try reading the first ten out loud and saying why each company belongs there. If you struggle to get past the industry column, you’ve got more research to do.',
      ] },
      { heading: 'Start with the companies', paragraphs: [
        'Describe a few common traits among the businesses that can use your offer. If you sell software for multi-site clinics, start with clinic groups that have several locations and a central operations team. Write down any obvious exclusions, such as single-site practices.',
        'Keep the first batch small enough to read by hand. For each row, save the company website, the reason it fits, the evidence for that reason and the role likely to own the problem. A locations page or a relevant job post often tells you more than a guessed headcount.',
      ] },
      { heading: 'Review the contact and the reason together', paragraphs: [
        'Check that the person is in the right role and that you can explain why the message belongs with them. Look for duplicates at both the contact and company level. If you keep a do-not-contact list, check that before queueing the batch.',
        'Save the reason you removed a few borderline rows. By the time you build the next list, those notes will help you make the filters more specific.',
      ] },
    ],
  },
  {
    slug: 'cold-outreach-tools-small-team',
    title: 'Cold outreach tools worth trying on a small team',
    description: 'When a spreadsheet is enough and when tools like Apollo or Clay earn a place.',
    sections: [
      { paragraphs: [
        'If you’re still figuring out which companies care about your offer, a small spreadsheet is a good place to work. You can see the account, the evidence, the contact and the draft in the same row. It’s easy to ask someone to review the list with you.',
      ] },
      { heading: 'Add tools where the work repeats', paragraphs: [
        'Apollo is a starting point for finding companies and people with filters such as industry and role. Check a handful against company sites before using a list. Job titles move around, and a search filter can only get you so close.',
        'Clay can help when you’re repeating the same enrichment work across a batch, such as looking up company details from different providers and bringing them into one table. Keep the source of the important fields so a reviewer can check them.',
      ] },
      { heading: 'Keep replies and opt-outs in one place', paragraphs: [
        'As the team grows, use a shared inbox or CRM view so people can see whether someone replied, asked to be removed or already has a conversation going. Assign someone to check it regularly.',
        'Trial a tool on a handful of accounts you understand well. See whether the results are accurate enough to save time after review. That will tell you more than importing the biggest list you can.',
      ] },
    ],
    sources: [
      { label: 'Apollo’s prospecting tools', url: 'https://www.apollo.io/product/prospect' },
      { label: 'Clay’s enrichment and research tools', url: 'https://www.clay.com/' },
    ],
  },
  {
    slug: 'write-a-cold-email-that-sounds-human',
    title: 'How to write a cold email someone can reply to',
    description: 'Use one relevant detail, a plain explanation and an easy question.',
    sections: [
      { paragraphs: [
        'A prospect can tell when the first line came from their website and the rest came from a different email. Read the opener and the offer together. If the detail makes the offer easier to understand, you’ve probably found something worth keeping.',
      ] },
      { heading: 'Say why you chose this person', paragraphs: [
        'Imagine you sell rota software and a restaurant group announces a second site. It’s reasonable to wonder how they’ll handle cover across both locations. Say that as a question, because you don’t know how they work today.',
      ], example: 'Saw you’re opening a second site in Bristol. Are both teams already sharing a rota? We help restaurant managers see who can cover a shift across locations. Happy to send a quick example if that’s something you’re sorting out.' },
      { heading: 'Make the reply easy', paragraphs: [
        'Ask one thing. If you’re offering to send an example, actually have an example ready. If a call makes more sense, say what you’d use the time for. Either way, include your real name and company so the person knows who’s writing.',
        'Try reading your draft out loud before you send it. If the opening sounds like a compliment you’d never give in person, replace it with the reason you wanted to write.',
      ] },
    ],
  },
  {
    slug: 'cold-email-deliverability-basics',
    title: 'The cold email checks to run before you send',
    description: 'Check your sender setup, contact permissions and reply handling before a campaign goes out.',
    sections: [
      { paragraphs: [
        'Before reviewing subject lines, send a test to an inbox you control. Open the message, check the sender name and reply to it. You’d be surprised how much you can catch before involving a prospect.',
      ] },
      { heading: 'Check the sending domain', paragraphs: [
        'Ask your mail provider how to set up SPF, DKIM and DMARC for your sending domain. Check the authentication results on a received test message and read the current requirements for the inbox providers you expect to reach. If the test shows a failure, fix the configuration before launching.',
        'Check who you’re allowed to contact. In the UK, the ICO explains that the rules for corporate subscribers differ from those for sole traders and some partnerships, and that data protection rules still apply when you use personal data. Use the guidance relevant to your recipients and make it easy to opt out.',
      ] },
      { heading: 'Test what happens after sending', paragraphs: [
        'Try a reply and an opt-out from your test inbox. Make sure both are visible to whoever runs the campaign, scheduled follow-ups stop and opted-out contacts stay suppressed if a list is reimported.',
        'Look at bounces and complaints after the first batch. If they show a problem, pause and work out whether the cause is the contact data, the message or the sending configuration.',
      ] },
    ],
    sources: [
      { label: 'Google’s email sender guidelines', url: 'https://support.google.com/mail/answer/81126' },
      { label: 'ICO guidance on business-to-business marketing', url: 'https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/business-to-business-marketing/' },
    ],
  },
  {
    slug: 'measure-cold-outreach-by-replies',
    title: 'What cold outreach replies can tell you about your campaign',
    description: 'Read the replies behind the rate and turn recurring feedback into the next test.',
    sections: [
      { paragraphs: [
        'Two campaigns can get the same number of replies and lead to completely different decisions. One might get requests for pricing while the other gets a string of “we don’t handle that here”. A weekly report should make that difference clear.',
      ] },
      { heading: 'Give different replies their own place', paragraphs: [
        'Log qualified interest, referrals, declines, opt-outs and automatic replies separately. Track meetings booked and meetings held as their own outcomes. A positive reply matters, but knowing how many became real conversations helps you judge the offer further down the line.',
        'Use the same definitions each week. If a person asks for a case study and fits your target, that might count as qualified interest. A polite “thanks” without any next step belongs somewhere else.',
      ] },
      { heading: 'Use the wording to pick one change', paragraphs: [
        'If several people say they already have reporting covered, see whether your message is describing a problem they’ve solved. If they pass you to procurement, revisit the role you’re targeting. A repeated question about implementation might give you a clearer follow-up to write.',
        'Bring a few anonymised examples to your next review. Decide what you’ll change in the next batch and what you’ll look for in the replies. That makes a modest campaign much easier to learn from.',
      ] },
    ],
  },
];
