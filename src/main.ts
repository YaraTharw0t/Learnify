import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Dynamic Dark Mode CSS Injector (Final Force Fix)
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = `
    .dark-mode i, .dark-mode .bi, .dark-mode .material-icons { color: #f8fafc !important; }
    .dark-mode button:not(.btn-submit) { color: #f8fafc !important; }
    .dark-mode .badge, .dark-mode .status-pill { background-color: #1e293b !important; color: #f8fafc !important; border: 1px solid rgba(255,255,255,0.1) !important; }
    .dark-mode .badge span, .dark-mode .badge p { color: #f8fafc !important; }
    .dark-mode input::placeholder, .dark-mode textarea::placeholder { color: #94a3b8 !important; }
    .dark-mode .modal-container, .dark-mode .card { border: 1px solid rgba(255,255,255,0.1) !important; }
    .dark-mode .btn-close, .dark-mode i.bi-x-lg { color: #f8fafc !important; opacity: 1 !important; }
  `;
  document.head.appendChild(style);
}

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
