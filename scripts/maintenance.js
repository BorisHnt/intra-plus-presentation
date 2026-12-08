document.documentElement.classList.add('has-js');

const downloadDialog = document.querySelector('#download-dialog');
document.querySelector('#download-open').addEventListener('click', () => downloadDialog.showModal());
if (location.hash === '#telecharger') downloadDialog.showModal();
downloadDialog.addEventListener('close', () => downloadDialog.querySelector('form').reset());
downloadDialog.querySelector('form').addEventListener('submit', (event) => {
  if (event.submitter?.formMethod === 'dialog') return;
  setTimeout(() => downloadDialog.close(), 0);
});

const moduleCards = [...document.querySelectorAll('.module-card[data-progress]')];
const overallProgress = document.querySelector('[data-overall-progress]');
const overallValue = document.querySelector('[data-overall-value]');
const moduleValues = moduleCards.map((card) => Number(card.dataset.progress) || 0);
const calculatedOverall = moduleValues.length
  ? Number((moduleValues.reduce((sum, value) => sum + value, 0) / moduleValues.length).toFixed(4))
  : 0;

if (overallProgress) overallProgress.dataset.progress = String(calculatedOverall);
if (overallProgress) overallProgress.setAttribute('aria-valuenow', String(calculatedOverall));
if (overallValue) overallValue.textContent = calculatedOverall.toLocaleString('fr-FR', { maximumFractionDigits: 4 });

const progressElements = document.querySelectorAll('[data-progress]');

const applyProgress = (element) => {
  const value = Math.max(0, Math.min(100, Number(element.dataset.progress) || 0));
  element.style.setProperty('--progress', `${value}%`);
  const progressbar = element.matches('[role="progressbar"]')
    ? element
    : element.querySelector('[role="progressbar"]');
  progressbar?.setAttribute('aria-valuenow', String(value));
};

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      applyProgress(entry.target);
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.25 });
  progressElements.forEach((element) => observer.observe(element));
} else {
  progressElements.forEach(applyProgress);
}

const complaintButton = document.querySelector('#complaint-button');
const complaintTooltip = document.querySelector('#complaint-tooltip');
const complaintMessage = document.querySelector('[data-complaint-message]');
const donationModal = document.querySelector('#donation-modal');
const donationDialog = donationModal?.querySelector('.donation-dialog');
const paypalLink = donationModal?.querySelector('[data-paypal-link]');
const paypalNote = donationModal?.querySelector('[data-paypal-note]');
let complaintCount = 0;
let tooltipTimer;

const messages = new Map([
  [1, 'mdr'],
  [2, 'okay frr'],
  [3, 'heh'],
  [4, "t'as cru ca allait avancer plus vite ?"],
  [5, 'ah ouaaaai'],
  [6, 'mais'],
  [7, '...'],
  [8, 'zeubi']
]);

const showTooltip = (message) => {
  if (!complaintTooltip || !complaintMessage) return;
  window.clearTimeout(tooltipTimer);
  complaintMessage.textContent = message;
  complaintTooltip.setAttribute('aria-hidden', 'false');
  complaintTooltip.classList.remove('is-visible');
  requestAnimationFrame(() => complaintTooltip.classList.add('is-visible'));
  tooltipTimer = window.setTimeout(() => {
    complaintTooltip.classList.remove('is-visible');
    complaintTooltip.setAttribute('aria-hidden', 'true');
  }, 2600);
};

const closeModal = () => {
  if (!donationModal) return;
  donationModal.classList.remove('is-open');
  donationModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('has-modal');
  complaintButton?.focus();
};

const openModal = () => {
  if (!donationModal) return;
  const paypalUrl = donationModal.dataset.paypalUrl?.trim();
  if (paypalUrl && paypalLink) {
    paypalLink.href = paypalUrl;
    paypalLink.removeAttribute('aria-disabled');
    paypalLink.classList.remove('is-disabled');
    if (paypalNote) paypalNote.textContent = 'Merci pour le carburant. Promis, aucun pourcentage magique ne sera inventé.';
  } else if (paypalLink) {
    paypalLink.removeAttribute('href');
    paypalLink.setAttribute('aria-disabled', 'true');
    paypalLink.classList.add('is-disabled');
  }
  donationModal.classList.add('is-open');
  donationModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('has-modal');
  requestAnimationFrame(() => donationDialog?.focus());
};

complaintButton?.addEventListener('click', () => {
  complaintCount += 1;
  if (complaintCount === 10) {
    window.clearTimeout(tooltipTimer);
    complaintTooltip?.classList.remove('is-visible');
    complaintTooltip?.setAttribute('aria-hidden', 'true');
    openModal();
    complaintCount = 0;
    return;
  }
  const currentMessage = messages.get(complaintCount);
  if (currentMessage) {
    showTooltip(currentMessage);
  } else {
    window.clearTimeout(tooltipTimer);
    complaintTooltip?.classList.remove('is-visible');
    complaintTooltip?.setAttribute('aria-hidden', 'true');
  }
});

donationModal?.querySelectorAll('[data-close-modal]').forEach((element) => element.addEventListener('click', closeModal));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && donationModal?.classList.contains('is-open')) closeModal();
});
