// Ambil elemen dari HTML
const katalog = document.getElementById("katalog");
const detail = document.getElementById("detail");
const loading = document.getElementById("loading");
const isiWeb = document.getElementById("isiWeb");

// Fungsi untuk memanggil API (method GET)
async function panggilApi(url) {
    // batalkan request kalau terlalu lama (supaya loading tidak menggantung)
    const kontrol = new AbortController();
    const timer = setTimeout(function () {
        kontrol.abort();
    }, BATAS_WAKTU);

    try {
        const response = await fetch(url, { method: "GET", signal: kontrol.signal });

        if (!response.ok) {
            throw new Error("Request gagal");
        }

        return await response.json();
    } finally {
        clearTimeout(timer);
    }
}

// Membuat 1 card anime
function buatCard(anime) {
    let deskripsi = anime.synopsis || "Tidak ada deskripsi";
    if (deskripsi.length > 150) {
        deskripsi = deskripsi.substring(0, 150) + "...";
    }

    let gambar = "";
    if (anime.main_picture) {
        gambar = anime.main_picture.medium;
    }

    return `
        <div>
            <img src="${gambar}" width="120">
            <h3>${anime.title}</h3>
            <p>${deskripsi}</p>
            <button onclick="lihatDetail(${anime.id})">Detail</button>
            <hr>
        </div>
    `;
}

// Tampilkan daftar card dari hasil API
function tampilkanHasil(hasil) {
    katalog.innerHTML = "";
    for (let i = 0; i < hasil.data.length; i++) {
        katalog.innerHTML += buatCard(hasil.data[i].node);
    }
}

// Tampilkan katalog anime (halaman Home)
async function tampilkanKatalog() {
    detail.hidden = true;
    katalog.hidden = false;
    katalog.innerHTML = "Loading...";

    try {
        const url = BASE_URL + "/anime/ranking?ranking_type=all&limit=" + JUMLAH_ANIME + "&fields=synopsis";
        const hasil = await panggilApi(url);
        tampilkanHasil(hasil);
    } catch (error) {
        katalog.innerHTML = "Gagal mengambil data anime.";
    }
}

// Cari anime berdasarkan judul yang diketik user
async function cariAnime() {
    const judul = document.getElementById("inputJudul").value;

    if (judul.length < 3) {
        alert("Masukkan judul minimal 3 huruf!");
        return;
    }

    detail.hidden = true;
    katalog.hidden = false;
    katalog.innerHTML = "Mencari...";

    try {
        const url = BASE_URL + "/anime?q=" + judul + "&limit=" + JUMLAH_ANIME + "&fields=synopsis";
        const hasil = await panggilApi(url);

        if (hasil.data.length === 0) {
            katalog.innerHTML = "Anime dengan judul '" + judul + "' tidak ditemukan.";
            return;
        }

        tampilkanHasil(hasil);
    } catch (error) {
        katalog.innerHTML = "Gagal mencari anime.";
    }
}

// Tampilkan detail anime berdasarkan ID
async function lihatDetail(id) {
    katalog.hidden = true;
    detail.hidden = false;
    detail.innerHTML = "Loading...";

    try {
        const url = BASE_URL + "/anime/" + id + "?fields=synopsis,mean,media_type,num_episodes,status,start_date";
        const anime = await panggilApi(url);

        detail.innerHTML = `
            <button onclick="tampilkanKatalog()">Kembali</button>
            <h2>${anime.title}</h2>
            <img src="${anime.main_picture.large || anime.main_picture.medium}" width="200">
            <p><b>ID:</b> ${anime.id}</p>
            <p><b>Tipe:</b> ${anime.media_type}</p>
            <p><b>Episode:</b> ${anime.num_episodes}</p>
            <p><b>Status:</b> ${anime.status}</p>
            <p><b>Tanggal tayang:</b> ${anime.start_date}</p>
            <p><b>Skor:</b> ${anime.mean}</p>
            <p><b>Deskripsi:</b> ${anime.synopsis}</p>
        `;
    } catch (error) {
        detail.innerHTML = "Gagal mengambil detail anime.";
    }
}

// Jalankan saat halaman pertama dibuka
async function mulai() {
    try {
        await tampilkanKatalog();        // tunggu data pertama selesai dimuat
    } finally {
        loading.classList.add("d-none"); // sembunyikan loading screen
        isiWeb.hidden = false;           // tampilkan isi web
    }
}

mulai();