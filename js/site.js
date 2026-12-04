// Camlı Köşk — site.js
(function () {
  // Açık / kapalı durumu (İstanbul saatiyle, her gün 10.00 – 02.00)
  function openStatus() {
    var parts;
    try {
      parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    } catch (e) { return; }
    var h = 0;
    parts.forEach(function (p) { if (p.type === "hour") h = parseInt(p.value, 10) % 24; });
    var open = h >= 10 || h < 2;
    var text = open ? "Şu an açığız, 02.00'ye kadar" : "Şu an kapalıyız, 10.00'da açılıyoruz";
    document.querySelectorAll("[data-open-status]").forEach(function (el) {
      el.textContent = text;
      el.classList.toggle("is-open", open);
    });
  }
  openStatus();
  setInterval(openStatus, 60000);

  // Menü sayfası: görünen bölümün etiketini işaretle
  var chips = document.querySelectorAll(".chips a");
  if (chips.length && "IntersectionObserver" in window) {
    var byId = {};
    chips.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        chips.forEach(function (a) { a.classList.remove("is-active"); });
        var a = byId[en.target.id];
        if (a) {
          a.classList.add("is-active");
          var row = a.parentElement;
          row.scrollTo({ left: a.offsetLeft - row.offsetLeft - 16, behavior: "smooth" });
        }
      });
    }, { rootMargin: "-130px 0px -65% 0px" });
    document.querySelectorAll(".menu-sec").forEach(function (s) { io.observe(s); });
  }

  // Rezervasyon formu: bilgileri WhatsApp mesajına çevirir, hiçbir yere kaydetmez
  var form = document.getElementById("rez-form");
  if (form) {
    var err = document.getElementById("rez-error");
    var d = form.elements.tarih;
    var now = new Date();
    var iso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    d.min = iso; d.value = iso;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ad = form.elements.ad.value.trim();
      var kisi = parseInt(form.elements.kisi.value, 10);
      if (!ad) { err.textContent = "Adınızı yazın, rezervasyonu o isimle açalım."; err.hidden = false; form.elements.ad.focus(); return; }
      if (!d.value || !form.elements.saat.value) { err.textContent = "Tarih ve saati seçin."; err.hidden = false; return; }
      if (!kisi || kisi < 1) { err.textContent = "Kaç kişi geleceğinizi yazın."; err.hidden = false; form.elements.kisi.focus(); return; }
      err.hidden = true;
      var t = d.value.split("-");
      var msg = "Merhaba, rezervasyon yaptırmak istiyorum.\n" +
        "İsim: " + ad + "\n" +
        "Tarih: " + t[2] + "." + t[1] + "." + t[0] + "\n" +
        "Saat: " + form.elements.saat.value + "\n" +
        "Kişi sayısı: " + kisi;
      var not = form.elements.not.value.trim();
      if (not) msg += "\nNot: " + not;
      window.open("https://wa.me/905353690400?text=" + encodeURIComponent(msg), "_blank", "noopener");
    });
  }
})();

// Çerez onayı ve ölçüm (Google Analytics, Google Ads, Meta Pixel): yalnızca "Kabul et" denirse yüklenir
(function () {
  var KEY = "ck-onay";
  function load() {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=G-PKY26M7MS9";
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", "G-PKY26M7MS9");
    window.gtag("config", "AW-17478593810");
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", "1689319098932543");
    window.fbq("track", "PageView");
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      if (a.href.indexOf("wa.me") > -1) { window.gtag("event", "whatsapp_tiklama"); window.fbq("track", "Contact"); }
      else if (a.href.indexOf("tel:") === 0) { window.gtag("event", "telefon_tiklama"); window.fbq("track", "Contact"); }
    });
  }
  var v = null;
  try { v = localStorage.getItem(KEY); } catch (e) {}
  if (v === "evet") { load(); return; }
  if (v === "hayir") return;
  var b = document.createElement("div");
  b.className = "cerez";
  b.setAttribute("role", "region");
  b.setAttribute("aria-label", "Çerez tercihi");
  b.innerHTML = '<p>Ziyaretleri ölçmek ve reklamlarımızı iyileştirmek için çerez kullanıyoruz. <a href="/gizlilik/">Ayrıntılar</a></p>' +
    '<div><button type="button" class="btn btn-gold" data-c="evet">Kabul et</button>' +
    '<button type="button" class="btn cerez-no" data-c="hayir">Reddet</button></div>';
  document.body.appendChild(b);
  b.addEventListener("click", function (e) {
    var c = e.target.getAttribute && e.target.getAttribute("data-c");
    if (!c) return;
    try { localStorage.setItem(KEY, c); } catch (x) {}
    b.remove();
    if (c === "evet") load();
  });
})();
