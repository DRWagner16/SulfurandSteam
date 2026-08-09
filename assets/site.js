/* ==========================================================================
   Plant Visit Primers — shared behaviour
   Loaded on every page. Each widget only initialises if its markup is present.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------ *
   * 1. Contents: open on desktop, collapsed on small screens
   * ------------------------------------------------------------------ */
  var toc = document.getElementById("toc");
  if (toc) {
    var mq = window.matchMedia("(max-width: 1000px)");
    var syncToc = function () { toc.open = !mq.matches; };
    syncToc();
    if (mq.addEventListener) mq.addEventListener("change", syncToc);
    else if (mq.addListener) mq.addListener(syncToc);
  }

  /* ------------------------------------------------------------------ *
   * 2. Reading progress + contents scroll-spy
   * ------------------------------------------------------------------ */
  var bar = document.getElementById("progress");
  var links = toc ? Array.prototype.slice.call(toc.querySelectorAll("a")) : [];
  var secs = links.map(function (a) {
    return document.querySelector(a.getAttribute("href"));
  });

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
    }
    if (!links.length) return;
    var active = 0;
    for (var i = 0; i < secs.length; i++) {
      if (secs[i] && secs[i].getBoundingClientRect().top <= 120) active = i;
    }
    links.forEach(function (a, i) { a.classList.toggle("on", i === active); });
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(function () { onScroll(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------ *
   * 3. Helpers
   * ------------------------------------------------------------------ */
  var SVGNS = "http://www.w3.org/2000/svg";
  function mk(tag, attrs, text) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function fmt(n) { return n.toLocaleString("en-US"); }
  function css(name) {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(name).trim() || "#888";
  }

  /* ------------------------------------------------------------------ *
   * 4. Steam primer — saturated steam table instrument
   * ------------------------------------------------------------------ */
  var steamKeys = document.getElementById("keys-steam");
  if (steamKeys) {
    var STEAM = [
      { p: 1,   t: 99.6,  hf: 417,  hfg: 2258, hg: 2675, vg: "1.694"  },
      { p: 2,   t: 120.2, hf: 505,  hfg: 2202, hg: 2707, vg: "0.885"  },
      { p: 5,   t: 151.8, hf: 640,  hfg: 2109, hg: 2749, vg: "0.375"  },
      { p: 10,  t: 179.9, hf: 763,  hfg: 2015, hg: 2778, vg: "0.194"  },
      { p: 20,  t: 212.4, hf: 909,  hfg: 1890, hg: 2799, vg: "0.0996" },
      { p: 40,  t: 250.4, hf: 1087, hfg: 1714, hg: 2801, vg: "0.0498" },
      { p: 60,  t: 275.6, hf: 1214, hfg: 1571, hg: 2785, vg: "0.0324" },
      { p: 100, t: 311.0, hf: 1408, hfg: 1317, hg: 2725, vg: "0.0180" }
    ];

    var tb = document.getElementById("tbody-steam");
    if (tb) {
      STEAM.forEach(function (r) {
        var tr = document.createElement("tr");
        tr.innerHTML =
          '<td class="num">' + r.p + '</td>' +
          '<td class="num">' + r.t.toFixed(1) + '</td>' +
          '<td class="num">' + fmt(r.hf) + '</td>' +
          '<td class="num">' + fmt(r.hfg) + '</td>' +
          '<td class="num">' + fmt(r.hg) + '</td>' +
          '<td class="num">' + r.vg + '</td>';
        tb.appendChild(tr);
      });
    }

    var sEl = {
      t:   document.getElementById("v-t"),
      hf:  document.getElementById("v-hf"),
      hfg: document.getElementById("v-hfg"),
      vg:  document.getElementById("v-vg"),
      ss:  document.getElementById("seg-s"),
      sl:  document.getElementById("seg-l"),
      vd:  document.getElementById("verdict-steam")
    };

    var showSteam = function (i) {
      var r = STEAM[i];
      var pct = Math.round((r.hf / r.hg) * 100);
      sEl.t.textContent   = r.t.toFixed(1);
      sEl.hf.textContent  = fmt(r.hf);
      sEl.hfg.textContent = fmt(r.hfg);
      sEl.vg.textContent  = r.vg;
      sEl.ss.style.width  = pct + "%";
      sEl.sl.style.width  = (100 - pct) + "%";
      sEl.ss.textContent  = pct + "%";
      sEl.sl.textContent  = (100 - pct) + "%";
      sEl.vd.innerHTML =
        "At <b>" + r.p + " bar a</b>, condensate leaving your exchanger still holds <b>" +
        pct + "%</b> of the steam\u2019s energy. Throw it away and you throw that away too.";
      Array.prototype.forEach.call(steamKeys.children, function (b, j) {
        b.setAttribute("aria-pressed", j === i ? "true" : "false");
      });
    };

    STEAM.forEach(function (r, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = r.p;
      b.addEventListener("click", function () { showSteam(i); });
      steamKeys.appendChild(b);
    });
    showSteam(3);
  }

  /* ------------------------------------------------------------------ *
   * 5. Sulfuric acid primer — converter instrument
   * ------------------------------------------------------------------ */
  var convKeys = document.getElementById("keys-converter");
  if (convKeys) {
    var PX0 = 52, PX1 = 596, PY0 = 42, PY1 = 306;
    var T0 = 380, T1 = 680;
    var fx = function (t) { return PX0 + ((t - T0) / (T1 - T0)) * (PX1 - PX0); };
    var fy = function (c) { return PY1 - (c / 100) * (PY1 - PY0); };

    var A1 = css("--a1"), A2 = css("--a2");

    var EQ = [[380,99.6],[400,99.2],[420,98.8],[440,98.1],[460,97.0],[480,95.5],
              [500,93.5],[520,90.5],[540,87.0],[560,82.5],[580,77.5],[600,72.0],
              [620,66.0],[640,59.5],[660,53.0],[680,47.0]];

    var STAGES = [
      { name: "Bed 1", cool: null, bed: [420, 0, 600, 69],
        tin: 420, tout: 600, x: 69,
        note: "The gas enters at <b>420 °C</b> with nothing converted. Reaction heat drives it to <b>600 °C</b>, and the operating line runs straight into the equilibrium curve at <b>69%</b>. No amount of extra catalyst helps from here — the thermodynamics have closed the door." },
      { name: "Bed 2", cool: [600, 69, 440, 69], bed: [440, 69, 510, 91.5],
        tin: 440, tout: 510, x: 91.5,
        note: "Cooling to <b>440 °C</b> moves you left at constant conversion, well clear of the equilibrium line, and the climb restarts. Bed 2 adds <b>22 points</b> — but note the temperature rise is smaller, because there is less SO₂ left to react." },
      { name: "Bed 3", cool: [510, 91.5, 435, 91.5], bed: [435, 91.5, 455, 96.5],
        tin: 435, tout: 455, x: 96.5,
        note: "Bed 3 adds only <b>5 points</b> and barely warms the gas. Each bed buys less than the one before it, which is why plants stop at four — a fifth bed cannot pay for itself." },
      { name: "Interpass absorber", cool: [455, 96.5, 415, 96.5], bed: null,
        tin: 455, tout: 80, x: 96.5,
        note: "Here is the trick. The gas goes to an absorber and the <b>SO₃ is stripped out</b>. Removing the product resets the equilibrium — the curve effectively lifts, and the remaining SO₂ can convert as if it were starting fresh. Nothing is converted in this step; it is pure Le Chatelier." },
      { name: "Bed 4", cool: null, bed: [415, 96.5, 428, 99.75],
        tin: 415, tout: 428, x: 99.75,
        note: "Reheated to <b>415 °C</b> and passed over caesium-promoted catalyst, the remainder converts to <b>99.7%+</b> overall — above the equilibrium limit that stopped bed 3, because the goalposts moved. This is what double absorption buys you." }
    ];

    var gGrid  = document.getElementById("g-grid"),
        gEq    = document.getElementById("g-eq"),
        gPath  = document.getElementById("g-path"),
        gMarks = document.getElementById("g-marks");

    /* static axes, gridlines and equilibrium curve */
    [0, 25, 50, 75, 100].forEach(function (c) {
      gGrid.appendChild(mk("line", {
        x1: PX0, y1: fy(c), x2: PX1, y2: fy(c),
        stroke: c === 0 ? "#5C564D" : "#332E28", "stroke-width": 1 }));
      gGrid.appendChild(mk("text", {
        x: PX0 - 10, y: fy(c) + 4, fill: "#847E74",
        "font-family": "IBM Plex Mono, monospace", "font-size": 11,
        "text-anchor": "end" }, c + "%"));
    });
    gGrid.appendChild(mk("line", {
      x1: PX0, y1: PY0, x2: PX0, y2: PY1, stroke: "#5C564D", "stroke-width": 1 }));
    [400, 450, 500, 550, 600, 650].forEach(function (t) {
      gGrid.appendChild(mk("text", {
        x: fx(t), y: PY1 + 22, fill: "#847E74",
        "font-family": "IBM Plex Mono, monospace", "font-size": 11,
        "text-anchor": "middle" }, t));
    });
    gGrid.appendChild(mk("text", {
      x: (PX0 + PX1) / 2, y: PY1 + 42, fill: "#ADA79D",
      "font-family": "IBM Plex Mono, monospace", "font-size": 11,
      "text-anchor": "middle" }, "Gas temperature, °C"));
    gGrid.appendChild(mk("text", {
      x: PX0 - 10, y: PY0 - 18, fill: "#ADA79D",
      "font-family": "IBM Plex Mono, monospace", "font-size": 11 }, "SO₂ converted"));

    gEq.appendChild(mk("polyline", {
      points: EQ.map(function (p) { return fx(p[0]) + "," + fy(p[1]); }).join(" "),
      fill: "none", stroke: "#847E74", "stroke-width": 2,
      "stroke-dasharray": "6 5", "stroke-linejoin": "round" }));
    gEq.appendChild(mk("text", {
      x: fx(608), y: fy(72) - 12, fill: "#ADA79D",
      "font-family": "IBM Plex Mono, monospace", "font-size": 11 }, "Equilibrium limit"));

    var cEl = {
      inT:  document.getElementById("v-in"),
      outT: document.getElementById("v-out"),
      x:    document.getElementById("v-x"),
      rem:  document.getElementById("v-rem"),
      vd:   document.getElementById("verdict-converter")
    };

    var drawConverter = function (upto) {
      gPath.textContent = "";
      gMarks.textContent = "";

      for (var i = 0; i <= upto; i++) {
        var st = STAGES[i], cur = (i === upto);

        if (st.cool) {
          gPath.appendChild(mk("line", {
            x1: fx(st.cool[0]), y1: fy(st.cool[1]),
            x2: fx(st.cool[2]), y2: fy(st.cool[3]),
            stroke: cur ? A2 : "#6C665C",
            "stroke-width": cur ? 2.4 : 1.6,
            "stroke-dasharray": "5 4", "stroke-linecap": "round" }));
        }

        if (st.bed) {
          gPath.appendChild(mk("line", {
            x1: fx(st.bed[0]), y1: fy(st.bed[1]),
            x2: fx(st.bed[2]), y2: fy(st.bed[3]),
            stroke: cur ? A1 : "#77503F",
            "stroke-width": cur ? 4 : 2.6, "stroke-linecap": "round" }));

          var mx = (st.bed[0] + st.bed[2]) / 2,
              my = (st.bed[1] + st.bed[3]) / 2,
              ox = (i === 4 ? -30 : 20),
              oy = (i === 4 ?  20 : 16);
          gMarks.appendChild(mk("circle", {
            cx: fx(mx) + ox, cy: fy(my) + oy, r: 11,
            fill: cur ? A1 : "#3A342E" }));
          gMarks.appendChild(mk("text", {
            x: fx(mx) + ox, y: fy(my) + oy + 4,
            fill: cur ? "#fff" : "#ADA79D",
            "font-family": "IBM Plex Mono, monospace", "font-size": 11,
            "font-weight": 600, "text-anchor": "middle" }, i === 4 ? 4 : i + 1));
        }

        if (i === 3 && cur) {
          gMarks.appendChild(mk("text", {
            x: 60, y: fy(80), fill: A2,
            "font-family": "IBM Plex Mono, monospace", "font-size": 11,
            "font-weight": 600 }, "SO₃ removed here"));
          gMarks.appendChild(mk("line", {
            x1: 152, y1: fy(82), x2: fx(430), y2: fy(95),
            stroke: A2, "stroke-width": 1 }));
        }
      }

      var s = STAGES[upto];
      cEl.inT.textContent  = s.tin;
      cEl.outT.textContent = s.tout;
      cEl.x.textContent    = s.x;
      cEl.rem.textContent  = Math.round((100 - s.x) * 100) / 100;
      cEl.vd.innerHTML     = "<b>" + s.name + ".</b> " + s.note;
      Array.prototype.forEach.call(convKeys.children, function (b, j) {
        b.setAttribute("aria-pressed", j === upto ? "true" : "false");
      });
    };

    STAGES.forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = s.name;
      b.addEventListener("click", function () { drawConverter(i); });
      convKeys.appendChild(b);
    });
    drawConverter(0);
  }

  /* ------------------------------------------------------------------ *
   * 6. Optimization report — cycle stage explorer
   * ------------------------------------------------------------------ */
  var cycleKeys = document.getElementById("keys-cycle");
  if (cycleKeys) {
    var CYCLE = [
      { name: "1. Generation",
        note: "Treated water is heated in a boiler to produce high-pressure steam. This stage includes the ancillaries that decide whether the rest of the system survives: feedwater treatment to remove scale-forming hardness, and a deaerator to strip corrosive oxygen and carbon dioxide." },
      { name: "2. Distribution",
        note: "Steam is transported through insulated pipework to the points of use, via headers, valves and fittings that control flow and pressure. The job here is to deliver steam of the right quality with minimal loss — which means insulation, correct sizing, and draining condensate as fast as it forms." },
      { name: "3. Utilization",
        note: "At the point of use, steam gives up its latent heat: indirectly through a heat exchanger surface, mechanically through a turbine, or by direct injection. Matching steam pressure to what the process actually needs is where most avoidable waste is designed in." },
      { name: "4. Recovery",
        note: "Having released its latent heat, the steam has become hot condensate. Traps remove it, and a return system carries it back to the boiler — conserving its remaining heat, its treated water, and the chemicals dissolved in it. This is the stage most often neglected." }
    ];
    var cycleVerdict = document.getElementById("verdict-cycle");

    var showCycle = function (i) {
      cycleVerdict.innerHTML = "<b>" + CYCLE[i].name + ".</b> " + CYCLE[i].note;
      Array.prototype.forEach.call(cycleKeys.children, function (b, j) {
        b.setAttribute("aria-pressed", j === i ? "true" : "false");
      });
    };

    CYCLE.forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = s.name;
      b.addEventListener("click", function () { showCycle(i); });
      cycleKeys.appendChild(b);
    });
    showCycle(0);
  }

  /* ------------------------------------------------------------------ *
   * 7. Optimization report — solutions explorer
   * ------------------------------------------------------------------ */
  var solGrid = document.getElementById("solutions-grid");
  if (solGrid) {
    var SOLUTIONS = [
      { cat: "Boiler", title: "Boiler tune-ups", impact: "2–5% fuel saving",
        desc: "Systematically adjust the air–fuel ratio to optimise combustion. Among the most cost-effective measures available." },
      { cat: "Boiler", title: "Install economizer", impact: "High",
        desc: "Recover waste heat from flue gases to preheat boiler feedwater. Roughly 1% efficiency gain per 20&nbsp;°C drop in stack temperature." },
      { cat: "Boiler", title: "Manage blowdown", impact: "High if blowdown >5%",
        desc: "Automatic conductivity control plus heat recovery minimises the energy and water lost through necessary blowdown." },
      { cat: "Distribution", title: "Comprehensive insulation", impact: "Very high",
        desc: "Insulate bare pipe, valves and fittings. Removable jackets keep serviceable components covered after maintenance." },
      { cat: "Distribution", title: "Proactive leak repair", impact: "3–5% gain",
        desc: "Regular ultrasonic detection and repair. Individually trivial leaks are a serious drain in aggregate." },
      { cat: "Distribution", title: "Optimise steam pressure", impact: "Medium",
        desc: "Run at the lowest pressure the process allows, and consider a back-pressure turbine in place of a PRV to recover the letdown as work." },
      { cat: "Traps", title: "Advanced trap management", impact: "10–15% gain",
        desc: "Regular surveying, testing and prompt repair. The single highest-return maintenance programme in most steam plants." },
      { cat: "Traps", title: "IoT trap monitoring", impact: "Very high",
        desc: "Wireless sensors give continuous monitoring and immediate failure alerts, cutting the duration of a failed-open trap from months to days." },
      { cat: "Recovery", title: "Maximise condensate return", impact: "High",
        desc: "Return all clean hot condensate to the boiler. Saves energy, treated water and chemicals simultaneously." },
      { cat: "Recovery", title: "Flash steam recovery", impact: "High",
        desc: "A flash vessel captures low-pressure steam that would otherwise vent, and feeds it to a low-pressure header or the deaerator." },
      { cat: "End-use", title: "Heat recovery networks", impact: "High",
        desc: "Pinch analysis and added exchangers recover waste heat from hot process streams to preheat cold ones, cutting steam demand at source." },
      { cat: "End-use", title: "Utilise low-grade steam", impact: "Medium",
        desc: "Route low-pressure or flash steam to absorption chillers or other low-temperature duties rather than discarding it." }
    ];

    var cats = ["All"];
    SOLUTIONS.forEach(function (s) { if (cats.indexOf(s.cat) === -1) cats.push(s.cat); });
    var filterBar = document.getElementById("sol-filter");

    var renderSolutions = function (cat) {
      solGrid.textContent = "";
      SOLUTIONS.filter(function (s) { return cat === "All" || s.cat === cat; })
        .forEach(function (s) {
          var d = document.createElement("div");
          d.className = "sol";
          d.innerHTML =
            '<p class="sol-cat">' + s.cat + "</p>" +
            "<h4>" + s.title + "</h4>" +
            "<p>" + s.desc + "</p>" +
            '<p class="sol-impact"><span>Impact —</span> ' + s.impact + "</p>";
          solGrid.appendChild(d);
        });
      Array.prototype.forEach.call(filterBar.children, function (b) {
        b.setAttribute("aria-pressed", b.textContent === cat ? "true" : "false");
      });
    };

    cats.forEach(function (cat) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cat;
      b.addEventListener("click", function () { renderSolutions(cat); });
      filterBar.appendChild(b);
    });
    renderSolutions("All");
  }
})();
