// With JavaScript disabled, all three excerpts remain visible in reading order.
const controls = document.querySelector('.choices');
const steps = controls.querySelectorAll('button[data-step]');

function selectStep(selected) {
  for (const step of steps) {
    const active = step === selected;
    step.setAttribute('aria-pressed', String(active));
    document.getElementById(step.dataset.step).hidden = !active;
  }
}

for (const step of steps) {
  step.setAttribute('aria-controls', step.dataset.step);
  step.addEventListener('click', () => selectStep(step));
}

selectStep(steps[0]);
controls.hidden = false;
