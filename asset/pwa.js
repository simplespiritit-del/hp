// Mendaftarkan service worker (hanya berjalan di https atau localhost)
if ("serviceWorker" in navigator) {
  addEventListener("load", () => {
    navigator.serviceWorker
      .register("sw.js")
      .catch((e) => console.warn("PWA:", e));
  });
}

// Tombol kembali: ke halaman sebelumnya jika berasal dari situs ini,
// selain itu mengikuti href (index.html)
document.querySelector(".back")?.addEventListener("click", (e) => {
  if (history.length > 1 && document.referrer.startsWith(location.origin + "/")) {
    e.preventDefault();
    history.back();
  }
});

// Pop up instalasi, hanya di halaman yang punya #installDialog (index.html)
const dialog = document.getElementById("installDialog");
const terpasang =
  matchMedia("(display-mode: standalone)").matches || navigator.standalone;

if (dialog && !terpasang) {
  const KUNCI = "ss-install-ditawarkan";
  const tombol = document.getElementById("installBtn");
  const petunjuk = document.getElementById("installHint");
  const tombolBawah = document.getElementById("installMain");
  let prompt = null;
  let jeda;

  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    prompt = e;
    tombol.hidden = false;
  });
  addEventListener("appinstalled", () => {
    dialog.close();
    tombolBawah.hidden = true;
  });

  // Dialog instal bawaan browser; false jika tidak tersedia
  const instalLangsung = () => {
    if (!prompt) return false;
    dialog.close();
    prompt.prompt();
    prompt = null;
    return true;
  };

  // Browser tidak menyediakan instal otomatis (mis. iPhone)
  const tampilkanPetunjuk = () => {
    const ios =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    petunjuk.textContent = ios
      ? "Ketuk tombol Bagikan, lalu pilih \u201CTambah ke Layar Utama\u201D."
      : "Buka menu browser (\u22EE), lalu pilih \u201CInstal aplikasi\u201D atau \u201CTambahkan ke layar utama\u201D.";
    tombol.hidden = true;
  };

  tombol.onclick = () => instalLangsung() || tampilkanPetunjuk();

  tombolBawah.hidden = false;
  tombolBawah.onclick = () => {
    clearTimeout(jeda);
    if (instalLangsung()) return;
    tampilkanPetunjuk();
    dialog.showModal();
  };
  document.getElementById("installLater").onclick = () => dialog.close();

  // localStorage bisa diblokir; pop up tetap tampil tanpa error
  let sudah = false;
  try {
    sudah = localStorage.getItem(KUNCI) === "1";
  } catch {}

  if (!sudah) {
    // Jeda singkat agar browser sempat mengirim beforeinstallprompt
    jeda = setTimeout(() => {
      dialog.showModal();
      try {
        localStorage.setItem(KUNCI, "1");
      } catch {}
    }, 1200);
  }
}
