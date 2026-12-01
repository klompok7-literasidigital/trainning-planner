// ===== DATA =====
const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

// Pola hari latihan berdasarkan jumlah hari per minggu (0 = Senin)
const POLA_HARI = {
  2: [1, 4],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5]
};

// Template latihan per tujuan. "reps" = pengulangan, "detik" = durasi tahan/waktu
const TEMPLATE = {
  otot: [
    { judul: "Push (Dada & Tricep)", latihan: [
      { n: "Push-up", t: "reps" }, { n: "Dips kursi", t: "reps" },
      { n: "Pike push-up", t: "reps" }, { n: "Diamond push-up", t: "reps" },
      { n: "Plank tap bahu", t: "detik" }, { n: "Push-up lambat", t: "reps" }
    ]},
    { judul: "Pull (Punggung & Bicep)", latihan: [
      { n: "Superman", t: "reps" }, { n: "Row dengan handuk", t: "reps" },
      { n: "Curl botol/tas", t: "reps" }, { n: "Reverse snow angel", t: "reps" },
      { n: "Pull-up / hang", t: "detik" }, { n: "Back extension", t: "reps" }
    ]},
    { judul: "Legs (Kaki & Core)", latihan: [
      { n: "Squat", t: "reps" }, { n: "Lunge", t: "reps" },
      { n: "Glute bridge", t: "reps" }, { n: "Calf raise", t: "reps" },
      { n: "Wall sit", t: "detik" }, { n: "Plank", t: "detik" }
    ]}
  ],
  lemak: [
    { judul: "HIIT Full Body", latihan: [
      { n: "Jumping jack", t: "detik" }, { n: "High knees", t: "detik" },
      { n: "Burpee", t: "reps" }, { n: "Mountain climber", t: "detik" },
      { n: "Squat jump", t: "reps" }, { n: "Skipping tanpa tali", t: "detik" }
    ]},
    { judul: "Cardio Ringan", latihan: [
      { n: "Jalan cepat / jogging", t: "detik" }, { n: "Skipping", t: "detik" },
      { n: "Step-up tangga", t: "reps" }, { n: "Shadow boxing", t: "detik" },
      { n: "Butt kicks", t: "detik" }, { n: "Peregangan", t: "detik" }
    ]},
    { judul: "Core & Kaki Bakar Kalori", latihan: [
      { n: "Squat", t: "reps" }, { n: "Lunge lompat", t: "reps" },
      { n: "Bicycle crunch", t: "reps" }, { n: "Leg raise", t: "reps" },
      { n: "Plank", t: "detik" }, { n: "Russian twist", t: "reps" }
    ]}
  ],
  stamina: [
    { judul: "Lari Dasar", latihan: [
      { n: "Pemanasan jalan", t: "detik" }, { n: "Jogging santai", t: "detik" },
      { n: "Sprint interval", t: "detik" }, { n: "Jogging santai", t: "detik" },
      { n: "Pendinginan", t: "detik" }, { n: "Peregangan kaki", t: "detik" }
    ]},
    { judul: "Daya Tahan Tubuh", latihan: [
      { n: "Jumping jack", t: "detik" }, { n: "Step-up tangga", t: "reps" },
      { n: "Squat", t: "reps" }, { n: "Plank", t: "detik" },
      { n: "High knees", t: "detik" }, { n: "Push-up", t: "reps" }
    ]},
    { judul: "Interval Campuran", latihan: [
      { n: "Skipping", t: "detik" }, { n: "Burpee", t: "reps" },
      { n: "Mountain climber", t: "detik" }, { n: "Lunge", t: "reps" },
      { n: "Sprint di tempat", t: "detik" }, { n: "Peregangan", t: "detik" }
    ]}
  ]
};

// Takaran per level
const LEVEL = {
  pemula:   { set: 2, reps: 10, detik: 30 },
  menengah: { set: 3, reps: 12, detik: 40 },
  lanjut:   { set: 4, reps: 15, detik: 50 }
};

const NAMA_TUJUAN = {
  otot: "Membentuk otot",
  lemak: "Membakar lemak",
  stamina: "Meningkatkan stamina"
};

const KEY = "stp_data_v1";

// ===== ELEMEN =====
const $ = (id) => document.getElementById(id);
const form = $("plannerForm");
const hasil = $("hasil");

// ===== STATE =====
let state = null; // { profil, rencana }

// ===== LOGIKA =====
function buatRencana(profil) {
  const hariLatihan = POLA_HARI[profil.hari];
  const templates = TEMPLATE[profil.tujuan];
  const takaran = LEVEL[profil.level];
  const jumlahLatihan = Math.min(6, Math.max(3, Math.round(profil.durasi / 10)));

  let urutan = 0;
  return HARI.map((nama, idx) => {
    if (!hariLatihan.includes(idx)) {
      return { hari: nama, istirahat: true };
    }
    const tpl = templates[urutan % templates.length];
    urutan++;

    const items = tpl.latihan.slice(0, jumlahLatihan).map((l, i) => {
      const takar = l.t === "reps"
        ? `${takaran.set} x ${takaran.reps} reps`
        : `${takaran.set} x ${takaran.detik} detik`;
      return { id: `${idx}-${i}`, teks: `${l.n} — ${takar}`, selesai: false };
    });

    return { hari: nama, judul: tpl.judul, items: items };
  });
}

function simpan() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* abaikan */ }
}

function muat() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

// ===== TAMPILAN =====
function render() {
  if (!state) { hasil.classList.add("hidden"); return; }
  const { profil, rencana } = state;
  hasil.classList.remove("hidden");

  $("sapaan").textContent = `Halo, ${profil.nama}! 👋`;
  $("ringkasan").textContent =
    `Tujuan: ${NAMA_TUJUAN[profil.tujuan]} • Level: ${profil.level} • ` +
    `${profil.hari} hari/minggu • ${profil.durasi} menit/sesi`;

  const jadwal = $("jadwal");
  jadwal.innerHTML = "";

  let totalItem = 0, doneItem = 0, totalSesi = 0, doneSesi = 0;

  rencana.forEach((h, hIdx) => {
    const card = document.createElement("div");
    card.className = "day";

    const judulHari = document.createElement("h3");
    judulHari.textContent = h.hari;
    card.appendChild(judulHari);

    if (h.istirahat) {
      card.classList.add("rest");
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "😴 Hari istirahat — pulihkan ototmu.";
      card.appendChild(p);
      jadwal.appendChild(card);
      return;
    }

    totalSesi++;
    const semuaDone = h.items.every((i) => i.selesai);
    if (semuaDone) { doneSesi++; card.classList.add("done"); }

    if (semuaDone) {
      const b = document.createElement("span");
      b.className = "badge";
      b.textContent = "SELESAI";
      judulHari.appendChild(b);
    }

    const j = document.createElement("div");
    j.className = "judul";
    j.textContent = h.judul;
    card.appendChild(j);

    const ul = document.createElement("ul");
    h.items.forEach((it, iIdx) => {
      totalItem++;
      if (it.selesai) doneItem++;

      const li = document.createElement("li");
      if (it.selesai) li.classList.add("checked");

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = it.selesai;
      cb.addEventListener("change", () => toggle(hIdx, iIdx));

      const span = document.createElement("span");
      span.textContent = it.teks;

      li.appendChild(cb);
      li.appendChild(span);
      li.addEventListener("click", (e) => {
        if (e.target !== cb) { cb.checked = !cb.checked; toggle(hIdx, iIdx); }
      });
      ul.appendChild(li);
    });
    card.appendChild(ul);
    jadwal.appendChild(card);
  });

  const persen = totalItem ? Math.round((doneItem / totalItem) * 100) : 0;
  $("progressFill").style.width = persen + "%";
  $("progressText").textContent = persen + "%";
  $("statSesi").textContent = `${doneSesi}/${totalSesi}`;
  $("statLatihan").textContent = `${doneItem}/${totalItem}`;
  $("statMenit").textContent = doneSesi * profil.durasi;
}

function toggle(hIdx, iIdx) {
  const item = state.rencana[hIdx].items[iIdx];
  item.selesai = !item.selesai;
  simpan();
  render();
}

// ===== EVENT =====
$("hari").addEventListener("input", (e) => { $("hariLabel").textContent = e.target.value; });
$("durasi").addEventListener("input", (e) => { $("durasiLabel").textContent = e.target.value; });

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const profil = {
    nama: $("nama").value.trim(),
    tujuan: $("tujuan").value,
    level: $("level").value,
    hari: parseInt($("hari").value, 10),
    durasi: parseInt($("durasi").value, 10)
  };
  state = { profil: profil, rencana: buatRencana(profil) };
  simpan();
  render();
  hasil.scrollIntoView({ behavior: "smooth" });
});

$("resetBtn").addEventListener("click", () => {
  if (confirm("Yakin ingin menghapus jadwal dan progresmu?")) {
    state = null;
    try { localStorage.removeItem(KEY); } catch (e) { /* abaikan */ }
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

$("hitungBmi").addEventListener("click", () => {
  const tb = parseFloat($("tb").value) / 100;
  const bb = parseFloat($("bb").value);
  const out = $("bmiHasil");
  if (!tb || !bb) { out.textContent = "Isi tinggi dan berat badan dulu."; return; }
  const bmi = bb / (tb * tb);
  let kat = "Normal";
  if (bmi < 18.5) kat = "Kurus";
  else if (bmi >= 25 && bmi < 30) kat = "Kelebihan berat badan";
  else if (bmi >= 30) kat = "Obesitas";
  out.textContent = `BMI kamu ${bmi.toFixed(1)} (${kat}).`;
});

// ===== INIT =====
state = muat();
if (state) {
  $("nama").value = state.profil.nama;
  $("tujuan").value = state.profil.tujuan;
  $("level").value = state.profil.level;
  $("hari").value = state.profil.hari;
  $("hariLabel").textContent = state.profil.hari;
  $("durasi").value = state.profil.durasi;
  $("durasiLabel").textContent = state.profil.durasi;
}
render();
