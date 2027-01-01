
/* Zad Quran Reader - 604 Madinah Mushaf Pages
   Quran text: Tanzil Uthmani - preserved verbatim.
   Page divisions: Tanzil quran-data.xml
*/

(() => {
  "use strict";

  const names = [
    "الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام",
    "الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد",
    "إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه",
    "الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء",
    "النمل","القصص","العنكبوت","الروم","لقمان","السجدة",
    "الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر",
    "فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف",
    "محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم",
    "القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر",
    "الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق",
    "التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن",
    "المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ",
    "النازعات","عبس","التكوير","الانفطار","المطففين",
    "الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر",
    "البلد","الشمس","الليل","الضحى","الشرح","التين","العلق",
    "القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر",
    "العصر","الهمزة","الفيل","قريش","الماعون","الكوثر",
    "الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"
  ];

  const ayahCounts = [
    7,286,200,176,120,165,206,75,129,109,123,111,43,52,
    99,128,111,110,98,135,112,78,118,64,77,227,93,88,
    69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,
    37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,
    14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,
    50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,
    11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6
  ];

  const KEY = "zadQuranKhatmaV1";
  const TOTAL = 6236;
  const TOTAL_PAGES = 604;

  let data = null;
  let pages = null;
  let flatAyahs = null;
  let loading = false;

  // --------------------------------
  // تصميم صفحات المصحف
  // --------------------------------

  const style = document.createElement("style");

  style.textContent = `
    #zad-quran-page {
      display:none;
    }

    #zad-quran-page.active {
      display:block;
    }

    .q-controls {
      display:flex;
      flex-direction:column;
      gap:10px;
    }

    .q-page-navigation {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;
      margin:12px 0;
    }

    .q-page-navigation button {
      flex:1;
      min-width:0;
    }

    .q-page-navigation button:disabled {
      opacity:.35;
    }

    .q-page-number {
      text-align:center;
      color:#d6bd79;
      font-size:15px;
      font-weight:bold;
      margin:10px 0;
    }

    .q-page-sheet {
      direction:rtl;
      position:relative;
      background:#f7f0dc;
      color:#262014;
      border:3px double #b69a58;
      border-radius:5px;
      padding:22px 13px;
      min-height:62vh;
      box-shadow:0 4px 15px #0003;
      overflow:hidden;
    }

    .q-page-inner {
      border:1px solid #c8b47d;
      min-height:calc(62vh - 30px);
      padding:12px 8px;
    }

    .q-page-surah {
      text-align:center;
      font-size:20px;
      font-weight:bold;
      color:#715527;
      border:1px solid #b69a58;
      border-radius:8px;
      padding:8px 4px;
      margin:8px 0 14px;
    }

    .q-page-text {
      direction:rtl;
      text-align:justify;
      text-align-last:center;
      font-family:"KFGQPC Uthmanic Script HAFS",
        "Amiri Quran",
        "Traditional Arabic",
        serif;
      font-size:23px;
      line-height:2.15;
      color:#201b13;
      overflow-wrap:break-word;
    }

    .q-verse {
      display:inline;
      cursor:pointer;
      border-radius:5px;
      transition:background .15s;
    }

    .q-verse.current {
      background:#d8c58b;
      border-radius:5px;
    }

    .q-ayah-number {
      display:inline-flex;
      vertical-align:middle;
      align-items:center;
      justify-content:center;
      width:27px;
      height:27px;
      margin:0 3px;
      border:1px solid #a88c4f;
      border-radius:50%;
      color:#765a24;
      font-family:serif;
      font-size:12px;
    }

    .q-page-footer {
      text-align:center;
      color:#806a3b;
      font-size:13px;
      margin-top:15px;
    }

    .q-page-select {
      width:100%;
      padding:10px;
      border-radius:9px;
      font-size:16px;
    }

    .q-source {
      font-size:12px;
      color:#b8c9b6;
      line-height:1.8;
    }

    @media(max-width:480px) {
      .q-page-sheet {
        padding:13px 7px;
        min-height:65vh;
      }

      .q-page-inner {
        padding:10px 5px;
        min-height:calc(65vh - 25px);
      }

      .q-page-text {
        font-size:22px;
        line-height:2.05;
      }

      .q-ayah-number {
        width:25px;
        height:25px;
        font-size:11px;
      }
    }
  `;

  document.head.appendChild(style);

  // --------------------------------
  // حفظ تقدم الختمة
  // --------------------------------

  function progress() {
    try {
      const p = JSON.parse(
        localStorage.getItem(KEY) ||
        '{"surah":1,"ayah":1,"done":0}'
      );

      return {
        surah:Math.max(1,Math.min(114,Number(p.surah)||1)),
        ayah:Math.max(1,Number(p.ayah)||1),
        done:Math.max(0,Math.min(TOTAL,Number(p.done)||0))
      };

    } catch(e) {
      return {surah:1,ayah:1,done:0};
    }
  }

  function saveProgress(surah,ayah) {
    const done =
      flatAyahs.findIndex(
        x => x.surah === surah && x.ayah === ayah
      ) + 1;

    if(done < 1) return;

    localStorage.setItem(
      KEY,
      JSON.stringify({
        surah,
        ayah,
        done
      })
    );

    updateProgress();
  }

  function updateProgress() {
    const p = progress();

    const label = document.getElementById("q-progress-label");
    const bar = document.getElementById("q-progress-bar");
    const last = document.getElementById("q-last");

    if(label) {
      label.textContent =
        `${p.done} / ${TOTAL} آية • ` +
        `${(p.done / TOTAL * 100).toFixed(1)}%`;
    }

    if(bar) {
      bar.style.width = (p.done / TOTAL * 100) + "%";
    }

    if(last) {
      last.textContent =
        `آخر موضع: سورة ${names[p.surah-1]}، الآية ${p.ayah}`;
    }
  }

  // --------------------------------
  // قراءة النص القرآني
  // --------------------------------

  function parseTanzilText(text) {
    const surahs = Array.from(
      {length:114},
      () => ({ayahs:[]})
    );

    const lines = text
      .replace(/^\uFEFF/,"")
      .split(/\r?\n/);

    let expectedSurah = 1;
    let expectedAyah = 1;
    let total = 0;

    for(const raw of lines) {
      const line = raw.trim();

      if(!line || line.startsWith("#")) continue;

      const first = raw.indexOf("|");
      const second = raw.indexOf("|",first+1);

      if(first < 1 || second < 0) {
        throw new Error("تنسيق ملف القرآن غير متوقع");
      }

      const surah = Number(
        raw.slice(0,first).trim()
      );

      const ayah = Number(
        raw.slice(first+1,second).trim()
      );

      const verse = raw
        .slice(second+1)
        .replace(/\r$/,"");

      if(
        surah !== expectedSurah ||
        ayah !== expectedAyah ||
        !verse.trim()
      ) {
        throw new Error(
          `اختلاف ترتيب الآيات عند السورة ${expectedSurah} والآية ${expectedAyah}`
        );
      }

      surahs[surah-1].ayahs.push(verse);
      total++;

      if(
        expectedAyah === ayahCounts[expectedSurah-1]
      ) {
        expectedSurah++;
        expectedAyah = 1;
      } else {
        expectedAyah++;
      }
    }

    const correct = surahs.every(
      (s,i) => s.ayahs.length === ayahCounts[i]
    );

    if(
      total !== TOTAL ||
      !correct ||
      expectedSurah !== 115
    ) {
      throw new Error(
        `فشل فحص القرآن: ${total} آية`
      );
    }

    return surahs;
  }

  // --------------------------------
  // تحويل الآيات إلى تسلسل واحد
  // --------------------------------

  function buildFlatAyahs() {
    flatAyahs = [];

    data.forEach((surah,i) => {
      surah.ayahs.forEach((text,j) => {
        flatAyahs.push({
          surah:i+1,
          ayah:j+1,
          text
        });
      });
    });

    if(flatAyahs.length !== TOTAL) {
      throw new Error("عدد الآيات غير صحيح");
    }
  }

  // --------------------------------
  // قراءة بيانات صفحات المصحف XML
  // --------------------------------

  function parsePageMetadata(xmlText) {
    const parser = new DOMParser();

    const xml = parser.parseFromString(
      xmlText,
      "application/xml"
    );

    if(xml.querySelector("parsererror")) {
      throw new Error("ملف quran-data.xml غير صالح");
    }

    const elements = Array.from(
      xml.getElementsByTagName("page")
    );

    if(elements.length !== TOTAL_PAGES) {
      throw new Error(
        `عدد الصفحات غير صحيح: ${elements.length}`
      );
    }

    const starts = [];

    for(let i=0;i<elements.length;i++) {
      const el = elements[i];

      const index = Number(el.getAttribute("index"));
      const surah = Number(el.getAttribute("sura"));
      const ayah = Number(el.getAttribute("aya"));

      if(
        index !== i+1 ||
        surah < 1 ||
        surah > 114 ||
        ayah < 1 ||
        ayah > ayahCounts[surah-1]
      ) {
        throw new Error(
          `بيانات الصفحة ${i+1} غير صحيحة`
        );
      }

      const absolute = flatAyahs.findIndex(
        x => x.surah === surah && x.ayah === ayah
      );

      if(absolute < 0) {
        throw new Error(
          `تعذر تحديد بداية الصفحة ${i+1}`
        );
      }

      if(
        i === 0 && absolute !== 0
      ) {
        throw new Error(
          "بداية الصفحات لا تطابق بداية المصحف"
        );
      }

      if(
        i > 0 && absolute <= starts[i-1].absolute
      ) {
        throw new Error(
          "ترتيب صفحات المصحف غير صحيح"
        );
      }

      starts.push({
        number:index,
        absolute,
        surah,
        ayah
      });
    }

    return starts.map((start,i) => {
      const end =
        i+1 < starts.length
          ? starts[i+1].absolute
          : TOTAL;

      return {
        number:start.number,
        start:start.absolute,
        end,
        surah:start.surah,
        ayah:start.ayah,
        verses:flatAyahs.slice(start.absolute,end)
      };
    });
  }

  // --------------------------------
  // تحديد رقم الصفحة للآية
  // --------------------------------

  function pageOf(surah,ayah) {
    const absolute = flatAyahs.findIndex(
      x => x.surah === surah && x.ayah === ayah
    );

    if(absolute < 0) return 1;

    let low = 0;
    let high = pages.length-1;
    let answer = 0;

    while(low <= high) {
      const mid = Math.floor((low+high)/2);

      if(pages[mid].start <= absolute) {
        answer = mid;
        low = mid+1;
      } else {
        high = mid-1;
      }
    }

    return answer+1;
  }

  // --------------------------------
  // عرض صفحة المصحف
  // --------------------------------

  function showPage(number,jump=false) {
    if(!pages || !data) return;

    number = Math.max(
      1,
      Math.min(TOTAL_PAGES,number)
    );

    const page = pages[number-1];

    const host = document.getElementById("q-reader");

    const pageSelect = document.getElementById(
      "q-page-select"
    );

    const surahSelect = document.getElementById(
      "q-select"
    );

    if(!host || !page) return;

    pageSelect.value = String(number);
    surahSelect.value = String(page.surah);

    document.getElementById("q-title").textContent =
      `صفحة ${number} من ${TOTAL_PAGES} • سورة ${names[page.surah-1]}`;

    const sheet = document.createElement("div");
    sheet.className = "q-page-sheet";

    const inner = document.createElement("div");
    inner.className = "q-page-inner";

    const textBox = document.createElement("div");
    textBox.className = "q-page-text";

    const saved = progress();

    const savedAbsolute = flatAyahs.findIndex(
      x =>
        x.surah === saved.surah &&
        x.ayah === saved.ayah
    );

    page.verses.forEach((verse) => {

      // عنوان السورة عند بدايتها
      if(verse.ayah === 1) {
        const heading = document.createElement("div");
        heading.className = "q-page-surah";
        heading.textContent =
          `سُورَةُ ${names[verse.surah-1]}`;

        textBox.appendChild(heading);
      }

      const el = document.createElement("span");
      el.className = "q-verse";

      el.id = `q-${verse.surah}-${verse.ayah}`;

      el.appendChild(
        document.createTextNode(verse.text)
      );

      const num = document.createElement("span");
      num.className = "q-ayah-number";
      num.textContent = verse.ayah;

      el.appendChild(document.createTextNode(" "));
      el.appendChild(num);
      el.appendChild(document.createTextNode(" "));

      const absolute = flatAyahs.findIndex(
        x =>
          x.surah === verse.surah &&
          x.ayah === verse.ayah
      );

      if(absolute === savedAbsolute) {
        el.classList.add("current");
      }

      el.onclick = () => {
        saveProgress(verse.surah,verse.ayah);

        host.querySelectorAll(
          ".q-verse.current"
        ).forEach(x => {
          x.classList.remove("current");
        });

        el.classList.add("current");

        document.getElementById("q-status").textContent =
          `حُفظ موضعك: سورة ${names[verse.surah-1]}، الآية ${verse.ayah}.`;
      };

      textBox.appendChild(el);
    });

    inner.appendChild(textBox);
    sheet.appendChild(inner);

    const footer = document.createElement("div");
    footer.className = "q-page-footer";
    footer.textContent = `الجزء من المصحف • صفحة ${number}`;

    sheet.appendChild(footer);

    host.replaceChildren(sheet);

    const prev = document.getElementById("q-prev");
    const next = document.getElementById("q-next");

    prev.disabled = number === 1;
    next.disabled = number === TOTAL_PAGES;

    updateProgress();

    if(jump && savedAbsolute >= page.start &&
       savedAbsolute < page.end) {

      setTimeout(() => {
        const target = document.getElementById(
          `q-${saved.surah}-${saved.ayah}`
        );

        if(target) {
          target.scrollIntoView({
            behavior:"smooth",
            block:"center"
          });
        }
      },100);
    }
  }

  // --------------------------------
  // تحميل القرآن وبيانات الصفحات
  // --------------------------------

  async function loadQuran() {
    if(loading || data) return;

    loading = true;

    const host = document.getElementById("q-reader");

    host.textContent = "جاري تحميل المصحف...";

    try {
      const [textResponse,xmlResponse] = await Promise.all([
        fetch("./quran-uthmani.txt"),
        fetch("./quran-data.xml")
      ]);

      if(!textResponse.ok) {
        throw new Error(
          "ملف quran-uthmani.txt غير موجود"
        );
      }

      if(!xmlResponse.ok) {
        throw new Error(
          "ملف quran-data.xml غير موجود"
        );
      }

      const [text,xmlText] = await Promise.all([
        textResponse.text(),
        xmlResponse.text()
      ]);

      const parsed = parseTanzilText(text);

      data = parsed;

      buildFlatAyahs();

      pages = parsePageMetadata(xmlText);

      const select = document.getElementById("q-select");

      if(!select.options.length) {
        names.forEach((name,i) => {
          const option = document.createElement("option");

          option.value = i+1;
          option.textContent = `${i+1}. ${name}`;

          select.appendChild(option);
        });
      }

      const pageSelect = document.getElementById(
        "q-page-select"
      );

      if(!pageSelect.options.length) {
        pages.forEach(p => {
          const option = document.createElement("option");

          option.value = p.number;
          option.textContent = `صفحة ${p.number}`;

          pageSelect.appendChild(option);
        });
      }

      select.onchange = () => {
        const n = Number(select.value);
        showPage(pageOf(n,1),false);
      };

      pageSelect.onchange = () => {
        showPage(Number(pageSelect.value),false);
      };

      const p = progress();

      showPage(
        pageOf(p.surah,p.ayah),
        true
      );

      document.getElementById("q-status").textContent =
        "تم تحميل النص القرآني والتحقق من 6236 آية و604 صفحة.";

    } catch(e) {
      data = null;
      pages = null;

      host.textContent =
        "تعذر تحميل المصحف. تأكد من وجود ملفي القرآن وبيانات الصفحات.";

      document.getElementById("q-status").textContent =
        e.message;

      console.error("Zad Quran:",e);

    } finally {
      loading = false;
    }
  }

  // --------------------------------
  // إنشاء واجهة القرآن
  // --------------------------------

  function init() {
    const main = document.querySelector("main");
    const nav = document.querySelector(".bottom-nav");

    if(
      !main ||
      !nav ||
      document.getElementById("zad-quran-page")
    ) return;

    nav.style.gridTemplateColumns = "repeat(7,1fr)";

    const button = document.createElement("button");

    button.innerHTML =
      '<span class="nav-icon">📖</span>القرآن';

    button.onclick = () => {
      nav.querySelectorAll("button").forEach(x => {
        x.classList.toggle("active",x === button);
      });

      document.querySelectorAll(".page").forEach(x => {
        x.classList.remove("active");
      });

      document.getElementById(
        "zad-quran-page"
      ).classList.add("active");

      window.scrollTo({
        top:0,
        behavior:"smooth"
      });

      if(!data) {
        loadQuran();
      } else {
        const p = progress();
        showPage(pageOf(p.surah,p.ayah),true);
      }
    };

    nav.appendChild(button);

    const page = document.createElement("section");

    page.className = "page";
    page.id = "zad-quran-page";

    page.innerHTML = `
      <h2 class="page-heading">
        📖 ختمة القرآن الكريم
      </h2>

      <div class="card">
        <h2>🌿 تقدم الختمة</h2>

        <div id="q-progress-label">
          0 / 6236 آية
        </div>

        <div class="qbar">
          <span id="q-progress-bar"></span>
        </div>

        <p id="q-last" class="small-note"></p>

        <button id="q-continue">
          متابعة القراءة
        </button>

        <button id="q-new" class="gold-button">
          بدء ختمة جديدة
        </button>
      </div>

      <div class="card q-controls">

        <label for="q-select">
          اختر السورة:
        </label>

        <select id="q-select"></select>

        <label for="q-page-select">
          اختر صفحة المصحف:
        </label>

        <select
          id="q-page-select"
          class="q-page-select"
        ></select>

        <h2 id="q-title">
          القرآن الكريم
        </h2>

        <p id="q-status" class="small-note">
          اختر السورة أو الصفحة للقراءة.
        </p>

      </div>

      <div class="q-page-navigation">
        <button id="q-next">
          الصفحة التالية ◀
        </button>

        <button id="q-prev">
          ▶ الصفحة السابقة
        </button>
      </div>

      <div class="card" id="q-reader">
        جاري تحميل القرآن...
      </div>

      <div class="q-page-navigation">
        <button id="q-next-bottom">
          الصفحة التالية ◀
        </button>

        <button id="q-prev-bottom">
          ▶ الصفحة السابقة
        </button>
      </div>

      <div class="card q-source">
        النص بالرسم العثماني من مشروع Tanzil،
        الإصدار 1.1.

        بيانات تقسيم الصفحات من Tanzil Metadata.

        المصدر:
        <a
          href="https://tanzil.net"
          target="_blank"
          rel="noopener"
          style="color:#e1d09b"
        >tanzil.net</a>
      </div>
    `;

    main.appendChild(page);

    // أزرار التنقل بين الصفحات

    function changePage(direction) {
      if(!pages) return;

      const current = Number(
        document.getElementById("q-page-select").value
      ) || 1;

      showPage(current+direction,false);

      window.scrollTo({
        top:0,
        behavior:"smooth"
      });
    }

    document.getElementById("q-next").onclick =
      () => changePage(1);

    document.getElementById("q-prev").onclick =
      () => changePage(-1);

    document.getElementById("q-next-bottom").onclick =
      () => changePage(1);

    document.getElementById("q-prev-bottom").onclick =
      () => changePage(-1);

    // متابعة الختمة

    document.getElementById("q-continue").onclick =
      () => {
        if(!data) {
          loadQuran();
          return;
        }

        const p = progress();

        showPage(
          pageOf(p.surah,p.ayah),
          true
        );

        window.scrollTo({
          top:0,
          behavior:"smooth"
        });
      };

    // بدء ختمة جديدة

    document.getElementById("q-new").onclick =
      () => {
        if(
          confirm(
            "بدء ختمة جديدة وتصفير نسبة الإنجاز؟"
          )
        ) {
          localStorage.setItem(
            KEY,
            JSON.stringify({
              surah:1,
              ayah:1,
              done:0
            })
          );

          updateProgress();

          if(data) {
            showPage(1,false);
          }

          document.getElementById("q-status").textContent =
            "بدأت ختمة جديدة. تقبّل الله منك 💚";
        }
      };

    updateProgress();
  }

  if(document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      init
    );
  } else {
    init();
  }

})();
