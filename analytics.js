/* PostHog for microduckplayground.com, cookieless (no cookies, no local storage: no consent banner) and without
   session replay. The only file meant for hand edits: TOKEN is the project's API token (phc_...), HOST where events
   go (https://eu.i.posthog.com, or the managed proxy's subdomain once it is live). */
(function () {
var TOKEN = 'phc_vMdbfUcMPkgc2gcSgBWbmQ2XjZXjCu3VV5tdNjpgMPQp';
var HOST = 'https://pond.microduckplayground.com';
if (!TOKEN) return;
if (location.hostname.replace(/^www\./, '') !== 'microduckplayground.com') return;   // (only the real site, never previews or tests)
try {                                         // (?notrack once turns tracking off in that browser for good; ?track turns it back on)
  if (/[?&]notrack\b/.test(location.search)) localStorage.setItem('mp_notrack', '1');
  if (/[?&]track\b/.test(location.search)) localStorage.removeItem('mp_notrack');
  if (localStorage.getItem('mp_notrack')) return;
} catch (e) {}
!function(t,e){var o,n,p,r;e.__SV||(window.posthog&&window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSurveysLoaded onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey canRenderSurveyAsync identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug getPageViewId captureTraceFeedback captureTraceMetric".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
posthog.init(TOKEN, {api_host: HOST, ui_host: 'https://eu.posthog.com', defaults: '2026-08-30', cookieless_mode: 'always', person_profiles: 'never',
  disable_session_recording: true, capture_heatmaps: true, capture_exceptions: true, capture_performance: {web_vitals: true}});
})();
