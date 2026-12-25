/* ============================================================
   iDoris.ai — light / dark theme
   ------------------------------------------------------------
   Light is the default for everyone, whatever the system setting.
   Dark applies only after the visitor picks it with .theme-btn.

   Load this in <head> WITHOUT defer/async: it sets data-theme on
   <html> before first paint, so a dark-mode visitor sees no flash.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'idoris-theme';
  var root = document.documentElement;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; /* storage blocked */ }
  }

  function apply(theme) {
    var dark = theme === 'dark';
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.querySelectorAll('.theme-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    });
  }

  // On document, so the button works as soon as it is on screen, without waiting for deferred scripts.
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.theme-btn')) return;
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem(KEY, next); } catch (err) { /* storage blocked: this page only */ }
  });

  apply(saved());

  // Back/forward cache restores the page as it was; pick up a choice made on another page.
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && saved()) apply(saved());
  });

  // aria-pressed can only be set once the button exists.
  document.addEventListener('DOMContentLoaded', function () { apply(root.getAttribute('data-theme')); });
})();
