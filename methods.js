const GROQ_API_KEY = "";
const MODEL_NAME = "";
let board = null;
let game = new Chess();
let moveHistory = [];
let currentMoveIndex = 0;
let evalCache = {};
let currentAbortController = null;

$(document).ready(function() {
    let config = {
        position: 'start',
        pieceTheme: 'https://chessboardjs.com/img/chesspieces/wikipedia/{piece}.png'
    };
    board = Chessboard('board', config);
});

async function evaluateMoveWithAI(fenBefore, fenAfter, playedMoveObj, moveIndex, retryCount = 0) {
    if (evalCache.hasOwnProperty(fenAfter)) {
        return evalCache[fenAfter];
    }

    if (currentAbortController) {
        currentAbortController.abort();
    }
    currentAbortController = new AbortController();
    const signal = currentAbortController.signal;

    let tempGame = new Chess(fenAfter);
    let isCheck = tempGame.in_check();
    let isCheckmate = tempGame.in_checkmate();
    
    let capturedInfo = playedMoveObj.captured ? playedMoveObj.captured : "لا يوجد";

    const prompt = `أنت خبير ومدرب شطرنج محترف جداً.
الموقف قبل النقلة (FEN): ${fenBefore}
الموقف بعد النقلة (FEN): ${fenAfter}
النقلة الملعوبة: ${playedMoveObj.san}
القطعة التي تم أسرها في هذه النقلة: ${capturedInfo}
هل الموقف بعد النقلة فيه كش ملك: ${isCheck}
هل الموقف بعد النقلة فيه كش مات: ${isCheckmate}
رقم الحركة: ${moveIndex}

قيم النقلة بدقة بشرية وتكتيكية. صنف النقلة فقط إلى واحدة من الفئات التالية بالضبط:
- "eval-brilliant" -> للنقلات الأسطورية التي فيها تضحية مادية صحيحة أو فكرة عبقرية.
- "eval-great" -> للنقلات العظيمة القوية تكتيكياً.
- "eval-best" -> للنقلات الرائعة والأفضل استراتيجياً.
- "eval-good" -> للنقلات الجيدة العادية.
- "eval-inaccuracy" -> للنقلات غير المفهومة أو الضعيفة قليلاً.
- "eval-mistake" -> للنقلات الخاطئة التي تفقد تفوقاً.
- "eval-blunder" -> للنقلات الكارثية التي تخسر قطعة أو مباراة.

أرجع الإجابة بصيغة JSON حصراً بهذا الشكل ودون أي نص خارجي:
{
  "text": "النص العربي",
  "class": "اسم الكلاس"
}`;

    try {
        // Groq uses the same request shape as OpenAI's chat completions API.
        const response = await fetch(`https://api.groq.com/openai/v1/chat/completions`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${GROQ_API_KEY}`
            },
            signal: signal,
            body: JSON.stringify({
                model: MODEL_NAME,
                messages: [
                    { role: "user", content: prompt }
                ],
                response_format: { type: "json_object" },
                temperature: 0.0
            })
        });

        if (response.status === 429 && retryCount < 3) {
            await new Promise(resolve => setTimeout(resolve, 2000 * (retryCount + 1)));
            return await evaluateMoveWithAI(fenBefore, fenAfter, playedMoveObj, moveIndex, retryCount + 1);
        }

        if (!response.ok) {
            const errData = await response.json();
            console.error("Groq API Error Detail:", errData);
            throw new Error(`API Error: ${response.status}`);
        }

        const data = await response.json();
        const resultText = data.choices[0].message.content;
        const resultJson = JSON.parse(resultText);

        evalCache[fenAfter] = resultJson;
        return resultJson;

    } catch (error) {
        if (error.name === 'AbortError') {
            return null; 
        }
        console.error("Evaluation Error:", error);
        return { text: "تعذر التقييم", class: "eval-inaccuracy" };
    }
}

$('#get-games-btn').on('click', async function() {
    const username = $('#username-input').val().trim();
    if (!username) {
        alert('اكتب اسم حسابك');
        return;
    }
    let btn = $(this);
    let originalText = btn.text();
    btn.text('جاري البحث...');
    try {
        const archivesRes = await fetch(`https://api.chess.com/pub/player/${username}/games/archives`);
        if (!archivesRes.ok) throw new Error('هاذا الحساب غير موجود او به مشكلة');
        const archivesData = await archivesRes.json();
        if (archivesData.archives.length === 0) throw new Error('لاتوجد مباريات مسجلة لهاذا اللاعب');
        const lastArchiveUrl = archivesData.archives[archivesData.archives.length - 1];
        const gamesRes = await fetch(lastArchiveUrl);
        const gamesData = await gamesRes.json();
        const latestGames = gamesData.games.reverse().slice(0, 10);
        $('#games-show').empty();
        latestGames.forEach((g) => {
            const whitePlayer = g.white.username;
            const blackPlayer = g.black.username;
            const result = g.white.result === "win" ? "(فاز الأبيض)" : g.black.result === "win" ? "(فاز الأسود)" : "(تعادل)";
            let li = $('<li>').text(`الأبيض: ${whitePlayer} | الأسود: ${blackPlayer} ${result}`);
            li.on('click', function() {
                loadGame(g.pgn);
            });
            $('#games-show').append(li);
        });
    } catch (error) {
        alert(error.message || 'حدث خطأ في الاتصال بالخادم !');
    } finally {
        btn.text(originalText);
    }
});

function loadGame(pgn) {
    if (currentAbortController) {
        currentAbortController.abort();
    }
    evalCache = {};
    let tempGame = new Chess();
    tempGame.load_pgn(pgn);
    moveHistory = tempGame.history();
    game.reset();
    board.position('start');
    currentMoveIndex = 0;
    $('#eval-badge').removeClass().text('').hide();
    updateMovesHistoryUI();
}

$('#next-btn').on('click', async function() {
    if (currentMoveIndex < moveHistory.length) {
        let fenBefore = game.fen();
        let playedMoveObj = game.move(moveHistory[currentMoveIndex]);
        let fenAfter = game.fen();

        board.position(fenAfter);
        currentMoveIndex++;
        
        updateMovesHistoryUI();
        $('#eval-badge').removeClass().addClass('eval-loading').text('جاري التحليل...').show();
        
        let result = await evaluateMoveWithAI(fenBefore, fenAfter, playedMoveObj, currentMoveIndex);
        if (result) {
            $('#eval-badge').removeClass().addClass(result.class).text(result.text).show();
        }
    }
});

$('#prev-btn').on('click', function() {
    if (currentMoveIndex > 0) {
        if (currentAbortController) currentAbortController.abort();
        game.undo();
        board.position(game.fen());
        currentMoveIndex--;
        updateMovesHistoryUI();
        $('#eval-badge').hide();
    }
});

$('#start-btn').on('click', function() {
    if (currentAbortController) currentAbortController.abort();
    game.reset();
    board.position('start');
    currentMoveIndex = 0;
    updateMovesHistoryUI();
    $('#eval-badge').hide();
});

$('#end-btn').on('click', function() {
    if (currentAbortController) currentAbortController.abort();
    while (currentMoveIndex < moveHistory.length) {
        game.move(moveHistory[currentMoveIndex]);
        currentMoveIndex++;
    }
    board.position(game.fen());
    updateMovesHistoryUI();
    $('#eval-badge').hide();
});

function updateMovesHistoryUI() {
    if (moveHistory.length === 0) {
        $('#moves-history').html('<p>سجل النقلات الملعوبة</p>');
        return;
    }
    let historyHtml = '';
    for (let i = 0; i < moveHistory.length; i++) {
        if (i % 2 === 0) {
            historyHtml += `<span>${(i / 2) + 1}. </span>`;
        }
        if (i === currentMoveIndex - 1) {
            historyHtml += `<span style="color: var(--primary-color); font-weight: bold; margin-left: 5px;">${moveHistory[i]}</span>`;
        } else {
            historyHtml += `<span style="margin-left: 5px;">${moveHistory[i]}</span>`;
        }
    }
    $('#moves-history').html(historyHtml);
}

$(window).on('resize', function() {
    if (board) board.resize();
});