for (const image of document.querySelectorAll('[data-club-photo]')) {
  const unavailable = () => image.classList.add('photo-unavailable');
  image.addEventListener('error', unavailable, { once: true });
  if (image.complete && !image.naturalWidth) unavailable();
}

const mapPicker = document.querySelector('.map-picker');
if (mapPicker) {
  const mapSelect = mapPicker.querySelector('select');
  const mapFrame = document.querySelector('.hall-map');
  mapPicker.hidden = false;
  mapSelect.addEventListener('change', () => { mapFrame.src = mapSelect.value; });
}

for (const carousel of document.querySelectorAll('.photo-carousel')) {
  const gallery = carousel.querySelector('.gallery');
  const controls = carousel.querySelector('.carousel-controls');
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const button = event.target.closest('[data-slide]');
    if (button) gallery.scrollBy({ left: gallery.clientWidth * Number(button.dataset.slide) });
  });
}
