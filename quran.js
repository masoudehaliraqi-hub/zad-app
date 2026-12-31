/* Zad Quran reader - Tanzil Uthmani text */
(() => {
  const names = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];

  const ayahCounts = [
    7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,
    112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,
    89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,
    12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,
    30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6
  ];

  const KEY = "zadQuranKhatmaV1";
  const TOTAL = 6236;
  let data = null;

  const style = document.createElement("style");
  style.textContent = `
    #zad-quran-page{display:none}
    #zad-quran-page.active{display:block}
    .qayah{padding:13px 7px;border-bottom:1px solid #ffffff20;line-height:2.2;font-size:23px;text-align:justify;cursor:pointer}
    .qayah.current{background:#315d3c55;border-radius:12px}
    .qayah small{display:inline-flex;border:1px solid #d6bd79;border-radius:50%;width:28px;height:28px;align-items:center;justify-content:center;font-size:12px;color:#f0d99a;margin:0 5px}
    .qbar{height:9px;background:#07140d;border-radius:20px;overflow:hidden;margin:10px 0}
    .qbar span{display:block;height:100%;background:#d6bd79;width:0}
    .qsource{font-size:12px;color:#b8c9b6;line-height:1.8}
  `;
  document.head.appendChild(style);

  function progress() {
    try {
      const p = JSON.parse(localStorage.getItem(KEY) || '{"surah":1,"ayah":1,"done":0}');
      return {
        surah: Math.max(1, Math.min(114, Number(p.surah) || 1)),
        ayah: Math.max(1, Number(p.ayah) || 1),
        done: Math.max(0, Math.min(TOTAL, Number(p.done) || 0))
      };
    } catch(e) {
      return {surah:1, ayah:1, done:0};
    }
  }

  function updateProgress() {
    const p = progress();
    const label = document.getElementById("q-progress-label");
    const bar = document.getElementById("q-progress-bar");
    const last = document.getElementById("q-last");

    if(label) {
      label.textContent = `${p.done} / ${TOTAL} آية • ${(p.done / TOTAL * 100).toFixed(1)}%`;
    }
    if(bar) bar.style.width = (p.done / TOTAL * 100) + "%";
    if(last) {
      last.textContent = `آخر موضع: سورة ${names[p.surah-1]}، الآية ${p.ayah}`;
    }
  }

  // قراءة النص كما هو من ملف Tanzil دون تعديل حروف الآيات.
  function parseTanzilText(text) {
    const surahs = Array.from({length:114}, () => ({ayahs:[]}));
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);

    let expectedSurah = 1;
    let expectedAyah = 1;
    let total = 0;

    for(const rawLine of lines) {
      const line = rawLine.trim();

      if(!line || line.startsWith("#")) continue;

      const first = rawLine.indexOf("|");
      const second = rawLine.indexOf("|", first + 1);

      if(first < 1 || second < 0) {
        throw new Error("تنسيق ملف القرآن غير متوقع");
      }

      const surah = Number(rawLine.slice(0, first).trim());
      const ayah = Number(rawLine.slice(first + 1, second).trim());

      // الاحتفاظ بنص الآية الأصلي كما ورد في الملف.
      const verse = rawLine.slice(second + 1);

      if(
        surah !== expectedSurah ||
        ayah !== expectedAyah ||
        !verse.trim()
      ) {
        throw new Error(
          `اختلاف في ترتيب الآيات عند السورة ${expectedSurah} والآية ${expectedAyah}`
        );
      }

      surahs[surah - 1].ayahs.push(verse);
      total++;

      if(expectedAyah === ayahCounts[expectedSurah - 1]) {
        expectedSurah++;
        expectedAyah = 1;
      } else {
        expectedAyah++;
      }
    }

    const countsCorrect = surahs.every(
      (s, i) => s.ayahs.length === ayahCounts[i]
    );

    if(total !== TOTAL || !countsCorrect || expectedSurah !== 115) {
      throw new Error(`فشل فحص اكتمال الملف: عدد الآيات المقروءة ${total}`);
    }

    return surahs;
  }

  function showSurah(n, jump=false) {
    if(!data) return;

    const s = data[n - 1];
    if(!s) return;

    document.getElementById("q-select").value = String(n);
    document.getElementById("q-title").textContent =
      `سورة ${names[n-1]} • ${s.ayahs.length} آية`;

    const host = document.getElementById("q-reader");
    host.innerHTML = "";

    s.ayahs.forEach((txt, i) => {
      const el = document.createElement("div");
      el.className = "qayah";
      el.id = `q-${n}-${i+1}`;

      el.appendChild(document.createTextNode(txt + " "));

      const num = document.createElement("small");
      num.textContent = String(i + 1);
      el.appendChild(num);

      el.onclick = () => {
        const done =
          data.slice(0, n - 1).reduce((a, x) => a + x.ayahs.length, 0)
          + i + 1;

        localStorage.setItem(
          KEY,
          JSON.stringify({surah:n, ayah:i+1, done})
        );

        host.querySelectorAll(".current").forEach(
          x => x.classList.remove("current")
        );

        el.classList.add("current");
        updateProgress();

        document.getElementById("q-status").textContent =
          `حُفظ موضعك: سورة ${names[n-1]}، الآية ${i+1}.`;
      };

      host.appendChild(el);
    });

    const p = progress();
    const a = jump && p.surah === n ? p.ayah : 1;
    const target = document.getElementById(`q-${n}-${a}`);

    if(target) {
      target.classList.add("current");
      if(jump) {
        setTimeout(() => target.scrollIntoView({block:"center"}), 100);
      }
    }

    updateProgress();
  }

  async function loadQuran() {
    const host = document.getElementById("q-reader");

    try {
      const response = await fetch("./quran-uthmani.txt");

      if(!response.ok) {
        throw new Error("ملف quran-uthmani.txt غير موجود داخل التطبيق");
      }

      const text = await response.text();
      data = parseTanzilText(text);

      const select = document.getElementById("q-select");

      if(!select.options.length) {
        names.forEach((name, i) => {
          const option = document.createElement("option");
          option.value = i + 1;
          option.textContent = `${i+1}. ${name}`;
          select.appendChild(option);
        });
      }

      select.onchange = () => showSurah(Number(select.value));

      const p = progress();
      showSurah(p.surah, true);

      document.getElementById("q-status").textContent =
        "تم تحميل الملف واجتاز فحص ترتيب وعدد الآيات.";

    } catch(e) {
      data = null;
      host.textContent =
        "تعذر تحميل القرآن. تأكد من وجود ملف quran-uthmani.txt داخل التطبيق.";
      document.getElementById("q-status").textContent = e.message;
    }
  }

  function init() {
    const main = document.querySelector("main");
    const nav = document.querySelector(".bottom-nav");

    if(!main || !nav || document.getElementById("zad-quran-page")) return;

    nav.style.gridTemplateColumns = "repeat(7,1fr)";

    const button = document.createElement("button");
    button.innerHTML = '<span class="nav-icon">📖</span>القرآن';

    button.onclick = () => {
      nav.querySelectorAll("button").forEach(
        x => x.classList.toggle("active", x === button)
      );

      document.querySelectorAll(".page").forEach(
        x => x.classList.remove("active")
      );

      document.getElementById("zad-quran-page").classList.add("active");

      window.scrollTo({top:0, behavior:"smooth"});

      if(!data) {
        loadQuran();
      } else {
        const p = progress();
        showSurah(p.surah, true);
      }
    };

    nav.appendChild(button);

    const page = document.createElement("section");
    page.className = "page";
    page.id = "zad-quran-page";

    page.innerHTML = `
      <h2 class="page-heading">📖 ختمة القرآن الكريم</h2>

      <div class="card">
        <h2>🌿 تقدم الختمة</h2>
        <div id="q-progress-label">0 / 6236 آية</div>
        <div class="qbar"><span id="q-progress-bar"></span></div>
        <p id="q-last" class="small-note"></p>
        <button id="q-continue">متابعة القراءة</button>
        <button id="q-new" class="gold-button">بدء ختمة جديدة</button>
      </div>

      <div class="card">
        <label for="q-select">اختر السورة:</label>
        <select id="q-select"></select>
        <h2 id="q-title">القرآن الكريم</h2>
        <p id="q-status" class="small-note">
          اضغط على الآية التي وصلت إليها لحفظ موضعك.
        </p>
      </div>

      <div class="card" id="q-reader">جاري تحميل القرآن...</div>

      <div class="card qsource">
        النص بالرسم العثماني من مشروع Tanzil، الإصدار 1.1.
        المصدر:
        <a href="https://tanzil.net" target="_blank" rel="noopener"
           style="color:#e1d09b">tanzil.net</a>
      </div>
    `;

    main.appendChild(page);
    updateProgress();

    document.getElementById("q-continue").onclick = () => {
      if(!data) {
        loadQuran();
      } else {
        const p = progress();
        showSurah(p.surah, true);
      }
    };

    document.getElementById("q-new").onclick = () => {
      if(confirm("بدء ختمة جديدة وتصفير نسبة الإنجاز؟")) {
        localStorage.setItem(
          KEY,
          JSON.stringify({surah:1, ayah:1, done:0})
        );

        if(data) showSurah(1);

        updateProgress();

        document.getElementById("q-status").textContent =
          "بدأت ختمة جديدة. تقبّل الله منك 💚";
      }
    };
  }

  if(document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
