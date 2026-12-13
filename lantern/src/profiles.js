const portraitSheets = ["a", "b", "c", "d", "e"];
const examples = [
  [
    [["0 → 12", "engineers on the team"], ["3", "payment products shipped"], ["8", "services migrated"]],
    [["6", "engineers hired"], ["4", "product teams supported"], ["12", "services migrated"]]
  ],
  [
    [["2", "products launched"], ["3", "markets entered"], ["24", "customer interviews"]],
    [["4", "products taken to market"], ["5", "major releases led"], ["18", "customer interviews"]]
  ],
  [
    [["4", "offices opened"], ["62", "people onboarded"], ["3", "countries supported"]],
    [["3", "new sites opened"], ["48", "people onboarded"], ["8", "supplier contracts negotiated"]]
  ],
  [
    [["2", "design systems built"], ["26", "customer interviews"], ["6", "teams using their designs"]],
    [["5", "designers hired"], ["3", "products redesigned"], ["30", "prototype tests"]]
  ],
  [
    [["3", "marketing channels built"], ["46", "pricing tests run"], ["8", "partners signed"]],
    [["18", "campaigns launched"], ["14", "tests run on checkout"], ["2", "markets launched"]]
  ],
  [
    [["8", "data pipelines rebuilt"], ["11", "teams using their reports"], ["36", "dashboards retired"]],
    [["4", "sources moved to one warehouse"], ["20", "reports automated"], ["7", "teams trained"]]
  ]
];

// Every image and achievement here is illustrative.
export const profiles = portraitSheets.flatMap((sheet, sheetIndex) =>
  Array.from({ length: 64 }, (_, tile) => {
    const index = sheetIndex * 64 + tile;
    const row = Math.floor(tile / 8);
    const column = tile % 8;
    const role = (index * 5 + Math.floor(index / 13)) % examples.length;

    return {
      image: `${import.meta.env.BASE_URL}portraits/portraits-${sheet}.jpg`,
      position: `${column * 100 / 7}% ${row * 100 / 7}%`,
      achievements: examples[role][(index + Math.floor(index / 7)) % 2]
    };
  })
);

const detailByMetric = {
  "engineers on the team": "Built the engineering team from its first hire, then added dedicated payments and infrastructure leads.",
  "payment products shipped": "Led the rollout of local bank transfers, card payouts, and recurring payments.",
  "services migrated": "Moved customer-facing services to the new platform in stages, with a rollback plan for each release.",
  "engineers hired": "Recruited backend, reliability, and frontend engineers as the team moved from one product to two.",
  "product teams supported": "Built shared release tools so each team could deploy, monitor, and roll back its own services.",
  "products launched": "Brought two products from early customer trials through pricing, onboarding, and general availability.",
  "markets entered": "Adapted pricing, payments, and customer support for each new country.",
  "customer interviews": "Interviewed customers across different company sizes and used the findings to revise the product plan.",
  "products taken to market": "Coordinated rollout plans with sales, support, operations, and the product teams.",
  "major releases led": "Set release criteria and staged launches so support teams could prepare before each wider rollout.",
  "offices opened": "Managed site setup, local vendors, and opening schedules across the new locations.",
  "people onboarded": "Created a repeatable onboarding plan with hiring managers, operations, and local team leads.",
  "countries supported": "Adapted operating procedures for local teams while keeping a shared set of tools and reports.",
  "new sites opened": "Set up staffing, supplier handovers, and first-week operating checks at each site.",
  "supplier contracts negotiated": "Agreed service terms and delivery schedules with new partners during the expansion.",
  "design systems built": "Created shared components and accessibility guidance with engineering, then moved existing teams onto them.",
  "teams using their designs": "Worked with product teams to adapt shared patterns for their applications and trained them to maintain the library.",
  "designers hired": "Hired across interaction and visual design and set up weekly reviews with the new team.",
  "products redesigned": "Reworked key customer flows and checked the changes with returning users before release.",
  "prototype tests": "Ran moderated sessions on early prototypes and recorded which tasks caused the most confusion.",
  "marketing channels built": "Set up acquisition through search, partner referrals, and a customer email programme.",
  "pricing tests run": "Tested packaging, price presentation, and plan placement before changing the public pricing page.",
  "partners signed": "Developed the partner pitch, negotiated terms, and handed signed accounts to the launch team.",
  "campaigns launched": "Coordinated creative, measurement, and rollout for campaigns across search and social channels.",
  "tests run on checkout": "Tested payment steps, account creation, and the order summary with support from product analytics.",
  "markets launched": "Worked with local partners to adapt landing pages, pricing, and the first launch campaigns.",
  "data pipelines rebuilt": "Replaced fragile scheduled jobs with monitored pipelines and added checks for late or missing data.",
  "teams using their reports": "Moved operating reports to shared definitions and trained teams to use them in weekly reviews.",
  "dashboards retired": "Consolidated duplicated reports and kept the source definitions available for teams that needed them.",
  "sources moved to one warehouse": "Preserved the original reporting definitions while moving records from separate source systems.",
  "reports automated": "Replaced recurring manual spreadsheets with scheduled reports and alerts for missing data.",
  "teams trained": "Created hands-on sessions and written examples so teams could answer routine questions independently."
};

export function achievementDetail(metric) {
  return detailByMetric[metric];
}
