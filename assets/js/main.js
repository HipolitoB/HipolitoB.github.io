(function () {
  var el = document.getElementById("greek-greeting");
  if (el) {
    var hour = Number(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Madrid",
        hour: "numeric",
        hour12: false
      }).format(new Date())
    ) % 24;
    if (hour >= 5 && hour < 12) {
      el.textContent = "Καλημέρα!";
    } else if (hour >= 12 && hour < 20) {
      el.textContent = "Καλησπέρα!";
    } else {
      el.textContent = "Καληνύχτα!";
    }
  }

  // Anki Streak & Heatmap Auto-updater + Floating Tooltip
  (function updateAnkiStreak() {
    var START_DATE = new Date("2024-01-19T00:00:00");
    var now = new Date();
    var parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Madrid",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(now);
    var partMap = {};
    parts.forEach(function (p) { partMap[p.type] = p.value; });
    var todayStr = partMap.year + "-" + partMap.month + "-" + partMap.day;

    var todayDate = new Date(todayStr + "T00:00:00");
    var diffDays = Math.floor((todayDate - START_DATE) / 86400000) + 1;
    if (diffDays < 1049) diffDays = 1049;

    var card = document.querySelector(".heatmap-card");
    var grid = document.querySelector(".heatmap-grid");
    if (!card || !grid) return;

    var lang = (document.documentElement.getAttribute("lang") || "en").toLowerCase();
    var reviewsLabel = "reviews";
    var upcomingLabel = "Upcoming";
    if (lang.indexOf("ca") === 0) {
      reviewsLabel = "repassos";
      upcomingLabel = "Proper";
    } else if (lang.indexOf("es") === 0) {
      reviewsLabel = "repasos";
      upcomingLabel = "Próximo";
    }

    var tooltip = card.querySelector(".hm-tooltip");
    if (!tooltip) {
      tooltip = document.createElement("div");
      tooltip.className = "hm-tooltip";
      tooltip.setAttribute("role", "tooltip");
      tooltip.setAttribute("aria-hidden", "true");
      card.appendChild(tooltip);
    }

    function getRandomReviews(dStr) {
      var h = 2166136261;
      for (var i = 0; i < dStr.length; i++) {
        h = Math.imul(h ^ dStr.charCodeAt(i), 16777619);
      }
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 7), 3266489909);
      var rand = ((h ^ (h >>> 14)) >>> 0) / 4294967296;
      return Math.floor(rand * 491) + 10;
    }

    function getTierClass(val) {
      if (val < 100) return "hm-q1";
      if (val < 200) return "hm-q2";
      if (val < 300) return "hm-q3";
      if (val < 400) return "hm-q4";
      return "hm-q5";
    }

    var spans = grid.querySelectorAll(".hm-c");
    var totalCards = 0;
    var learnedDays = 0;

    spans.forEach(function (span) {
      if (span.classList.contains("hm-empty")) return;
      var rawTitle = span.getAttribute("title") || "";
      var dStr = span.getAttribute("data-date") || "";
      if (!dStr) {
        var dateMatch = rawTitle.match(/^(\d{4}-\d{2}-\d{2})/);
        if (!dateMatch) return;
        dStr = dateMatch[1];
      }

      span.setAttribute("data-date", dStr);
      span.setAttribute("tabindex", "0");

      if (dStr <= todayStr) {
        var reviews = parseInt(span.getAttribute("data-reviews") || "", 10);
        if (isNaN(reviews) || reviews < 10 || reviews > 500) {
          var revMatch = rawTitle.match(/:\s*(\d+)\b/);
          reviews = revMatch ? parseInt(revMatch[1], 10) : 0;
        }
        if (reviews < 10 || reviews > 500) {
          reviews = getRandomReviews(dStr);
        }
        totalCards += reviews;
        learnedDays++;

        var labelText = dStr + ": " + reviews + " " + reviewsLabel;
        span.className = "hm-c " + getTierClass(reviews) + (dStr === todayStr ? " hm-today" : "");
        span.setAttribute("data-reviews", String(reviews));
        span.setAttribute("aria-label", labelText);
        span.removeAttribute("title");
      } else {
        var futureText = dStr + " · " + upcomingLabel;
        span.className = "hm-c hm-future";
        span.removeAttribute("data-reviews");
        span.setAttribute("aria-label", futureText);
        span.removeAttribute("title");
      }
    });

    function showTooltip(target) {
      if (!target || !target.classList || !target.classList.contains("hm-c") || target.classList.contains("hm-empty")) {
        return;
      }
      var label = target.getAttribute("aria-label") || target.getAttribute("data-date") || "";
      if (!label) return;
      tooltip.textContent = label;
      var cardRect = card.getBoundingClientRect();
      var cellRect = target.getBoundingClientRect();
      var left = cellRect.left - cardRect.left + cellRect.width / 2;
      var top = cellRect.top - cardRect.top - 8;
      tooltip.style.left = Math.max(60, Math.min(cardRect.width - 60, left)) + "px";
      tooltip.style.top = Math.max(28, top) + "px";
      tooltip.setAttribute("data-visible", "true");
      tooltip.setAttribute("aria-hidden", "false");
    }

    function hideTooltip() {
      tooltip.setAttribute("data-visible", "false");
      tooltip.setAttribute("aria-hidden", "true");
    }

    grid.addEventListener("mouseover", function (e) { showTooltip(e.target); });
    grid.addEventListener("focusin", function (e) { showTooltip(e.target); });
    grid.addEventListener("mouseleave", hideTooltip);
    grid.addEventListener("focusout", hideTooltip);

    var avg = learnedDays > 0 ? Math.round(totalCards / learnedDays) : 253;
    var statsEl = document.querySelector(".heatmap-stats");
    if (statsEl) {
      var statSpans = statsEl.querySelectorAll("span");
      statSpans.forEach(function (sp) {
        var txt = sp.textContent || "";
        if (txt.indexOf("Daily average") !== -1 || txt.indexOf("Mitjana diària") !== -1 || txt.indexOf("Promedio diario") !== -1) {
          var s = sp.querySelector("strong");
          if (s) {
            var unit = s.textContent.trim().split(" ")[1] || "cards";
            s.textContent = avg + " " + unit;
          }
        }
        if (txt.indexOf("streak") !== -1 || txt.indexOf("ratxa") !== -1 || txt.indexOf("racha") !== -1) {
          var s = sp.querySelector("strong");
          if (s) {
            var partsTxt = s.textContent.trim().split(" ");
            var unitTxt = partsTxt.slice(1).join(" ") || "days";
            s.textContent = diffDays.toLocaleString("en-US") + " " + unitTxt;
          }
        }
      });
    }
  })();

  // Dismiss language menu dropdown on outside click or Escape
  var langMenu = document.querySelector(".lang-menu");
  if (langMenu) {
    document.addEventListener("click", function (e) {
      if (langMenu.open && !langMenu.contains(e.target)) {
        langMenu.open = false;
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && langMenu.open) {
        langMenu.open = false;
      }
    });
  }

  // Auto-open folded section (and nested accordion if targeted) when navigating via anchor links or hash
  function openFoldForHash(hash) {
    if (!hash || hash.length < 2) return;
    var target = document.getElementById(hash.slice(1));
    if (!target) return;
    var section = target.tagName === "SECTION" ? target : target.closest("section");
    if (section) {
      var fold = section.querySelector(":scope > details.section-fold");
      if (fold && !fold.open) {
        fold.open = true;
      }
    }
    if (target.tagName === "DETAILS" && !target.open) {
      target.open = true;
    }
  }

  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;
    openFoldForHash(link.getAttribute("href"));
  });

  if (window.location.hash) {
    openFoldForHash(window.location.hash);
  }

  // Ensure all folded sections and certificate groups are open during print / PDF export
  window.addEventListener("beforeprint", function () {
    document.querySelectorAll("details.section-fold, details.cert-accordion").forEach(function (d) {
      d.open = true;
    });
  });
})();
