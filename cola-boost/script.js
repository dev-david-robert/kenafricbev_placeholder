/* ==========================================================
   Kenafric Beverages & Bottlers: product launch placeholders
   1. Fizz: bubbles rise behind the page, move away from the
      pointer, and a tap or click sets off a burst of them.
   2. Product name: letters rise in, and hop when touched.
   3. Countdown: only shown when a launch date is set on
      <body data-launch="2027-01-15T09:00:00+03:00">.
   No libraries, nothing loaded from other sites.
   ========================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;
  var product = root.getAttribute("data-product") || "burst";
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.classList.add("js");

  /* ---------- 1. product name: one span per letter ---------- */

  var nameEl = document.querySelector(".name");
  if (nameEl) {
    var text = nameEl.textContent.replace(/\s+/g, " ").trim();
    var index = 0;
    nameEl.setAttribute("aria-label", text);
    nameEl.textContent = "";
    text.split(" ").forEach(function (word) {
      var wordEl = document.createElement("span");
      wordEl.className = "word";
      wordEl.setAttribute("aria-hidden", "true");
      word.split("").forEach(function (letter) {
        var ch = document.createElement("span");
        ch.className = "ch";
        ch.style.setProperty("--i", index++);
        ch.textContent = letter;
        wordEl.appendChild(ch);
      });
      nameEl.appendChild(wordEl);
    });

    var hop = function (event) {
      var ch = event.target;
      if (!ch.classList || !ch.classList.contains("ch") || calm) return;
      ch.classList.add("hop");
      setTimeout(function () { ch.classList.remove("hop"); }, 140);
    };
    nameEl.addEventListener("pointerover", hop);
    nameEl.addEventListener("pointerdown", hop);
  }

  /* ---------- 2. countdown (optional) ---------- */

  var launchText = (body.getAttribute("data-launch") || "").trim();
  var countdownEl = document.getElementById("countdown");
  var whenEl = document.getElementById("when");
  var launch = launchText ? new Date(launchText) : null;

  if (launch && !isNaN(launch.getTime()) && countdownEl && whenEl) {
    var slots = {
      d: countdownEl.querySelector("[data-unit='d']"),
      h: countdownEl.querySelector("[data-unit='h']"),
      m: countdownEl.querySelector("[data-unit='m']"),
      s: countdownEl.querySelector("[data-unit='s']")
    };
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    var timer = null;
    var tick = function () {
      var left = launch.getTime() - Date.now();
      if (left <= 0) {
        countdownEl.hidden = true;
        whenEl.hidden = false;
        whenEl.querySelector(".when-text").textContent = "Out now";
        if (timer) clearInterval(timer);
        return;
      }
      var secs = Math.floor(left / 1000);
      slots.d.textContent = Math.floor(secs / 86400);
      slots.h.textContent = pad(Math.floor((secs % 86400) / 3600));
      slots.m.textContent = pad(Math.floor((secs % 3600) / 60));
      slots.s.textContent = pad(secs % 60);
      whenEl.hidden = true;
      countdownEl.hidden = false;
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  /* ---------- 3. fizz ---------- */

  var canvas = document.getElementById("fizz");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");

  /* each product fizzes its own way */
  var presets = {
    "burst":      { density: 62,  size: [3, 17],  speed: [45, 120], wobble: 26, pops: true },
    "refresh":    { density: 34,  size: [6, 38],  speed: [16, 52],  wobble: 14, pops: false },
    "cola-boost": { density: 105, size: [1.5, 9], speed: [55, 150], wobble: 10, pops: false }
  };
  var fizz = presets[product] || presets.burst;

  var styles = getComputedStyle(root);
  var bubbleRGB = (styles.getPropertyValue("--bubble") || "255,255,255").trim();
  var shineRGB = (styles.getPropertyValue("--bubble-shine") || "255,255,255").trim();

  var width = 0, height = 0, ratio = 1;
  var bubbles = [];
  var rings = [];
  var pointer = { x: -9999, y: -9999, active: false };
  var MAX_EXTRA = 160;
  var extras = 0;

  function rand(min, max) { return min + Math.random() * (max - min); }

  function makeBubble(anywhere) {
    var t = Math.pow(Math.random(), 1.8);           /* mostly small, a few large */
    var r = fizz.size[0] + t * (fizz.size[1] - fizz.size[0]);
    return {
      x: rand(0, width),
      y: anywhere ? rand(0, height) : height + r + rand(0, 80),
      r: r,
      rise: fizz.speed[0] + (0.35 + 0.65 * t) * (fizz.speed[1] - fizz.speed[0]) * rand(0.7, 1),
      phase: rand(0, Math.PI * 2),
      sway: rand(0.6, 1.8),
      vx: 0,
      vy: 0,
      alpha: rand(0.35, 1),
      popAt: fizz.pops && Math.random() < 0.45 ? rand(0.08, 0.8) * height : -1,
      extra: false
    };
  }

  function resize() {
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    var target = Math.round(fizz.density * (width * height) / 1000000);
    target = Math.max(14, Math.min(target, 220));
    var regular = bubbles.filter(function (b) { return !b.extra; });
    while (regular.length < target) { var b = makeBubble(true); regular.push(b); bubbles.push(b); }
    if (regular.length > target) {
      var drop = regular.length - target;
      bubbles = bubbles.filter(function (b) { return b.extra || drop-- <= 0; });
    }
    if (calm) draw();
  }

  function ring(x, y, r, strength) {
    rings.push({ x: x, y: y, r: r, grow: r * 2.2 + 14, life: 1, strength: strength });
  }

  function burstAt(x, y) {
    var count = product === "cola-boost" ? 26 : product === "refresh" ? 12 : 18;
    for (var i = 0; i < count && extras < MAX_EXTRA; i++) {
      var b = makeBubble(false);
      var angle = rand(0, Math.PI * 2);
      var push = rand(120, 520);
      b.x = x;
      b.y = y;
      b.r = Math.max(1.5, b.r * rand(0.45, 0.9));
      b.vx = Math.cos(angle) * push;
      b.vy = Math.sin(angle) * push;
      b.alpha = 1;
      b.popAt = -1;
      b.extra = true;
      bubbles.push(b);
      extras++;
    }
    ring(x, y, 10, 1);
  }

  function step(dt) {
    var reach = 130;
    var slow = Math.pow(0.04, dt);                  /* how fast a push dies away */
    for (var i = bubbles.length - 1; i >= 0; i--) {
      var b = bubbles[i];
      b.phase += b.sway * dt;

      if (pointer.active) {
        var dx = b.x - pointer.x;
        var dy = b.y - pointer.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < reach && dist > 0.01) {
          var force = (1 - dist / reach) * 1400 * dt;
          b.vx += (dx / dist) * force;
          b.vy += (dy / dist) * force;
        }
      }

      b.vx *= slow;
      b.vy *= slow;
      b.x += (Math.sin(b.phase) * fizz.wobble + b.vx) * dt;
      b.y += (b.vy - b.rise) * dt;

      var popped = b.popAt > 0 && b.y < b.popAt;
      if (popped) ring(b.x, b.y, b.r, 0.7);

      if (popped || b.y < -b.r - 4) {
        if (b.extra) { bubbles.splice(i, 1); extras--; }
        else { bubbles[i] = makeBubble(false); }
      } else if (b.x < -60) { b.x = width + 40; }
      else if (b.x > width + 60) { b.x = -40; }
    }

    for (var j = rings.length - 1; j >= 0; j--) {
      var g = rings[j];
      g.life -= dt * 2.6;
      g.r += g.grow * dt * 2.6;
      if (g.life <= 0) rings.splice(j, 1);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (var i = 0; i < bubbles.length; i++) {
      var b = bubbles[i];
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + bubbleRGB + "," + (0.09 * b.alpha).toFixed(3) + ")";
      ctx.fill();
      ctx.lineWidth = Math.max(1, b.r * 0.1);
      ctx.strokeStyle = "rgba(" + bubbleRGB + "," + (0.5 * b.alpha).toFixed(3) + ")";
      ctx.stroke();
      if (b.r > 5) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 0.62, Math.PI * 1.08, Math.PI * 1.46);
        ctx.lineWidth = Math.max(1, b.r * 0.14);
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(" + shineRGB + "," + (0.75 * b.alpha).toFixed(3) + ")";
        ctx.stroke();
      }
    }
    for (var j = 0; j < rings.length; j++) {
      var g = rings[j];
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(" + bubbleRGB + "," + (0.7 * g.life * g.strength).toFixed(3) + ")";
      ctx.stroke();
    }
  }

  var last = 0;
  var running = false;

  function frame(now) {
    if (!running) return;
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    step(dt);
    draw();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running || calm) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  function stop() { running = false; }

  window.addEventListener("resize", resize);
  resize();

  if (calm) return;                                  /* still bubbles only */

  window.addEventListener("pointermove", function (e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }, { passive: true });

  window.addEventListener("pointerleave", function () { pointer.active = false; });
  document.addEventListener("mouseleave", function () { pointer.active = false; });
  window.addEventListener("pointerup", function (e) {
    if (e.pointerType !== "mouse") pointer.active = false;
  }, { passive: true });

  window.addEventListener("pointerdown", function (e) {
    if (e.target && e.target.closest && e.target.closest("a")) return;
    burstAt(e.clientX, e.clientY);
    var hint = document.querySelector(".hint");
    if (hint) hint.classList.add("used");
  }, { passive: true });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(); else start();
  });

  start();
})();
