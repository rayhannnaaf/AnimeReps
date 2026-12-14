// Server perantara (proxy) supaya browser tidak kena CORS
// Jalankan dengan: node server.js
const http = require("http");

// Client ID disimpan di sini (di server), bukan di file browser
const CLIENT_ID = "2927043d90859ec1b241f6699bbd7a59";
const MAL_URL = "https://api.myanimelist.net/v2";
const PORT = 3000;

const server = http.createServer(async function (req, res) {
    // Izinkan browser mengakses server ini
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Content-Type", "application/json");

    if (req.method !== "GET") {
        res.writeHead(405);
        res.end(JSON.stringify({ error: "Hanya method GET" }));
        return;
    }

    try {
        // Teruskan request ke MyAnimeList + tambahkan Client ID
        const response = await fetch(MAL_URL + req.url, {
            method: "GET",
            headers: { "X-MAL-CLIENT-ID": CLIENT_ID }
        });
        const hasil = await response.text();

        res.writeHead(response.status);
        res.end(hasil);
    } catch (error) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: "Server gagal menghubungi MyAnimeList" }));
    }
});

server.listen(PORT, function () {
    console.log("Server jalan di http://localhost:" + PORT);
});