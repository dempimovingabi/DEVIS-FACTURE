// --- NAVIGATION ET MENU ---
function toggleMenu() {
    document.getElementById('side-menu').classList.toggle('open');
}

function switchTab(tab, btnElement) {
    document.querySelectorAll('.document-container').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById('module-' + tab).classList.add('active');
    if (btnElement) btnElement.classList.add('active');
    toggleMenu();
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

// --- PERSONNALISATION ENTETE ---
function updateHeaderStyle() {
    const font = document.getElementById('header-font').value;
    const size = document.getElementById('header-size').value + 'px';
    const color = document.getElementById('header-color').value;
    const isBold = document.getElementById('header-bold').checked;
    const isItalic = document.getElementById('header-italic').checked;
    const wordart = document.getElementById('header-wordart').value;

    document.querySelectorAll('.main-title').forEach(el => {
        el.style.fontFamily = font;
        el.style.fontSize = size;
        el.style.color = (wordart === 'none') ? color : '';
        el.style.fontWeight = isBold ? 'bold' : 'normal';
        el.style.fontStyle = isItalic ? 'italic' : 'normal';
        
        el.className = 'main-title';
        if (wordart !== 'none') el.classList.add(wordart);
    });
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
        setData: (d) => { devisData = d; },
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
        setData: (d) => { factureProformaData = d; },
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
        setData: (d) => { factureData = d; },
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
        setData: (d) => { factureAjoutData = d; },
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
        setData: (d) => { factureSoldeData = d; },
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
        return;
    }
    const cfg = configModules[type];
    const data = cfg.getData();
    data[index][field] = (field === 'qte' || field === 'pu') ? parseFloat(value) || 0 : value;
    const row = document.getElementById(`tbody-${type}`).children[index];
    row.querySelector('.pt-cell').innerText = (data[index].qte * data[index].pu).toFixed(2);
    calculerTotaux(type);
}

function ajouterLigne(type) {
    if (type === 'livraison') {
        livraisonData.push({ qte: 1, lib: "Nouvel article livré", livree: 1, commandee: 1 });
        renderTable('livraison');
        return;
    }
    const cfg = configModules[type];
    const data = cfg.getData();
    if (type === 'devis') data.push({ qte: 1, lib: "Nouvel article", pu: 0 });
    else if (type === 'facture-solde') data.push({ lib: "Nouvel article", qte: 1, pu: 0 });
    else data.push({ lib: "Nouvel article", unite: "Pce", qte: 1, pu: 0 });
    renderTable(type);
}

function deleteLine(type, index) {
    if (confirm("Voulez-vous vraiment supprimer cette ligne ?")) {
        if (type === 'livraison') {
            livraisonData.splice(index, 1);
            renderTable('livraison');
            return;
        }
        const data = configModules[type].getData();
        data.splice(index, 1);
        renderTable(type);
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

// --- SIGNATURE DIRECTE AU POINT DE CONTACT (SANS POINT FORCÉ NI SEMI-TRANSPARENCE) ---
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

// --- INITIALISATION ---
document.addEventListener('DOMContentLoaded', () => {
    renderTable('devis');
    renderTable('livraison');
    renderTable('facture-proforma');
    renderTable('facture');
    renderTable('facture-ajout');
    renderTable('facture-solde');
    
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
