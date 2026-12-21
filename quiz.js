const params = new URLSearchParams(location.search);
const script = params.get("script");

const groupSize = Math.max(1, parseInt(params.get("n")) || 10); // default 10
let pool = [];
let group = [];
let start = 0;
let groupStart = 0;
let cards = [];
let missed = [];
let current = 0;
const card = document.getElementById("card");
const answer = document.getElementById("answer");

document.getElementById("back").href = "intro.html?script=" + script;

fetch(`data/${script}.json`)
  .then(function (response) { return response.json(); })
  .then(function (data) {
  pool = shuffle(data.cards);
  nextGroup();
  });

function nextGroup() {
  groupStart = start;
  group = pool.slice(start, start + groupSize);
  start += groupSize;
  startGroup();
}

function startGroup() {
  cards = shuffle(group.slice());
  current = 0;
  showCard();
}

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
  document.getElementById("counter").textContent = 
    `${current + 1} / ${cards.length}  (total ${groupStart} / ${pool.length} learned)`
  document.getElementById("letter").textContent = c.letter;
  document.getElementById("english").textContent = c.english;
  document.getElementById("ipa").textContent = c.ipa != ""? `/${c.ipa}/` : "No IPA";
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
      if (start >= pool.length) {
        finish(); // finished learning last group - go to 'Completed' screen
        return;
      }
      hideQuiz();
      document.getElementById("total").textContent = start + " / " + pool.length;
      document.getElementById("groupDone").style.display = "block";
      return;
    }
    // repeat using  only the ones they didn't know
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
  document.getElementById("groupSizeRow").style.display = "none";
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
  if (e.target.tagName == "INPUT") return;
  if (e.key == " " || e.code == "Space") {
    e.preventDefault();
    if (document.activeElement) document.activeElement.blur(); // bug fix - stop a focused button also firing
    flip();
    return;
  }
  if (e.key == "ArrowRight") nextCard(true);
  if (e.key == "ArrowLeft") nextCard(false);
});

document.getElementById("n").value = groupSize;
document.getElementById("n").onchange = function () {
  params.set("n", this.value);
  location.search = params.toString();
};


document.getElementById("repeat").onclick = function () {
  document.getElementById("groupDone").style.display = "none";
  showQuiz();
  startGroup();
};
document.getElementById("nextGroup").onclick = function () {
  document.getElementById("groupDone").style.display = "none";
  if (start >= pool.length) {
    finish();
  } else {
    showQuiz();
    nextGroup();
  }
};