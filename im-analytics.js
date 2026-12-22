/* Innovative Masterminds: consent-first, public-page traffic measurement. */
(function () {
  "use strict";
  var ID = "G-4TK0R07YN8";
  var KEY = "innovative_masterminds_analytics_consent_v1";
  var base = "/innovative_masterminds/";
  var allowed = ["", "index.html", "commercials.html", "reviews.html", "gallery.html", "services.html", "tuition.html"];
  if (!location.pathname.startsWith(base) || !allowed.includes(location.pathname.slice(base.length))) return;
  var initialized = false;
  var panel;
  var choice = null;
  try { choice = localStorage.getItem(KEY); } catch (_) {}
  function sanitizedLocation() {
    var url = new URL(location.origin + location.pathname);
    var incoming = new URLSearchParams(location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_id"].forEach(function (key) {
      var val = incoming.get(key);
      if (val && /^[a-zA-Z0-9_-]{1,80}$/.test(val)) url.searchParams.set(key, val);
    });
    return url.href;
  }
  function sanitizedReferrer() {
    try { return document.referrer ? new URL(document.referrer).origin + "/" : ""; }
    catch (_) { return ""; }
  }
  function track() {
    if (initialized) return;
    initialized = true;
    window["ga-disable-" + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {analytics_storage:"granted", ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied"});
    window.gtag("js", new Date());
    window.gtag("config", ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_path: base,
      page_location: sanitizedLocation(),
      page_referrer: sanitizedReferrer(),
      page_title: document.title
    });
    window.gtag("event", "page_view", {page_location: sanitizedLocation(), page_referrer: sanitizedReferrer(), page_title: document.title});
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
  }
  function save(value) {
    choice = value;
    try { localStorage.setItem(KEY, value); } catch (_) {}
    if (value === "allow") {
      if (initialized && window.gtag) {
        window["ga-disable-" + ID] = false;
        window.gtag("consent", "update", {analytics_storage:"granted"});
      } else track();
    } else {
      window["ga-disable-" + ID] = true;
      if (initialized && window.gtag) window.gtag("consent", "update", {analytics_storage:"denied"});
      ["_ga", "_ga_" + ID.slice(2)].forEach(function (name) {
        document.cookie = name + "=; Max-Age=0; Path=" + base + "; SameSite=Lax";
      });
    }
    panel.hidden = true;
  }
  function mount() {
    var styles = document.createElement("style");
    styles.textContent = "#im-analytics-banner[hidden]{display:none!important}#im-analytics-banner{position:fixed;z-index:20000;bottom:12px;left:12px;right:12px;max-width:640px;margin:auto;padding:16px;border-radius:16px;border:1px solid #526b83;background:#14263a;color:#f7fafc;box-shadow:0 6px 32px #0009;font:14px/1.5 system-ui,sans-serif}#im-analytics-banner p{margin:0 0 10px}#im-analytics-banner .im-analytics-actions{display:flex;gap:8px;flex-wrap:wrap}#im-analytics-banner button,#im-analytics-settings{font:inherit;cursor:pointer;padding:8px 12px;border-radius:8px;border:1px solid #90a3b5;background:#14263a;color:#f7fafc}#im-analytics-banner button:hover,#im-analytics-settings:hover{outline:2px solid #b5c9db}#im-analytics-banner a{color:#cce7ff}#im-analytics-settings{margin:8px 0}";
    document.head.appendChild(styles);
    panel = document.createElement("aside");
    panel.id = "im-analytics-banner";
    panel.setAttribute("aria-label", "Optional website analytics");
    panel.hidden = choice === "allow" || choice === "decline";
    panel.innerHTML = '<p><strong>Optional website analytics</strong></p><p>If you are 18 or older, you may allow Google Analytics to help us understand public website visits and traffic sources. Analytics cookies are optional. We do not track student assessments, account pages or form contents. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google privacy information</a>.</p><div class="im-analytics-actions"><button type="button" id="im-analytics-allow">Allow analytics (18+)</button><button type="button" id="im-analytics-decline">Decline</button></div>';
    document.body.appendChild(panel);
    panel.querySelector("#im-analytics-allow").addEventListener("click", function () {save("allow");});
    panel.querySelector("#im-analytics-decline").addEventListener("click", function () {save("decline");});
    var settings = document.createElement("button");
    settings.id = "im-analytics-settings";
    settings.type = "button";
    settings.textContent = "Analytics preferences";
    settings.addEventListener("click", function () {panel.hidden = false; panel.querySelector("button").focus();});
    (document.querySelector("footer") || document.body).appendChild(settings);
    if (choice === "allow") track();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, {once:true});
  else mount();
})();
