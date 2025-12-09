const containerInstruction = document.getElementById("containerInstruction");

const gameBoard = document.getElementById("gameBoard");

const nameInput = document.getElementById("nameInput");
const buttonStart = document.getElementById("buttonStart");

nameInput.addEventListener("input", (e) => {
  console.log(nameInput.value);
  if (nameInput.value.trim() !== "") {
    buttonStart.removeAttribute("disabled");
  } else {
    buttonStart.setAttribute("disabled", true);
  }
});

buttonStart.addEventListener('click', () => {
  if(nameInput.value.trim() !== ''){
    containerInstruction.classList.add('hidden')
    gameBoard.classList.remove('hidden')
    gameLoop()
  }
})