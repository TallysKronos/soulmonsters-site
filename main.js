// Cabeçalho flutuante, menu do celular, trailer e Dex com filtro.
(function () {
  var top = document.querySelector(".top");
  function onScroll() { if (top) top.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Menu do celular: fundo escurecido, "Fechar" e a página parada atrás.
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("menu");
  var scrim = document.querySelector(".scrim");
  function setMenu(open) {
    if (!toggle) return;
    menu.classList.toggle("open", open);
    if (scrim) scrim.classList.toggle("open", open);
    document.body.classList.toggle("locked", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Fechar" : "Menu";
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    if (scrim) scrim.addEventListener("click", function () { setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  // Trailer: o botão grande toca com som; o link da vitrine desce até ele e já toca.
  var video = document.getElementById("trailer-video");
  var bigPlay = document.querySelector(".big-play");
  if (video && bigPlay) {
    var play = function () {
      bigPlay.hidden = true;
      var p = video.play();
      if (p && p.catch) p.catch(function () { bigPlay.hidden = false; });
    };
    bigPlay.addEventListener("click", play);
    video.addEventListener("play", function () { bigPlay.hidden = true; });
    video.addEventListener("ended", function () { bigPlay.hidden = false; });
    document.querySelectorAll('a.play[href="#trailer"]').forEach(function (a) {
      a.addEventListener("click", function () { setTimeout(play, 450); });
    });
  }

})();
