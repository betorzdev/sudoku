/** How long the empty region is left, so that a text equal to the last one is read again. */
const PAUSE = 100;
let timer: ReturnType<typeof setTimeout>;

/** Has the screen reader say something: it reads what changes in the live region of public/index.html. */
export function announce(text: string) {
  const region = document.getElementById('announcer');
  if (!region) return;
  region.textContent = '';
  clearTimeout(timer);
  timer = setTimeout(() => {
    region.textContent = text;
  }, PAUSE);
}
