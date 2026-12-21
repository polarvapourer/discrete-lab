// Navigation initialization module
// Sets up navigation interactions across all pages

const guideBtn = document.getElementById('guide');

if (guideBtn) {
  // On index.html (Workspace page), app.js handles the click and shows study guide in main area
  // On other pages, navigate to index.html to show the study guide
  if (!document.querySelector('#app')) {
    // Not on Workspace page (which has #app), so navigate to index.html
    guideBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = './';
    });
  }
}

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