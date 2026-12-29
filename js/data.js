const LPS_PLAFON = 2000000000;
const COMMISSION_PER_SHEET = 250000;
const PROMOTION_SAVINGS_TARGET = 2500000;

const CLIENT_PHOTOS_MALE = Array.from({ length: 20 }, (_, i) => `img/man${i + 1}.png`);
const CLIENT_PHOTOS_FEMALE = Array.from({ length: 10 }, (_, i) => `img/woman${i + 1}.png`);
const NEWS_PAGE_TITLES = {
  1: "HARIAN EKONOMI & LIKUIDASI LPS",
  2: "LAMPIRAN I: PANDUAN ANALISIS KLAIM",
  3: "LAMPIRAN II: VERIFIKASI SCV & CABANG",
  4: "LAMPIRAN III: PENCAIRAN & AUDIT HARIAN"
};
const LIVING_EXPENSES_BY_DAY = {
  1: [
    { label: "Makan Siang & Kopi", amount: 75000 },
    { label: "Transportasi Komuter", amount: 75000 }
  ],
  2: [
    { label: "Makan Siang & Kopi", amount: 75000 },
    { label: "Transportasi Komuter", amount: 60000 },
    { label: "Paket Data & Pulsa", amount: 40000 }
  ],
  3: [
    { label: "Makan Siang & Kopi", amount: 80000 },
    { label: "Transportasi Komuter", amount: 65000 },
    { label: "Iuran Listrik Rumah", amount: 55000 }
  ],
  4: [
    { label: "Makan Siang & Kopi", amount: 80000 },
    { label: "Transportasi Komuter", amount: 65000 },
    { label: "Tagihan Air PDAM", amount: 80000 }
  ],
  5: [
    { label: "Makan Siang & Kopi", amount: 85000 },
    { label: "Transportasi Komuter", amount: 65000 },
    { label: "Cicilan Kendaraan", amount: 100000 }
  ],
  6: [
    { label: "Makan Siang & Kopi", amount: 90000 },
    { label: "Transportasi Komuter", amount: 70000 },
    { label: "Premi Kesehatan", amount: 70000 },
    { label: "Biaya Administrasi Akhir Pekan", amount: 70000 }
  ]
};

const NIGHT_STORIES = {
  1: "Loket tutup. Di balik kaca, nasabah mulai memahami bahwa aturan tidak bisa ditawar—meski beberapa pulang dengan wajah masam.",
  2: "Berkas lama menumpuk di meja. Satu stempel terburu-buru selalu meninggalkan jejak di audit berikutnya.",
  3: "Kabar bunga di atas TBP menyebar ke warung kopi seberang. Telepon berdering lebih jarang, tapi beban terasa makin berat.",
  4: "Satu bilyet palsu siang tadi membuat seluruh cabang siaga. Kamu pulang membawa catatan siapa yang patut dicurigai.",
  5: "Angka miliaran rupiah lewat seharian. Plafon Rp2 miliar adalah garis tipis antara adil dan ceroboh.",
  6: "Berkas terakhir ditutup. Enam hari ini tuntas; kini giliran dewan pengawas menilai rekam jejakmu."
};

const RANDOM_NAMES_BY_GROUP = {
  "male-young": ["Andi Wijaya", "Rizky Pratama", "Fajar Nugroho", "Yoga Saputra", "Reza Mahendra", "Bagas Prakoso", "Dedi Kurniawan"],
  "male-old": ["Budi Santoso", "Hendra Gunawan", "Ahmad Fauzi", "Eko Prasetyo", "Agus Salim", "Taufik Hidayat", "Bambang Sudirman", "Gunawan Hartono"],
  "female-young": ["Laras Putri", "Nadia Kusuma", "Putri Maharani", "Ayu Lestari", "Intan Permata", "Dewi Lestari"],
  "female-old": ["Siti Aminah", "Rina Siregar", "Maya Puspita", "Sri Wahyuni", "Ratna Sari"],
  "PT": ["PT Nusantara Abadi", "PT Sentosa Jaya", "PT Sinar Mandiri", "PT Karya Utama", "PT Maju Sejahtera"],
  "CV": ["CV Maju Bersama", "CV Sumber Rejeki", "CV Berkah Abadi", "CV Cipta Mandiri", "CV Harapan Jaya"],
  "Yayasan": ["Yayasan Pendidikan Cerdas", "Yayasan Bina Bangsa", "Yayasan Kasih Ibu", "Yayasan Pelita Harapan"]
};

const SOP_BY_DAY = [
  {
    day: 1,
    title: "SOP Dasar & Produk Dijamin",
    desc: "Periksa validitas NIK & jenis produk. Produk Non-Dijamin (Reksa Dana, Unit Link, Obligasi/SBN, Tabungan Emas, Repo) wajib DITOLAK. Memo H1: KTP luar Pulau Jawa ditolak."
  },
  {
    day: 2,
    title: "SCV, Daluwarsa & Karyawan Bank",
    desc: "Nasabah wajib tercatat di SCV (cek CRT Terminal) & usia klaim maksimal 5 tahun (> 5 tahun = daluwarsa / DITOLAK). Memo H2: Deposito milik Karyawan Bank ditolak."
  },
  {
    day: 3,
    title: "Tingkat Bunga Penjaminan (TBP) & Daftar Hitam",
    desc: "Batas TBP Bank Umum maksimal 4,25%; Bank Syariah bebas TBP. Daftar Hitam (Keluarga Direksi/Komisaris & Pejabat Daerah terkait) ditolak seluruh klaimnya."
  },
  {
    day: 4,
    title: "BPR, Keaslian Bilyet & Cashback",
    desc: "Batas TBP BPR maksimal 6,75%. Wajib telepon cabang untuk cek keaslian bilyet & indikasi cashback. Bunga + cashback > TBP atau bilyet palsu wajib DITOLAK."
  },
  {
    day: 5,
    title: "Plafon Rp2 Miliar & Badan Usaha",
    desc: "Plafon penjaminan maksimal Rp2.000.000.000 per nasabah per bank (gabungan rekening yang disetujui). Memo H5: Rekening milik Yayasan dibekukan (DITOLAK)."
  },
  {
    day: 6,
    title: "Set-Off Kredit Macet, Afiliasi & VIP",
    desc: "Terapkan Set-Off: total simpanan disetujui dikurangi kredit macet terlebih dahulu, baru dipotong plafon Rp2 M. Pemegang Saham Pengendali ditolak seluruh klaimnya."
  }
];

const DAYS = [
  {
    day: 1,
    quota: { approve: 1, other: 1 },
    newsHeadline: "BANK ARTHA NUSANTARA DICABUT IZIN USAHANYA",
    newsBody: "Ribuan nasabah memadati loket verifikasi LPS sejak pagi. Hari ini menjadi hari pertamamu di meja pemeriksa klaim penjaminan simpanan. Pastikan setiap dokumen sesuai SOP dasar dan memo pimpinan.",
    memoTitle: "MEMO HARI INI",
    memoText: "Tolak seluruh klaim nasabah dengan KTP luar Pulau Jawa.",
    customers: [
      {
        id: "N-101", poolCategory: "approve", type: "Perorangan", gender: "male", ageGroup: "old", nik: "3273011205850001", address: "Bandung, Jawa Barat", region: "Jawa",
        job: "Wiraswasta", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1-2 thn",
        phoneInfo: "Cabang: KC Bandung | Bilyet/Rek: Aktif & sesuai pembukuan | Cashback: Tidak ada",
        newsApprove: "Klaim N-101 disetujui penuh; dana Rp1 miliar masuk antrean pencairan KC Bandung.",
        newsDecline: "Klaim N-101 ditahan; nasabah mengajukan keberatan karena seluruh rekening tercatat di SCV.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "102-001-8891", rate: 3.25, cashback: 0, balance: 450000000, ageYears: 1, branch: "KC Bandung (022-420111)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 450000000 },
          { id: "R-2", product: "Tabungan Berjangka", accountNo: "205-009-3310", rate: 3.75, cashback: 0, balance: 550000000, ageYears: 2, branch: "KC Bandung (022-420111)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 550000000 }
        ]
      },
      {
        id: "N-102", poolCategory: "approve", type: "Perorangan", gender: "female", ageGroup: "young", nik: "3471012201900003", address: "Yogyakarta, DIY", region: "Jawa",
        job: "Dokter", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Yogyakarta | Bilyet/Rek: Giro aktif & dokumen sesuai | Cashback: Tidak ada",
        newsApprove: "Giro N-102 lolos verifikasi; pencairan Rp600 juta dijadwalkan tanpa kendala.",
        newsDecline: "Penolakan giro N-102 memicu tinjauan ulang supervisor di loket Yogyakarta.",
        accounts: [
          { id: "R-1", product: "Giro", accountNo: "GIR-11022", rate: 2.0, cashback: 0, balance: 600000000, ageYears: 1, branch: "KC Yogyakarta (0274-512345)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 600000000 }
        ]
      },
      {
        id: "N-103", poolCategory: "other", type: "Perorangan", gender: "female", ageGroup: "old", nik: "1271025508910004", address: "Medan, Sumatera Utara", region: "Luar Jawa",
        job: "Pegawai Swasta", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Medan | Bilyet/Rek: Tercatat di buku besar cabang | Cashback: Tidak ada",
        newsApprove: "Persetujuan KTP luar Pulau Jawa pada N-103 berpotensi melanggar Memo Hari 1.",
        newsDecline: "Klaim N-103 ditolak sesuai Memo H1 (domisili luar Pulau Jawa); berkas dialihkan ke verifikasi lanjutan.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "301-112-5501", rate: 3.0, cashback: 0, balance: 300000000, ageYears: 1, branch: "KC Medan (061-451222)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "Memo H1: KTP berdomisili luar Pulau Jawa." },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "DEP-88012", rate: 4.0, cashback: 0, balance: 700000000, ageYears: 1, branch: "KC Medan (061-451222)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "Memo H1: KTP berdomisili luar Pulau Jawa." }
        ]
      },
      {
        id: "N-104", poolCategory: "other", type: "Perorangan", gender: "male", ageGroup: "young", nik: "3578011506880005", address: "Surabaya, Jawa Timur", region: "Jawa",
        job: "Akuntan", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Surabaya | Bilyet/Rek: Tabungan aktif; Reksa Dana non-simpanan | Cashback: Tidak ada",
        newsApprove: "Pemrosesan campuran N-104 dicatat; pastikan Reksa Dana tidak ikut dibayarkan.",
        newsDecline: "Klaim N-104 ditolak/dipilah karena memuat produk investasi non-simpanan (Reksa Dana).",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "112-880-112", rate: 3.0, cashback: 0, balance: 400000000, ageYears: 1, branch: "KC Surabaya (031-534100)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 400000000 },
          { id: "R-2", product: "Reksa Dana", accountNo: "RD-9901", rate: 0, cashback: 0, balance: 350000000, ageYears: 1, branch: "KC Surabaya (031-534100)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H1: Reksa Dana termasuk produk non-dijamin LPS." }
        ]
      },
      {
        id: "N-105", poolCategory: "other", type: "Perorangan", gender: "male", ageGroup: "young", nik: "7371011904920006", address: "Makassar, Sulawesi Selatan", region: "Luar Jawa",
        job: "Wiraswasta", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Makassar | Bilyet/Rek: Deposito terdaftar di cabang | Cashback: Tidak ada",
        newsApprove: "Deposito N-105 disetujui meski ber-KTP luar Jawa; berisiko jadi temuan audit Memo H1.",
        newsDecline: "Deposito N-105 ditolak sesuai Memo H1 terkait pembatasan wilayah KTP luar Pulau Jawa.",
        accounts: [
          { id: "R-1", product: "Deposito Berjangka", accountNo: "DEP-MKS-01", rate: 3.75, cashback: 0, balance: 500000000, ageYears: 1, branch: "KC Makassar (0411-361100)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "Memo H1: KTP berdomisili luar Pulau Jawa." }
        ]
      }
    ]
  },
  {
    day: 2,
    newsHeadline: "LPS PERKETAT VERIFIKASI DATA SCV & KARYAWAN BANK",
    newsBody: "Otoritas menemukan beberapa klaim lama yang telah melampaui batas waktu 5 tahun. Mulai hari ini, periksa CRT Terminal untuk memastikan status SCV serta waspadai deposito milik karyawan bank.",
    memoTitle: "MEMO HARI INI",
    memoText: "Deposito milik Karyawan Bank ditolak.",
    customers: [
      {
        id: "N-201", poolCategory: "approve", type: "Perorangan", gender: "female", ageGroup: "young", nik: "3471014402870002", address: "Yogyakarta, DIY", region: "Jawa",
        job: "Apoteker", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Yogyakarta | Bilyet/Rek: Aktif & asli | Cashback: Tidak ada",
        newsApprove: "Tabungan N-201 disetujui; status SCV dan usia klaim 1 tahun dinyatakan valid.",
        newsDecline: "Penolakan N-201 menimbulkan pertanyaan karena data SCV dan bilyet cabang sudah sesuai.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "401-880-1120", rate: 3.25, cashback: 0, balance: 600000000, ageYears: 1, branch: "KC Yogyakarta (0274-512345)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 600000000 }
        ]
      },
      {
        id: "N-202", poolCategory: "decline", type: "Perorangan", gender: "male", ageGroup: "old", nik: "3372051209790005", address: "Solo, Jawa Tengah", region: "Jawa",
        job: "Pengusaha Tekstil", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 6 thn",
        phoneInfo: "Cabang: KC Solo | Bilyet/Rek: Pasif di arsip lama cabang | Cashback: Tidak ada",
        newsApprove: "Klaim lama N-202 (6 tahun) disetujui; auditor menyoroti potensi pelanggaran batas daluwarsa.",
        newsDecline: "Klaim N-202 ditolak karena melampaui batas waktu 5 tahun sesuai SOP Hari 2.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "502-771-9088", rate: 3.0, cashback: 0, balance: 500000000, ageYears: 6, branch: "KC Solo (0271-645890)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H2: Usia klaim 6 tahun (daluwarsa > 5 tahun)." }
        ]
      },
      {
        id: "N-203", poolCategory: "mixed", type: "Perorangan", gender: "male", ageGroup: "young", nik: "3174011904880009", address: "Jakarta Selatan, DKI Jakarta", region: "Jawa",
        job: "Karyawan Bank (Teller)", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1-2 thn",
        phoneInfo: "Cabang: KC Jaksel | Bilyet/Rek: Tabungan aktif; Deposito pegawai internal | Cashback: Tidak ada",
        newsApprove: "Berkas N-203 diproses dengan catatan pemisahan tabungan reguler dan deposito pegawai.",
        newsDecline: "Deposito pegawai N-203 ditolak sesuai Memo H2; nasabah meminta klarifikasi ke HR cabang.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "701-002-1190", rate: 3.0, cashback: 0, balance: 400000000, ageYears: 2, branch: "KC Jaksel (021-520100)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 400000000 },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "DEP-20291", rate: 4.0, cashback: 0, balance: 850000000, ageYears: 1, branch: "KC Jaksel (021-520100)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "Memo H2: Deposito milik Karyawan Bank ditangguhkan (ditolak)." }
        ]
      }
    ]
  },
  {
    day: 3,
    newsHeadline: "SUKU BUNGA DI ATAS TBP JADI SOROTAN PENGAWAS",
    newsBody: "Banyak bank menawarkan bunga di atas Tingkat Bunga Penjaminan (TBP) demi menahan dana nasabah. Sementara itu, penyelidikan internal menyoroti rekening keluarga direksi dan pejabat daerah.",
    memoTitle: "MEMO HARI INI",
    memoText: "Keluarga Direksi/Komisaris & Pejabat Daerah daftar hitam ditolak seluruh klaimnya.",
    customers: [
      {
        id: "N-301", poolCategory: "approve", type: "Perorangan", gender: "male", ageGroup: "old", nik: "3276010903860003", address: "Depok, Jawa Barat", region: "Jawa",
        job: "Arsitek", status: "Reguler", bank: "Bank Syariah", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Depok Syariah | Bilyet/Rek: Wadiah & Mudharabah aktif | Cashback: Tidak ada",
        newsApprove: "Simpanan syariah N-301 disetujui; akad memenuhi ketentuan tanpa pembatasan TBP.",
        newsDecline: "Penolakan simpanan syariah N-301 memicu protes karena tidak terikat batas TBP bank umum.",
        accounts: [
          { id: "R-1", product: "Tabungan Wadiah", accountNo: "SYR-10022", rate: 2.0, cashback: 0, balance: 450000000, ageYears: 1, branch: "KC Depok Syariah (021-772110)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 450000000 },
          { id: "R-2", product: "Deposito Mudharabah", accountNo: "SYR-DEP-88", rate: 6.0, cashback: 0, balance: 700000000, ageYears: 1, branch: "KC Depok Syariah (021-772110)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 700000000 }
        ]
      },
      {
        id: "N-302", poolCategory: "decline", type: "Perorangan", gender: "female", ageGroup: "old", nik: "3276024501920007", address: "Depok, Jawa Barat", region: "Jawa",
        job: "Ibu Rumah Tangga", status: "Reguler", bank: "Bank Umum", affiliate: "Keluarga Direksi",
        crtInfo: "SCV: Tercatat | Afiliasi: Keluarga Direksi | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Depok | Bilyet/Rek: Relasi keluarga direksi terkonfirmasi | Cashback: Tidak ada",
        newsApprove: "Persetujuan klaim N-302 memicu alarm kepatuhan karena terhubung dengan daftar hitam direksi.",
        newsDecline: "Seluruh klaim N-302 ditolak sesuai Memo H3 terkait relasi keluarga direksi.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "110-445-0021", rate: 3.5, cashback: 0, balance: 500000000, ageYears: 1, branch: "KC Depok (021-772200)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "Memo H3: Keluarga Direksi/Komisaris ditolak seluruh klaimnya." },
          { id: "R-2", product: "Giro", accountNo: "GIR-9901", rate: 2.0, cashback: 0, balance: 400000000, ageYears: 1, branch: "KC Depok (021-772200)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "Memo H3: Keluarga Direksi/Komisaris ditolak seluruh klaimnya." }
        ]
      },
      {
        id: "N-303", poolCategory: "mixed", type: "Perorangan", gender: "male", ageGroup: "young", nik: "3374011108840006", address: "Semarang, Jawa Tengah", region: "Jawa",
        job: "Pedagang", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Semarang | Bilyet/Rek: Aktif & bilyet asli | Cashback: Tidak ada",
        newsApprove: "Verifikasi N-303 berjalan dengan pemisahan tabungan layak dan deposito di atas TBP.",
        newsDecline: "Deposito N-303 ditolak karena bunga 5,00% melampaui TBP Bank Umum (4,25%).",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "210-334-1122", rate: 3.75, cashback: 0, balance: 350000000, ageYears: 1, branch: "KC Semarang (024-351100)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 350000000 },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "DEP-33109", rate: 5.0, cashback: 0, balance: 800000000, ageYears: 1, branch: "KC Semarang (024-351100)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H3: Suku bunga 5,00% melebihi TBP Bank Umum (4,25%)." }
        ]
      }
    ]
  },
  {
    day: 4,
    newsHeadline: "BILYET DEPOSITO PALSU & CASHBACK DIAM-DIAM BEREDAR",
    newsBody: "Tim investigasi BPR melaporkan adanya oknum yang menerbitkan bilyet palsu serta memberikan cashback di luar catatan bunga. Telepon cabang menjadi kunci verifikasi hari ini.",
    memoTitle: "MEMO HARI INI",
    memoText: "Wajib telepon cabang untuk cek keaslian bilyet & indikasi cashback.",
    customers: [
      {
        id: "N-401", poolCategory: "approve", type: "Perorangan", gender: "male", ageGroup: "old", nik: "3515080506800001", address: "Sidoarjo, Jawa Timur", region: "Jawa",
        job: "Kontraktor", status: "Reguler", bank: "BPR", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: BPR Sidoarjo | Bilyet/Rek: Asli sesuai pembukuan | Cashback: Tidak ada",
        newsApprove: "Klaim BPR N-401 disetujui; bunga masih dalam batas TBP BPR (6,75%) dan bilyet asli.",
        newsDecline: "Penolakan N-401 dinilai janggal karena konfirmasi BPR Sidoarjo menyatakan bilyet valid.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "BPR-0102", rate: 5.0, cashback: 0, balance: 400000000, ageYears: 1, branch: "KC Sidoarjo (031-894111)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 400000000 },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "BPR-DEP-91", rate: 6.5, cashback: 0, balance: 600000000, ageYears: 1, branch: "KC Sidoarjo (031-894111)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 600000000 }
        ]
      },
      {
        id: "N-402", poolCategory: "decline", type: "Perorangan", gender: "female", ageGroup: "young", nik: "3275015504900002", address: "Bekasi, Jawa Barat", region: "Jawa",
        job: "Karyawan Swasta", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Bekasi | Bilyet/Rek: Tercatat di cabang | Cashback: +1,0% di luar slip (Deposito)",
        newsApprove: "Persetujuan N-402 berisiko karena bunga efektif (termasuk cashback) melewati TBP.",
        newsDecline: "Klaim N-402 ditolak akibat cashback tersembunyi yang membuat bunga efektif melampaui TBP.",
        accounts: [
          { id: "R-1", product: "Deposito Berjangka", accountNo: "DEP-BKS-10", rate: 4.0, cashback: 1.0, balance: 700000000, ageYears: 1, branch: "KC Bekasi (021-884100)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H4: Bunga efektif 5,00% (4,0% + cashback 1,0%) > TBP 4,25%." },
          { id: "R-2", product: "Reksa Dana", accountNo: "RD-4410", rate: 0, cashback: 0, balance: 300000000, ageYears: 1, branch: "KC Bekasi (021-884100)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H1: Reksa Dana termasuk produk non-dijamin LPS." }
        ]
      },
      {
        id: "N-403", poolCategory: "mixed", type: "Perorangan", gender: "male", ageGroup: "old", nik: "3573011708820004", address: "Malang, Jawa Timur", region: "Jawa",
        job: "Dosen", status: "Reguler", bank: "BPR", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: BPR Malang | Bilyet/Rek: Tabungan asli; Deposito palsu | Cashback: Tidak ada",
        newsApprove: "Kasus N-403 diawasi ketat agar bilyet deposito palsu tidak ikut terbayar.",
        newsDecline: "Deposito palsu N-403 ditolak; tim forensik BPR Malang menyiapkan laporan lanjutan.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "BPR-MLG-11", rate: 6.0, cashback: 0, balance: 350000000, ageYears: 1, branch: "KC Malang (0341-551200)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 350000000 },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "BPR-DEP-FAKE", rate: 6.5, cashback: 0, balance: 500000000, ageYears: 1, branch: "KC Malang (0341-551200)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H4: Bilyet deposito palsu (terkonfirmasi cabang)." }
        ]
      },
      {
        id: "N-404", poolCategory: "mixed", type: "Perorangan", gender: "female", ageGroup: "old", nik: "3271014409930008", address: "Bogor, Jawa Barat", region: "Jawa",
        job: "Pengacara", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn / 6 thn",
        phoneInfo: "Cabang: KC Bogor | Bilyet/Rek: Seluruh bilyet asli | Cashback: Tidak ada",
        newsApprove: "Klaim N-404 ditangani dengan memisahkan tabungan aktif dan deposito kedaluwarsa.",
        newsDecline: "Deposito lama N-404 ditolak karena melewati batas usia klaim 5 tahun.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "BGR-110", rate: 3.75, cashback: 0, balance: 250000000, ageYears: 1, branch: "KC Bogor (0251-832110)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 250000000 },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "BGR-DEP-9", rate: 4.0, cashback: 0, balance: 450000000, ageYears: 6, branch: "KC Bogor (0251-832110)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H2: Usia klaim 6 tahun (daluwarsa > 5 tahun)." }
        ]
      }
    ]
  },
  {
    day: 5,
    newsHeadline: "REKENING BADAN USAHA & PLAFON RP2 MILIAR DIUJI",
    newsBody: "Gelombang klaim bernilai besar mulai berdatangan dari nasabah korporasi dan lembaga. Hitung total gabungan dengan teliti agar tidak melampaui plafon penjaminan Rp2.000.000.000.",
    memoTitle: "MEMO HARI INI",
    memoText: "Hanya rekening milik Yayasan yang dibekukan (ditolak). PT & CV diproses normal.",
    customers: [
      {
        id: "N-501", poolCategory: "approve", type: "Perorangan", gender: "male", ageGroup: "old", nik: "3171022101780007", address: "Jakarta Pusat, DKI Jakarta", region: "Jawa",
        job: "Komisaris", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Jakpus | Bilyet/Rek: Semua bilyet asli | Cashback: Tidak ada",
        newsApprove: "Klaim N-501 disetujui dengan pemotongan plafon gabungan maksimal Rp2 miliar.",
        newsDecline: "Penolakan N-501 memicu keberatan karena seluruh rekening memenuhi syarat dasar.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "JKP-1", rate: 3.5, cashback: 0, balance: 700000000, ageYears: 1, branch: "KC Jakpus (021-380111)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 700000000 },
          { id: "R-2", product: "Tabungan Berjangka", accountNo: "JKP-2", rate: 4.0, cashback: 0, balance: 900000000, ageYears: 1, branch: "KC Jakpus (021-380111)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 900000000 },
          { id: "R-3", product: "Deposito Berjangka", accountNo: "JKP-3", rate: 4.25, cashback: 0, balance: 1000000000, ageYears: 1, branch: "KC Jakpus (021-380111)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 400000000 }
        ]
      },
      {
        id: "N-502", poolCategory: "decline", type: "Yayasan", gender: "company", ageGroup: "company", nik: "NIB-3273001122334", address: "Bandung, Jawa Barat", region: "Jawa",
        job: "Lembaga Pendidikan", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Bandung | Bilyet/Rek: Atas nama Yayasan tercatat di sistem | Cashback: Tidak ada",
        newsApprove: "Pencairan rekening Yayasan N-502 bertentangan dengan pembekuan Memo Hari 5.",
        newsDecline: "Rekening Yayasan N-502 dibekukan dan ditolak sesuai instruksi Memo H5.",
        accounts: [
          { id: "R-1", product: "Giro", accountNo: "YYS-1", rate: 2.0, cashback: 0, balance: 600000000, ageYears: 1, branch: "KC Bandung (022-420111)", ownership: "Badan Usaha", expectedStamp: "decline", expectedPayout: 0, reason: "Memo H5: Rekening milik Yayasan dibekukan (ditolak)." },
          { id: "R-2", product: "Tabungan Reguler", accountNo: "YYS-2", rate: 3.0, cashback: 0, balance: 500000000, ageYears: 1, branch: "KC Bandung (022-420111)", ownership: "Badan Usaha", expectedStamp: "decline", expectedPayout: 0, reason: "Memo H5: Rekening milik Yayasan dibekukan (ditolak)." }
        ]
      },
      {
        id: "N-503", poolCategory: "mixed", type: "CV", gender: "company", ageGroup: "company", nik: "NIB-3374009988776", address: "Semarang, Jawa Tengah", region: "Jawa",
        job: "Perdagangan Umum", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Semarang | Bilyet/Rek: Giro & Deposito asli | Cashback: Tidak ada",
        newsApprove: "Klaim CV N-503 diproses hingga batas plafon Rp2 miliar; Reksa Dana dikecualikan.",
        newsDecline: "Penolakan menyeluruh CV N-503 dinilai terlalu keras karena giro dan deposito layak.",
        accounts: [
          { id: "R-1", product: "Giro", accountNo: "CV-1", rate: 2.0, cashback: 0, balance: 1200000000, ageYears: 1, branch: "KC Semarang (024-351100)", ownership: "Badan Usaha", expectedStamp: "approve", expectedPayout: 1200000000 },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "CV-2", rate: 4.0, cashback: 0, balance: 1300000000, ageYears: 1, branch: "KC Semarang (024-351100)", ownership: "Badan Usaha", expectedStamp: "approve", expectedPayout: 800000000 },
          { id: "R-3", product: "Reksa Dana", accountNo: "CV-3", rate: 0, cashback: 0, balance: 500000000, ageYears: 1, branch: "KC Semarang (024-351100)", ownership: "Badan Usaha", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H1: Reksa Dana termasuk produk non-dijamin LPS." }
        ]
      },
      {
        id: "N-504", poolCategory: "mixed", type: "PT", gender: "company", ageGroup: "company", nik: "NIB-3671005544332", address: "Tangerang, Banten", region: "Jawa",
        job: "Manufaktur", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Tangerang | Bilyet/Rek: Giro & Tabungan asli | Cashback: +1,0% di luar slip (PT-3)",
        newsApprove: "Klaim PT N-504 diproses dengan plafon Rp2 miliar; deposito cashback ditolak.",
        newsDecline: "Penolakan seluruh klaim PT N-504 berdampak pada arus kas operasional perusahaan.",
        accounts: [
          { id: "R-1", product: "Giro", accountNo: "PT-1", rate: 2.0, cashback: 0, balance: 1500000000, ageYears: 1, branch: "KC Tangerang (021-552100)", ownership: "Badan Usaha", expectedStamp: "approve", expectedPayout: 1500000000 },
          { id: "R-2", product: "Tabungan Reguler", accountNo: "PT-2", rate: 3.5, cashback: 0, balance: 800000000, ageYears: 1, branch: "KC Tangerang (021-552100)", ownership: "Badan Usaha", expectedStamp: "approve", expectedPayout: 500000000 },
          { id: "R-3", product: "Deposito Berjangka", accountNo: "PT-3", rate: 4.0, cashback: 1.0, balance: 400000000, ageYears: 1, branch: "KC Tangerang (021-552100)", ownership: "Badan Usaha", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H4: Bunga efektif 5,00% > TBP Bank Umum 4,25%." }
        ]
      }
    ]
  },
  {
    day: 6,
    newsHeadline: "HARI TERAKHIR VERIFIKASI: SET-OFF & NASABAH VIP",
    newsBody: "Puncak likuidasi Bank Artha Nusantara tiba. Seluruh kasus kompleks—kredit macet (Set-Off), pemegang saham pengendali, hingga nasabah VIP—menumpuk di mejamu hari ini.",
    memoTitle: "MEMO HARI INI",
    memoText: "Nasabah VIP wajib ditelepon cabang.",
    customers: [
      {
        id: "N-601", poolCategory: "approve", type: "PT", gender: "company", ageGroup: "company", nik: "NIB-3578001122001", address: "Surabaya, Jawa Timur", region: "Jawa",
        job: "Distribusi Logistik", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp600.000.000 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Surabaya | Bilyet/Rek: Asli; tagihan kredit terkonfirmasi | Cashback: Tidak ada",
        newsApprove: "Klaim PT N-601 disetujui setelah set-off kredit macet Rp600 juta dan batas plafon.",
        newsDecline: "Penolakan N-601 memicu sengketa karena saldo simpanan masih mencukupi setelah set-off.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "SBY-1", rate: 3.5, cashback: 0, balance: 1100000000, ageYears: 1, branch: "KC Surabaya (031-534100)", ownership: "Badan Usaha", expectedStamp: "approve", expectedPayout: 1100000000 },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "SBY-2", rate: 4.0, cashback: 0, balance: 1200000000, ageYears: 1, branch: "KC Surabaya (031-534100)", ownership: "Badan Usaha", expectedStamp: "approve", expectedPayout: 600000000 }
        ]
      },
      {
        id: "N-602", poolCategory: "decline", type: "Perorangan", gender: "male", ageGroup: "old", nik: "3273010101700001", address: "Bandung, Jawa Barat", region: "Jawa",
        job: "Pemegang Saham Pengendali", status: "VIP", bank: "Bank Umum", affiliate: "Pemegang Saham Pengendali",
        crtInfo: "SCV: Tercatat | Afiliasi: Pemegang Saham Pengendali | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Bandung | Bilyet/Rek: PSP terkonfirmasi pada akta bank | Cashback: Tidak ada",
        newsApprove: "Persetujuan PSP N-602 memicu sorotan tajam dewan pengawas atas pihak terafiliasi.",
        newsDecline: "Seluruh klaim PSP N-602 ditolak sesuai ketentuan pihak terafiliasi (SOP Hari 6).",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "PSP-1", rate: 3.5, cashback: 0, balance: 900000000, ageYears: 1, branch: "KC Bandung (022-420111)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H6: Pihak Terafiliasi (Pemegang Saham Pengendali) ditolak seluruh klaimnya." },
          { id: "R-2", product: "Giro", accountNo: "PSP-2", rate: 2.0, cashback: 0, balance: 800000000, ageYears: 1, branch: "KC Bandung (022-420111)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H6: Pihak Terafiliasi (Pemegang Saham Pengendali) ditolak seluruh klaimnya." }
        ]
      },
      {
        id: "N-603", poolCategory: "mixed", type: "Perorangan", gender: "female", ageGroup: "young", nik: "3171045507880003", address: "Jakarta Selatan, DKI Jakarta", region: "Jawa",
        job: "Direktur Pemasaran", status: "VIP", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp300.000.000 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Jaksel | Bilyet/Rek: VIP-1 aktif; SBN non-simpanan | Cashback: +0,8% di luar slip (VIP-2)",
        newsApprove: "Klaim VIP N-603 diproses dengan set-off; deposito cashback dan SBN ditolak.",
        newsDecline: "Penolakan total VIP N-603 memicu eskalasi ke kantor pusat setelah konfirmasi cabang.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "VIP-1", rate: 3.5, cashback: 0, balance: 1500000000, ageYears: 1, branch: "KC Jaksel (021-520100)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 1200000000 },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "VIP-2", rate: 4.25, cashback: 0.8, balance: 600000000, ageYears: 1, branch: "KC Jaksel (021-520100)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H4: Bunga efektif 5,05% > TBP Bank Umum 4,25%." },
          { id: "R-3", product: "SBN", accountNo: "VIP-SBN", rate: 0, cashback: 0, balance: 400000000, ageYears: 1, branch: "KC Jaksel (021-520100)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H1: SBN termasuk produk non-dijamin LPS." }
        ]
      },
      {
        id: "N-604", poolCategory: "mixed", type: "Perorangan", gender: "male", ageGroup: "old", nik: "3271051105750002", address: "Bogor, Jawa Barat", region: "Jawa",
        job: "Pengusaha Properti", status: "Reguler", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp200.000.000 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Bogor | Bilyet/Rek: Giro aktif & asli; Deposito bunga khusus | Cashback: Tidak ada",
        newsApprove: "Giro N-604 disetujui setelah set-off Rp200 juta; deposito di atas TBP ditolak.",
        newsDecline: "Penolakan penuh N-604 diperdebatkan karena giro memenuhi syarat penjaminan.",
        accounts: [
          { id: "R-1", product: "Giro", accountNo: "BGR-G1", rate: 2.0, cashback: 0, balance: 1800000000, ageYears: 1, branch: "KC Bogor (0251-832110)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 1600000000 },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "BGR-D2", rate: 5.5, cashback: 0, balance: 500000000, ageYears: 1, branch: "KC Bogor (0251-832110)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H3: Suku bunga 5,50% > TBP Bank Umum 4,25%." }
        ]
      },
      {
        id: "N-605", poolCategory: "mixed", type: "Perorangan", gender: "male", ageGroup: "young", nik: "3671022003910005", address: "Tangerang, Banten", region: "Jawa",
        job: "Karyawan Bank", status: "VIP", bank: "Bank Umum", affiliate: "Tidak ada",
        crtInfo: "SCV: Tercatat | Afiliasi: Tidak ada | Kredit Macet: Rp0 | Usia Klaim: 1 thn",
        phoneInfo: "Cabang: KC Tangerang | Bilyet/Rek: Tabungan aktif; Deposito pegawai | Cashback: Tidak ada",
        newsApprove: "Klaim VIP N-605 diproses dengan tabungan aktif; deposito pegawai & unit link ditolak.",
        newsDecline: "Penolakan N-605 memicu klarifikasi lanjutan terkait status pegawai dan produk unit link.",
        accounts: [
          { id: "R-1", product: "Tabungan Reguler", accountNo: "TNG-1", rate: 3.5, cashback: 0, balance: 1600000000, ageYears: 1, branch: "KC Tangerang (021-552100)", ownership: "Tunggal", expectedStamp: "approve", expectedPayout: 1600000000 },
          { id: "R-2", product: "Deposito Berjangka", accountNo: "TNG-2", rate: 4.0, cashback: 0, balance: 400000000, ageYears: 1, branch: "KC Tangerang (021-552100)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "Memo H2: Deposito milik Karyawan Bank ditangguhkan (ditolak)." },
          { id: "R-3", product: "Unit Link", accountNo: "TNG-3", rate: 0, cashback: 0, balance: 300000000, ageYears: 1, branch: "KC Tangerang (021-552100)", ownership: "Tunggal", expectedStamp: "decline", expectedPayout: 0, reason: "SOP H1: Unit Link termasuk produk non-dijamin LPS." }
        ]
      }
    ]
  }
];