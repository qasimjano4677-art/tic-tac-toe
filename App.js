let boxes = document.querySelectorAll(".box");
let reset = document.querySelector("#reset");
let msg = document.querySelector("#msg");

let turnO = true;
let gameOver = false;
let audioContext;

function getAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    return audioContext;
}

function playTone(frequency, duration, delay = 0) {
    const context = getAudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startTime = context.currentTime + delay;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, startTime);
    gain.gain.setValueAtTime(0.18, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
}

function playMoveSound(player) {
    if (player === "X") {
        playTone(660, 0.12);
    } else {
        playTone(330, 0.16);
    }
}

function playWinningSound() {
    playTone(523, 0.18);
    playTone(659, 0.18, 0.18);
    playTone(784, 0.28, 0.36);
}

function playDrawSound() {
    playTone(392, 0.14);
    playTone(349, 0.14, 0.16);
    playTone(294, 0.24, 0.32);
}

document.addEventListener("pointerdown", () => {
    getAudioContext();
}, { once: true });

const winPatterns = [
    [0, 1, 2],
    [0, 3, 6],
    [0, 4, 8],
    [1, 4, 7],
    [2, 5, 8],
    [2, 4, 6],
    [3, 4, 5],
    [6, 7, 8],
];

boxes.forEach((box) => {
    box.addEventListener("click", (e) => {
    if (gameOver) return;

    if(turnO){
        box.innerText = "O";
        box.style.color = "#000000";
        playMoveSound("O");
        turnO = false;
    }
    else{
        box.innerText = "X";
        box.style.color = "#b0413e";
        playMoveSound("X");
        turnO = true;
    }
    box.disabled = true;
    CheckWinner();
   });
});

function ShowWinner(winner){
    msg.innerText = `Congratulations, Winner is ${winner}`;
    msg.parentElement.classList.remove("hide");
    playWinningSound();
    gameOver = true;

    boxes.forEach((box) => {
        box.disabled = true;
    });
}

function CheckWinner(){
    for(let pattern of winPatterns){
        let pos1Val = boxes[pattern[0]].innerText;
        let pos2Val = boxes[pattern[1]].innerText;
        let pos3Val = boxes[pattern[2]].innerText;

        if(pos1Val != "" && pos2Val != "" && pos3Val != ""){
            if(pos1Val === pos2Val && pos2Val === pos3Val){
                ShowWinner(pos1Val);
                return;
            }
        }
    }

    let isDraw = [...boxes].every((box) => box.innerText !== "");
    if (isDraw) {
        msg.innerText = "It's a draw!";
        msg.parentElement.classList.remove("hide");
        playDrawSound();
        gameOver = true;
    }
}

reset.addEventListener("click", () => {
    boxes.forEach((box) => {
        box.innerText = "";
        box.disabled = false;
    });

    turnO = true;
    gameOver = false;
    msg.parentElement.classList.add("hide");
});