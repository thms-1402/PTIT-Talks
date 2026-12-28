/* Dynamic /news/{ID} & /vi/news/{ID} route switcher (zero article data in JS) */
(function () {
  "use strict";

  function extractRouteId() {
    var params = new URLSearchParams(window.location.search);
    var queryId = params.get("id");
    if (queryId && queryId.trim() !== "") {
      return { id: queryId.trim(), mode: "query" };
    }

    var hash = window.location.hash ? window.location.hash.replace(/^#/, "").trim() : "";
    if (hash && hash !== "top") {
      if (hash.indexOf("id=") === 0) {
        hash = hash.slice(3).trim();
      }
      if (hash !== "") {
        return { id: decodeURIComponent(hash), mode: "hash" };
      }
    }

    var pathname = window.location.pathname || "";
    var match = pathname.match(/\/news\/([^/?#]+)\/?$/i);
    if (match && match[1]) {
      var seg = decodeURIComponent(match[1]).trim();
      if (seg !== "" && seg.toLowerCase() !== "index.html" && seg.toLowerCase() !== "news.html") {
        return { id: seg, mode: "path" };
      }
    }

    return { id: "", mode: "query" };
  }

  function isFirstNewsId(rawId) {
    if (!rawId) return false;
    var normalized = rawId.toLowerCase();
    return normalized === "1" || normalized === "ptit-talks-at-a2-auditorium";
  }

  function updateLanguageSwitchLink(routeInfo, lang) {
    var switcher = document.querySelector(".lang-switch");
    if (!switcher || !routeInfo.id) return;

    var baseHref = switcher.getAttribute("href") || "";
    var cleanBase = baseHref.split("?")[0].split("#")[0];
    if (routeInfo.mode === "path") {
      var targetDir = lang === "vi" ? "../../news/" : "../vi/news/";
      switcher.setAttribute("href", targetDir + encodeURIComponent(routeInfo.id));
    } else if (routeInfo.mode === "hash") {
      switcher.setAttribute("href", cleanBase + "#" + encodeURIComponent(routeInfo.id));
    } else {
      switcher.setAttribute("href", cleanBase + "?id=" + encodeURIComponent(routeInfo.id));
    }
  }

  function updateBreadcrumb(sectionEl) {
    var crumbCurrent = document.getElementById("breadcrumb-current");
    if (!crumbCurrent || !sectionEl) return;
    var label = sectionEl.getAttribute("data-breadcrumb");
    if (label) crumbCurrent.textContent = label;
  }

  function renderState() {
    var foundSection = document.getElementById("article-found");
    var notFoundSection = document.getElementById("article-not-found");
    if (!foundSection || !notFoundSection) return;

    var lang = document.documentElement.getAttribute("data-lang") || document.documentElement.lang || "en";
    if (lang !== "vi") lang = "en";

    var routeInfo = extractRouteId();
    updateLanguageSwitchLink(routeInfo, lang);

    if (isFirstNewsId(routeInfo.id)) {
      foundSection.hidden = false;
      notFoundSection.hidden = true;
      updateBreadcrumb(foundSection);
      return;
    }

    foundSection.hidden = true;
    notFoundSection.hidden = false;
    updateBreadcrumb(notFoundSection);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderState);
  } else {
    renderState();
  }

  window.addEventListener("hashchange", renderState);
})();
