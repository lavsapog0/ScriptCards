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

// javascript has no built-in array shuffle. 
// this function is Fisher-Yates algo and ensures a fair shuffle distribution
// for each index, get a random index smaller than it and swap them. It does this starting at the final element and ending at the first.
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function showCard() {
  const c = cards[current];
  document.getElementById("counter").textContent = `${current + 1} / ${cards.length}  (total ${groupStart} / ${pool.length} learned)`
  document.getElementById("letter").textContent = c.letter;
  document.getElementById("english").textContent = c.english;
  document.getElementById("ipa").textContent = c.ipa != ""? `/${c.ipa}/` : "No IPA";
  document.getElementById("name").textContent = c.name;
  document.getElementById("notes").textContent = c.notes;
  answer.style.display = "none";
}

function flipCard() {
  answer.style.display = answer.style.display == "none" ? "block" : "none";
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
      quizVisible(false);
      document.getElementById("total").textContent = `${start}/${pool.length}`;
      document.getElementById("groupDone").style.display = "block";
      document.getElementById("nextGroup").focus(); // so when user presses enter/space, it selects this by default
      return;
    }
    // repeat using  only the ones they didn't know
    cards = shuffle(missed);
    document.getElementById("missedCount").textContent = missed.length;
    missed = [];
    current = 0;
    quizVisible(false);
    document.getElementById("review").style.display = "block";
    document.getElementById("continue").focus(); // so when user presses enter/space, it selects this by default
    return;
  }
  showCard();
}

function quizVisible(visible) {
  const display = visible ? "block" : "none";
  card.style.display = display;
  document.getElementById("buttons").style.display = display;
  document.getElementById("help").style.display = display;
  document.getElementById("counter").style.display = display;
  document.getElementById("groupSizeRow").style.display = display;
}

function finish() {
  quizVisible(false);
  document.getElementById("done").style.display = "block";
  document.querySelector("#done button").focus(); // so when user presses enter/space, it selects this by default
}

card.onclick = flipCard;

document.getElementById("continue").onclick = function () {
  document.getElementById("review").style.display = "none";
  quizVisible(true);;
  showCard();
};

document.getElementById("know").onclick = function () { nextCard(true); };
document.getElementById("dontKnow").onclick = function () { nextCard(false); };

document.addEventListener("keydown", function (e) {
  if (current >= cards.length) return;
  if (document.getElementById("review").style.display == "block") return;
  if (e.target.tagName == "INPUT") return;
  if (e.key == " ") {
    e.preventDefault(); // stop default page space behaviour like scrolling
    document.activeElement.blur(); // also, pressing a button focuses it and pressing space fires a focused button. in testing, pressing space while a button was focused didnt activate it (presumably e.preventDefault(); stops this) though i will keep it just in case 
    flipCard();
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
  quizVisible(true);
  startGroup();
};
document.getElementById("nextGroup").onclick = function () {
  document.getElementById("groupDone").style.display = "none";
  quizVisible(true);
  nextGroup();
};