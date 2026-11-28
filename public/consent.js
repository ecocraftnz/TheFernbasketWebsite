/*
 * The Fern Basket: opt-in Google Analytics for the website (not the app).
 *
 * Nothing from Google loads until the visitor taps Accept. The choice is kept
 * in localStorage under `fb-consent` ("granted" or "denied"), so the notice
 * shows once. Any link with `data-fb-cookie-settings` (the footer's "Cookie
 * settings") opens it again. Declining after accepting stops collection on
 * this page and removes the Analytics cookies.
 *
 * Linked once per page, just before </body>. Google signals and ad features
 * are off. Never add Google's own gtag snippet to a page: this file is the
 * only thing that may load googletagmanager.com.
 */
(function () {
  'use strict';
  var GA_ID = 'G-5GZH965YJ4';
  var KEY = 'fb-consent';
  var loaded = false;
  var notice = null;

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* storage blocked: ask again next visit */ } }

  function gtag() { window.dataLayer.push(arguments); }

  function loadAnalytics() {
    if (loaded) {
      gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', GA_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  // Declined after accepting: stop collecting on this page and remove the
  // _ga cookies, on this host and on the parent domain gtag may have used.
  function stopAnalytics() {
    if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
    var host = location.hostname;
    var domains = ['', host, '.' + host.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0) {
        domains.forEach(function (d) {
          document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  function build() {
    notice = document.createElement('section');
    notice.className = 'fb-cookie';
    notice.setAttribute('role', 'region');
    notice.setAttribute('aria-labelledby', 'fb-cookie-title');
    notice.hidden = true;
    notice.innerHTML =
      '<p class="fb-cookie-title" id="fb-cookie-title" tabindex="-1">Cookies on this website</p>' +
      '<p class="fb-cookie-text">We\'d like to use Google Analytics to count visits and see which pages lead ' +
      'people to the app. It sets cookies. The app itself has no analytics. ' +
      '<a href="/PrivacyPolicy/">Privacy policy</a></p>' +
      '<div class="fb-cookie-actions">' +
      '<button type="button" class="fb-cookie-btn fb-cookie-no" data-fb-consent="denied">No thanks</button>' +
      '<button type="button" class="fb-cookie-btn fb-cookie-yes" data-fb-consent="granted">Accept</button>' +
      '</div>';
    notice.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fb-consent]');
      if (!b) return;
      var choice = b.getAttribute('data-fb-consent');
      write(choice);
      if (choice === 'granted') loadAnalytics(); else stopAnalytics();
      hide();
    });
    document.body.appendChild(notice);
  }

  function show(focus) {
    notice.hidden = false;
    document.documentElement.classList.add('fb-cookie-open');
    if (focus) notice.querySelector('#fb-cookie-title').focus();
  }
  function hide() {
    notice.hidden = true;
    document.documentElement.classList.remove('fb-cookie-open');
  }

  build();
  var choice = read();
  if (choice === 'granted') loadAnalytics();
  else if (choice !== 'denied') show(false);

  document.addEventListener('click', function (e) {
    var link = e.target.closest('[data-fb-cookie-settings]');
    if (!link) return;
    e.preventDefault();
    show(true);
  });
})();
