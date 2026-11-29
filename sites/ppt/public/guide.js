const checklist = document.querySelector(".checklist");
const progress = document.querySelector("[data-progress]");

if (checklist) {
  const checkboxes = [...checklist.querySelectorAll('input[type="checkbox"]')];
  const countEl = document.querySelector("#check-count");
  const totalEl = document.querySelector("#check-total");

  const updateProgress = () => {
    const count = checkboxes.filter((checkbox) => checkbox.checked).length;
    if (countEl) countEl.textContent = String(count);
    if (totalEl) totalEl.textContent = String(checkboxes.length);
  };

  if (progress) progress.hidden = false;
  checklist.addEventListener("change", updateProgress);
  window.addEventListener("pageshow", updateProgress);
  updateProgress();
}

const revealItems = [...document.querySelectorAll("[data-reveal-item]")];
const revealControls = document.querySelector("[data-reveal-controls]");
const revealNext = document.querySelector("#reveal-next");
const revealStatus = document.querySelector("#reveal-status");
const revealCues = ["先讲问题", "再讲原因", "最后讲方案"];
let currentStep = 0;

if (revealItems.length > 0 && revealNext && revealStatus) {
  const updateReveal = () => {
    revealItems.forEach((item, index) => {
      const pending = index > currentStep;
      item.classList.toggle("is-pending", pending);
      item.classList.toggle("is-current", index === currentStep);
      item.setAttribute("aria-hidden", String(pending));
    });
    revealStatus.textContent = `${currentStep + 1} / ${revealItems.length} · ${revealCues[currentStep] || ""}`;
    revealNext.textContent = currentStep === revealItems.length - 1 ? "重新演示" : "下一步";
  };

  revealNext.addEventListener("click", () => {
    currentStep = (currentStep + 1) % revealItems.length;
    updateReveal();
  });
  updateReveal();
  if (revealControls) revealControls.hidden = false;
}

const outlineLinks = [...document.querySelectorAll(".page-outline a")];
const outlinePairs = outlineLinks
  .map((link) => ({ link, section: link.hash ? document.querySelector(link.hash) : null }))
  .filter((pair) => pair.section !== null);
let outlineFrame = null;

function findLastActiveIndex(readingLine) {
  for (let i = outlinePairs.length - 1; i >= 0; i -= 1) {
    if (outlinePairs[i].section.getBoundingClientRect().top <= readingLine) {
      return i;
    }
  }
  return -1;
}

function updateOutline() {
  if (outlinePairs.length === 0) {
    outlineFrame = null;
    return;
  }
  const readingLine = window.innerHeight * 0.3;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? outlinePairs.length - 1 : findLastActiveIndex(readingLine);
  outlinePairs.forEach(({ link }, index) => {
    if (index === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  outlineFrame = null;
}

function scheduleOutline() {
  if (outlineFrame === null) outlineFrame = requestAnimationFrame(updateOutline);
}

if (outlinePairs.length > 0) {
  window.addEventListener("scroll", scheduleOutline, { passive: true });
  window.addEventListener("resize", scheduleOutline);
  window.addEventListener("pageshow", scheduleOutline);
  scheduleOutline();
}
