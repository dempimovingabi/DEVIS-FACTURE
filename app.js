// --- PRÉCHARGEMENT INSTANTANÉ DES LOGOS ---
const DEFAULT_LOGO_SRC = 'icons/icon-192x192.png';
const preloadedLogo = new Image();
preloadedLogo.src = DEFAULT_LOGO_SRC;
if (preloadedLogo.decode) {
    preloadedLogo.decode().catch(() => {});
}

// --- MODE CLAIR / SOMBRE ---
const THEME_KEY = 'dempi_theme_mode';

function applyThemeMode(mode) {
    const isDark = mode === 'dark';
    document.body.classList.toggle('dark-mode', isDark);

    document.querySelectorAll('.theme-icon').forEach(el => {
        el.innerText = isDark ? '☀️' : '🌙';
    });
    document.querySelectorAll('#top-action-bar .theme-label, .auth-top-bar .theme-label').forEach(el => {
        el.innerText = isDark ? 'Clair' : 'Sombre';
    });
    document.querySelectorAll('.menu-theme-btn .theme-label').forEach(el => {
        el.innerText = isDark ? 'Sombre' : 'Clair';
    });
}

function toggleThemeMode() {
    const nextMode = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
    applyThemeMode(nextMode);
    try {
        localStorage.setItem(THEME_KEY, nextMode);
    } catch (e) {}
}

// --- CONNEXION, MOT DE PASSE OUBLIÉ & CHANGEMENT MOT DE PASSE ---
const DEFAULT_ACCESS_CODE = '1234';
const PASSWORD_KEY = 'dempi_access_code_v1';
const SESSION_KEY = 'dempi_session_v1';
const STORAGE_KEY = 'dempi_drafts_v1';

function getStoredPassword() {
    try {
        return localStorage.getItem(PASSWORD_KEY) || DEFAULT_ACCESS_CODE;
    } catch (e) {
        return DEFAULT_ACCESS_CODE;
    }
}

function setStoredPassword(newCode) {
    try {
        localStorage.setItem(PASSWORD_KEY, newCode);
    } catch (e) {}
}

function openAuthModal(mode) {
    const box = document.getElementById('auth-modal-box');
    const title = document.getElementById('auth-subpanel-title');
    const forgotPanel = document.getElementById('forgot-password-panel');
    const changePanel = document.getElementById('change-password-panel');
    const feedback = document.getElementById('subpanel-feedback');

    if (!box) return;
    if (feedback) {
        feedback.innerText = '';
        feedback.style.display = 'none';
    }
    box.style.display = 'block';

    if (mode === 'forgot') {
        if (title) title.innerText = '🔑 Mot de passe oublié';
        if (forgotPanel) forgotPanel.style.display = 'block';
        if (changePanel) changePanel.style.display = 'none';
    } else {
        if (title) title.innerText = '🔄 Changer mot de passe';
        if (forgotPanel) forgotPanel.style.display = 'none';
        if (changePanel) changePanel.style.display = 'block';
    }
}

function closeAuthModal() {
    const box = document.getElementById('auth-modal-box');
    const feedback = document.getElementById('subpanel-feedback');
    if (box) box.style.display = 'none';
    if (feedback) feedback.style.display = 'none';
}

function confirmForgotPassword(resetToDefault) {
    const feedback = document.getElementById('subpanel-feedback');
    const successBanner = document.getElementById('login-success');
    const errorBanner = document.getElementById('login-error');
    const pinField = document.getElementById('login-pin');

    if (resetToDefault) {
        setStoredPassword(DEFAULT_ACCESS_CODE);
        if (pinField) pinField.value = DEFAULT_ACCESS_CODE;
        if (feedback) {
            feedback.innerText = `Code réinitialisé par défaut : ${DEFAULT_ACCESS_CODE}`;
            feedback.style.display = 'block';
        }
        if (successBanner) {
            successBanner.innerText = `Mot de passe réinitialisé (${DEFAULT_ACCESS_CODE}).`;
            successBanner.style.display = 'block';
        }
        if (errorBanner) errorBanner.style.display = 'none';
        return;
    }

    const resetInput = document.getElementById('reset-new-pin');
    const newPin = resetInput ? resetInput.value.trim() : '';
    if (!newPin || newPin.length < 3) {
        if (feedback) {
            feedback.innerText = "Entrez au moins 3 caractères pour le nouveau mot de passe.";
            feedback.style.display = 'block';
        }
        return;
    }

    setStoredPassword(newPin);
    if (resetInput) resetInput.value = '';
    if (pinField) pinField.value = newPin;

    if (feedback) {
        feedback.innerText = "Nouveau mot de passe enregistré ! Cliquez sur Se connecter.";
        feedback.style.display = 'block';
    }
    if (successBanner) {
        successBanner.innerText = "Nouveau mot de passe enregistré avec succès.";
        successBanner.style.display = 'block';
    }
    if (errorBanner) errorBanner.style.display = 'none';
}

function confirmChangePassword() {
    const currentInput = document.getElementById('current-pin-input');
    const newInput = document.getElementById('new-pin-input');
    const confirmInput = document.getElementById('confirm-pin-input');
    const feedback = document.getElementById('subpanel-feedback');
    const successBanner = document.getElementById('login-success');
    const errorBanner = document.getElementById('login-error');
    const pinField = document.getElementById('login-pin');

    const currentVal = currentInput ? currentInput.value.trim() : '';
    const newVal = newInput ? newInput.value.trim() : '';
    const confirmVal = confirmInput ? confirmInput.value.trim() : '';

    const activeCode = getStoredPassword();
    if (currentVal !== activeCode) {
        if (feedback) {
            feedback.innerText = "Le mot de passe actuel est incorrect.";
            feedback.style.display = 'block';
        }
        return;
    }
    if (!newVal || newVal.length < 3) {
        if (feedback) {
            feedback.innerText = "Le nouveau mot de passe doit contenir au moins 3 caractères.";
            feedback.style.display = 'block';
        }
        return;
    }
    if (newVal !== confirmVal) {
        if (feedback) {
            feedback.innerText = "La confirmation ne correspond pas au nouveau mot de passe.";
            feedback.style.display = 'block';
        }
        return;
    }

    setStoredPassword(newVal);
    if (currentInput) currentInput.value = '';
    if (newInput) newInput.value = '';
    if (confirmInput) confirmInput.value = '';
    if (pinField) pinField.value = newVal;

    if (feedback) {
        feedback.innerText = "Mot de passe changé avec succès !";
        feedback.style.display = 'block';
    }
    if (successBanner) {
        successBanner.innerText = "Mot de passe modifié avec succès.";
        successBanner.style.display = 'block';
    }
    if (errorBanner) errorBanner.style.display = 'none';
}

function handleLogin(event) {
    event.preventDefault();
    const userInput = document.getElementById('login-user').value.trim() || 'Dedick MPIANA';
    const pinInput = document.getElementById('login-pin').value.trim();
    const remember = document.getElementById('login-remember').checked;
    const errorEl = document.getElementById('login-error');
    const successEl = document.getElementById('login-success');

    if (pinInput !== getStoredPassword()) {
        errorEl.innerText = "Mot de passe incorrect. Vérifiez votre code ou cliquez sur « Mot de passe oublié ».";
        errorEl.style.display = 'block';
        if (successEl) successEl.style.display = 'none';
        return;
    }

    errorEl.style.display = 'none';
    if (successEl) successEl.style.display = 'none';
    closeAuthModal();

    const sessionData = { user: userInput, loggedInAt: Date.now() };
    if (remember) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
        sessionStorage.removeItem(SESSION_KEY);
    } else {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
        localStorage.removeItem(SESSION_KEY);
    }

    showApp(userInput);
}

function showApp(userName) {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('app-shell').style.display = 'block';
    document.getElementById('active-user-display').innerText = userName;
    document.getElementById('home-user-name').innerText = userName;
}

function logoutApp() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    document.getElementById('side-menu').classList.remove('open');
    closePrintPreview();
    document.getElementById('app-shell').style.display = 'none';
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('login-pin').value = '';
}

function checkExistingSession() {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.user) {
                showApp(parsed.user);
                return;
            }
        } catch (e) {}
    }
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('app-shell').style.display = 'none';
}

// --- NAVIGATION, HISTORIQUE, BOUTON RETOUR & GESTE TACTILE (SWIPE GAUCHE/DROITE) ---
let currentActiveModule = 'devis';
let navigationHistory = [];

function toggleMenu(forceState) {
    const menu = document.getElementById('side-menu');
    if (!menu) return;
    if (typeof forceState === 'boolean') {
        menu.classList.toggle('open', forceState);
    } else {
        menu.classList.toggle('open');
    }
}

function activateModuleView(tab) {
    currentActiveModule = tab;
    document.querySelectorAll('.document-container').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => {
        el.classList.remove('active');
        if (el.getAttribute('onclick')?.includes(`'${tab}'`)) {
            el.classList.add('active');
        }
    });
    const targetEl = document.getElementById('module-' + tab);
    if (targetEl) targetEl.classList.add('active');
    document.getElementById('side-menu').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function switchTab(tab) {
    if (tab !== currentActiveModule) {
        navigationHistory.push(currentActiveModule);
    }
    activateModuleView(tab);
}

function openModuleFromHome(tab) {
    switchTab(tab);
}

function goBack() {
    const menu = document.getElementById('side-menu');
    if (menu && menu.classList.contains('open')) {
        menu.classList.remove('open');
        return;
    }

    const printPanel = document.getElementById('print-options-panel');
    if (printPanel && printPanel.classList.contains('visible')) {
        closePrintPreview();
        return;
    }

    if (navigationHistory.length > 0) {
        const previousTab = navigationHistory.pop();
        activateModuleView(previousTab);
        return;
    }

    if (currentActiveModule !== 'accueil') {
        activateModuleView('accueil');
    } else if (window.history.length > 1) {
        window.history.back();
    }
}

function initSwipeGestures() {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    document.addEventListener('touchstart', (e) => {
        if (e.target && e.target.closest && e.target.closest('.signature-stamp-stack')) {
            tracking = false;
            return;
        }
        if (!e.touches || e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
        if (!tracking || !e.changedTouches || e.changedTouches.length !== 1) return;
        tracking = false;

        const endX = e.changedTouches[0].clientX;
        const endY = e.changedTouches[0].clientY;
        const deltaX = endX - startX;
        const deltaY = endY - startY;

        if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;

        const appShell = document.getElementById('app-shell');
        if (!appShell || appShell.style.display === 'none') return;

        const menu = document.getElementById('side-menu');
        const isMenuOpen = menu && menu.classList.contains('open');

        if (deltaX < 0) {
            if (isMenuOpen) {
                toggleMenu(false);
            } else {
                goBack();
            }
        } else if (deltaX > 0) {
            if (!isMenuOpen) {
                toggleMenu(true);
            }
        }
    }, { passive: true });
}

// --- NUMÉROTATION SUIVANTE & RÉINITIALISATION ---
function incrementDocumentNumber() {
    const container = document.getElementById('module-' + currentActiveModule);
    if (!container) return;
    const numInput = container.querySelector('.doc-num-input');
    if (!numInput) {
        alert("Ce module n'a pas de numéro séquentiel à incrémenter.");
        return;
    }
    const val = numInput.value.trim();
    const match = val.match(/^(.*?)(\d+)(.*)$/);
    if (match) {
        const nextNum = parseInt(match[2], 10) + 1;
        numInput.value = `${match[1]}${nextNum}${match[3]}`;
        saveDrafts();
    } else {
        alert("Impossible d'incrémenter automatiquement ce numéro.");
    }
}

function resetCurrentModule() {
    if (!confirm("Effacer la sauvegarde locale et recharger les valeurs par défaut ?")) return;
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
}

// --- SAUVEGARDE AUTOMATIQUE DES BROUILLONS ---
function saveDrafts() {
    try {
        const editableTexts = {};
        document.querySelectorAll('.document-container [contenteditable="true"]').forEach((el, idx) => {
            editableTexts[`ce_${idx}`] = el.innerHTML;
        });

        const payload = {
            devisData,
            livraisonData,
            factureProformaData,
            factureData,
            factureAjoutData,
            factureSoldeData,
            fields: {},
            editableTexts
        };
        document.querySelectorAll('.document-container input, .document-container select, #side-menu input, #side-menu select').forEach((el, idx) => {
            if (el.type === 'file') return;
            const key = el.id || `field_${idx}`;
            payload.fields[key] = el.type === 'checkbox' ? el.checked : el.value;
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}
}

function loadDrafts() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const payload = JSON.parse(raw);
        if (Array.isArray(payload.devisData)) devisData = payload.devisData;
        if (Array.isArray(payload.livraisonData)) livraisonData = payload.livraisonData;
        if (Array.isArray(payload.factureProformaData)) factureProformaData = payload.factureProformaData;
        if (Array.isArray(payload.factureData)) factureData = payload.factureData;
        if (Array.isArray(payload.factureAjoutData)) factureAjoutData = payload.factureAjoutData;
        if (Array.isArray(payload.factureSoldeData)) factureSoldeData = payload.factureSoldeData;

        if (payload.fields) {
            document.querySelectorAll('.document-container input, .document-container select, #side-menu input, #side-menu select').forEach((el, idx) => {
                if (el.type === 'file') return;
                const key = el.id || `field_${idx}`;
                if (Object.prototype.hasOwnProperty.call(payload.fields, key)) {
                    if (el.type === 'checkbox') {
                        el.checked = Boolean(payload.fields[key]);
                    } else {
                        el.value = payload.fields[key];
                    }
                }
            });
        }

        if (payload.editableTexts) {
            document.querySelectorAll('.document-container [contenteditable="true"]').forEach((el, idx) => {
                const key = `ce_${idx}`;
                if (Object.prototype.hasOwnProperty.call(payload.editableTexts, key)) {
                    el.innerHTML = payload.editableTexts[key];
                }
            });
        }
    } catch (e) {}
}

// --- COULEUR DE LA SIGNATURE ---
let currentSignatureColor = '#0b3d91';

function updateSignatureColor(color) {
    currentSignatureColor = color;
    const menuPicker = document.getElementById('signature-color');
    if (menuPicker) menuPicker.value = color;
    document.querySelectorAll('.sig-color-picker').forEach(picker => {
        picker.value = color;
    });
}

// --- APERÇU & OPTIONS D'IMPRESSION ---
function openPrintPreview() {
    const panel = document.getElementById('print-options-panel');
    panel.classList.add('visible');
    applyPrintOptions();
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function closePrintPreview() {
    document.getElementById('print-options-panel').classList.remove('visible');
}

function applyPrintOptions() {
    const fontFamily = document.getElementById('print-font-family').value;
    const fontSize = document.getElementById('print-font-size').value + 'px';
    document.documentElement.style.setProperty('--doc-font', fontFamily);
    document.documentElement.style.setProperty('--doc-font-size', fontSize);
}

function triggerActualPrint() {
    applyPrintOptions();
    window.print();
}

window.addEventListener('beforeprint', () => {
    applyPrintOptions();
});

// --- PERSONNALISATION ENTETE ("DEMPI MOVING-ABI" + "ALL ART") ---
const WORDART_CLASSES = [
    'wa-grad-custom',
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

function toggleCustomGradientBox() {
    const wordartSelect = document.getElementById('header-wordart');
    const customBox = document.getElementById('custom-gradient-box');
    if (!wordartSelect || !customBox) return;
    customBox.style.display = wordartSelect.value === 'wa-grad-custom' ? 'flex' : 'none';
}

function onHeaderWordArtChange() {
    toggleCustomGradientBox();
    updateHeaderStyle();
}

function updateHeaderStyle() {
    const fontEl = document.getElementById('header-font');
    const sizeEl = document.getElementById('header-size');
    const colorEl = document.getElementById('header-color');
    const boldEl = document.getElementById('header-bold');
    const italicEl = document.getElementById('header-italic');
    const wordartEl = document.getElementById('header-wordart');

    if (!fontEl || !sizeEl || !colorEl || !boldEl || !italicEl || !wordartEl) return;

    const font = fontEl.value;
    const sizeVal = parseFloat(sizeEl.value) || 26;
    const color = colorEl.value;
    const isBold = boldEl.checked;
    const isItalic = italicEl.checked;
    const wordart = wordartEl.value;

    if (wordart === 'wa-grad-custom') {
        const c1 = document.getElementById('grad-c1')?.value || '#7e22ce';
        const c2 = document.getElementById('grad-c2')?.value || '#2563eb';
        const c3 = document.getElementById('grad-c3')?.value || '#16a34a';
        const c4 = document.getElementById('grad-c4')?.value || '#f97316';
        const angle = document.getElementById('grad-angle')?.value || '90deg';
        const hasShadow = document.getElementById('grad-shadow')?.checked !== false;

        document.documentElement.style.setProperty(
            '--custom-grad-bg',
            `linear-gradient(${angle}, ${c1} 0%, ${c2} 35%, ${c3} 70%, ${c4} 100%)`
        );
        document.documentElement.style.setProperty(
            '--custom-grad-shadow',
            hasShadow ? 'drop-shadow(2px 4px 2px rgba(30, 41, 59, 0.45))' : 'none'
        );
    }

    document.querySelectorAll('.header-wordart-item').forEach(el => {
        const isMainTitle = el.classList.contains('main-title');
        const computedSize = isMainTitle ? sizeVal : Math.max(12, Math.round(sizeVal * 0.65));

        el.style.fontFamily = font;
        el.style.fontSize = computedSize + 'px';
        el.style.fontWeight = isBold ? 'bold' : 'normal';
        el.style.fontStyle = isItalic ? 'italic' : 'normal';

        if (wordart === 'none') {
            el.style.color = color;
        } else {
            el.style.color = '';
        }

        WORDART_CLASSES.forEach(cls => el.classList.remove(cls));
        if (wordart !== 'none') {
            el.classList.add(wordart);
        }
    });

    saveDrafts();
}

// --- PERSONNALISATION TABLEAU ---
let isSelectingCells = false;

function updateTableStyle() {
    const font = document.getElementById('table-font').value;
    const size = document.getElementById('table-size').value + 'px';
    const color = document.getElementById('table-color').value;

    document.documentElement.style.setProperty('--table-font', font);
    document.documentElement.style.setProperty('--table-size', size);
    document.documentElement.style.setProperty('--table-color', color);
}

function toggleCellSelection() {
    isSelectingCells = !isSelectingCells;
    const btn = document.getElementById('btn-select-cells');
    btn.style.background = isSelectingCells ? '#4CAF50' : '#555';
    
    document.querySelectorAll('.custom-table td').forEach(td => {
        if (isSelectingCells) {
            td.addEventListener('click', selectCell);
        } else {
            td.removeEventListener('click', selectCell);
        }
    });
}

function selectCell(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; 
    e.target.classList.toggle('selected-cell');
}

function applyCellColor() {
    const color = document.getElementById('table-cell-color').value;
    document.querySelectorAll('.custom-table td.selected-cell').forEach(td => {
        td.style.backgroundColor = color;
        td.classList.remove('selected-cell'); 
    });
}

// --- IMPORTATION D'IMAGES & SCEAU PAYÉ CASH ---
function previewImage(input, imgId) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = document.getElementById(imgId);
            img.src = e.target.result;
            img.style.display = 'block';

            const placeholderMap = {
                'img-sceau-devis': 'placeholder-sceau-devis',
                'img-sceau-livraison': 'placeholder-sceau-livraison',
                'img-sceau-fp': 'placeholder-sceau-fp',
                'img-sceau-facture': 'placeholder-sceau-facture',
                'img-sceau-fa': 'placeholder-sceau-fa',
                'img-sceau-fs': 'placeholder-sceau-fs',
                'img-sceau-pl': 'placeholder-sceau-pl',
                'img-cash-fp': 'placeholder-cash-fp',
                'img-cash-facture': 'placeholder-cash-facture',
                'img-cash-fa': 'placeholder-cash-fa',
                'img-cash-fs': 'placeholder-cash-fs'
            };
            if (placeholderMap[imgId]) {
                const ph = document.getElementById(placeholderMap[imgId]);
                if (ph) ph.style.display = 'none';
            }
            if (imgId.startsWith('img-cash-')) {
                const key = imgId.replace('img-cash-', '');
                const badge = document.getElementById(`badge-cash-${key}`);
                if (badge) badge.style.display = 'none';
            }
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function toggleCashBadge(key) {
    const badge = document.getElementById(`badge-cash-${key}`);
    const ph = document.getElementById(`placeholder-cash-${key}`);
    const img = document.getElementById(`img-cash-${key}`);
    if (!badge) return;

    const isVisible = badge.style.display !== 'none';
    badge.style.display = isVisible ? 'none' : 'block';
    if (!isVisible) {
        if (ph) ph.style.display = 'none';
        if (img) img.style.display = 'none';
    } else if (ph && (!img || !img.getAttribute('src'))) {
        ph.style.display = 'block';
    }
}

// --- GESTION DES DONNEES ---
let devisData = [
    { qte: 2, lib: "Boites email Gris", pu: 30 },
    { qte: 3, lib: "Boites email blanc", pu: 30 },
    { qte: 3, lib: "Sceaux latex PDF", pu: 55 }
];

let livraisonData = [
    { qte: 65, lib: "Fabrication des plaques de numérotation", livree: 65, commandee: 65 }
];

let factureProformaData = [
    { lib: "Boîte Email blanc pour plinthes", unite: "Pce", qte: 27, pu: 2 },
    { lib: "Tonnelet latex blanc pour murs", unite: "Pce", qte: 5, pu: 10 }
];

let factureData = [
    { lib: "Boîte Email blanc pour plinthes", unite: "Pce", qte: 27, pu: 2 },
    { lib: "Tonnelet latex blanc pour murs", unite: "Pce", qte: 5, pu: 10 }
];

let factureAjoutData = [
    { lib: "Boîte Email blanc pour plinthes", unite: "Pce", qte: 27, pu: 2 },
    { lib: "Tonnelet latex blanc pour murs", unite: "Pce", qte: 5, pu: 10 },
    { lib: "Diluant", unite: "Litre", qte: 30, pu: 1.5 }
];

let factureSoldeData = [
    { lib: "Exécution de travaux de peinture en 15%", qte: 1, pu: 217.8 }
];

const configModules = {
    'devis': {
        getData: () => devisData,
        hasLabour: true,
        pctId: 'dev-main-oeuvre-pct',
        valId: 'dev-main-oeuvre-val',
        subId: 'dev-total',
        globalId: 'dev-global',
        lettersId: 'dev-lettres',
        deviseId: 'devise-devis'
    },
    'facture-proforma': {
        getData: () => factureProformaData,
        hasLabour: true,
        pctId: 'fp-main-oeuvre-pct',
        valId: 'fp-main-oeuvre-val',
        subId: 'fp-sous-total',
        globalId: 'fp-global',
        lettersId: 'fp-lettres',
        deviseId: 'devise-facture-proforma'
    },
    'facture': {
        getData: () => factureData,
        hasLabour: true,
        pctId: 'fact-main-oeuvre-pct',
        valId: 'fact-main-oeuvre-val',
        subId: 'fact-sous-total',
        globalId: 'fact-global',
        lettersId: 'fact-lettres',
        deviseId: 'devise-facture'
    },
    'facture-ajout': {
        getData: () => factureAjoutData,
        hasLabour: true,
        pctId: 'fa-main-oeuvre-pct',
        valId: 'fa-main-oeuvre-val',
        subId: 'fa-sous-total',
        globalId: 'fa-global',
        lettersId: 'fa-lettres',
        deviseId: 'devise-facture-ajout'
    },
    'facture-solde': {
        getData: () => factureSoldeData,
        hasLabour: false,
        globalId: 'fs-global',
        lettersId: 'fs-lettres',
        deviseId: 'devise-facture-solde'
    }
};

function renderTable(type) {
    const tbody = document.getElementById(`tbody-${type}`);
    if (!tbody) return;
    tbody.innerHTML = '';

    if (type === 'devis') {
        devisData.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td><input type="number" value="${item.qte}" onchange="updateLine('devis', ${index}, 'qte', this.value)" style="width:50px; text-align:center;"></td>
                <td><input type="text" value="${item.lib}" onchange="updateLine('devis', ${index}, 'lib', this.value)" style="width:100%; min-width:120px; border:none; background:transparent;"></td>
                <td><input type="number" step="any" value="${item.pu}" onchange="updateLine('devis', ${index}, 'pu', this.value)" style="width:65px; text-align:center;"></td>
                <td class="pt-cell">${(item.qte * item.pu).toFixed(2)}</td>
                <td class="no-print"><button class="btn-del" onclick="deleteLine('devis', ${index})">X</button></td>
            `;
            tbody.appendChild(tr);
        });
        calculerTotaux('devis');
    } else if (type === 'livraison') {
        livraisonData.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><input type="number" value="${item.qte}" onchange="updateLine('livraison', ${index}, 'qte', this.value)" style="width:55px; text-align:center;"></td>
                <td><input type="text" value="${item.lib}" onchange="updateLine('livraison', ${index}, 'lib', this.value)" style="width:100%; min-width:130px; border:none; background:transparent;"></td>
                <td><input type="number" value="${item.livree}" onchange="updateLine('livraison', ${index}, 'livree', this.value)" style="width:55px; text-align:center;"></td>
                <td><input type="number" value="${item.commandee}" onchange="updateLine('livraison', ${index}, 'commandee', this.value)" style="width:55px; text-align:center;"></td>
                <td class="no-print"><button class="btn-del" onclick="deleteLine('livraison', ${index})">X</button></td>
            `;
            tbody.appendChild(tr);
        });
    } else if (type === 'facture-solde') {
        factureSoldeData.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td><input type="text" value="${item.lib}" onchange="updateLine('facture-solde', ${index}, 'lib', this.value)" style="width:100%; min-width:140px; border:none; background:transparent;"></td>
                <td><input type="number" step="any" value="${item.qte}" onchange="updateLine('facture-solde', ${index}, 'qte', this.value)" style="width:60px; text-align:center;"></td>
                <td><input type="number" step="any" value="${item.pu}" onchange="updateLine('facture-solde', ${index}, 'pu', this.value)" style="width:75px; text-align:center;"></td>
                <td class="pt-cell">${(item.qte * item.pu).toFixed(2)}</td>
                <td class="no-print"><button class="btn-del" onclick="deleteLine('facture-solde', ${index})">X</button></td>
            `;
            tbody.appendChild(tr);
        });
        calculerTotaux('facture-solde');
    } else {
        const data = configModules[type].getData();
        data.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td><input type="text" value="${item.lib}" onchange="updateLine('${type}', ${index}, 'lib', this.value)" style="width:100%; min-width:120px; border:none; background:transparent;"></td>
                <td><input type="text" value="${item.unite}" onchange="updateLine('${type}', ${index}, 'unite', this.value)" style="width:45px; border:none; text-align:center; background:transparent;"></td>
                <td><input type="number" step="any" value="${item.qte}" onchange="updateLine('${type}', ${index}, 'qte', this.value)" style="width:55px; text-align:center;"></td>
                <td><input type="number" step="any" value="${item.pu}" onchange="updateLine('${type}', ${index}, 'pu', this.value)" style="width:65px; text-align:center;"></td>
                <td class="pt-cell">${(item.qte * item.pu).toFixed(2)}</td>
                <td class="no-print"><button class="btn-del" onclick="deleteLine('${type}', ${index})">X</button></td>
            `;
            tbody.appendChild(tr);
        });
        calculerTotaux(type);
    }
    
    if (isSelectingCells) {
        document.querySelectorAll('.custom-table td').forEach(td => td.addEventListener('click', selectCell));
    }
}

function updateLine(type, index, field, value) {
    if (type === 'livraison') {
        livraisonData[index][field] = (field === 'lib') ? value : (parseFloat(value) || 0);
        saveDrafts();
        return;
    }
    const cfg = configModules[type];
    const data = cfg.getData();
    data[index][field] = (field === 'qte' || field === 'pu') ? parseFloat(value) || 0 : value;
    const row = document.getElementById(`tbody-${type}`).children[index];
    row.querySelector('.pt-cell').innerText = (data[index].qte * data[index].pu).toFixed(2);
    calculerTotaux(type);
    saveDrafts();
}

function ajouterLigne(type) {
    if (type === 'livraison') {
        livraisonData.push({ qte: 1, lib: "Nouvel article livré", livree: 1, commandee: 1 });
        renderTable('livraison');
        saveDrafts();
        return;
    }
    const cfg = configModules[type];
    const data = cfg.getData();
    if (type === 'devis') data.push({ qte: 1, lib: "Nouvel article", pu: 0 });
    else if (type === 'facture-solde') data.push({ lib: "Nouvel article", qte: 1, pu: 0 });
    else data.push({ lib: "Nouvel article", unite: "Pce", qte: 1, pu: 0 });
    renderTable(type);
    saveDrafts();
}

function deleteLine(type, index) {
    if (confirm("Voulez-vous vraiment supprimer cette ligne ?")) {
        if (type === 'livraison') {
            livraisonData.splice(index, 1);
            renderTable('livraison');
            saveDrafts();
            return;
        }
        const data = configModules[type].getData();
        data.splice(index, 1);
        renderTable(type);
        saveDrafts();
    }
}

// --- CALCULS ---
function calculerTotaux(type) {
    const cfg = configModules[type];
    if (!cfg) return;
    const data = cfg.getData();
    let sousTotal = 0;
    data.forEach(item => { sousTotal += (item.qte * item.pu); });

    let totalGlobal = sousTotal;
    if (cfg.hasLabour) {
        const pctInput = document.getElementById(cfg.pctId);
        const valInput = document.getElementById(cfg.valId);
        const pourcentage = parseFloat(pctInput.value) || 0;
        const mainOeuvreVal = sousTotal * (pourcentage / 100);
        valInput.value = mainOeuvreVal.toFixed(2);
        totalGlobal = sousTotal + mainOeuvreVal;
        document.getElementById(cfg.subId).innerText = sousTotal.toFixed(2);
    }

    document.getElementById(cfg.globalId).innerText = totalGlobal.toFixed(2);
    genererLettres(totalGlobal, type);
}

function changeDevise(type) {
    const cfg = configModules[type];
    if (!cfg) return;
    const devise = document.getElementById(cfg.deviseId).value;
    document.querySelectorAll(`#module-${type} .symbole-devise`).forEach(el => el.innerText = devise);
    calculerTotaux(type);
    saveDrafts();
}

// --- CONVERSION LETTRES ---
function genererLettres(nombre, type) {
    const cfg = configModules[type];
    if (!cfg) return;
    const deviseSelect = document.getElementById(cfg.deviseId).value;
    const nomDevise = deviseSelect === '$' ? "Dollars américains" : "Francs congolais";
    
    let entier = Math.floor(nombre);
    let decimal = Math.round((nombre - entier) * 100);
    let texteDecimal = decimal > 0 ? `, ${decimal < 10 ? 'zéro ' : ''}${convertirEntier(decimal)}` : "";
    
    let texte = `${nomDevise} ${convertirEntier(entier)}${texteDecimal}`;
    texte = texte.charAt(0).toUpperCase() + texte.slice(1).toLowerCase();
    
    document.getElementById(cfg.lettersId).innerText = texte;
}

function convertirEntier(n) {
    if (n === 0) return "zéro";
    const unites = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
    const dizaines = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante-dix", "quatre-vingt", "quatre-vingt-dix"];
    
    if (n < 20) return unites[n];
    if (n < 100) {
        let d = Math.floor(n / 10);
        let u = n % 10;
        if (d === 7 || d === 9) return dizaines[d - 1] + "-" + unites[10 + u];
        return dizaines[d] + (u === 1 && d !== 8 ? "-et-un" : (u > 0 ? "-" + unites[u] : ""));
    }
    if (n < 1000) {
        let c = Math.floor(n / 100);
        let r = n % 100;
        let cent = c === 1 ? "cent" : unites[c] + " cent";
        return cent + (r > 0 ? " " + convertirEntier(r) : "");
    }
    if (n < 1000000) {
        let m = Math.floor(n / 1000);
        let r = n % 1000;
        let mille = m === 1 ? "mille" : convertirEntier(m) + " mille";
        return mille + (r > 0 ? " " + convertirEntier(r) : "");
    }
    return n.toString();
}

// --- SIGNATURE DIRECTE AU POINT DE CONTACT ---
function initSignature(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let drawing = false;
    let lastPos = null;

    const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        return { 
            x: (clientX - rect.left) * scaleX, 
            y: (clientY - rect.top) * scaleY 
        };
    };

    const drawSegment = (from, to) => {
        ctx.save();
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = currentSignatureColor;
        ctx.globalAlpha = 1.0;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.restore();
    };

    const start = (e) => {
        e.preventDefault();
        drawing = true;
        lastPos = getPos(e);
    };

    const move = (e) => {
        e.preventDefault();
        if (!drawing || !lastPos) return;
        const pos = getPos(e);
        drawSegment(lastPos, pos);
        lastPos = pos;
    };

    const end = (e) => {
        e.preventDefault();
        drawing = false;
        lastPos = null;
    };

    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('mousemove', move);
    canvas.addEventListener('mouseup', end);
    canvas.addEventListener('mouseout', end);
    
    canvas.addEventListener('touchstart', start, { passive: false });
    canvas.addEventListener('touchmove', move, { passive: false });
    canvas.addEventListener('touchend', end);
}

function clearCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function bindControls() {
    document.getElementById('btn-forgot-pwd')?.addEventListener('click', () => openAuthModal('forgot'));
    document.getElementById('btn-change-pwd')?.addEventListener('click', () => openAuthModal('change'));
    document.getElementById('btn-close-auth-modal')?.addEventListener('click', closeAuthModal);
    document.getElementById('btn-save-forgot-pin')?.addEventListener('click', () => confirmForgotPassword(false));
    document.getElementById('btn-reset-default-pin')?.addEventListener('click', () => confirmForgotPassword(true));
    document.getElementById('btn-confirm-change-pin')?.addEventListener('click', confirmChangePassword);

    document.getElementById('header-wordart')?.addEventListener('change', onHeaderWordArtChange);
    ['grad-c1', 'grad-c2', 'grad-c3', 'grad-c4'].forEach(id => {
        const el = document.getElementById(id);
        el?.addEventListener('input', updateHeaderStyle);
        el?.addEventListener('change', updateHeaderStyle);
    });
    document.getElementById('grad-angle')?.addEventListener('change', updateHeaderStyle);
    document.getElementById('grad-shadow')?.addEventListener('change', updateHeaderStyle);
    document.getElementById('header-bold')?.addEventListener('change', updateHeaderStyle);
    document.getElementById('header-italic')?.addEventListener('change', updateHeaderStyle);
}

// --- INITIALISATION ---
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    applyThemeMode(savedTheme);

    checkExistingSession();
    loadDrafts();
    bindControls();
    initSwipeGestures();
    toggleCustomGradientBox();
    updateHeaderStyle();

    document.querySelectorAll('.logo-box img').forEach(img => {
        if (!img.getAttribute('src')) {
            img.src = DEFAULT_LOGO_SRC;
        }
        img.decoding = 'sync';
    });

    renderTable('devis');
    renderTable('livraison');
    renderTable('facture-proforma');
    renderTable('facture');
    renderTable('facture-ajout');
    renderTable('facture-solde');

    document.querySelectorAll('.document-container input, .document-container select, #side-menu input, #side-menu select').forEach(el => {
        if (el.type === 'file') return;
        el.addEventListener('change', saveDrafts);
        el.addEventListener('input', saveDrafts);
    });

    document.querySelectorAll('.document-container [contenteditable="true"]').forEach(el => {
        el.addEventListener('input', saveDrafts);
        el.addEventListener('blur', saveDrafts);
    });
    
    [
        'canvas-devis',
        'canvas-livraison-reception',
        'canvas-livraison-envoi',
        'canvas-facture-proforma',
        'canvas-facture',
        'canvas-facture-ajout',
        'canvas-facture-solde',
        'canvas-planning'
    ].forEach(initSignature);

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then(reg => console.log('SW enregistré :', reg.scope))
                .catch(err => console.log('SW Error :', err));
        });
    }
});
