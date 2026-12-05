'use strict';

const clips = [
  { file: 'cup_hanging', title: 'Cup hanging', instruction: 'Hang the cups on the rack.', condition: 'In-domain' },
  { file: 'red_block_to_yellow_drawer', title: 'Red block to drawer', instruction: 'Put the red block into the drawer with the yellow ball.', condition: 'In-domain' },
  { file: 'blue_block_to_red_drawer', title: 'Blue block to drawer', instruction: 'Put the blue block into the drawer with the red ball.', condition: 'In-domain' },
  { file: 'strawberry_to_white_plate', title: 'Strawberry to white plate', instruction: 'Put the strawberry into the white plate.', condition: 'In-domain' },
  { file: 'lemon_to_yellow_plate', title: 'Lemon to yellow plate', instruction: 'Put the lemon into the yellow plate.', condition: 'In-domain' },
  { file: 'peach_to_white_plate', title: 'Peach to white plate', instruction: 'Put the peach into the white plate.', condition: 'In-domain' },
  { file: 'cup_hanging_position_shift', title: 'Shifted cup positions', instruction: 'Hang the cups on the rack.', condition: 'Position shift' },
  { file: 'mango_to_white_plate', title: 'Mango to white plate', instruction: 'Put the mango into the white plate.', condition: 'Unseen fruit' },
  { file: 'avocado_to_yellow_plate', title: 'Avocado to yellow plate', instruction: 'Put the avocado into the yellow plate.', condition: 'Unseen fruit' },
];

const gallery = document.querySelector('#demo-clips');
const demo = document.querySelector('#demo-video');
const overview = document.querySelector('#overview-video');
const filters = [...document.querySelectorAll('[data-filter]')];
const demoTitle = document.querySelector('#demo-title');
const demoInstruction = document.querySelector('#demo-instruction');
const demoCondition = document.querySelector('#demo-condition');
const featuredClip = clips.find(clip => clip.file === 'cup_hanging');
let current = featuredClip;

function mediaPath(clip, extension) {
  return 'assets/demos/' + clip.file + '.' + extension;
}

function selectClip(clip, play = false) {
  if (current !== clip) {
    current = clip;
    demo.pause();
    demo.setAttribute('poster', mediaPath(clip, 'webp'));
    demo.querySelector('source').src = mediaPath(clip, 'mp4');
    demo.querySelector('a').href = mediaPath(clip, 'mp4');
    demo.querySelector('a').textContent = 'Open ' + clip.title.toLowerCase() + ' rollout';
    demo.setAttribute('aria-label', clip.title);
    demoTitle.textContent = clip.title;
    demoInstruction.textContent = '“' + clip.instruction + '”';
    demoCondition.textContent = clip.condition;
    demo.load();
  }
  for (const [option, button] of buttons) {
    button.setAttribute('aria-pressed', String(option === clip));
  }
  if (play) demo.play().catch(() => {});
}

const buttons = new Map();
for (const clip of clips) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'clip';
  button.setAttribute('aria-pressed', String(clip === current));

  const image = new Image(160, 90);
  image.loading = 'lazy';
  image.alt = '';
  image.src = mediaPath(clip, 'webp');

  const title = document.createElement('span');
  title.textContent = clip.title;
  button.append(image, title);
  button.addEventListener('click', () => selectClip(clip, true));
  buttons.set(clip, button);
  gallery.append(button);
}

function showFilter(filter) {
  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
  const visible = clips.filter(clip => (
    filter === 'all' || (filter === 'in-domain') === (clip.condition === 'In-domain')
  ));
  for (const [clip, button] of buttons) button.hidden = !visible.includes(clip);
  if (!visible.includes(current)) selectClip(visible[0]);
}

for (const filter of filters) {
  filter.addEventListener('click', () => showFilter(filter.dataset.filter));
}
document.querySelector('.hero-media').addEventListener('click', () => {
  showFilter('all');
  selectClip(featuredClip);
});

overview.addEventListener('play', () => demo.pause());
demo.addEventListener('play', () => overview.pause());

for (const button of document.querySelectorAll('[data-seek]')) {
  button.addEventListener('click', () => {
    overview.currentTime = Number(button.dataset.seek);
    overview.play().catch(() => {});
  });
}

const figureDialog = document.querySelector('#figure-dialog');
const dialogImage = document.querySelector('#dialog-image');
const closeFigure = document.querySelector('#close-figure');
let figureTrigger;

for (const link of document.querySelectorAll('.zoom')) {
  link.addEventListener('click', event => {
    if (!figureDialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    figureTrigger = link;
    dialogImage.src = link.href;
    dialogImage.alt = link.querySelector('img').alt;
    figureDialog.showModal();
    closeFigure.focus();
  });
}
closeFigure.addEventListener('click', () => figureDialog.close());
figureDialog.addEventListener('click', event => {
  if (event.target === figureDialog) figureDialog.close();
});
figureDialog.addEventListener('close', () => figureTrigger?.focus());

const bibtex = document.querySelector('#bibtex-content').textContent.trim();
const copyBibtex = document.querySelector('#copy-bibtex');
if (bibtex && navigator.clipboard) {
  copyBibtex.disabled = false;
  copyBibtex.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(bibtex);
      copyBibtex.textContent = 'Copied';
    } catch {
      copyBibtex.textContent = 'Copy unavailable';
    }
  });
}
