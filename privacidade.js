/* Dados legais (CNPJ, e-mail) e consentimento de cookies para o Meta Pixel.
   Tudo é configurado em config.js: CNPJ, EMAIL e META_PIXEL_ID. */
(() => {
  const S = window.SITE || {};
  const preenchido = (v) => typeof v === "string" && v.trim() !== "" && !/^\[.*\]$/.test(v.trim());
  const valor = (k) => (preenchido(S[k]) ? S[k].trim() : "");

  // Mostra/esconde as linhas que dependem de um dado e preenche o valor
  document.querySelectorAll("[data-se]").forEach((el) => { el.hidden = !valor(el.dataset.se); });
  document.querySelectorAll("[data-valor]").forEach((el) => {
    const v = valor(el.dataset.valor);
    if (!v) return;
    el.textContent = v;
    if (el.tagName === "A" && el.dataset.valor === "EMAIL") el.href = "mailto:" + v;
  });

  /* ── Cookies + Meta Pixel ─────────────────────────────────────────────
     Sem META_PIXEL_ID: nada carrega e nenhuma barra aparece.
     Com ID: barra na 1ª visita; o Pixel só carrega depois de "Aceitar". */
  const pixel = valor("META_PIXEL_ID").replace(/\D/g, "");
  if (!pixel) return;

  const CHAVE = "luana-cookies"; // "aceito" | "recusado"
  const ler = () => { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } };
  const gravar = (v) => { try { localStorage.setItem(CHAVE, v); } catch (e) {} };

  let carregado = false;
  const carregarPixel = () => {
    if (carregado) return;
    carregado = true;
    /* código padrão do Meta Pixel */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq("init", pixel);
    fbq("track", "PageView");
  };

  const politica = new URL("politica-de-privacidade/", document.currentScript.src).href;
  let barra = null;
  const fechar = () => { if (barra) { barra.remove(); barra = null; document.body.classList.remove("com-barra-cookies"); } };
  const abrir = () => {
    if (barra) return;
    barra = document.createElement("div");
    barra.className = "barra-cookies";
    barra.setAttribute("role", "region");
    barra.setAttribute("aria-label", "Aviso de cookies");
    barra.innerHTML =
      '<p>Usamos cookies para medir nossos anúncios. <a href="' + politica + '">Ver política</a></p>' +
      '<div class="barra-cookies-botoes">' +
      '<button type="button" data-escolha="recusado">Recusar</button>' +
      '<button type="button" data-escolha="aceito" class="aceitar">Aceitar</button></div>';
    barra.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-escolha]");
      if (!b) return;
      const antes = ler();
      gravar(b.dataset.escolha);
      fechar();
      if (b.dataset.escolha === "aceito") carregarPixel();
      else if (antes === "aceito" && carregado) location.reload(); // retirou o consentimento: descarrega o Pixel
    });
    document.body.appendChild(barra);
    document.body.classList.add("com-barra-cookies");
  };

  const escolha = ler();
  if (escolha === "aceito") carregarPixel();
  else if (escolha !== "recusado") abrir();
  document.querySelectorAll("[data-abrir-cookies]").forEach((b) => b.addEventListener("click", abrir));
})();
