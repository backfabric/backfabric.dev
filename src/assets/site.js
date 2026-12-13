for (const template of document.querySelectorAll('.prose pre')) {
  if (!navigator.clipboard?.writeText) break;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'copy';
  copy.textContent = 'Copy template';
  copy.setAttribute('aria-live', 'polite');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(template.textContent);
      copy.textContent = 'Copied';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(template);
      copy.textContent = 'Selected — copy manually';
    }
  });
  copy.addEventListener('blur', () => { copy.textContent = 'Copy template'; });
  template.after(copy);
}
