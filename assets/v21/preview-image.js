// Reuse the displayed image so replacing a QR code or poster needs no second URL.
document.addEventListener('click', event => {
  const trigger = event.target.closest('button[data-preview]');
  if (!trigger) return;
  const img = trigger.querySelector('img') || document.getElementById(trigger.dataset.preview);
  if (!img) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'image-preview';
  dialog.setAttribute('aria-label', img.alt);
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '关闭 ×';
  close.autofocus = true;
  const copy = new Image();
  copy.src = img.currentSrc || img.src;
  copy.alt = img.alt;
  dialog.append(close, copy);
  document.body.append(dialog);
  dialog.addEventListener('click', e => {
    if (e.target === close || e.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    dialog.remove();
    trigger.focus({preventScroll:true});
  }, {once:true});
  dialog.showModal();
});
