// Meta Pixel + Conversions API for dmhq.net.
// Every event fires twice: once from the browser Pixel, once server-side through the
// dmhq-capi Cloudflare Worker. Both carry the same event ID so Meta counts it once.
// Usage: <script src="/js/meta.js" defer></script>                          (PageView)
//        <script src="/js/meta.js" data-events="Lead" defer></script>       (PageView + Lead)
(function () {
  var PIXEL_ID = "1298906608575037";
  var CAPI_ENDPOINT = "https://dmhq-capi.fabian-e81.workers.dev";

  var script = document.currentScript;
  var extra = ((script && script.getAttribute("data-events")) || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);

  // Standard Meta Pixel base code
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", PIXEL_ID);

  function cookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : undefined;
  }

  // _fbc: use the cookie, or build it from ?fbclid= on an ad click landing
  function fbc() {
    var c = cookie("_fbc");
    if (c) return c;
    var id = new URLSearchParams(location.search).get("fbclid");
    return id ? "fb.1." + Date.now() + "." + id : undefined;
  }

  function eventId(name) {
    var rand = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2);
    return name.toLowerCase() + "-" + rand;
  }

  function track(name) {
    var id = eventId(name);
    fbq("track", name, {}, { eventID: id });
    // Give the Pixel a moment to set _fbp before reading it for the server event
    setTimeout(function () {
      var body = JSON.stringify({
        event_name: name,
        event_id: id,
        event_time: Math.floor(Date.now() / 1000),
        event_source_url: location.href,
        action_source: "website",
        user_data: { fbp: cookie("_fbp"), fbc: fbc() }
      });
      try {
        fetch(CAPI_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true, mode: "cors" });
      } catch (e) {}
    }, 800);
  }

  track("PageView");
  extra.forEach(track);
})();
