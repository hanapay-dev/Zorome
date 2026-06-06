// 効果音ファイルのパス
const soundFiles = [
    'sounds/dice1.mp3',
    'sounds/dice2.mp3',
    'sounds/dice3.mp3',
    'sounds/dice4.mp3'
];

// DOM要素の取得
const diceCountSelect = document.getElementById('dice-count-select');
const diceBowl = document.getElementById('dice-bowl');
const rollButton = document.getElementById('roll-button');
const resetStatsButton = document.getElementById('reset-stats-button');
const resetAllStatsButton = document.getElementById('reset-all-stats-button'); // ★追加
const resultText = document.getElementById('result-text');
const totalCountElement = document.getElementById('total-count');
const statsBody = document.getElementById('stats-body');

let totalRolls = 0;
let counts = {
    zoro1: 0, zoro2: 0, zoro3: 0, zoro4: 0, zoro5: 0, zoro6: 0, normal: 0
};

// サイコロの目を描画するエンジン
function renderDice(element, value) {
    element.innerHTML = ''; 
    element.removeAttribute('data-value');
    element.style.display = ''; 
    element.style.backgroundColor = '#fff'; 
    element.style.color = '';
    element.style.fontSize = '';
    element.style.fontWeight = '';
    element.textContent = '';   

    if (value === '-') {
        element.style.display = 'flex';
        element.style.alignItems = 'center';
        element.style.justifyContent = 'center';
        element.style.fontSize = '2.5rem';
        element.style.color = '#333';
        element.textContent = '-';
        return;
    }

    element.style.display = 'grid'; 
    element.setAttribute('data-value', value);

    let dots = [];
    if (value === 1) {
        element.style.display = 'flex';
        element.style.alignItems = 'center';
        element.style.justifyContent = 'center';
        dots = ['cc'];
    }
    else if (value === 2) dots = ['tl', 'br'];
    else if (value === 3) dots = ['tl', 'cc', 'br'];
    else if (value === 4) dots = ['tl', 'tr', 'bl', 'br'];
    else if (value === 5) dots = ['tl', 'tr', 'cc', 'bl', 'br'];
    else if (value === 6) dots = ['tl', 'tr', 'cl', 'cr', 'bl', 'br'];

    dots.forEach(pos => {
        const span = document.createElement('span');
        span.className = `dot ${pos}`;
        element.appendChild(span);
    });

    if (value === 1) {
        const redDot = element.querySelector('.dot');
        if (redDot) {
            const diceSize = parseFloat(element.style.getPropertyValue('--size'));
            const redDotSize = Math.floor(diceSize * 0.35); 
            redDot.style.width = `${redDotSize}px`;
            redDot.style.height = `${redDotSize}px`;
        }
    }
}

// ゲーム画面の初期化
function initGame() {
    const diceCount = parseInt(diceCountSelect.value, 10);
    
    totalRolls = parseInt(localStorage.getItem(`multidice_total_${diceCount}`)) || 0;
    Object.keys(counts).forEach(key => {
        counts[key] = parseInt(localStorage.getItem(`multidice_${key}_${diceCount}`)) || 0;
    });

    diceBowl.innerHTML = '';
    
    let diceSize = '65px';
    let paddingSize = '6px';
    let gapSize = '4px';

    if (diceCount >= 5 && diceCount <= 6) {
        diceSize = '56px';
    } else if (diceCount >= 7 && diceCount <= 8) {
        diceSize = '48px';
        paddingSize = '5px';
        gapSize = '3px';
    } else if (diceCount >= 9) {
        diceSize = '42px';
        paddingSize = '4px';
        gapSize = '2px';
    }

    for (let i = 0; i < diceCount; i++) {
        const dice = document.createElement('div');
        dice.className = 'dice';
        dice.style.setProperty('--size', diceSize);
        dice.style.padding = paddingSize;
        dice.style.gap = gapSize;
        renderDice(dice, '-');
        diceBowl.appendChild(dice);
    }

    resultText.textContent = 'ボタンを押してスタート';
    updateUI(); 
}

// 詳細統計データUIの更新
function updateUI() {
    const diceCount = parseInt(diceCountSelect.value, 10);
    totalCountElement.textContent = totalRolls;

    const singleZoroProb = (1 / Math.pow(6, diceCount)) * 100;
    const totalZoroProb = (1 / Math.pow(6, diceCount - 1)) * 100;
    const theoreticalNormalProb = 100 - totalZoroProb;

    const formatProb = (prob) => prob >= 0.01 ? prob.toFixed(2) + '%' : prob.toFixed(6) + '%';
    const getPercent = (count) => totalRolls > 0 ? ((count / totalRolls) * 100).toFixed(2) + '%' : '0.00%';

    let rowsHtml = '';
    for (let i = 1; i <= 6; i++) {
        const key = `zoro${i}`;
        const labelColor = i === 1 ? '#d9534f' : '#00f3ff';
        rowsHtml += `
            <tr>
                <td style="color: ${labelColor}; font-weight: bold;">${i} のゾロ目</td>
                <td>${formatProb(singleZoroProb)}</td>
                <td>${counts[key]} 回</td>
                <td>${getPercent(counts[key])}</td>
            </tr>
        `;
    }

    rowsHtml += `
        <tr>
            <td>通常（バラケ目）</td>
            <td>${formatProb(theoreticalNormalProb)}</td>
            <td>${counts.normal} 回</td>
            <td>${getPercent(counts.normal)}</td>
        </tr>
    `;

    statsBody.innerHTML = rowsHtml;
}

function saveGameData() {
    const diceCount = parseInt(diceCountSelect.value, 10);
    localStorage.setItem(`multidice_total_${diceCount}`, totalRolls);
    Object.keys(counts).forEach(key => {
        localStorage.setItem(`multidice_${key}_${diceCount}`, counts[key]);
    });
}

// サイコロを振るメイン処理
rollButton.addEventListener('click', () => {
    rollButton.disabled = true;
    diceCountSelect.disabled = true;
    resultText.textContent = 'シャッフル中...';

    const diceCount = parseInt(diceCountSelect.value, 10);
    const diceElements = diceBowl.querySelectorAll('.dice');

    try {
        const randomSoundIndex = Math.floor(Math.random() * soundFiles.length);
        const audio = new Audio(soundFiles[randomSoundIndex]);
        audio.load(); 
        audio.play().catch(e => console.log("音声再生制限スキップ"));
    } catch (e) {
        console.log("音声読み込みエラー登録スキップ");
    }

    const shuffleInterval = setInterval(() => {
        diceElements.forEach(dice => {
            const randomVal = Math.floor(Math.random() * 6) + 1;
            renderDice(dice, randomVal);
        });
    }, 100);

    setTimeout(() => {
        clearInterval(shuffleInterval);

        const finalResults = [];
        for (let i = 0; i < diceCount; i++) {
            finalResults.push(Math.floor(Math.random() * 6) + 1);
        }

        diceElements.forEach((dice, index) => {
            renderDice(dice, finalResults[index]);
        });

        const isZoro = finalResults.every(val => val === finalResults[0]);

        totalRolls++;
        if (isZoro) {
            const zoroValue = finalResults[0];
            counts[`zoro${zoroValue}`]++;
            resultText.innerHTML = `<span style="color: #fff; text-shadow: 0 0 10px #00f3ff, 0 0 20px #00f3ff;">🎉 ${zoroValue}のゾロ目達成！！！</span>`;
        } else {
            counts.normal++;
            resultText.textContent = '通常（バラケ目）';
        }

        saveGameData();
        updateUI();
        
        rollButton.disabled = false;
        diceCountSelect.disabled = false;
    }, 500);
});

// ①選択中の個数リセット処理
resetStatsButton.addEventListener('click', () => {
    const diceCount = parseInt(diceCountSelect.value, 10);
    if (confirm(`【警告】現在選択されている「サイコロ ${diceCount}個」の統計データのみをリセットします。よろしいですか？`)) {
        totalRolls = 0;
        Object.keys(counts).forEach(key => counts[key] = 0);
        saveGameData();
        initGame();
    }
});

// ②【新規実装】ALLリセット処理（全個数のデータをまとめて消去）
resetAllStatsButton.addEventListener('click', () => {
    if (confirm(`【⚠️超重要警告⚠️】\nすべての個数（3個〜10個まで全て）の統計データを完全に初期化します。\nこの操作は取り消せません。本当にリセットしてよろしいですか？`)) {
        // 選択可能なすべての個数（3〜10）のローカルストレージデータを削除
        for (let c = 3; c <= 10; c++) {
            localStorage.removeItem(`multidice_total_${c}`);
            localStorage.removeItem(`multidice_normal_${c}`);
            for (let i = 1; i <= 6; i++) {
                localStorage.removeItem(`multidice_zoro${i}_${c}`);
            }
        }
        // 現在の画面も初期化
        totalRolls = 0;
        Object.keys(counts).forEach(key => counts[key] = 0);
        initGame();
    }
});

diceCountSelect.addEventListener('change', initGame);

// 初回起動
initGame();