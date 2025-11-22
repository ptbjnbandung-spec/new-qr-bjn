const video = document.getElementById("preview");
const statusText = document.getElementById("status");

let detector;

async function initCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" }
        });
        video.srcObject = stream;
        video.play();
        statusText.innerText = "Camera ready. Scan QR now...";
    } catch (e) {
        statusText.innerText = "Camera error: " + e;
    }
}

async function initScanner() {
    if (!("BarcodeDetector" in window)) {
        statusText.innerText = "Browser tidak mendukung BarcodeDetector!";
        return;
    }

    detector = new BarcodeDetector({ formats: ["qr_code"] });

    async function scanLoop() {
        try {
            const barcodes = await detector.detect(video);
            if (barcodes.length > 0) {
                const qr = barcodes[0].rawValue;
                statusText.innerText = "Scanned: " + qr;
                sendToSheet(qr);
            }
        } catch (e) {
            console.log("Scan error: ", e);
        }
        requestAnimationFrame(scanLoop);
    }

    scanLoop();
}

async function sendToSheet(data) {
    statusText.innerText = "Sending to Google Sheet...";

    try {
        const response = await fetch(GSHEET_URL + "?data=" + encodeURIComponent(data));
        const result = await response.text();

        statusText.innerText = "Saved: " + result;
    } catch (err) {
        statusText.innerText = "Error sending: " + err;
    }
}

initCamera();
initScanner();
