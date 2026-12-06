for (const image of document.querySelectorAll('[data-club-photo]')) {
  const unavailable = () => image.classList.add('photo-unavailable');
  image.addEventListener('error', unavailable, { once: true });
  if (image.complete && !image.naturalWidth) unavailable();
}
