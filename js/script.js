console.log("Script Loaded");

const startBtn = document.getElementById("startBtn");

console.log(startBtn);

startBtn.addEventListener("click", () => {

    console.log("Button Clicked");

    window.location.href = "bear.html";

});