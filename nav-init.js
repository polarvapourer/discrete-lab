// Setup modal interactions for pages that use modals
const closeBtn = document.getElementById('close');
const modal = document.getElementById('modal');

if (closeBtn && modal) {
  closeBtn.addEventListener('click', () => {
    modal.close();
  });
}

if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.close();
    }
  });
}