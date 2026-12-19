const params = new URLSearchParams(location.search);
const script = params.get("script");

document.getElementById("start").href = "quiz.html?script=" + script;
fetch(`data/${script}.json`)
  .then(function (response) { return response.json(); })
  .then(function (data) {
    document.getElementById("title").textContent = data.title;
    document.title = data.title;

    const intro = document.getElementById("intro");
    intro.innerHTML = "";
    for (const text of data.intro) {
      const p = document.createElement("p");
      p.innerHTML = text; // use "innerHTML" so <i> and stuff work inside the json
      intro.appendChild(p);
    }
  });
