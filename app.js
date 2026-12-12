const DEFAULT_LOGO_SRC = 'icons/icon-192x192.png';
const CUSTOM_AGENCY_LOGO_KEY = 'dempi_agency_logo_v1';
const CUSTOM_GRADIENT_STORAGE_KEY = 'dempi_custom_header_gradient_v1';
const HEADER_STYLE_STORAGE_KEY = 'dempi_header_style_v1';
const STAMP_OFFSETS_STORAGE_KEY = 'dempi_stamp_offsets_v1';
const SAVED_STAMPS_STORAGE_KEY = 'dempi_saved_stamps_v1';
const ARCHIVES_STORAGE_KEY = 'dempi_archives_v1';
const AUTOSAVE_STORAGE_KEY = 'dempi_autosave_docs_v1';
const AUTH_PIN_KEY = 'dempi_auth_pin_v1';
const AUTH_SESSION_KEY = 'dempi_auth_session_v1';
const THEME_STORAGE_KEY = 'dempi_theme_mode_v1';
const DEFAULT_AUTH_PIN = '1234';

let navigationHistory = ['devis'];
let activeStampTargetImgId = null;
let currentSignatureColor = '#0b3d91';
let selectCellsMode = false;
const selectedTableCells = new Set();
let memoryPinFallback = DEFAULT_AUTH_PIN;
let memorySessionFallback = null;
let memoryThemeFallback = 'light';

/* --- LOGOS INSTANTANÉS --- */
function applyLogoToAllDocuments(src, markCustom = false) {
    if (!src) return;
    document.querySelectorAll('.auto-logo').forEach(img => {
        if (!markCustom && img.dataset.customUploaded === '1') return;
        img.src = src;
        img.style.display = 'block';
    });
}

function hydrateAllLogosInstant() {
    let savedCustomLogo = '';
    try {
        savedCustomLogo = localStorage.getItem(CUSTOM_AGENCY_LOGO_KEY) || '';
    } catch (e) {}

    const targetSrc = savedCustomLogo || DEFAULT_LOGO_SRC;

    document.querySelectorAll('.logo-box img, .auth-brand img, .home-hero-logo').forEach(img => {
        img.decoding = 'sync';
        img.loading = 'eager';
        img.style.display = 'block';
        if (!img.getAttribute('src') || savedCustomLogo) {
            img.src = targetSrc;
        }
    });

    if (!savedCustomLogo) {
        applyLogoToAllDocuments(DEFAULT_LOGO_SRC, false);
    }
}

function previewImage(input, imgId) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        const img = document.getElementById(imgId);
        if (img) {
            img.src = e.target.result;
            img.style.display = 'block';
            img.dataset.customUploaded = '1';
        }
        const hintId = imgId.replace('img-', 'placeholder-');
        const hint = document.getElementById(hintId);
        if (hint) hint.style.display = 'none';

        if (imgId.startsWith('img-gauche') || imgId.startsWith('img-droite')) {
            try {
                localStorage.setItem(CUSTOM_AGENCY_LOGO_KEY, e.target.result);
            } catch (err) {}
            applyLogoToAllDocuments(e.target.result, true);
        }
        scheduleAutoSave();
    };
    reader.readAsDataURL(file);
}

/* --- STYLE DE L'ENTÊTE & DÉGRADÉ PERSONNALISÉ --- */
const WORDART_CLASSES = [
    'wa-grad-rainbow',
    'wa-grad-aurora',
    'wa-grad-ocean',
    'wa-grad-sunset',
    'wa-grad-royal',
    'wa-neon',
    'wa-3d',
    'wa-outline',
    'wa-shadow'
];

function getCustomGradientConfig() {
    return {
        c1: document.getElementById('grad-c1')?.value || '#7e22ce',
        c2: document.getElementById('grad-c2')?.value || '#2563eb',
        c3: document.getElementById('grad-c3')?.value || '#16a34a',
        c4: document.getElementById('grad-c4')?.value || '#f97316',
        angle: document.getElementById('grad-angle')?.value || '90deg',
        shadow: !!document.getElementById('grad-shadow')?.checked
    };
}

function applyCustomHeaderGradient(showFeedback = true) {
    const wordartSelect = document.getElementById('header-wordart');
    const customBox = document.getElementById('custom-gradient-box');
    const cfg = getCustomGradientConfig();

    if (wordartSelect && wordartSelect.value !== 'wa-grad-custom') {
        wordartSelect.value = 'wa-grad-custom';
    }
    if (customBox) {
        customBox.style.display = 'block';
    }

    const gradientCss = `linear-gradient(${cfg.angle}, ${cfg.c1}, ${cfg.c2}, ${cfg.c3}, ${cfg.c4})`;
    const targets = document.querySelectorAll('.header-wordart-item, .entete-centre h2, .entete-centre h3');

    targets.forEach(el => {
        WORDART_CLASSES.forEach(cls => el.classList.remove(cls));
        el.classList.add('header-custom-gradient-active');
        el.style.backgroundImage = gradientCss;
        el.style.webkitBackgroundClip = 'text';
        el.style.backgroundClip = 'text';
        el.style.color = 'transparent';
        el.style.webkitTextFillColor = 'transparent';
        el.style.textShadow = cfg.shadow ? '2px 2px 6px rgba(15, 23, 42, 0.28)' : 'none';
    });

    try {
        localStorage.setItem(CUSTOM_GRADIENT_STORAGE_KEY, JSON.stringify(cfg));
    } catch (e) {}

    saveHeaderStyleState();

    if (showFeedback) {
        const btn = document.getElementById('btn-apply-custom-grad');
        if (btn) {
            const oldText = btn.textContent;
            btn.textContent = '✅ Dégradé défini !';
            setTimeout(() => { btn.textContent = oldText; }, 1400);
        }
    }
}

function clearCustomHeaderGradient() {
    const targets = document.querySelectorAll('.header-wordart-item, .entete-centre h2, .entete-centre h3');
    targets.forEach(el => {
        el.classList.remove('header-custom-gradient-active');
        el.style.backgroundImage = '';
        el.style.webkitBackgroundClip = '';
        el.style.backgroundClip = '';
        el.style.webkitTextFillColor = '';
        el.style.color = '';
        el.style.textShadow = '';
    });
}

function handleWordArtChange() {
    const wordartVal = document.getElementById('header-wordart')?.value || 'none';
    const customBox = document.getElementById('custom-gradient-box');

    if (wordartVal === 'wa-grad-custom') {
        if (customBox) customBox.style.display = 'block';
        applyCustomHeaderGradient(false);
        return;
    }

    if (customBox) customBox.style.display = 'none';
    clearCustomHeaderGradient();

    const targets = document.querySelectorAll('.header-wordart-item');
    targets.forEach(el => {
        WORDART_CLASSES.forEach(cls => el.classList.remove(cls));
        if (wordartVal !== 'none') {
            el.classList.add(wordartVal);
        }
    });

    updateHeaderStyle();
    saveHeaderStyleState();
}

function updateHeaderStyle() {
    const wordartVal = document.getElementById('header-wordart')?.value || 'none';
    const font = document.getElementById('header-font')?.value || 'Times New Roman';
    const size = document.getElementById('header-size')?.value || '26';
    const color = document.getElementById('header-color')?.value || '#1e293b';
    const bold = document.getElementById('header-bold')?.checked ? 'bold' : 'normal';
    const italic = document.getElementById('header-italic')?.checked ? 'italic' : 'normal';

    document.querySelectorAll('.entete-centre h2').forEach(h2 => {
        h2.style.fontFamily = font;
        h2.style.fontSize = `${size}px`;
        h2.style.fontWeight = bold;
        h2.style.fontStyle = italic;
        if (wordartVal === 'none') {
            h2.style.color = color;
            h2.style.webkitTextFillColor = color;
        }
    });

    saveHeaderStyleState();
}

function saveHeaderStyleState() {
    try {
        const state = {
            font: document.getElementById('header-font')?.value || 'Times New Roman',
            size: document.getElementById('header-size')?.value || '26',
            color: document.getElementById('header-color')?.value || '#1e293b',
            bold: !!document.getElementById('header-bold')?.checked,
            italic: !!document.getElementById('header-italic')?.checked,
            wordart: document.getElementById('header-wordart')?.value || 'none'
        };
        localStorage.setItem(HEADER_STYLE_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
}

function restoreHeaderStyleState() {
    let savedGrad = null;
    try {
        savedGrad = JSON.parse(localStorage.getItem(CUSTOM_GRADIENT_STORAGE_KEY) || 'null');
    } catch (e) {}

    if (savedGrad) {
        if (document.getElementById('grad-c1')) document.getElementById('grad-c1').value = savedGrad.c1 || '#7e22ce';
        if (document.getElementById('grad-c2')) document.getElementById('grad-c2').value = savedGrad.c2 || '#2563eb';
        if (document.getElementById('grad-c3')) document.getElementById('grad-c3').value = savedGrad.c3 || '#16a34a';
        if (document.getElementById('grad-c4')) document.getElementById('grad-c4').value = savedGrad.c4 || '#f97316';
        if (document.getElementById('grad-angle')) document.getElementById('grad-angle').value = savedGrad.angle || '90deg';
        if (document.getElementById('grad-shadow')) document.getElementById('grad-shadow').checked = savedGrad.shadow !== false;
    }

    let state = null;
    try {
        state = JSON.parse(localStorage.getItem(HEADER_STYLE_STORAGE_KEY) || 'null');
    } catch (e) {}

    if (state) {
        if (document.getElementById('header-font')) document.getElementById('header-font').value = state.font || 'Times New Roman';
        if (document.getElementById('header-size')) document.getElementById('header-size').value = state.size || '26';
        if (document.getElementById('header-color')) document.getElementById('header-color').value = state.color || '#1e293b';
        if (document.getElementById('header-bold')) document.getElementById('header-bold').checked = state.bold !== false;
        if (document.getElementById('header-italic')) document.getElementById('header-italic').checked = !!state.italic;
        if (document.getElementById('header-wordart')) document.getElementById('header-wordart').value = state.wordart || 'none';
        handleWordArtChange();
    }
}

/* --- DÉPLACEMENT HORIZONTAL DU SCEAU DE LA MAISON --- */
function loadStampOffsets() {
    try {
        return JSON.parse(localStorage.getItem(STAMP_OFFSETS_STORAGE_KEY) || '{}');
    } catch (e) {
        return {};
    }
}

function saveStampOffsets(offsets) {
    try {
        localStorage.setItem(STAMP_OFFSETS_STORAGE_KEY, JSON.stringify(offsets));
    } catch (e) {}
}

function nudgeStampHorizontal(imgId, deltaPx) {
    const img = document.getElementById(imgId);
    if (!img) return;
    const offsets = loadStampOffsets();
    const current = Number(offsets[imgId] || 0);
    const next = deltaPx === 0 ? 0 : Math.max(-110, Math.min(110, current + deltaPx));

    offsets[imgId] = next;
    saveStampOffsets(offsets);

    img.style.setProperty('--stamp-offset-x', `${next}px`);
    img.style.transform = `translate(${next}px, -50%)`;
}

function restoreAllStampOffsets() {
    const offsets = loadStampOffsets();
    Object.keys(offsets).forEach(imgId => {
        const img = document.getElementById(imgId);
        if (img) {
            const px = Number(offsets[imgId] || 0);
            img.style.setProperty('--stamp-offset-x', `${px}px`);
            img.style.transform = `translate(${px}px, -50%)`;
        }
    });
}

/* --- BIBLIOTHÈQUE MES SCEAUX (SIGNATURE + PAYÉ CASH) --- */
function getSavedStamps() {
    try {
        return JSON.parse(localStorage.getItem(SAVED_STAMPS_STORAGE_KEY) || '[]');
    } catch (e) {
        return [];
    }
}

function setSavedStamps(list) {
    try {
        localStorage.setItem(SAVED_STAMPS_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
}

function saveNewStampToLibrary(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    const nameInput = document.getElementById('new-stamp-name');
    const stampName = (nameInput?.value || file.name.replace(/\.[^/.]+$/, '') || 'Sceau').trim();

    const reader = new FileReader();
    reader.onload = function (e) {
        const list = getSavedStamps();
        list.push({ id: String(Date.now()), name: stampName, dataUrl: e.target.result });
        setSavedStamps(list);
        if (nameInput) nameInput.value = '';
        input.value = '';
        renderSavedStampsList();
    };
    reader.readAsDataURL(file);
}

function deleteSavedStamp(id) {
    const updated = getSavedStamps().filter(item => item.id !== id);
    setSavedStamps(updated);
    renderSavedStampsList();
}

function renderSavedStampsList() {
    const container = document.getElementById('saved-stamps-list');
    if (!container) return;
    const stamps = getSavedStamps();
    if (!stamps.length) {
        container.innerHTML = '<small style="grid-column:1/-1;">Aucun sceau enregistré.</small>';
        return;
    }
    container.innerHTML = stamps.map(s => `
        <div style="border:1px solid #cbd5e1; border-radius:6px; padding:4px; text-align:center; background:#ffffff; color:#0f172a;">
            <img src="${s.dataUrl}" alt="${s.name}" style="width:52px; height:52px; object-fit:contain; display:block; margin:0 auto 4px;">
            <div style="font-size:11px; font-weight:bold; word-break:break-word;">${s.name}</div>
            <button type="button" class="clear-btn" style="margin-top:4px;" onclick="deleteSavedStamp('${s.id}')">Supprimer</button>
        </div>
    `).join('');
}

function openStampPicker(targetImgId) {
    activeStampTargetImgId = targetImgId;
    const modal = document.getElementById('stamp-picker-modal');
    const grid = document.getElementById('stamp-picker-grid');
    if (!modal || !grid) return;

    const stamps = getSavedStamps();
    if (!stamps.length) {
        grid.innerHTML = '<p style="grid-column:1/-1; font-size:13px;">Aucun sceau enregistré. Ouvrez le menu ☰ et cliquez sur « ➕ Enregistrer un sceau ».</p>';
    } else {
        grid.innerHTML = stamps.map(s => `
            <button type="button" onclick="selectStampForTarget('${s.id}')" style="border:1px solid #94a3b8; border-radius:8px; padding:6px; background:#f8fafc; cursor:pointer; text-align:center;">
                <img src="${s.dataUrl}" alt="${s.name}" style="width:64px; height:64px; object-fit:contain; display:block; margin:0 auto 4px;">
                <span style="font-size:11px; font-weight:bold; color:#0f172a;">${s.name}</span>
            </button>
        `).join('');
    }
    modal.style.display = 'flex';
}

function selectStampForTarget(stampId) {
    const stamp = getSavedStamps().find(s => s.id === stampId);
    if (stamp && activeStampTargetImgId) {
        const img = document.getElementById(activeStampTargetImgId);
        if (img) {
            img.src = stamp.dataUrl;
            img.style.display = 'block';
        }
        const hint = document.getElementById(activeStampTargetImgId.replace('img-', 'placeholder-'));
        if (hint) hint.style.display = 'none';
        scheduleAutoSave();
    }
    closeStampPicker();
}

function closeStampPicker() {
    const modal = document.getElementById('stamp-picker-modal');
    if (modal) modal.style.display = 'none';
    activeStampTargetImgId = null;
}

function toggleCashBadge(prefix) {
    const badge = document.getElementById(`badge-cash-${prefix}`);
    const placeholder = document.getElementById(`placeholder-cash-${prefix}`);
    if (!badge) return;
    const isVisible = badge.style.display !== 'none';
    badge.style.display = isVisible ? 'none' : 'block';
    if (placeholder && !isVisible) placeholder.style.display = 'none';
    scheduleAutoSave();
}

/* --- CONVERSION DES NOMBRES EN TOUTES LETTRES (FRANÇAIS) --- */
function nombreEnLettresFR(n) {
    n = Math.floor(Math.abs(Number(n) || 0));
    if (n === 0) return 'zéro';

    const unites = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'];
    const dixADixNeuf = ['dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
    const dizaines = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

    function moinsDeCent(x) {
        if (x < 10) return unites[x];
        if (x < 20) return dixADixNeuf[x - 10];
        const d = Math.floor(x / 10);
        const u = x % 10;
        if (d === 7 || d === 9) {
            const reste = 10 + u;
            const sep = (d === 7 && reste === 11) ? ' et ' : '-';
            return dizaines[d] + sep + dixADixNeuf[u];
        }
        if (u === 0) return dizaines[d] + (d === 8 ? 's' : '');
        if (u === 1 && d !== 8) return dizaines[d] + ' et un';
        return dizaines[d] + '-' + unites[u];
    }

    function moinsDeMille(x) {
        if (x < 100) return moinsDeCent(x);
        const c = Math.floor(x / 100);
        const r = x % 100;
        let prefix = c === 1 ? 'cent' : unites[c] + ' cent';
        if (c > 1 && r === 0) prefix += 's';
        return r === 0 ? prefix : prefix + ' ' + moinsDeCent(r);
    }

    const parts = [];
    const milliards = Math.floor(n / 1000000000);
    const millions = Math.floor((n % 1000000000) / 1000000);
    const milliers = Math.floor((n % 1000000) / 1000);
    const reste = n % 1000;

    if (milliards > 0) parts.push(moinsDeMille(milliards) + (milliards > 1 ? ' milliards' : ' milliard'));
    if (millions > 0) parts.push(moinsDeMille(millions) + (millions > 1 ? ' millions' : ' million'));
    if (milliers > 0) parts.push(milliers === 1 ? 'mille' : moinsDeMille(milliers) + ' mille');
    if (reste > 0) parts.push(moinsDeMille(reste));

    return parts.join(' ');
}

function formaterMontantEnLettres(montant, devise) {
    const entier = Math.floor(Math.abs(Number(montant) || 0));
    const centimes = Math.round((Math.abs(Number(montant) || 0) - entier) * 100);
    const nomDevise = devise === 'FC'
        ? (entier > 1 ? 'Francs Congolais' : 'Franc Congolais')
        : (entier > 1 ? 'Dollars américains' : 'Dollar américain');

    let texte = `${nombreEnLettresFR(entier)} ${nomDevise}`;
    if (centimes > 0) {
        texte += ` et ${nombreEnLettresFR(centimes)} centimes`;
    }
    return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/* --- GESTION DES LIGNES & CALCULS --- */
function renumeroterLignes(tbody) {
    if (!tbody) return;
    Array.from(tbody.querySelectorAll('tr')).forEach((tr, idx) => {
        const firstTd = tr.querySelector('td.col-num');
        if (firstTd) firstTd.textContent = idx + 1;
    });
}

function ajouterLigne(module, preset = null) {
    const tbodyMap = {
        'devis': 'tbody-devis',
        'livraison': 'tbody-livraison',
        'facture-proforma': 'tbody-facture-proforma',
        'facture': 'tbody-facture',
        'facture-ajout': 'tbody-facture-ajout',
        'facture-solde': 'tbody-facture-solde'
    };
    const tbody = document.getElementById(tbodyMap[module]);
    if (!tbody) return;
    const rowIndex = tbody.children.length + 1;
    const tr = document.createElement('tr');

    if (module === 'livraison') {
        tr.innerHTML = `
            <td><input type="number" value="${preset?.qte ?? 1}" style="width:65px;"></td>
            <td><input type="text" value="${preset?.des ?? ''}" placeholder="Désignation" style="width:100%;"></td>
            <td><input type="number" value="${preset?.livree ?? 1}" style="width:65px;"></td>
            <td><input type="number" value="${preset?.commandee ?? 1}" style="width:65px;"></td>
            <td class="no-print"><button type="button" class="clear-btn" onclick="this.closest('tr').remove(); scheduleAutoSave();">✕</button></td>
        `;
    } else if (module === 'facture-solde') {
        tr.innerHTML = `
            <td class="col-num">${rowIndex}</td>
            <td><input type="text" value="${preset?.des ?? ''}" placeholder="Libellé" style="width:100%;"></td>
            <td><input type="number" value="${preset?.qte ?? 1}" class="row-qte" oninput="calculerTotaux('${module}')" style="width:65px;"></td>
            <td><input type="number" value="${preset?.pu ?? 0}" step="any" class="row-pu" oninput="calculerTotaux('${module}')" style="width:85px;"></td>
            <td class="row-pt">0</td>
            <td class="no-print"><button type="button" class="clear-btn" onclick="const tb=this.closest('tbody'); this.closest('tr').remove(); renumeroterLignes(tb); calculerTotaux('${module}');">✕</button></td>
        `;
    } else if (module === 'devis') {
        tr.innerHTML = `
            <td class="col-num">${rowIndex}</td>
            <td><input type="number" value="${preset?.qte ?? 1}" class="row-qte" oninput="calculerTotaux('${module}')" style="width:65px;"></td>
            <td><input type="text" value="${preset?.des ?? ''}" placeholder="Libellé" style="width:100%;"></td>
            <td><input type="number" value="${preset?.pu ?? 0}" step="any" class="row-pu" oninput="calculerTotaux('${module}')" style="width:85px;"></td>
            <td class="row-pt">0</td>
            <td class="no-print"><button type="button" class="clear-btn" onclick="const tb=this.closest('tbody'); this.closest('tr').remove(); renumeroterLignes(tb); calculerTotaux('${module}');">✕</button></td>
        `;
    } else {
        tr.innerHTML = `
            <td class="col-num">${rowIndex}</td>
            <td><input type="text" value="${preset?.des ?? ''}" placeholder="Désignation" style="width:100%;"></td>
            <td><input type="text" value="${preset?.unite ?? 'Forfait'}" style="width:75px;"></td>
            <td><input type="number" value="${preset?.qte ?? 1}" class="row-qte" oninput="calculerTotaux('${module}')" style="width:65px;"></td>
            <td><input type="number" value="${preset?.pu ?? 0}" step="any" class="row-pu" oninput="calculerTotaux('${module}')" style="width:85px;"></td>
            <td class="row-pt">0</td>
            <td class="no-print"><button type="button" class="clear-btn" onclick="const tb=this.closest('tbody'); this.closest('tr').remove(); renumeroterLignes(tb); calculerTotaux('${module}');">✕</button></td>
        `;
    }
    tbody.appendChild(tr);
    calculerTotaux(module);
}

function calculerTotaux(module) {
    const tbodyMap = {
        'devis': 'tbody-devis',
        'facture-proforma': 'tbody-facture-proforma',
        'facture': 'tbody-facture',
        'facture-ajout': 'tbody-facture-ajout',
        'facture-solde': 'tbody-facture-solde'
    };
    const tbody = document.getElementById(tbodyMap[module]);
    if (!tbody) return;

    let somme = 0;
    tbody.querySelectorAll('tr').forEach(tr => {
        const qte = parseFloat(tr.querySelector('.row-qte')?.value || 0);
        const pu = parseFloat(tr.querySelector('.row-pu')?.value || 0);
        const pt = qte * pu;
        somme += pt;
        const ptCell = tr.querySelector('.row-pt');
        if (ptCell) ptCell.textContent = pt.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
    });

    const dev = document.getElementById(`devise-${module}`)?.value || '$';

    if (module === 'devis') {
        const pct = parseFloat(document.getElementById('dev-main-oeuvre-pct')?.value || 0);
        const mo = somme * (pct / 100);
        const totalGlobal = somme + mo;
        if (document.getElementById('dev-total')) document.getElementById('dev-total').textContent = somme.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
        if (document.getElementById('dev-main-oeuvre-val')) document.getElementById('dev-main-oeuvre-val').value = mo.toFixed(2);
        if (document.getElementById('dev-global')) document.getElementById('dev-global').textContent = totalGlobal.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
        if (document.getElementById('dev-lettres')) document.getElementById('dev-lettres').textContent = formaterMontantEnLettres(totalGlobal, dev);
    } else if (module === 'facture-proforma') {
        const pct = parseFloat(document.getElementById('fp-main-oeuvre-pct')?.value || 0);
        const mo = somme * (pct / 100);
        const totalGlobal = somme + mo;
        if (document.getElementById('fp-sous-total')) document.getElementById('fp-sous-total').textContent = somme.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
        if (document.getElementById('fp-main-oeuvre-val')) document.getElementById('fp-main-oeuvre-val').value = mo.toFixed(2);
        if (document.getElementById('fp-global')) document.getElementById('fp-global').textContent = totalGlobal.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
        if (document.getElementById('fp-lettres')) document.getElementById('fp-lettres').textContent = formaterMontantEnLettres(totalGlobal, dev);
    } else if (module === 'facture') {
        const pct = parseFloat(document.getElementById('fact-main-oeuvre-pct')?.value || 0);
        const mo = somme * (pct / 100);
        const totalGlobal = somme + mo;
        if (document.getElementById('fact-sous-total')) document.getElementById('fact-sous-total').textContent = somme.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
        if (document.getElementById('fact-main-oeuvre-val')) document.getElementById('fact-main-oeuvre-val').value = mo.toFixed(2);
        if (document.getElementById('fact-global')) document.getElementById('fact-global').textContent = totalGlobal.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
        if (document.getElementById('fact-lettres')) document.getElementById('fact-lettres').textContent = formaterMontantEnLettres(totalGlobal, dev);
    } else if (module === 'facture-ajout') {
        const pct = parseFloat(document.getElementById('fa-main-oeuvre-pct')?.value || 0);
        const mo = somme * (pct / 100);
        const totalGlobal = somme + mo;
        if (document.getElementById('fa-sous-total')) document.getElementById('fa-sous-total').textContent = somme.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
        if (document.getElementById('fa-main-oeuvre-val')) document.getElementById('fa-main-oeuvre-val').value = mo.toFixed(2);
        if (document.getElementById('fa-global')) document.getElementById('fa-global').textContent = totalGlobal.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
        if (document.getElementById('fa-lettres')) document.getElementById('fa-lettres').textContent = formaterMontantEnLettres(totalGlobal, dev);
    } else if (module === 'facture-solde') {
        if (document.getElementById('fs-global')) document.getElementById('fs-global').textContent = somme.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
        if (document.getElementById('fs-lettres')) document.getElementById('fs-lettres').textContent = formaterMontantEnLettres(somme, dev);
    }

    scheduleAutoSave();
}

function changeDevise(module) {
    const dev = document.getElementById(`devise-${module}`)?.value || '$';
    const container = document.getElementById(`module-${module}`);
    if (container) {
        container.querySelectorAll('.symbole-devise').forEach(el => { el.textContent = dev; });
    }
    calculerTotaux(module);
}

/* --- SIGNATURES TACTILES & SOURIS --- */
function initSignaturePads() {
    document.querySelectorAll('canvas.signature-pad-transparent').forEach(canvas => {
        if (canvas.dataset.padInit === '1') return;
        canvas.dataset.padInit = '1';
        const ctx = canvas.getContext('2d');
        let drawing = false;
        let lastX = 0;
        let lastY = 0;

        function getPos(e) {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / (rect.width || 1);
            const scaleY = canvas.height / (rect.height || 1);
            const clientX = e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches && e.touches[0] ? e.touches[0].clientY : e.clientY;
            return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
        }

        function startDraw(e) {
            e.preventDefault();
            drawing = true;
            const pos = getPos(e);
            lastX = pos.x;
            lastY = pos.y;
        }

        function draw(e) {
            if (!drawing) return;
            e.preventDefault();
            const pos = getPos(e);
            ctx.strokeStyle = currentSignatureColor;
            ctx.lineWidth = 2.4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
            lastX = pos.x;
            lastY = pos.y;
        }

        function stopDraw() {
            if (drawing) {
                drawing = false;
                scheduleAutoSave();
            }
        }

        canvas.addEventListener('mousedown', startDraw);
        canvas.addEventListener('mousemove', draw);
        window.addEventListener('mouseup', stopDraw);

        canvas.addEventListener('touchstart', startDraw, { passive: false });
        canvas.addEventListener('touchmove', draw, { passive: false });
        window.addEventListener('touchend', stopDraw);
    });
}

function clearCanvas(canvasId) {
    const c = document.getElementById(canvasId);
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    scheduleAutoSave();
}

function updateSignatureColor(color) {
    currentSignatureColor = color;
    document.querySelectorAll('.sig-color-picker, #signature-color').forEach(inp => {
        inp.value = color;
    });
}

/* --- SAUVEGARDE AUTOMATIQUE & ARCHIVES --- */
let autoSaveTimer = null;

function scheduleAutoSave() {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(saveAllDocumentsState, 350);
}

function captureAllModulesSnapshot() {
    const modules = ['devis', 'livraison', 'facture-proforma', 'facture', 'facture-ajout', 'facture-solde', 'planning'];
    const snapshot = {};

    modules.forEach(mod => {
        const container = document.getElementById(`module-${mod}`);
        if (!container) return;

        const inputs = Array.from(container.querySelectorAll('input:not([type="file"]):not([type="color"]), select')).map(el => ({
            val: el.value
        }));
        const editables = Array.from(container.querySelectorAll('[contenteditable="true"]')).map(el => el.innerHTML);
        const images = Array.from(container.querySelectorAll('img[id]')).map(img => ({
            id: img.id,
            src: img.getAttribute('src') || '',
            visible: img.style.display !== 'none'
        }));
        const canvases = Array.from(container.querySelectorAll('canvas[id]')).map(c => ({
            id: c.id,
            dataUrl: c.toDataURL('image/png')
        }));

        snapshot[mod] = { inputs, editables, images, canvases };
    });

    return snapshot;
}

function restoreModulesSnapshot(snapshot, onlyModule = null) {
    if (!snapshot) return;
    const modules = onlyModule ? [onlyModule] : Object.keys(snapshot);

    modules.forEach(mod => {
        const data = snapshot[mod];
        const container = document.getElementById(`module-${mod}`);
        if (!data || !container) return;

        const inputs = Array.from(container.querySelectorAll('input:not([type="file"]):not([type="color"]), select'));
        data.inputs?.forEach((item, idx) => {
            if (inputs[idx]) inputs[idx].value = item.val;
        });

        const editables = Array.from(container.querySelectorAll('[contenteditable="true"]'));
        data.editables?.forEach((html, idx) => {
            if (editables[idx]) editables[idx].innerHTML = html;
        });

        data.images?.forEach(imgState => {
            const img = document.getElementById(imgState.id);
            if (img && imgState.src) {
                img.src = imgState.src;
                img.style.display = imgState.visible ? 'block' : 'none';
                if (imgState.visible) {
                    const hint = document.getElementById(imgState.id.replace('img-', 'placeholder-'));
                    if (hint) hint.style.display = 'none';
                }
            }
        });

        data.canvases?.forEach(cState => {
            const c = document.getElementById(cState.id);
            if (c && cState.dataUrl) {
                const ctx = c.getContext('2d');
                const imageObj = new Image();
                imageObj.onload = () => {
                    ctx.clearRect(0, 0, c.width, c.height);
                    ctx.drawImage(imageObj, 0, 0);
                };
                imageObj.src = cState.dataUrl;
            }
        });

        if (mod !== 'planning' && mod !== 'livraison') {
            calculerTotaux(mod);
        }
    });
}

function saveAllDocumentsState() {
    try {
        localStorage.setItem(AUTOSAVE_STORAGE_KEY, JSON.stringify(captureAllModulesSnapshot()));
    } catch (e) {}
}

function restoreAutoSavedDocuments() {
    try {
        const saved = JSON.parse(localStorage.getItem(AUTOSAVE_STORAGE_KEY) || 'null');
        if (saved) restoreModulesSnapshot(saved);
    } catch (e) {}
}

function getArchives() {
    try { return JSON.parse(localStorage.getItem(ARCHIVES_STORAGE_KEY) || '[]'); } catch (e) { return []; }
}

function setArchives(list) {
    try { localStorage.setItem(ARCHIVES_STORAGE_KEY, JSON.stringify(list)); } catch (e) {}
    updateArchiveCounters();
}

function updateArchiveCounters() {
    const count = getArchives().length;
    const menuBadge = document.getElementById('menu-archive-count');
    if (menuBadge) menuBadge.textContent = count;
    document.querySelectorAll('.archive-count-badge').forEach(el => { el.textContent = count; });
}

function getActiveModuleName() {
    const active = document.querySelector('.document-container.active');
    return active ? active.id.replace('module-', '') : 'devis';
}

function archiveCurrentDocument() {
    const mod = getActiveModuleName();
    if (mod === 'archives' || mod === 'accueil') return;
    const container = document.getElementById(`module-${mod}`);
    const num = container?.querySelector('.doc-num-input')?.value || '';
    const snapshot = captureAllModulesSnapshot();
    const list = getArchives();

    list.unshift({
        id: String(Date.now()),
        module: mod,
        title: `${mod.toUpperCase()} ${num ? 'N° ' + num : ''}`.trim(),
        date: new Date().toLocaleString('fr-FR'),
        snapshot: snapshot[mod]
    });
    setArchives(list);
    alert(`Document archivé (${mod.toUpperCase()}).`);
}

function openArchivedDocument(id) {
    const item = getArchives().find(it => it.id === id);
    if (!item) return;
    switchTab(item.module, null);
    if (item.snapshot) {
        restoreModulesSnapshot({ [item.module]: item.snapshot }, item.module);
    }
}

function renderArchives(filter = 'all') {
    const container = document.getElementById('archives-list');
    if (!container) return;
    const items = getArchives().filter(item => filter === 'all' || item.module === filter);
    if (!items.length) {
        container.innerHTML = '<p>Aucune archive dans cette catégorie.</p>';
        return;
    }
    container.innerHTML = items.map(it => `
        <div style="border:1px solid #cbd5e1; border-radius:8px; padding:10px; background:#f8fafc; color:#0f172a;">
            <strong style="font-size:13px; display:block;">${it.title}</strong>
            <div style="font-size:11px; opacity:0.75; margin:4px 0 8px;">${it.date}</div>
            <div style="display:flex; gap:6px;">
                <button type="button" class="mini-btn" onclick="openArchivedDocument('${it.id}')">📂 Ouvrir</button>
                <button type="button" class="clear-btn" onclick="deleteArchive('${it.id}')">Supprimer</button>
            </div>
        </div>
    `).join('');
}

function deleteArchive(id) {
    setArchives(getArchives().filter(it => it.id !== id));
    renderArchives('all');
}

function filterArchives(cat, btn) {
    document.querySelectorAll('.archive-filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderArchives(cat);
}

/* --- NAVIGATION, GESTES TACTILES, AUTHENTIFICATION & IMPRESSION --- */
function toggleMenu() {
    document.getElementById('side-menu')?.classList.toggle('open');
}

function switchTab(tabName, btnElement) {
    document.querySelectorAll('.document-container').forEach(el => el.classList.remove('active'));
    const target = document.getElementById(`module-${tabName}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    if (btnElement) {
        btnElement.classList.add('active');
    } else {
        document.querySelectorAll('.tab-btn').forEach(b => {
            if (b.getAttribute('onclick')?.includes(`'${tabName}'`)) b.classList.add('active');
        });
    }

    if (navigationHistory[navigationHistory.length - 1] !== tabName) {
        navigationHistory.push(tabName);
    }
    document.getElementById('side-menu')?.classList.remove('open');
    if (tabName === 'archives') renderArchives('all');
}

function openModuleFromHome(tabName) {
    switchTab(tabName, null);
}

function goBack() {
    if (navigationHistory.length > 1) {
        navigationHistory.pop();
        const prev = navigationHistory[navigationHistory.length - 1];
        document.querySelectorAll('.document-container').forEach(el => el.classList.remove('active'));
        document.getElementById(`module-${prev}`)?.classList.add('active');
    }
}

function initSwipeNavigation() {
    let touchStartX = 0;
    let touchStartY = 0;

    document.addEventListener('touchstart', e => {
        if (e.target.closest('canvas')) return;
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    document.addEventListener('touchend', e => {
        if (e.target.closest('canvas')) return;
        const dx = e.changedTouches[0].screenX - touchStartX;
        const dy = e.changedTouches[0].screenY - touchStartY;
        if (Math.abs(dx) < 75 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

        const menu = document.getElementById('side-menu');
        if (dx > 75 && touchStartX < 40) {
            menu?.classList.add('open');
        } else if (dx < -75 && menu?.classList.contains('open')) {
            menu.classList.remove('open');
        }
    }, { passive: true });
}

function applyThemeState(isDark) {
    document.body.classList.toggle('dark-mode', !!isDark);
    memoryThemeFallback = isDark ? 'dark' : 'light';
    try { localStorage.setItem(THEME_STORAGE_KEY, memoryThemeFallback); } catch (e) {}
    document.querySelectorAll('.theme-icon').forEach(el => { el.textContent = isDark ? '☀️' : '🌙'; });
    document.querySelectorAll('.theme-label').forEach(el => { el.textContent = isDark ? 'Clair' : 'Sombre'; });
}

function toggleThemeMode() {
    applyThemeState(!document.body.classList.contains('dark-mode'));
}

function getStoredPin() {
    try {
        const val = localStorage.getItem(AUTH_PIN_KEY);
        return val ? String(val) : memoryPinFallback;
    } catch (e) {
        return memoryPinFallback;
    }
}

function setStoredPin(pin) {
    const cleanPin = String(pin || DEFAULT_AUTH_PIN).trim();
    memoryPinFallback = cleanPin;
    try {
        localStorage.setItem(AUTH_PIN_KEY, cleanPin);
    } catch (e) {}
}

function showAppShell(userName) {
    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');
    const activeUserDisplay = document.getElementById('active-user-display');
    const homeUserName = document.getElementById('home-user-name');

    if (loginScreen) loginScreen.style.display = 'none';
    if (appShell) appShell.style.display = 'block';
    if (activeUserDisplay) activeUserDisplay.textContent = userName || 'Dedick MPIANA';
    if (homeUserName) homeUserName.textContent = userName || 'Dedick MPIANA';

    try { hydrateAllLogosInstant(); } catch (e) {}
    try { initSignaturePads(); } catch (e) {}
    try { restoreAllStampOffsets(); } catch (e) {}
    try { restoreHeaderStyleState(); } catch (e) {}
}

function handleLogin(event) {
    if (event) event.preventDefault();

    const userInput = document.getElementById('login-user');
    const pinInput = document.getElementById('login-pin');
    const rememberInput = document.getElementById('login-remember');
    const errEl = document.getElementById('login-error');
    const okEl = document.getElementById('login-success');

    const user = (userInput && userInput.value ? userInput.value : 'Dedick MPIANA').trim() || 'Dedick MPIANA';
    const pin = pinInput ? String(pinInput.value).trim() : '';
    const remember = rememberInput ? !!rememberInput.checked : true;
    const expectedPin = String(getStoredPin()).trim();

    if (errEl) errEl.style.display = 'none';
    if (okEl) okEl.style.display = 'none';

    if (!pin) {
        if (errEl) {
            errEl.textContent = 'Veuillez entrer votre code d\'accès (par défaut : 1234).';
            errEl.style.display = 'block';
        }
        return;
    }

    if (pin !== expectedPin) {
        if (errEl) {
            errEl.textContent = `Mot de passe incorrect. Code par défaut : ${expectedPin}`;
            errEl.style.display = 'block';
        }
        return;
    }

    const sessionData = { loggedIn: true, user, remember };
    memorySessionFallback = sessionData;
    try {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionData));
    } catch (e) {}

    if (okEl) {
        okEl.textContent = 'Connexion réussie...';
        okEl.style.display = 'block';
    }

    showAppShell(user);
}

function logoutApp() {
    memorySessionFallback = null;
    try { localStorage.removeItem(AUTH_SESSION_KEY); } catch (e) {}

    const sideMenu = document.getElementById('side-menu');
    const appShell = document.getElementById('app-shell');
    const loginScreen = document.getElementById('login-screen');
    const pinInp = document.getElementById('login-pin');
    const okEl = document.getElementById('login-success');
    const errEl = document.getElementById('login-error');

    if (sideMenu) sideMenu.classList.remove('open');
    if (appShell) appShell.style.display = 'none';
    if (loginScreen) loginScreen.style.display = 'flex';
    if (pinInp) pinInp.value = '';
    if (okEl) okEl.style.display = 'none';
    if (errEl) errEl.style.display = 'none';
}

function setupPasswordPanels() {
    const loginForm = document.getElementById('login-form');
    const modalBox = document.getElementById('auth-modal-box');
    const forgotPanel = document.getElementById('forgot-password-panel');
    const changePanel = document.getElementById('change-password-panel');
    const titleEl = document.getElementById('auth-subpanel-title');
    const feedbackEl = document.getElementById('subpanel-feedback');

    const btnForgot = document.getElementById('btn-forgot-pwd');
    const btnChange = document.getElementById('btn-change-pwd');
    const btnClose = document.getElementById('btn-close-auth-modal');
    const btnSaveForgot = document.getElementById('btn-save-forgot-pin');
    const btnResetDefault = document.getElementById('btn-reset-default-pin');
    const btnConfirmChange = document.getElementById('btn-confirm-change-pin');

    function showFeedback(msg, isError = false) {
        if (!feedbackEl) return;
        feedbackEl.textContent = msg;
        feedbackEl.style.display = 'block';
        feedbackEl.style.color = isError ? '#dc2626' : '#16a34a';
    }

    if (loginForm && !loginForm.dataset.bound) {
        loginForm.dataset.bound = '1';
        loginForm.addEventListener('submit', handleLogin);
    }

    if (btnForgot && !btnForgot.dataset.bound) {
        btnForgot.dataset.bound = '1';
        btnForgot.addEventListener('click', (e) => {
            e.preventDefault();
            if (modalBox) modalBox.style.display = 'block';
            if (forgotPanel) forgotPanel.style.display = 'block';
            if (changePanel) changePanel.style.display = 'none';
            if (titleEl) titleEl.textContent = 'Mot de passe oublié';
            if (feedbackEl) feedbackEl.style.display = 'none';
        });
    }

    if (btnChange && !btnChange.dataset.bound) {
        btnChange.dataset.bound = '1';
        btnChange.addEventListener('click', (e) => {
            e.preventDefault();
            if (modalBox) modalBox.style.display = 'block';
            if (forgotPanel) forgotPanel.style.display = 'none';
            if (changePanel) changePanel.style.display = 'block';
            if (titleEl) titleEl.textContent = 'Changer le mot de passe';
            if (feedbackEl) feedbackEl.style.display = 'none';
        });
    }

    if (btnClose && !btnClose.dataset.bound) {
        btnClose.dataset.bound = '1';
        btnClose.addEventListener('click', (e) => {
            e.preventDefault();
            if (modalBox) modalBox.style.display = 'none';
        });
    }

    if (btnSaveForgot && !btnSaveForgot.dataset.bound) {
        btnSaveForgot.dataset.bound = '1';
        btnSaveForgot.addEventListener('click', (e) => {
            e.preventDefault();
            const inp = document.getElementById('reset-new-pin');
            const val = inp ? inp.value.trim() : '';
            if (!val) {
                showFeedback('Entrez un nouveau code avant d\'enregistrer.', true);
                return;
            }
            setStoredPin(val);
            const loginPin = document.getElementById('login-pin');
            if (loginPin) loginPin.value = val;
            showFeedback(`Nouveau code enregistré (${val}). Vous pouvez cliquer sur Se connecter.`);
        });
    }

    if (btnResetDefault && !btnResetDefault.dataset.bound) {
        btnResetDefault.dataset.bound = '1';
        btnResetDefault.addEventListener('click', (e) => {
            e.preventDefault();
            setStoredPin(DEFAULT_AUTH_PIN);
            const resetInp = document.getElementById('reset-new-pin');
            const loginPin = document.getElementById('login-pin');
            if (resetInp) resetInp.value = DEFAULT_AUTH_PIN;
            if (loginPin) loginPin.value = DEFAULT_AUTH_PIN;
            showFeedback('Code réinitialisé sur 1234.');
        });
    }

    if (btnConfirmChange && !btnConfirmChange.dataset.bound) {
        btnConfirmChange.dataset.bound = '1';
        btnConfirmChange.addEventListener('click', (e) => {
            e.preventDefault();
            const currInp = document.getElementById('current-pin-input');
            const nextInp = document.getElementById('new-pin-input');
            const confInp = document.getElementById('confirm-pin-input');

            const curr = currInp ? currInp.value.trim() : '';
            const next = nextInp ? nextInp.value.trim() : '';
            const conf = confInp ? confInp.value.trim() : '';

            if (curr !== String(getStoredPin()).trim()) {
                showFeedback('Mot de passe actuel incorrect.', true);
                return;
            }
            if (!next) {
                showFeedback('Veuillez saisir un nouveau mot de passe.', true);
                return;
            }
            if (next !== conf) {
                showFeedback('La confirmation ne correspond pas.', true);
                return;
            }

            setStoredPin(next);
            if (currInp) currInp.value = '';
            if (nextInp) nextInp.value = '';
            if (confInp) confInp.value = '';
            const loginPin = document.getElementById('login-pin');
            if (loginPin) loginPin.value = next;
            showFeedback('Mot de passe modifié avec succès !');
        });
    }
}

function openPrintPreview() {
    const panel = document.getElementById('print-options-panel');
    if (panel) panel.style.display = 'block';
    applyPrintOptions();
}

function closePrintPreview() {
    const panel = document.getElementById('print-options-panel');
    if (panel) panel.style.display = 'none';
}

function applyPrintOptions() {
    const font = document.getElementById('print-font-family')?.value;
    const size = document.getElementById('print-font-size')?.value;
    const activeDoc = document.querySelector('.document-container.active');
    if (activeDoc && font) activeDoc.style.fontFamily = font;
    if (activeDoc && size) activeDoc.style.fontSize = `${size}px`;
}

function triggerActualPrint() {
    applyPrintOptions();
    window.print();
}

function incrementDocumentNumber() {
    const activeDoc = document.querySelector('.document-container.active');
    const inp = activeDoc?.querySelector('.doc-num-input');
    if (!inp) return;
    const m = inp.value.match(/(\d+)/);
    if (m) {
        const nextNum = String(parseInt(m[1], 10) + 1).padStart(m[1].length, '0');
        inp.value = inp.value.replace(m[1], nextNum);
        scheduleAutoSave();
    }
}

function resetCurrentModule() {
    const mod = getActiveModuleName();
    if (mod === 'archives' || mod === 'accueil') return;
    const tbody = document.getElementById(`module-${mod}`)?.querySelector('tbody');
    if (tbody) {
        tbody.innerHTML = '';
        ajouterLigne(mod);
        calculerTotaux(mod);
    }
}

function updateTableStyle() {
    const font = document.getElementById('table-font')?.value || 'Times New Roman';
    const size = document.getElementById('table-size')?.value || '14';
    const color = document.getElementById('table-color')?.value || '#000000';
    document.querySelectorAll('.custom-table').forEach(tbl => {
        tbl.style.fontFamily = font;
        tbl.style.fontSize = `${size}px`;
        tbl.style.color = color;
    });
}

function toggleCellSelection() {
    selectCellsMode = !selectCellsMode;
    const btn = document.getElementById('btn-select-cells');
    if (btn) btn.style.background = selectCellsMode ? '#0284c7' : '#555';
}

function applyCellColor() {
    const color = document.getElementById('table-cell-color')?.value || '#ffffff';
    selectedTableCells.forEach(td => {
        td.style.backgroundColor = color;
        td.style.outline = '';
    });
    selectedTableCells.clear();
}

document.addEventListener('click', e => {
    if (!selectCellsMode) return;
    const td = e.target.closest('td, th');
    if (td && td.closest('.custom-table')) {
        if (selectedTableCells.has(td)) {
            selectedTableCells.delete(td);
            td.style.outline = '';
        } else {
            selectedTableCells.add(td);
            td.style.outline = '2px solid #0284c7';
        }
    }
});

document.addEventListener('input', e => {
    if (e.target.closest('.document-container')) {
        scheduleAutoSave();
    }
});

function initApplicationOnce() {
    try {
        let savedTheme = memoryThemeFallback;
        try { savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || memoryThemeFallback; } catch (e) {}
        applyThemeState(savedTheme === 'dark');
    } catch (e) {}

    try { setupPasswordPanels(); } catch (e) {}
    try { hydrateAllLogosInstant(); } catch (e) {}
    try { initSignaturePads(); } catch (e) {}
    try { initSwipeNavigation(); } catch (e) {}
    try { renderSavedStampsList(); } catch (e) {}
    try { updateArchiveCounters(); } catch (e) {}

    ['devis', 'livraison', 'facture-proforma', 'facture', 'facture-ajout', 'facture-solde'].forEach(mod => {
        try { ajouterLigne(mod); } catch (e) {}
    });

    try { restoreAutoSavedDocuments(); } catch (e) {}
    try { restoreHeaderStyleState(); } catch (e) {}
    try { restoreAllStampOffsets(); } catch (e) {}

    try {
        let sess = memorySessionFallback;
        try {
            const raw = localStorage.getItem(AUTH_SESSION_KEY);
            if (raw) sess = JSON.parse(raw);
        } catch (e) {}
        if (sess && sess.loggedIn && sess.remember) {
            showAppShell(sess.user);
        }
    } catch (e) {}
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApplicationOnce);
} else {
    initApplicationOnce();
}
