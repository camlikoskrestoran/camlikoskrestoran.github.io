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
