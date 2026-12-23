window.SITE = {
  /* ── PREENCHA AQUI ─────────────────────────────────────────────────────
     Enquanto estiverem como "[CNPJ]", "[EMAIL]" ou vazios, essas linhas
     ficam escondidas no rodapé e na Política de Privacidade.            */
  CNPJ: "[CNPJ]",            // ex.: "12.345.678/0001-90"
  EMAIL: "[EMAIL]",          // ex.: "contato@luanarohenkohl.com.br"
  META_PIXEL_ID: "1060964457001897",         // ex.: "123456789012345" → liga a barra de cookies e o Pixel (só após "Aceitar")
  /* ───────────────────────────────────────────────────────────────────── */

  nome: "Luana Rohenkohl",

  whatsapp: {
    numero: "5519989446391", // só dígitos: DDI + DDD + número
    mensagem: "Oi, Luana! Vim pelo site e quero saber mais sobre a mentoria.",
    // usada quando a visita vem de um anúncio do Meta (link com utm_source=meta)
    mensagemAnuncio: "Oi, Luana! Vi teu anúncio, entrei no site e quero saber mais sobre a mentoria.",
  },

  instagram: "luanarohenkohl",

  // Sem formulário neste site: todo contato vai para o WhatsApp.
  // Para ativar um formulário no futuro, preencha o e-mail e adicione a seção .form no index.html.
  contato: null,

  frames: {
    total: 118,
    desktop: "assets/frames/v3/desktop/f_{n}.webp",
    mobile: "assets/frames/v3/mobile/f_{n}.webp",
  },
};
