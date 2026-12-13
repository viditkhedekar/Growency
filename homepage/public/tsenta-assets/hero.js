const assetRoot = new URL('.', document.currentScript.src);

const jobs = [
  ['Stripe', 'Product Designer', 'New York', 'stripe'],
  ['Vercel', 'Frontend Engineer', 'Remote', 'vercel'],
  ['Figma', 'Design Engineer', 'San Francisco', 'figma'],
  ['Notion', 'Software Engineer', 'New York', 'notion'],
  ['Ramp', 'Growth Lead', 'New York', 'ramp'],
  ['Spotify', 'UX Researcher', 'London', 'spotify'],
  ['Airbnb', 'Product Manager', 'Remote', 'airbnb'],
  ['Atlassian', 'Data Scientist', 'Sydney', 'atlassian'],
  ['Replit', 'Developer Advocate', 'San Francisco', 'replit'],
  ['Google', 'Interaction Designer', 'London', 'google'],
  ['Netflix', 'Creative Technologist', 'Los Angeles', 'netflix'],
  ['Dropbox', 'Content Designer', 'Remote', 'dropbox'],
  ['OpenAI', 'Research Engineer', 'San Francisco', 'openai'],
  ['GitHub', 'Solutions Engineer', 'Remote', 'github'],
  ['Discord', 'Brand Designer', 'San Francisco', 'discord'],
  ['Shopify', 'Software Developer', 'Remote', 'shopify'],
  ['Pinterest', 'Product Analyst', 'Toronto', 'pinterest'],
  ['Apple', 'Design Producer', 'Cupertino', 'apple'],
  ['Slack', 'Product Designer', 'New York', 'slack'],
  ['Reddit', 'Machine Learning Engineer', 'Remote', 'reddit'],
  ['DoorDash', 'Product Manager', 'New York', 'doordash'],
  ['Datadog', 'Platform Engineer', 'New York', 'datadog'],
  ['Duolingo', 'Motion Designer', 'Pittsburgh', 'duolingo'],
  ['Uber', 'Design Researcher', 'San Francisco', 'uber'],
  ['Zoom', 'Frontend Engineer', 'Remote', 'zoom'],
  ['Adobe', 'Experience Designer', 'Seattle', 'adobe'],
  ['Brex', 'Growth Marketer', 'San Francisco', 'brex'],
  ['Microsoft', 'Software Engineer', 'Redmond', 'microsoft'],
  ['Amazon', 'Product Designer', 'Seattle', 'amazon'],
  ['Salesforce', 'Design Systems Lead', 'San Francisco', 'salesforce'],
  ['Coinbase', 'Security Engineer', 'Remote', 'coinbase'],
  ['NVIDIA', 'Applied Researcher', 'Santa Clara', 'nvidia'],
  ['LinkedIn', 'Brand Strategist', 'New York', 'linkedin'],
  ['Coursera', 'Learning Designer', 'Remote', 'coursera'],
  ['Webflow', 'Product Designer', 'Remote', 'webflow'],
  ['Wise', 'Backend Engineer', 'London', 'wise'],
  ['Medium', 'Content Strategist', 'Remote', 'medium'],
  ['Dribbble', 'Community Lead', 'Remote', 'dribbble'],
  ['Twitch', 'UX Designer', 'San Francisco', 'twitch'],
  ['Lemonade', 'Product Analyst', 'New York', 'lemonade'],
  ['Cloudflare', 'Systems Engineer', 'London', 'cloudflare'],
  ['Grammarly', 'Data Scientist', 'Remote', 'grammarly'],
  ['Asana', 'Product Manager', 'San Francisco', 'asana'],
  ['Twilio', 'Technical Writer', 'Remote', 'twilio'],
  ['Linktree', 'Marketing Designer', 'Melbourne', 'linktr']
];

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

function animateHero(draw, initialTime = 0) {
  const controls = document.querySelector('.controls');
  const button = controls.querySelector('.playback');
  let paused = motionPreference.matches;
  let elapsed = initialTime;
  let previous = 0;
  let frame = 0;

  function tick(now) {
    if (previous) elapsed += now - previous;
    previous = now;
    draw(elapsed);
    if (!paused) frame = requestAnimationFrame(tick);
  }

  function setPaused(value) {
    paused = value;
    document.body.classList.toggle('paused', paused);
    button.ariaLabel = paused ? 'Play animation' : 'Pause animation';
    button.title = button.ariaLabel;
    cancelAnimationFrame(frame);
    previous = 0;
    if (!paused) frame = requestAnimationFrame(tick);
  }

  button.addEventListener('click', () => setPaused(!paused));
  motionPreference.addEventListener('change', (event) => setPaused(event.matches));
  document.addEventListener('visibilitychange', () => { previous = 0; });
  controls.hidden = false;
  draw(elapsed);
  setPaused(paused);

  return {
    replay() {
      elapsed = 0;
      draw(elapsed);
      setPaused(false);
    },
    redraw() { draw(elapsed); }
  };
}
