(() => {
  const S = window.SITE || {};
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const celular = matchMedia("(max-width: 760px)").matches;


  /* ── Rolagem que toca o vídeo ─────────────────────────────────────────── */
  const cine = document.querySelector(".cine");
  const canvas = cine && cine.querySelector(".cine-canvas");
  if (cine && canvas && S.frames && S.frames.total) {
    const ctx = canvas.getContext("2d");
    const total = S.frames.total;
    const padrao = celular ? S.frames.mobile : S.frames.desktop;
    const src = (i) => padrao.replace("{n}", String(i + 1).padStart(4, "0"));
    const quadros = new Array(total);
    const momentos = [...cine.querySelectorAll(".momento")];
    let alvo = 0, atual = 0, desenhado = -1;

    const carregar = (i) => {
      if (quadros[i]) return quadros[i];
      const img = new Image();
      img.decoding = "async";
      img.src = src(i);
      img.onload = () => { if (Math.round(atual) === i || desenhado === -1) desenhar(i, true); };
      return (quadros[i] = img);
    };

    // Carrega em passadas (1 a cada 8, depois 1 a cada 4…) para cobrir o filme inteiro cedo
    carregar(0);
    if (!reduzir) {
      const fila = [];
      for (const passo of [8, 4, 2, 1]) for (let i = 0; i < total; i += passo) if (!fila.includes(i)) fila.push(i);
      let k = 0;
      const lote = () => { for (let n = 0; n < 6 && k < fila.length; n++) carregar(fila[k++]); if (k < fila.length) setTimeout(lote, 40); };
      // só começa a baixar o resto do vídeo depois que a página abriu (não disputa com o título e as fontes)
      const comecar = () => setTimeout(lote, 300);
      if (document.readyState === "complete") comecar(); else addEventListener("load", comecar, { once: true });
    }

    const pronto = (i) => quadros[i] && quadros[i].complete && quadros[i].naturalWidth;
    const maisProximo = (i) => {
      for (let d = 0; d < total; d++) {
        if (pronto(i - d)) return i - d;
        if (pronto(i + d)) return i + d;
      }
      return -1;
    };

    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      desenhado = -1;
      desenhar(Math.round(atual), true);
    };

    function desenhar(i, forcar) {
      const j = maisProximo(i);
      if (j < 0 || (j === desenhado && !forcar)) return;
      const img = quadros[j];
      const cw = canvas.width, ch = canvas.height;
      const escala = Math.max(cw / img.naturalWidth, ch / img.naturalHeight); // "cover"
      const w = img.naturalWidth * escala, h = img.naturalHeight * escala;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
      desenhado = j;
    }

    const progresso = () => {
      const r = cine.getBoundingClientRect();
      const curso = cine.offsetHeight - innerHeight;
      return Math.min(1, Math.max(0, -r.top / (curso || 1)));
    };

    const atualizarMomentos = (p) => {
      for (const m of momentos) {
        const de = parseFloat(m.dataset.de || 0), ate = parseFloat(m.dataset.ate || 1);
        m.classList.toggle("ativo", p >= de && (p < ate || (ate >= 1 && p >= 1)));
      }
      cine.classList.toggle("andou", p > 0.02);
    };

    const quadro = () => {
      alvo = progresso() * (total - 1);
      atual += (alvo - atual) * 0.18; // suaviza: sensação de filme, não de slide
      if (Math.abs(alvo - atual) < 0.05) atual = alvo;
      desenhar(Math.round(atual));
      atualizarMomentos(atual / (total - 1));
      requestAnimationFrame(quadro);
    };

    addEventListener("resize", ajustar);
    ajustar();
    if (reduzir) atualizarMomentos(0);
    else requestAnimationFrame(quadro);
  }

  /* ── Parallax leve nas artes ──────────────────────────────────────────── */
  const artes = []; // parallax desligado: mantém os degradês das emendas dentro da seção
  if (artes.length) {
    const mover = () => {
      for (const a of artes) {
        const r = a.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        a.style.transform = `translate3d(0, ${(c * -60).toFixed(1)}px, 0) scale(1.08)`;
      }
    };
    addEventListener("scroll", () => requestAnimationFrame(mover), { passive: true });
    mover();
  }

  /* ── Trilha do Caminho da Leveza: desenha com a rolagem ───────────────── */
  const trilha = document.querySelector(".trilha");
  if (trilha) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = trilha.querySelector(".trilha-svg");
    const linha = svg.querySelector(".trilha-linha");
    const revela = svg.querySelector(".trilha-revela");
    const gPontos = svg.querySelector(".trilha-pontos");
    const folha = svg.querySelector(".trilha-folha");
    const passos = [...trilha.querySelectorAll(".trilha-passo")];
    const fim = trilha.querySelector(".trilha-fim");
    let total = 0, marcos = [], circulos = [], visivel = false, pedido = 0;

    const montar = () => {
      const base = trilha.getBoundingClientRect();
      const larg = svg.clientWidth;
      const cx = larg * 0.42, amp = Math.min(16, larg * 0.24);
      // pontos: topo, os 3 passos (na altura do título), a folha (na altura da frase final)
      const ys = passos.map((p) => p.querySelector("strong").getBoundingClientRect().top - base.top + 14);
      const yFim = fim.getBoundingClientRect().top - base.top - 22;
      const pts = [[cx, 0], ...ys.map((y, i) => [cx + (i % 2 ? amp : -amp), y]), [cx, yFim]];
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      const medidor = document.createElementNS(NS, "path");
      svg.appendChild(medidor);
      marcos = [];
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dy = (y1 - y0) * 0.5;
        // curvas em S: a trilha balança para os lados entre um ponto e outro
        const ondula = (i % 2 ? 1 : -1) * amp * 1.4;
        d += ` C${x0 + ondula} ${y0 + dy} ${x1 - ondula} ${y1 - dy} ${x1} ${y1}`;
        medidor.setAttribute("d", d);
        marcos.push(medidor.getTotalLength());
      }
      medidor.remove();
      linha.setAttribute("d", d);
      revela.setAttribute("d", d);
      total = marcos[marcos.length - 1];
      revela.style.strokeDasharray = total;
      gPontos.textContent = "";
      circulos = pts.slice(1, -1).map(([x, y]) => {
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 6.5);
        gPontos.appendChild(c);
        return c;
      });
      const [fx, fy] = pts[pts.length - 1];
      svg.querySelector(".trilha-folha-pos").setAttribute("transform", `translate(${fx} ${fy + 12}) rotate(-28)`);
      atualizar();
    };

    const atualizar = () => {
      pedido = 0;
      if (reduzir) return;
      const r = trilha.getBoundingClientRect();
      // a ponta da linha acompanha uma "agulha" a 70% da altura da tela
      const feito = Math.min(total, Math.max(0, innerHeight * 0.7 - r.top));
      const comp = total ? Math.min(total, feito) : 0;
      revela.style.strokeDashoffset = total - comp;
      marcos.forEach((m, i) => {
        const chegou = comp >= m - 2;
        if (i < passos.length) { circulos[i].classList.toggle("on", chegou); passos[i].classList.toggle("on", chegou); }
        else { folha.classList.toggle("on", chegou); fim.classList.toggle("on", chegou); }
      });
    };

    const agendar = () => { if (visivel && !pedido) pedido = requestAnimationFrame(atualizar); };

    if (!reduzir) {
      trilha.classList.add("anima");
      new IntersectionObserver(([e]) => { visivel = e.isIntersecting; agendar(); }, { rootMargin: "20% 0px" }).observe(trilha);
      addEventListener("scroll", agendar, { passive: true });
    }
    let t;
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(montar, 150); });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(montar);
    montar();
  }

  /* ── Topo, revelar e ano ──────────────────────────────────────────────── */
  const topo = document.querySelector(".topo");
  const whats = document.querySelector(".whats");
  let formNaTela = false; // o botão flutuante se recolhe para não cobrir o "Enviar"
  const aoRolar = () => {
    topo && topo.classList.toggle("rolou", scrollY > 40);
    whats && whats.classList.toggle("visivel", scrollY > innerHeight * 0.6 && !formNaTela);
  };
  const formEl = document.querySelector(".form");
  if (formEl) new IntersectionObserver(([e]) => { formNaTela = e.isIntersecting; aoRolar(); }).observe(formEl);
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
  }), { threshold: 0.18 });
  document.querySelectorAll(".revelar").forEach((el) => io.observe(el));
  document.querySelectorAll("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ── WhatsApp ─────────────────────────────────────────────────────────── */
  if (S.whatsapp) {
    const num = String(S.whatsapp.numero || "").replace(/\D/g, "");
    const link = `https://wa.me/${num}?text=${encodeURIComponent(S.whatsapp.mensagem || "")}`;
    document.querySelectorAll(".whats, [data-whats]").forEach((a) => {
      a.href = link; a.target = "_blank"; a.rel = "noopener";
    });
  }

  /* ── Formulário → e-mail ──────────────────────────────────────────────── */
  const form = document.querySelector(".form");
  if (form && S.contato) {
    const status = form.querySelector(".form-status");
    const botao = form.querySelector("button[type=submit]");
    const avisar = (txt, tipo) => { status.textContent = txt; status.className = `form-status campo--inteiro ${tipo || ""}`; };

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (form.elements._honey.value) return; // robô
      let valido = true;
      form.querySelectorAll("[required]").forEach((c) => {
        const ok = c.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value) : c.value.trim().length > 1;
        c.closest(".campo").classList.toggle("erro", !ok);
        if (!ok) valido = false;
      });
      if (!valido) return avisar("Confira os campos destacados.", "falha");

      const dados = Object.fromEntries(new FormData(form));
      delete dados._honey;
      const assunto = S.contato.assunto || `Novo contato pelo site ${S.nome || ""}`;
      let url, corpo;
      if (S.contato.web3formsChave) {
        url = "https://api.web3forms.com/submit";
        corpo = { access_key: S.contato.web3formsChave, subject: assunto, from_name: S.nome, ...dados };
      } else {
        url = `https://formsubmit.co/ajax/${encodeURIComponent(S.contato.email)}`;
        corpo = { _subject: assunto, _template: "table", _captcha: "false", ...dados };
      }

      botao.disabled = true;
      avisar("Enviando…");
      try {
        const r = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(corpo),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false || j.success === "false") throw new Error(j.message || r.status);
        form.reset();
        avisar("Recebemos seu contato. Em breve falamos com você.", "ok");
      } catch (e) {
        console.warn("Falha no envio do formulário:", e);
        avisar("Não foi possível enviar agora. Chame a gente no WhatsApp.", "falha");
      } finally {
        botao.disabled = false;
      }
    });
  }
})();
