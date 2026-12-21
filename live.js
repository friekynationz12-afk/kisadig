
/* =====================================
   KISAKYE MARKETPLACE - LIVE SHOPPING
===================================== */

let liveStream = null;

function getLiveSessions() {
    return JSON.parse(
        localStorage.getItem("kisakyeLiveSessions") || "[]"
    );
}

function saveLiveSessions(sessions) {
    localStorage.setItem(
        "kisakyeLiveSessions",
        JSON.stringify(sessions)
    );
}

async function startLive() {
    const sellerName =
        document.getElementById("liveSellerName").value.trim();

    const title =
        document.getElementById("liveTitle").value.trim();

    const message =
        document.getElementById("liveMessage");

    if (!sellerName || !title) {
        message.textContent =
            "Please enter your shop name and live session title.";
        return;
    }

    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia) {
        message.textContent =
            "Camera access requires HTTPS or localhost.";
        return;
    }

    try {
        liveStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });

        const session = {
            id: "LIVE-" + Date.now(),
            sellerName: sellerName,
            title: title,
            startedAt: new Date().toISOString(),
            status: "LIVE"
        };

        const sessions = getLiveSessions();
        sessions.unshift(session);

        saveLiveSessions(sessions);

        message.textContent =
            "Your camera is ready! Your live session has started on this device.";

        renderLiveSessions();

        showSellerCamera();

    } catch (error) {
        message.textContent =
            "Camera access failed. Please allow camera and microphone permissions.";
    }
}

function showSellerCamera() {
    const container =
        document.getElementById("liveSessions");

    if (!liveStream || !container) return;

    const video = document.createElement("video");

    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    video.srcObject = liveStream;

    video.style.width = "100%";

    const cameraBox = document.createElement("div");
    cameraBox.className = "live-card";

    const screen = document.createElement("div");
    screen.className = "live-screen";

    screen.appendChild(video);
    cameraBox.appendChild(screen);

    const details = document.createElement("div");
    details.className = "live-details";

    details.innerHTML =
        "<span class='live-badge'>YOU ARE LIVE</span>";

    const stopButton = document.createElement("button");
    stopButton.className = "live-btn";
    stopButton.textContent = "End Live";

    stopButton.onclick = endLive;

    details.appendChild(stopButton);
    cameraBox.appendChild(details);

    container.prepend(cameraBox);
}

function renderLiveSessions() {
    const container =
        document.getElementById("liveSessions");

    if (!container) return;

    const sessions = getLiveSessions()
        .filter(session => session.status === "LIVE");

    container.innerHTML = "";

    if (sessions.length === 0) {
        container.textContent =
            "No live sessions available yet.";
        return;
    }

    sessions.forEach(session => {
        const card = document.createElement("div");
        card.className = "live-card";

        const screen = document.createElement("div");
        screen.className = "live-screen";
        screen.textContent = "🔴 LIVE VIDEO";

        const details = document.createElement("div");
        details.className = "live-details";

        const heading = document.createElement("h3");
        heading.textContent = session.title;

        const seller = document.createElement("p");
        seller.textContent = "Seller: " + session.sellerName;

        const badge = document.createElement("span");
        badge.className = "live-badge";
        badge.textContent = "LIVE";

        details.append(badge, heading, seller);
        card.append(screen, details);

        container.appendChild(card);
    });
}

function endLive() {
    if (liveStream) {
        liveStream.getTracks().forEach(track => track.stop());
        liveStream = null;
    }

    const sessions = getLiveSessions();

    if (sessions.length > 0) {
        sessions[0].status = "ENDED";
        saveLiveSessions(sessions);
    }

    document.getElementById("liveMessage").textContent =
        "Your live session has ended.";

    renderLiveSessions();
}

document.addEventListener("DOMContentLoaded", function() {
    renderLiveSessions();
});
