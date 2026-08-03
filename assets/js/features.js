document.addEventListener("DOMContentLoaded", () => {
  initCarousel();
  initTicker();
  initOpenStatus();
  initNotes();
  initQuiz();
  initCounters();
  initFaq();
});

function initCarousel() {
  const hero = document.querySelector(".hero-carousel");
  if (!hero) return;

  const slides = hero.querySelectorAll(".hero-slide");
  const dots = hero.querySelectorAll(".hero-dots button");
  if (!slides.length || !dots.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let timer = null;

  const show = (i) => {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("active", k === index));
    dots.forEach((d, k) => d.classList.toggle("active", k === index));
  };

  const stop = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const start = () => {
    stop();
    if (!reduceMotion) timer = setInterval(() => show(index + 1), 5000);
  };

  dots.forEach((d, i) => {
    d.addEventListener("click", () => {
      show(i);
      start();
    });
  });

  hero.addEventListener("mouseenter", stop);
  hero.addEventListener("mouseleave", start);
  hero.addEventListener("focusin", stop);
  hero.addEventListener("focusout", start);

  start();
}

function initTicker() {
  const track = document.querySelector(".ticker-track");
  if (!track) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    track.style.animation = "none";
    return;
  }
  track.innerHTML += track.innerHTML;
}

function initOpenStatus() {
  const pill = document.querySelector("[data-status-pill]");
  if (!pill) return;

  const text = pill.querySelector(".status-text");
  const now = new Date();
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();

  let open = false;
  let until = "";
  if (day >= 3 && day <= 5) {
    open = mins >= 15 * 60 && mins < 20 * 60;
    until = "20:00";
  } else if (day === 6 || day === 0) {
    open = mins >= 15 * 60 && mins < 21 * 60;
    until = "21:00";
  }

  pill.classList.toggle("is-open", open);
  text.textContent = open ? "營業中" : "休息中";
  pill.setAttribute("aria-label", open ? "東門店目前營業中，營業至 " + until : "東門店目前休息中");
  pill.title = open ? "營業至 " + until : "週三至週日 15:00 開始營業";
}

function initNotes() {
  const grid = document.getElementById("notes-grid");
  const form = document.getElementById("note-form");
  if (!grid || !form) return;

  const KEY = "asb-notes";
  const seed = [
    { name: "甜點控小美", text: "咪咪店長真的好可愛，為了牠我每個月都想來一次！" },
    { name: "新竹吃貨", text: "布丁口感超級綿密，完全不是水水的布丁，真心推！" },
    { name: "艾比兒老粉", text: "從腳踏車時代一路吃到店面，看到夢想落地超感動！" }
  ];

  let notes;
  try {
    notes = JSON.parse(localStorage.getItem(KEY));
  } catch (e) {
    notes = null;
  }
  if (!Array.isArray(notes) || !notes.length) notes = seed;

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(notes.slice(0, 12)));
    } catch (e) {}
  };

  const render = () => {
    grid.innerHTML = "";
    notes.slice(0, 12).forEach((n, i) => {
      const card = document.createElement("article");
      card.className = "note-card";
      card.style.setProperty("--rot", (i % 3) - 1 + "deg");
      card.innerHTML = '<p class="note-text"></p><footer class="note-by">— </footer>';
      card.querySelector(".note-text").textContent = n.text;
      card.querySelector(".note-by").append(n.name || "匿名");
      grid.appendChild(card);
    });
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.elements["note-name"].value.trim();
    const text = form.elements["note-text"].value.trim();
    if (!text) return;
    notes.unshift({ name: name || "匿名", text });
    save();
    render();
    form.reset();
  });

  render();
}

function initQuiz() {
  const root = document.getElementById("quiz");
  if (!root) return;

  const startView = document.getElementById("quiz-start");
  const stepView = document.getElementById("quiz-step");
  const resultView = document.getElementById("quiz-result");
  const beginBtn = document.getElementById("quiz-begin");
  const restartBtn = document.getElementById("quiz-restart");
  const progress = document.getElementById("quiz-progress");
  const question = document.getElementById("quiz-q");
  const optionsBox = document.getElementById("quiz-options");
  const resultName = document.getElementById("quiz-name");
  const resultDesc = document.getElementById("quiz-desc");
  const resultLink = document.getElementById("quiz-link");

  const QUIZ = [
    {
      q: "星期五晚上，你怎麼過？",
      opts: [
        { t: "配一杯奶茶，慢慢看書", p: "伯爵" },
        { t: "約朋友吃鍋、聊八卦", p: "草莓" },
        { t: "在家看電影，配一顆布丁", p: "香草" },
        { t: "早早睡個美容覺", p: "布蕾" }
      ]
    },
    {
      q: "你的甜點哲學是？",
      opts: [
        { t: "最簡單的原料，才考驗功力", p: "香草" },
        { t: "茶香與奶香，缺一不可", p: "伯爵" },
        { t: "表面要有脆脆的儀式感", p: "布蕾" },
        { t: "水果就是要多多多", p: "草莓" }
      ]
    },
    {
      q: "如果用一隻貓形容自己？",
      opts: [
        { t: "親人，但保有神秘感", p: "香草" },
        { t: "高冷，其實很黏人", p: "伯爵" },
        { t: "慵懶，又愛撒嬌", p: "布蕾" },
        { t: "看到零食就狂奔", p: "草莓" }
      ]
    }
  ];

  const RESULTS = {
    香草: {
      name: "日式香草烤布丁",
      price: "$80",
      desc: "經典耐人尋味。純粹的蛋香與香草香，不張揚卻深入人心，就像你一樣。",
      href: "menu.html#pudding"
    },
    伯爵: {
      name: "伯爵厚奶茶布丁",
      price: "$80",
      desc: "你有著濃厚奶茶般的豐富層次，溫柔中帶著個性，越認識越著迷。",
      href: "menu.html#pudding"
    },
    布蕾: {
      name: "日式焦糖烤布蕾",
      price: "$80",
      desc: "生活需要儀式感。最愛表層脆糖「卡滋」那一聲的你，值得所有美好。",
      href: "menu.html#pudding"
    },
    草莓: {
      name: "草莓日式布丁",
      price: "$110",
      desc: "你追求簡單直接的快樂，多一顆新鮮草莓，就是全世界。",
      href: "menu.html#pudding"
    }
  };

  let step = 0;
  const score = { 香草: 0, 伯爵: 0, 布蕾: 0, 草莓: 0 };

  const showView = (view) => {
    [startView, stepView, resultView].forEach((v) => (v.hidden = true));
    view.hidden = false;
  };

  const drawStep = () => {
    const q = QUIZ[step];
    progress.textContent = "第 " + (step + 1) + " / " + QUIZ.length + " 題";
    question.textContent = q.q;
    optionsBox.innerHTML = "";
    q.opts.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option";
      btn.textContent = opt.t;
      btn.addEventListener("click", () => {
        score[opt.p] += 1;
        step += 1;
        if (step < QUIZ.length) {
          drawStep();
        } else {
          showResult();
        }
      });
      optionsBox.appendChild(btn);
    });
  };

  const showResult = () => {
    const pick = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
    const r = RESULTS[pick];
    resultName.textContent = r.name;
    resultDesc.textContent = r.desc;
    resultLink.textContent = "在菜單看看「" + r.name + "」 " + r.price + " →";
    resultLink.href = r.href;
    showView(resultView);
  };

  beginBtn.addEventListener("click", () => {
    step = 0;
    Object.keys(score).forEach((k) => (score[k] = 0));
    showView(stepView);
    drawStep();
  });

  restartBtn.addEventListener("click", () => {
    step = 0;
    Object.keys(score).forEach((k) => (score[k] = 0));
    showView(startView);
  });

  showView(startView);
}

function initCounters() {
  const nums = document.querySelectorAll("[data-count-target]");
  if (!nums.length) return;

  const run = (el) => {
    const target = Number(el.getAttribute("data-count-target"));
    const suffix = el.getAttribute("data-count-suffix") || "";
    const dur = 1600;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min((t - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US") + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  nums.forEach((el) => io.observe(el));
}

function initFaq() {
  const items = document.querySelectorAll(".faq-item");
  items.forEach((item) => {
    const btn = item.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      items.forEach((it) => {
        it.classList.remove("open");
        it.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });
}
