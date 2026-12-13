(() => {
  const demo = document.querySelector('#demo');
  const viewButtons = Array.from(demo.querySelectorAll('.dashboard-switch button'));
  const reviewButtons = Array.from(demo.querySelectorAll('.demo-review'));
  const reset = demo.querySelector('.demo-reset');
  const feedback = demo.querySelector('.demo-feedback');
  const applications = demo.querySelector('.demo-applications');
  const dialog = demo.querySelector('.review-dialog');
  const form = dialog.querySelector('form');
  const editor = form.elements.resume;
  const tailoredSamples = {
    stripe: [
      'Designed and tested updates to checkout.',
      'Prototyped and tested checkout improvements, using customer feedback to simplify payment steps.'
    ],
    vercel: [
      'Built shared components for several product pages.',
      'Built reusable React components that kept navigation and forms consistent across product pages.'
    ],
    figma: [
      'Built and maintained a design system.',
      'Maintained a shared design system, translating component specs into reusable, accessible UI.'
    ]
  };
  const submitted = new Set();
  const drafts = new Map();
  let selection;

  function showView(id, focus = false) {
    for (const button of viewButtons) {
      const panel = button.getAttribute('aria-controls');
      const selected = panel === id;
      button.setAttribute('aria-pressed', String(selected));
      document.getElementById(panel).hidden = !selected;
      if (selected && focus) button.focus({ preventScroll: true });
    }
  }

  function setReviewLabel(button, company, isSubmitted) {
    const label = isSubmitted ? 'View in tracker' : 'Review';
    button.firstChild.textContent = label + ' ';
    button.setAttribute('aria-label', isSubmitted ? 'View ' + company + ' in tracker' : 'Review ' + company + ' application');
  }

  for (const button of viewButtons) {
    button.addEventListener('click', () => {
      feedback.textContent = '';
      showView(button.getAttribute('aria-controls'));
    });
  }

  for (const button of reviewButtons) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const id = button.dataset.job;
      if (submitted.has(id)) {
        showView('demo-applications', true);
        return;
      }
      const [company, role, , mark] = jobs.find(job => job[3] === id);
      const [original, tailored] = tailoredSamples[id];
      selection = { id, company, role, mark, button };
      dialog.querySelector('#review-title').textContent = role;
      dialog.querySelector('.review-company').textContent = company;
      dialog.querySelector('.review-logo').src = new URL('marks/' + mark + '.png', assetRoot).href;
      dialog.querySelector('.resume-original dd').textContent = original;
      editor.value = drafts.get(id) ?? tailored;
      dialog.showModal();
      dialog.querySelector('.review-close').focus();
    });
  }

  editor.addEventListener('input', () => drafts.set(selection.id, editor.value));

  for (const button of dialog.querySelectorAll('.review-close, .review-cancel')) {
    button.addEventListener('click', () => dialog.close());
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const { id, company, role, mark, button } = selection;
    if (!editor.value.trim()) {
      editor.value = '';
      editor.reportValidity();
      return;
    }
    if (submitted.has(id)) return;

    const row = document.createElement('li');
    row.className = 'demo-created';
    const logo = new Image(24, 24);
    logo.src = new URL('marks/' + mark + '.png', assetRoot).href;
    logo.alt = '';
    const label = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = role;
    const subtitle = document.createElement('small');
    subtitle.textContent = company;
    label.append(title, subtitle);
    const status = document.createElement('span');
    status.className = 'status submitted';
    status.textContent = 'Submitted';
    row.append(logo, label, status);
    applications.prepend(row);

    submitted.add(id);
    setReviewLabel(button, company, true);
    reset.hidden = false;
    dialog.close();
    showView('demo-applications', true);
    feedback.textContent = 'Sample application added for ' + company + '.';
  });

  reset.addEventListener('click', () => {
    submitted.clear();
    drafts.clear();
    for (const row of applications.querySelectorAll('.demo-created')) row.remove();
    for (const button of reviewButtons) {
      const [company] = jobs.find(job => job[3] === button.dataset.job);
      setReviewLabel(button, company, false);
    }
    reset.hidden = true;
    showView('demo-matches', true);
    feedback.textContent = 'Preview reset.';
  });
})();
