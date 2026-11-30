import type pathyGenieEn from "./pathy-genie-en";

type Shape<T> = { [K in keyof T]: T[K] extends string ? string : Shape<T[K]> };

const pathyGenieId = {
  button: "Buka bantuan Pathy",
  panel: "Panduan bantuan Pathy",
  close: "Tutup bantuan Pathy",
  figure: "Tutup Pathy",
  greeting: "Hai, aku Pathy!",
  greetingNamed: "Hai {name}, aku Pathy!",
  ask: "Apa yang bisa aku bantu?",
  back: "Kembali ke pilihan",
  go: "Antar aku ke sana",
  stepOf: "Langkah {index} dari {total}",
  next: "Langkah berikutnya",
  topics: {
    upload: {
      label: "Upload CV dan baca skornya",
      step1:
        "Buka tab Chat, lalu lampirkan CV kamu (PDF, DOCX, atau gambar) lewat tombol Upload CV.",
      step2: "Tekan Analyze, aku baca, kasih skor, dan cek CV kamu.",
      step3:
        "Kartu skor muncul di chat. Buka Full report buat lihat semua dimensinya.",
      step4: "Tekan Continue in chat buat tanya apa pun soal hasilnya.",
    },
    chat: {
      label: "Tanya chat soal CV aku",
      step1: "Masuk ke tab Chat, lampirkan CV, lalu tekan Analyze.",
      step2:
        "Tulis pertanyaan kamu di kotak chat, misalnya 'Ringkasan aku sudah cukup kuat?'.",
      step3:
        "Aku jawab pakai angka dari CV kamu sendiri, dan kamu bisa lanjut di percakapan yang sama.",
    },
    match: {
      label: "Cocokkan CV aku ke lowongan",
      step1: "Buka My CVs dan pilih CV yang mau dipakai.",
      step2: "Buka workspace-nya dan cari panel kecocokan lowongan.",
      step3: "Tempel deskripsi lowongan, lalu tekan Match with my CV.",
    },
    lowScore: {
      label: "Kenapa skor aku rendah?",
      step1:
        "Buka Full report. Tiap dimensi punya skor dan buktinya sendiri-sendiri.",
      step2: "Lihat daftar Top fixes, di situ poin paling banyak bisa diambil.",
      step3:
        "Buka workspace, terapkan perbaikan yang kamu suka, lalu bandingkan skor barunya di Reports.",
    },
    history: {
      label: "Di mana riwayat, My CVs, dan Reports?",
      step1:
        "Chat lama ada di panel riwayat, dibuka dari tombol menu di kiri atas.",
      step2:
        "My CVs berisi semua file yang pernah kamu upload, ada Report dan Edit.",
      step3:
        "Reports menyimpan satu laporan per versi CV supaya bisa dibandingkan.",
    },
  },
} as const satisfies Shape<typeof pathyGenieEn>;
export default pathyGenieId;
