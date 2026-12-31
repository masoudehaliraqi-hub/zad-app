/* Zad Quran reader. Quran text is supplied verbatim by Tanzil Project. */
(() => {
  const names = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
  const KEY = "zadQuranKhatmaV1", TOTAL = 6236;
  let data = null;
  const style = document.createElement("style");
  style.textContent = `
    #zad-quran-page{display:none}#zad-quran-page.active{display:block}
    .qayah{padding:13px 7px;border-bottom:1px solid #ffffff20;line-height:2.2;font-size:23px;text-align:justify;cursor:pointer}
    .qayah.current{background:#315d3c55;border-radius:12px}
    .qayah small{display:inline-flex;border:1px solid #d6bd79;border-radius:50%;width:28px;height:28px;align-items:center;justify-content:center;font-size:12px;color:#f0d99a;margin:0 5px}
    .qbar{height:9px;background:#07140d;border-radius:20px;overflow:hidden;margin:10px 0}.qbar span{display:block;height:100%;background:#d6bd79;width:0}
    .qsource{font-size:12px;color:#b8c9b6;line-height:1.8}
  `;
  document.head.appendChild(style);
  const progress = () => { try { return JSON.parse(localStorage.getItem(KEY)||'{"surah":1,"ayah":1,"done":0}'); } catch(e) { return {surah:1,ayah:1,done:0}; } };
  function updateProgress() {
    const p=progress(), done=Math.max(0,Math.min(TOTAL,Number(p.done)||0));
    const label=document.getElementById("q-progress-label"), bar=document.getElementById("q-progress-bar"), last=document.getElementById("q-last");
    if(label) label.textContent=`${done} / ${TOTAL} آية • ${(done/TOTAL*100).toFixed(1)}%`;
    if(bar) bar.style.width=(done/TOTAL*100)+"%";
    if(last) last.textContent=`آخر موضع: سورة ${names[(p.surah||1)-1]}، الآية ${p.ayah||1}`;
  }
  function showSurah(n, jump=false) {
    if(!data) return;
    const s=data[n-1]; if(!s) return;
    document.getElementById("q-select").value=String(n);
    document.getElementById("q-title").textContent=`سورة ${names[n-1]} • ${s.ayahs.length} آية`;
    const host=document.getElementById("q-reader"); host.innerHTML="";
    s.ayahs.forEach((txt,i)=>{
      const el=document.createElement("div"); el.className="qayah"; el.id=`q-${n}-${i+1}`;
      el.append(document.createTextNode(txt+" "));
      const num=document.createElement("small"); num.textContent=String(i+1); el.appendChild(num);
      el.onclick=()=>{
        const done=data.slice(0,n-1).reduce((a,x)=>a+x.ayahs.length,0)+i+1;
        localStorage.setItem(KEY,JSON.stringify({surah:n,ayah:i+1,done}));
        host.querySelectorAll(".current").forEach(x=>x.classList.remove("current"));
        el.classList.add("current"); updateProgress();
        document.getElementById("q-status").textContent=`حُفظ موضعك: سورة ${names[n-1]}، الآية ${i+1}.`;
      };
      host.appendChild(el);
    });
    const p=progress(), a=jump&&p.surah===n?p.ayah:1, target=document.getElementById(`q-${n}-${a}`);
    if(target){target.classList.add("current");if(jump)setTimeout(()=>target.scrollIntoView({block:"center"}),100);}
    updateProgress();
  }
  async function loadQuran() {
    const host=document.getElementById("q-reader");
    try {
      const r=await fetch("./quran-data.json"); if(!r.ok) throw Error("ملف القرآن غير موجود");
      const d=await r.json();
      if(!Array.isArray(d)||d.length!==114||d.reduce((a,s)=>a+(s.ayahs||[]).length,0)!==TOTAL) throw Error("بيانات القرآن غير مكتملة");
      data=d; const select=document.getElementById("q-select");
      names.forEach((name,i)=>{const o=document.createElement("option");o.value=i+1;o.textContent=`${i+1}. ${name}`;select.appendChild(o);});
      select.onchange=()=>showSurah(Number(select.value));
      const p=progress();showSurah(p.surah||1,true);
    } catch(e) { host.textContent="تعذر تحميل القرآن. تأكد من تثبيت نسخة APK التي تحتوي على بيانات القرآن."; document.getElementById("q-status").textContent=e.message; }
  }
  function init() {
    const main=document.querySelector("main"), nav=document.querySelector(".bottom-nav");
    if(!main||!nav||document.getElementById("zad-quran-page")) return;
    nav.style.gridTemplateColumns="repeat(7,1fr)";
    const b=document.createElement("button");b.innerHTML='<span class="nav-icon">📖</span>القرآن';
    b.onclick=()=>{nav.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));document.getElementById("zad-quran-page").classList.add("active");window.scrollTo({top:0,behavior:"smooth"});if(!data)loadQuran();else{const p=progress();showSurah(p.surah||1,true);}};
    nav.appendChild(b);
    const page=document.createElement("section");page.className="page";page.id="zad-quran-page";
    page.innerHTML=`<h2 class="page-heading">📖 ختمة القرآن الكريم</h2>
      <div class="card"><h2>🌿 تقدم الختمة</h2><div id="q-progress-label">0 / 6236 آية</div><div class="qbar"><span id="q-progress-bar"></span></div><p id="q-last" class="small-note"></p>
      <button id="q-continue">متابعة القراءة</button> <button id="q-new" class="gold-button">بدء ختمة جديدة</button></div>
      <div class="card"><label for="q-select">اختر السورة:</label><select id="q-select"></select><h2 id="q-title">القرآن الكريم</h2><p id="q-status" class="small-note">اضغط على الآية التي وصلت إليها لحفظ موضعك.</p></div>
      <div class="card" id="q-reader">جاري تحميل القرآن...</div>
      <div class="card qsource">النص بالرسم العثماني من مشروع Tanzil، الإصدار 1.1، دون تغيير. المصدر: <a href="https://tanzil.net" target="_blank" rel="noopener" style="color:#e1d09b">tanzil.net</a></div>`;
    main.appendChild(page); updateProgress();
    document.getElementById("q-continue").onclick=()=>{if(!data)loadQuran();else{const p=progress();showSurah(p.surah||1,true);}};
    document.getElementById("q-new").onclick=()=>{if(confirm("بدء ختمة جديدة وتصفير نسبة الإنجاز؟")){localStorage.setItem(KEY,JSON.stringify({surah:1,ayah:1,done:0}));if(data)showSurah(1);updateProgress();document.getElementById("q-status").textContent="بدأت ختمة جديدة. تقبّل الله منك 💚";}};
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();