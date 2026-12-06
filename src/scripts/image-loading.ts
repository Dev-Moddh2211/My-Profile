export function initImageLoading(): void {
  document.querySelectorAll<HTMLImageElement>('img[data-fade-image]').forEach((image) => {
    const reveal = () => image.classList.add('is-loaded');
    if (image.complete && image.naturalWidth > 0) reveal();
    else {
      image.addEventListener('load', reveal, { once: true });
      image.addEventListener('error', reveal, { once: true });
    }
  });
}
