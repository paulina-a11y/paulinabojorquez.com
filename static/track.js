// Analytics: PostHog (US cloud) without cookies or local storage (persistence: 'memory'),
// so no consent banner is needed. Only page views and the named events below are sent;
// nothing personal (no form text, no nickname). Visitors with Do Not Track on are skipped.
!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

(function () {
  // only the real site reports; local builds and Netlify previews stay quiet
  const live = location.hostname === 'paulinabojorquez.com';
  if (live) {
    window.posthog.init('phc_ozTAznxwFyxxWdZCWedNKRuXxYVjqcRVvq7K3CSowQWY', {
      api_host: 'https://us.i.posthog.com',
      persistence: 'memory',
      person_profiles: 'identified_only',
      autocapture: false,
      capture_pageview: true,
      capture_pageleave: true,
      disable_session_recording: true,
      disable_surveys: true,
      respect_dnt: true
    });
  }

  window.track = function (name, props) {
    if (!live) return;
    try { window.posthog.capture(name, Object.assign({ site_lang: document.documentElement.lang }, props || {})); } catch (e) { /* never break the page */ }
  };

  // clicks worth knowing about, caught in one place
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    const win = a.closest('.window');
    const from = win ? win.id : (a.closest('header') ? 'header' : a.closest('footer') ? 'footer' : 'desktop');
    // mailto first: the "email my CV" link ends in .pdf too
    if (href.startsWith('mailto:?')) window.track('cv_share_email', { from });
    else if (/\.pdf$/.test(href)) window.track(a.hasAttribute('download') ? 'cv_download' : 'cv_open', { from });
    else if (href.startsWith('mailto:')) window.track('contact_email', { from });
    else if (href.includes('calendar.app.google')) window.track('booking_link', { from });
    else if (href.includes('linkedin.com/in/')) window.track('outbound', { to: 'linkedin', from });
    else if (href.includes('github.com/')) window.track('outbound', { to: 'github', from });
    else if (a.closest('#portfolio')) window.track('portfolio_click', { to: a.hostname + (a.pathname === '/' ? '' : a.pathname), part: a.classList.contains('shot') ? 'screenshot' : a.classList.contains('essay') ? 'essay' : 'title' });
    else if (a.closest('#writing')) window.track('post_click', { title: a.textContent.trim().slice(0, 120) });
    else if (a.closest('.lang') || a.hasAttribute('hreflang')) window.track('lang_switch', { to: a.getAttribute('hreflang') || href, from });
  }, true);
})();
