// Game implementation: two players duel with attack and eat actions.

function Pemain(nama, energi, elements) {
    this.nama = nama;
    this.energi = energi;
    this.maxEnergi = 20;
    this.elements = elements || {};

    this.makan = function(porsi) {
        this.energi = Math.min(this.maxEnergi, this.energi + porsi);
        log(`${this.nama} makan +${porsi} energi.`);
        this.updateUI();
    }

    this.damage = function(attack) {
        this.energi = Math.max(0, this.energi - attack);
        log(`${this.nama} terkena serangan -${attack} energi.`);
        this.updateUI();
    }

    this.updateUI = function() {
        if (!this.elements) return;
        if (this.elements.energiSpan) this.elements.energiSpan.textContent = this.energi;
        if (this.elements.bar) {
            const pct = (this.energi / this.maxEnergi) * 100;
            this.elements.bar.style.width = pct + '%';
        }
    }

    // passive regen every 5s
    this.regenInterval = setInterval(() => {
        if (this.energi > 0 && this.energi < this.maxEnergi) {
            this.energi = Math.min(this.maxEnergi, this.energi + 1);
            this.updateUI();
        }
    }, 5000);
}

// small helper log
function log(msg) {
    const logEl = document.getElementById('log');
    if (!logEl) return;
    const p = document.createElement('div');
    p.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    logEl.prepend(p);
}

// wire up players once DOM is ready
window.addEventListener('DOMContentLoaded', () => {
    const p1 = new Pemain('Andi', 10, {
        energiSpan: document.getElementById('p1-energi'),
        bar: document.getElementById('p1-bar'),
        nameEl: document.getElementById('p1-name')
    });

    const p2 = new Pemain('Donny', 11, {
        energiSpan: document.getElementById('p2-energi'),
        bar: document.getElementById('p2-bar'),
        nameEl: document.getElementById('p2-name')
    });

    // style adjustments: make player2 bar red and set avatar images (SVG data URLs)
    const p1Avatar = document.getElementById('p1-avatar');
    const p2Avatar = document.getElementById('p2-avatar');
    if (p1.elements && p1.elements.bar) {
        p1.elements.bar.style.background = 'linear-gradient(90deg,var(--accent2),#8be38b)';
    }
    if (p2.elements && p2.elements.bar) {
        p2.elements.bar.style.background = 'linear-gradient(90deg,#ff6b6b,#ff9b9b)';
    }

    function makeAvatarDataUrl(letter, bg) {
        const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'>
            <rect width='100%' height='100%' fill='${bg}' rx='24' />
            <text x='50%' y='54%' font-size='96' font-family='Segoe UI, Inter, Arial' fill='#fff' text-anchor='middle' dominant-baseline='middle'>${letter}</text>
        </svg>`;
        return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    }
    if (p1Avatar) p1Avatar.src = makeAvatarDataUrl(p1.nama.charAt(0).toUpperCase(), '#2dbf6e');
    if (p2Avatar) p2Avatar.src = makeAvatarDataUrl(p2.nama.charAt(0).toUpperCase(), '#ff6b6b');

    // turn-based control: only current player's actions allowed
    let currentTurn = p1; // p1 starts
    const cardP1 = document.getElementById('card-p1');
    const cardP2 = document.getElementById('card-p2');

    function setTurn(player) {
        currentTurn = player;
        const isP1 = player === p1;
        document.getElementById('p1-attack').disabled = !isP1;
        document.getElementById('p1-eat').disabled = !isP1;
        document.getElementById('p2-attack').disabled = isP1;
        document.getElementById('p2-eat').disabled = isP1;
        if (cardP1 && cardP2) {
            cardP1.classList.toggle('active', isP1);
            cardP2.classList.toggle('active', !isP1);
        }
        log(`Giliran: ${player.nama}`);
    }

    function attack(attacker, target, power = 3) {
        if (attacker !== currentTurn) {
            log(`Bukan giliran ${attacker.nama}!`);
            return;
        }
        if (attacker.energi <= 0) {
            log(`${attacker.nama} tidak bisa menyerang karena energi 0`);
            return;
        }
        // attack only damages target
        target.damage(power);
        log(`${attacker.nama} menyerang ${target.nama} (-${power} energi).`);
        attacker.updateUI();
        checkWinner();
        // switch turn if game not ended
        if (p1.energi > 0 && p2.energi > 0) setTurn(attacker === p1 ? p2 : p1);
    }

    function checkWinner() {
        if (p1.energi <= 0 && p2.energi <= 0) {
            log('Kedua pemain KO! Hasil seri.');
        } else if (p1.energi <= 0) {
            log(`${p2.nama} menang!`);
            endGame();
        } else if (p2.energi <= 0) {
            log(`${p1.nama} menang!`);
            endGame();
        }
    }

    function endGame() {
        // disable buttons
        document.getElementById('p1-attack').disabled = true;
        document.getElementById('p2-attack').disabled = true;
        document.getElementById('p1-eat').disabled = true;
        document.getElementById('p2-eat').disabled = true;
    }

    document.getElementById('p1-attack').addEventListener('click', () => attack(p1, p2, 3));
    document.getElementById('p2-attack').addEventListener('click', () => attack(p2, p1, 3));

    document.getElementById('p1-eat').addEventListener('click', () => p1.makan(3));
    document.getElementById('p2-eat').addEventListener('click', () => p2.makan(3));

    // helper to get random integer between min and max (inclusive)
    function randInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // randomized actions: damage and makan amounts are randomized per click
    document.getElementById('p1-attack').addEventListener('click', () => {
        const dmg = randInt(2, 6); // damage between 2 and 6
        attack(p1, p2, dmg);
    });
    document.getElementById('p2-attack').addEventListener('click', () => {
        const dmg = randInt(2, 6);
        attack(p2, p1, dmg);
    });

    document.getElementById('p1-eat').addEventListener('click', () => {
        const food = randInt(1, 5); // makan restores between 1 and 5
        if (currentTurn !== p1) { log(`Bukan giliran ${p1.nama}!`); return; }
        p1.makan(food);
        // switch turn
        setTimeout(() => setTurn(p2), 250);
    });
    document.getElementById('p2-eat').addEventListener('click', () => {
        const food = randInt(1, 5);
        if (currentTurn !== p2) { log(`Bukan giliran ${p2.nama}!`); return; }
        p2.makan(food);
        setTimeout(() => setTurn(p1), 250);
    });

    document.getElementById('reset').addEventListener('click', () => {
        // reset energies
        p1.energi = 10;
        p2.energi = 11;
        p1.updateUI();
        p2.updateUI();
        document.getElementById('p1-attack').disabled = false;
        document.getElementById('p2-attack').disabled = false;
        document.getElementById('p1-eat').disabled = false;
        document.getElementById('p2-eat').disabled = false;
        setTurn(p1);
        log('Game direset. Siap bertarung lagi!');
    });

    // initial UI update
    p1.updateUI();
    p2.updateUI();
    log('Game dimulai. Selamat bermain!');
});
