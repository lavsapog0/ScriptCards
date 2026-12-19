const params = new URLSearchParams(location.search);
const script = params.get("script");

let cards = [];
let missed = [];
let current = 0;

const card = document.getElementById("card");
const answer = document.getElementById("answer");

document.getElementById("back").href = "intro.html?script=" + script;

fetch(`data/${script}.json`)
  .then(function (response) { return response.json(); })
  .then(function (data) {
    cards = shuffle(data.cards);
    showCard();
  });

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = list[i];
    list[i] = list[j];
    list[j] = temp;
  }
  return list;
}

function showCard() {
  const c = cards[current];
  document.getElementById("counter").textContent = (current + 1) + " / " + cards.length;
  document.getElementById("letter").textContent = c.letter;
  document.getElementById("english").textContent = c.english;
  document.getElementById("ipa").textContent = "/" + c.ipa + "/";
  document.getElementById("name").textContent = c.name;
  document.getElementById("notes").textContent = c.notes;
  answer.style.display = "none";
}

function flip() {
  if (answer.style.display == "block") {
    answer.style.display = "none";
  } else {
    answer.style.display = "block";
  }
}

function nextCard(knewIt) {
  if (!knewIt) {
    missed.push(cards[current]);
  }
  current++;

  if (current == cards.length) {
    if (missed.length == 0) {
      finish();
      return;
    }
    // go again with only the ones you didn't know
    cards = shuffle(missed);
    document.getElementById("missedCount").textContent = missed.length;
    missed = [];
    current = 0;
    hideQuiz();
    document.getElementById("review").style.display = "block";
    return;
  }
  showCard();
}

function hideQuiz() {
  card.style.display = "none";
  document.getElementById("buttons").style.display = "none";
  document.getElementById("help").style.display = "none";
  document.getElementById("counter").style.display = "none";
}

function showQuiz() {
  card.style.display = "block";
  document.getElementById("buttons").style.display = "block";
  document.getElementById("help").style.display = "block";
  document.getElementById("counter").style.display = "block";
}

function finish() {
  hideQuiz();
  document.getElementById("done").style.display = "block";
}

card.onclick = flip;
document.getElementById("continue").onclick = function () {
  document.getElementById("review").style.display = "none";
  showQuiz();
  showCard();
};
document.getElementById("know").onclick = function () { nextCard(true); };
document.getElementById("dontKnow").onclick = function () { nextCard(false); };

document.addEventListener("keydown", function (e) {
  if (current >= cards.length || cards.length == 0) return;
  if (document.getElementById("review").style.display == "block") return;
  if (e.key == "ArrowRight") nextCard(true);
  if (e.key == "ArrowLeft") nextCard(false);
});
