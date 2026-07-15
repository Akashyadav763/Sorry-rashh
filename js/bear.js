const bearDialogue = [
    "Hii Rashh... 👋🌸",

    "Akash nannu oka important mission meedha pampinchadu...",

    "Cheppadu... oka chaala special person konchem upset ga undani. 🥺",

    "Aa special person... nuvve na Rashh? 💖",

    "Ayyoo...",

    "Kovvuu rashh vadiki...😤",

    "Intha cute ammayini evaraina edipisthara? 😤",

    "Kaani okati maatram nijam...",

    "Ninnu smile cheyyinchadaniki chala effort pettadu. ❤️",

    "Anduke ee little journey prepare chesadu...",

    "Naaku oka mission ichhadu...",

    "✨ Bring Back Rashh's Smile ✨",

    "Ready aa...? 🌸",

    "Mari aa smile ni tirigi teeskocheddamaa? 💖"
];

const bearDialogueText = document.getElementById("bearDialogueText");
const bearContinueBtn = document.getElementById("bearContinueBtn");

let currentDialogue = 0;

function typeWriter(text, callback) {

    bearDialogueText.innerHTML = "";

    const paragraph = document.createElement("p");

    bearDialogueText.appendChild(paragraph);

    let charIndex = 0;

    const typing = setInterval(() => {

        paragraph.textContent += text.charAt(charIndex);

        charIndex++;

        if (charIndex >= text.length) {

            clearInterval(typing);

            setTimeout(callback, 1300);

        }

    }, 35);

}

function showDialogue() {

    if (currentDialogue >= bearDialogue.length) {

        bearContinueBtn.style.display = "inline-flex";

        bearContinueBtn.animate(
            [
                {
                    opacity: 0,
                    transform: "translateY(20px)"
                },
                {
                    opacity: 1,
                    transform: "translateY(0)"
                }
            ],
            {
                duration: 700,
                fill: "forwards",
                easing: "ease-out"
            }
        );

        return;

    }

    typeWriter(

        bearDialogue[currentDialogue],

        () => {

            currentDialogue++;

            showDialogue();

        }

    );

}

document.addEventListener("DOMContentLoaded", () => {

    showDialogue();

});

bearContinueBtn.addEventListener("click", () => {

    document.body.style.transition = "opacity .8s ease";

    document.body.style.opacity = "0";

    setTimeout(() => {

        window.location.href = "investigation.html"; // Change later

    }, 800);

});