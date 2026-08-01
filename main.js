// --- 1. CONFIGURATION WEBRTC PEERJS (VRAI TRANSFERT EN TEMPS RÉEL) ---
// Génère un code unique à 4 chiffres
const shortCode = Math.floor(1000 + Math.random() * 9000).toString();
const myPeerId = 'airdrop-app-' + shortCode;

// Connexion au réseau PeerJS
const peer = new Peer(myPeerId);

// Éléments du DOM
const dynamicIsland = document.getElementById('dynamicIsland');
const userNameInput = document.getElementById('userName');
const btnRecevoir = document.getElementById('btnRecevoir');
const btnEnvoyer = document.getElementById('btnEnvoyer');
const sectionRecevoir = document.getElementById('sectionRecevoir');
const sectionEnvoyer = document.getElementById('sectionEnvoyer');
const myCodeDisplay = document.getElementById('myCode');
const targetCodeInput = document.getElementById('targetCodeInput');
const fileInput = document.getElementById('fileInput');
const btnSendFile = document.getElementById('btnSendFile');
const incomingTransfer = document.getElementById('incomingTransfer');
const transferInfo = document.getElementById('transferInfo');
const btnAccept = document.getElementById('btnAccept');
const btnRefuse = document.getElementById('btnRefuse');

let pendingTransfer = null;

// Afficher le code dès que la connexion P2P est prête
peer.on('open', () => {
  myCodeDisplay.textContent = shortCode;
});

peer.on('error', (err) => {
  console.error('Erreur PeerJS:', err);
});

// --- 2. OUVERTURE SUR SIMPLE CLIC / APPUI ---
dynamicIsland.addEventListener('click', (e) => {
  if (e.target.closest('input, button, select, label')) {
    return;
  }
  dynamicIsland.classList.toggle('expanded');
});

// --- 3. GESTION DES MODES ---
btnRecevoir.addEventListener('click', () => {
  btnRecevoir.classList.add('active');
  btnEnvoyer.classList.remove('active');
  sectionRecevoir.classList.remove('hidden');
  sectionEnvoyer.classList.add('hidden');
});

btnEnvoyer.addEventListener('click', () => {
  btnEnvoyer.classList.add('active');
  btnRecevoir.classList.remove('active');
  sectionEnvoyer.classList.remove('hidden');
  sectionRecevoir.classList.add('hidden');
});

// --- 4. RÉCEPTION DU FICHIER DEPUIS UN AUTRE APPAREIL ---
peer.on('connection', (conn) => {
  conn.on('data', (data) => {
    if (data.type === 'SEND_FILE') {
      pendingTransfer = data;
      transferInfo.textContent = `${data.senderName} vous envoie "${data.fileName}"`;
      incomingTransfer.classList.remove('hidden');
      sectionRecevoir.classList.add('hidden');
    }
  });
});

// --- 5. ENVOI DU FICHIER VERS UN AUTRE APPAREIL ---
function validateForm() {
  btnSendFile.disabled = !(fileInput.files.length > 0 && targetCodeInput.value.trim().length === 4);
}

fileInput.addEventListener('change', validateForm);
targetCodeInput.addEventListener('input', validateForm);

btnSendFile.addEventListener('click', () => {
  const file = fileInput.files[0];
  const targetCode = targetCodeInput.value.trim();
  const targetPeerId = 'airdrop-app-' + targetCode;

  if (!file || !targetCode) return;

  btnSendFile.disabled = true;
  btnSendFile.textContent = "Connexion...";

  // Connexion P2P directe avec l'autre appareil
  const conn = peer.connect(targetPeerId);

  conn.on('open', () => {
    const reader = new FileReader();
    reader.onload = function (e) {
      conn.send({
        type: 'SEND_FILE',
        senderName: userNameInput.value || 'Inconnu',
        fileName: file.name,
        fileDataUrl: e.target.result
      });

      alert('Fichier envoyé avec succès !');
      btnSendFile.disabled = false;
      btnSendFile.textContent = "Envoyer le fichier";
    };
    reader.readAsDataURL(file);
  });

  conn.on('error', () => {
    alert("Impossible de trouver l'appareil. Vérifiez le code AirDrop.");
    btnSendFile.disabled = false;
    btnSendFile.textContent = "Envoyer le fichier";
  });
});

// --- 6. ACCEPTER / REFUSER ---
btnAccept.addEventListener('click', () => {
  if (pendingTransfer) {
    const link = document.createElement('a');
    link.href = pendingTransfer.fileDataUrl;
    link.download = pendingTransfer.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    incomingTransfer.classList.add('hidden');
    sectionRecevoir.classList.remove('hidden');
    pendingTransfer = null;
  }
});

btnRefuse.addEventListener('click', () => {
  incomingTransfer.classList.add('hidden');
  sectionRecevoir.classList.remove('hidden');
  pendingTransfer = null;
});