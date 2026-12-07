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
                'img-sceau-facture': 'placeholder-sceau-facture',
                'img-cash-facture': 'placeholder-cash-facture'
            };
            if (placeholderMap[imgId]) {
                const ph = document.getElementById(placeholderMap[imgId]);
                if (ph) ph.style.display = 'none';
            }
            if (imgId === 'img-cash-facture') {
                const badge = document.getElementById('badge-cash-facture');
                if (badge) badge.style.display = 'none';
            }
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function toggleCashBadge(moduleName) {
    const badge = document.getElementById(`badge-cash-${moduleName}`);
    const ph = document.getElementById(`placeholder-cash-${moduleName}`);
    const img = document.getElementById(`img-cash-${moduleName}`);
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

let factureData = [
    { lib: "Boîte Email blanc pour plinthes", unite: "Pce", qte: 27, pu: 2 },
    { lib: "Tonnelet latex blanc pour murs", unite: "Pce", qte: 5, pu: 10 }
];

function renderTable(type) {
    const tbody = document.getElementById(`tbody-${type}`);
    tbody.innerHTML = '';

    if (type === 'devis') {
        devisData.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td><input type="number" value="${item.qte}" onchange="updateLine('devis', ${index}, 'qte', this.value)" style="width:50px; text-align:center;"></td>
                <td><input type="text" value="${item.lib}" onchange="updateLine('devis', ${index}, 'lib', this.value)" style="width:100%; min-width:120px; border:none; background:transparent;"></td>
                <td><input type="number" value="${item.pu}" onchange="updateLine('devis', ${index}, 'pu', this.value)" style="width:60px; text-align:center;"></td>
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
    } else {
        factureData.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${index + 1}</td>
                <td><input type="text" value="${item.lib}" onchange="updateLine('facture', ${index}, 'lib', this.value)" style="width:100%; min-width:120px; border:none; background:transparent;"></td>
                <td><input type="text" value="${item.unite}" onchange="updateLine('facture', ${index}, 'unite', this.value)" style="width:45px; border:none; text-align:center; background:transparent;"></td>
                <td><input type="number" value="${item.qte}" onchange="updateLine('facture', ${index}, 'qte', this.value)" style="width:50px; text-align:center;"></td>
                <td><input type="number" value="${item.pu}" onchange="updateLine('facture', ${index}, 'pu', this.value)" style="width:60px; text-align:center;"></td>
                <td class="pt-cell">${(item.qte * item.pu).toFixed(2)}</td>
                <td class="no-print"><button class="btn-del" onclick="deleteLine('facture', ${index})">X</button></td>
            `;
            tbody.appendChild(tr);
        });
        calculerTotaux('facture');
    }
    
    if (isSelectingCells) {
        document.querySelectorAll('.custom-table td').forEach(td => td.addEventListener('click', selectCell));
    }
}

function updateLine(type, index, field, value) {
    if (type === 'devis') {
        devisData[index][field] = (field === 'qte' || field === 'pu') ? parseFloat(value) || 0 : value;
        const row = document.getElementById('tbody-devis').children[index];
        row.querySelector('.pt-cell').innerText = (devisData[index].qte * devisData[index].pu).toFixed(2);
        calculerTotaux('devis');
    } else if (type === 'livraison') {
        livraisonData[index][field] = (field === 'lib') ? value : (parseFloat(value) || 0);
    } else {
        factureData[index][field] = (field === 'qte' || field === 'pu') ? parseFloat(value) || 0 : value;
        const row = document.getElementById('tbody-facture').children[index];
        row.querySelector('.pt-cell').innerText = (factureData[index].qte * factureData[index].pu).toFixed(2);
        calculerTotaux('facture');
    }
}

function ajouterLigne(type) {
    if (type === 'devis') {
        devisData.push({ qte: 1, lib: "Nouvel article", pu: 0 });
    } else if (type === 'livraison') {
        livraisonData.push({ qte: 1, lib: "Nouvel article livré", livree: 1, commandee: 1 });
    } else {
        factureData.push({ lib: "Nouvel article", unite: "Pce", qte: 1, pu: 0 });
    }
    renderTable(type);
}

function deleteLine(type, index) {
    if (confirm("Voulez-vous vraiment supprimer cette ligne ?")) {
        if (type === 'devis') devisData.splice(index, 1);
        else if (type === 'livraison') livraisonData.splice(index, 1);
        else factureData.splice(index, 1);
        renderTable(type);
    }
}

// --- CALCULS ---
function calculerTotaux(type) {
    const data = type === 'devis' ? devisData : factureData;
    let sousTotal = 0;
    data.forEach(item => { sousTotal += (item.qte * item.pu); });
    
    const pctInput = document.getElementById(`${type === 'devis' ? 'dev' : 'fact'}-main-oeuvre-pct`);
    const valInput = document.getElementById(`${type === 'devis' ? 'dev' : 'fact'}-main-oeuvre-val`);
    
    const pourcentage = parseFloat(pctInput.value) || 0;
    const mainOeuvreVal = sousTotal * (pourcentage / 100);
    valInput.value = mainOeuvreVal.toFixed(2);

    const totalGlobal = sousTotal + mainOeuvreVal;

    if (type === 'devis') {
        document.getElementById('dev-total').innerText = sousTotal.toFixed(2);
        document.getElementById('dev-global').innerText = totalGlobal.toFixed(2);
    } else {
        document.getElementById('fact-sous-total').innerText = sousTotal.toFixed(2);
        document.getElementById('fact-global').innerText = totalGlobal.toFixed(2);
    }
    genererLettres(totalGlobal, type);
}

function changeDevise(type) {
    const devise = document.getElementById(`devise-${type}`).value;
    document.querySelectorAll(`#module-${type} .symbole-devise`).forEach(el => el.innerText = devise);
    calculerTotaux(type);
}

// --- CONVERSION LETTRES ---
function genererLettres(nombre, type) {
    const deviseSelect = document.getElementById(`devise-${type}`).value;
    const nomDevise = deviseSelect === '$' ? "Dollars américains" : "Francs congolais";
    
    let entier = Math.floor(nombre);
    let decimal = Math.round((nombre - entier) * 100);
    let texteDecimal = decimal > 0 ? `, ${decimal < 10 ? 'zéro ' : ''}${convertirEntier(decimal)}` : "";
    
    let texte = `${nomDevise} ${convertirEntier(entier)}${texteDecimal}`;
    texte = texte.charAt(0).toUpperCase() + texte.slice(1).toLowerCase();
    
    document.getElementById(`${type === 'devis' ? 'dev' : 'fact'}-lettres`).innerText = texte;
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

// --- SIGNATURE DÉMARRANT AU MILIEU DU SCEAU AVEC TRANSPARENCE DANS LE SCEAU ---
function isPointInsideStampZone(canvas, x, y, stampId) {
    const stampImg = stampId ? document.getElementById(stampId) : null;
    const hasStamp = stampImg && stampImg.style.display !== 'none' && stampImg.getAttribute('src');
    const zoneW = hasStamp ? canvas.width * 0.48 : canvas.width * 0.4;
    const zoneH = hasStamp ? canvas.height * 0.72 : canvas.height * 0.6;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    return Math.abs(x - cx) <= zoneW / 2 && Math.abs(y - cy) <= zoneH / 2;
}

function initSignature(canvasId, stampId) {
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
        const insideStamp = isPointInsideStampZone(canvas, to.x, to.y, stampId);
        ctx.save();
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = currentSignatureColor;
        ctx.globalAlpha = insideStamp ? 0.35 : 1.0;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.restore();
    };

    const start = (e) => {
        e.preventDefault();
        drawing = true;
        // Démarre toujours au milieu du sceau de la maison
        lastPos = { x: canvas.width / 2, y: canvas.height / 2 };
        const pos = getPos(e);
        drawSegment(lastPos, pos);
        lastPos = pos;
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
    renderTable('facture');
    
    initSignature('canvas-devis', 'img-sceau-devis');
    initSignature('canvas-livraison-reception', null);
    initSignature('canvas-livraison-envoi', 'img-sceau-livraison');
    initSignature('canvas-facture', 'img-sceau-facture');

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then(reg => console.log('SW enregistré :', reg.scope))
                .catch(err => console.log('SW Error :', err));
        });
    }
});
