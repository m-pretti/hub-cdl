(function () {
  "use strict";

  const TODAS = "todas";
  /* especialistas vira o carrossel com card central em destaque */
  const ESPECIALISTAS = "especialistas";
  /* estas categorias ficam sempre no fim, nesta ordem (seções e filtros) */
  const CATEGORIAS_FINAIS = ["extensoes", ESPECIALISTAS];

  const posicaoFinal = (categoria) => CATEGORIAS_FINAIS.indexOf(categoria.id);
  const CATEGORIAS = (window.HUB_CATEGORIAS || []).slice().sort((a, b) => posicaoFinal(a) - posicaoFinal(b));
  const LINKS = window.HUB_LINKS || [];

  const elFiltros = document.getElementById("filtros");
  const elConteudo = document.getElementById("conteudo");
  const elBusca = document.getElementById("busca");
  const elAviso = document.getElementById("aviso");

  const ICONE_COPIAR =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  const ICONE_CHECK =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>';
  const ICONE_COMPARTILHAR =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>';
  const ICONE_CALENDARIO =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  const ICONE_PESSOA =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  const ICONE_SETA_ESQUERDA =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  const ICONE_SETA_DIREITA =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';

  const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

  const estado = lerEstadoDaUrl();

  /* ---------- utilidades ---------- */

  function normalizar(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .trim();
  }

  function el(tag, atributos, filhos) {
    const no = document.createElement(tag);
    Object.entries(atributos || {}).forEach(([chave, valor]) => {
      if (valor === undefined || valor === null || valor === false) return;
      if (chave === "texto") no.textContent = valor;
      else if (chave === "html") no.innerHTML = valor;
      else if (chave.startsWith("on")) no.addEventListener(chave.slice(2), valor);
      else no.setAttribute(chave, valor);
    });
    (filhos || []).forEach((filho) => filho && no.append(filho));
    return no;
  }

  function dominio(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  }

  function iniciais(titulo) {
    return titulo
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((palavra) => palavra[0].toUpperCase())
      .join("");
  }

  function nomeDoAno(ano) {
    return `${ano}º ano`;
  }

  function categoriaPorId(id) {
    return CATEGORIAS.find((categoria) => categoria.id === id);
  }

  function urlDoHub(parametros) {
    const base = location.href.split(/[?#]/)[0];
    const busca = new URLSearchParams(parametros).toString();
    return busca ? `${base}?${busca}` : base;
  }

  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      const area = el("textarea", { readonly: "" });
      area.value = texto;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    }
  }

  let temporizadorAviso;
  function avisar(mensagem) {
    elAviso.textContent = mensagem;
    elAviso.classList.add("visivel");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => elAviso.classList.remove("visivel"), 2200);
  }

  /* ---------- estado e URL ---------- */

  function lerEstadoDaUrl() {
    const parametros = new URLSearchParams(location.search);
    const categoria = parametros.get("categoria");
    return {
      categoria: categoriaPorId(categoria) ? categoria : TODAS,
      busca: parametros.get("q") || "",
    };
  }

  function salvarEstadoNaUrl() {
    const parametros = {};
    if (estado.categoria !== TODAS) parametros.categoria = estado.categoria;
    if (estado.busca) parametros.q = estado.busca;
    history.replaceState(null, "", urlDoHub(parametros));
  }

  function filtrar() {
    const termo = normalizar(estado.busca);
    return LINKS.filter((link) => {
      if (estado.categoria !== TODAS && link.categoria !== estado.categoria) return false;
      if (!termo) return true;
      const categoria = categoriaPorId(link.categoria);
      const alvo = normalizar(
        [
          link.titulo,
          link.descricao,
          dominio(link.url),
          categoria && categoria.nome,
          link.ano && nomeDoAno(link.ano),
          link.autor,
          ...(link.tags || []),
        ].join(" ")
      );
      return termo.split(/\s+/).every((palavra) => alvo.includes(palavra));
    });
  }

  /* ---------- componentes ---------- */

  function criarIcone(link) {
    const iniciaisEl = () =>
      el("div", { class: "card__icone card__icone--iniciais", "aria-hidden": "true", texto: iniciais(link.titulo) });

    const imagem = link.foto || link.icone;
    if (!imagem) return iniciaisEl();

    const img = el("img", { src: imagem, alt: "", loading: "lazy", width: "56", height: "56" });
    const classe = link.foto ? "card__icone card__icone--foto" : "card__icone";
    const caixa = el("div", { class: classe, "aria-hidden": "true" }, [img]);
    img.addEventListener("error", () => caixa.replaceWith(iniciaisEl()));
    return caixa;
  }

  function criarBotaoCopiar(link) {
    const botao = el("button", {
      type: "button",
      class: "card__copiar",
      "aria-label": `Copiar link de ${link.titulo}`,
      html: `${ICONE_COPIAR}<span>Copiar link</span>`,
    });
    botao.addEventListener("click", async () => {
      if (!(await copiar(link.url))) return avisar("Não foi possível copiar o link");
      avisar(`Link de ${link.titulo} copiado`);
      botao.classList.add("copiado");
      botao.innerHTML = `${ICONE_CHECK}<span>Copiado</span>`;
      setTimeout(() => {
        botao.classList.remove("copiado");
        botao.innerHTML = `${ICONE_COPIAR}<span>Copiar link</span>`;
      }, 2000);
    });
    return botao;
  }

  /* "Feito por Fulano"; com autorUrl, o nome vira link (GitHub, LinkedIn…) */
  function criarAutor(link) {
    const nome = link.autorUrl
      ? el("a", { class: "card__autor-link", href: link.autorUrl, target: "_blank", rel: "noopener", texto: link.autor })
      : el("strong", { texto: link.autor });
    return el("p", { class: "card__autor" }, [
      el("span", { html: ICONE_PESSOA }),
      document.createTextNode("Feito por "),
      nome,
    ]);
  }

  function criarCard(link) {
    const categoria = categoriaPorId(link.categoria);

    return el("article", { class: "card" }, [
      el("div", { class: "card__topo" }, [
        criarIcone(link),
        el("div", {}, [
          el("h3", { class: "card__titulo" }, [
            el("a", { class: "card__link", href: link.url, target: "_blank", rel: "noopener", texto: link.titulo }),
          ]),
          el("span", { class: "card__dominio", texto: dominio(link.url) }),
        ]),
      ]),
      el("p", { class: "card__descricao", texto: link.descricao }),
      link.autor && criarAutor(link),
      el("div", { class: "card__rodape" }, [
        categoria &&
          el("span", {
            class: "card__categoria",
            texto: link.ano ? `${categoria.nome} · ${nomeDoAno(link.ano)}` : categoria.nome,
          }),
        criarBotaoCopiar(link),
      ]),
    ]);
  }

  function criarSeta(direcao, rotulo, onclick) {
    return el("button", {
      type: "button",
      class: `carrossel__seta carrossel__seta--${direcao}`,
      "aria-label": rotulo,
      html: direcao === "anterior" ? ICONE_SETA_ESQUERDA : ICONE_SETA_DIREITA,
      onclick,
    });
  }

  function comportamentoDaRolagem() {
    return reduzirMovimento.matches ? "auto" : "smooth";
  }

  /* ---------- faixa rolável (demais seções) ---------- */

  /* cards normais lado a lado; quando não cabem na largura, aparecem as setas
     e a faixa rola de uma "página" de cards por vez */
  function criarFaixa(links) {
    const trilho = el("div", { class: "faixa__trilho" }, links.map(criarCard));
    const anterior = criarSeta("anterior", "Ver links anteriores", () => rolar(-1));
    const proximo = criarSeta("proximo", "Ver próximos links", () => rolar(1));
    const faixa = el("div", { class: "faixa" }, [anterior, trilho, proximo]);

    function rolar(direcao) {
      trilho.scrollBy({ left: direcao * trilho.clientWidth, behavior: comportamentoDaRolagem() });
    }

    function atualizarSetas() {
      const maximo = trilho.scrollWidth - trilho.clientWidth;
      faixa.classList.toggle("faixa--rolavel", maximo > 1);
      anterior.disabled = trilho.scrollLeft <= 1;
      proximo.disabled = trilho.scrollLeft >= maximo - 1;
    }

    let quadro;
    trilho.addEventListener("scroll", () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(atualizarSetas);
    });
    new ResizeObserver(atualizarSetas).observe(trilho);

    return faixa;
  }

  /* ---------- carrossel de especialistas ---------- */

  function criarCardEspecialista(link) {
    return el("article", { class: "especialista" }, [
      criarIcone(link),
      el("span", { class: "especialista__ano", texto: link.ano ? nomeDoAno(link.ano) : "Todos os anos" }),
      el("h3", { class: "especialista__nome" }, [
        el("a", { class: "card__link", href: link.url, target: "_blank", rel: "noopener", texto: link.titulo }),
      ]),
      el("p", { class: "especialista__descricao", texto: link.descricao }),
      el("div", { class: "especialista__acoes" }, [
        el("span", { class: "especialista__agendar", html: `${ICONE_CALENDARIO}<span>Agendar horário</span>` }),
        criarBotaoCopiar(link),
      ]),
    ]);
  }

  /* o card mais perto do centro do trilho fica em destaque; setas, pontos,
     teclado e clique num card lateral levam o card escolhido ao centro */
  function criarCarrossel(links) {
    const ordenados = links.slice().sort((a, b) => (a.ano || 0) - (b.ano || 0));
    const cards = ordenados.map(criarCardEspecialista);
    let ativo = -1;

    const trilho = el(
      "div",
      { class: "carrossel__trilho", tabindex: "0", role: "group", "aria-label": "Especialistas de carreira" },
      cards
    );
    const anterior = criarSeta("anterior", "Especialista anterior", () => irPara(ativo - 1));
    const proximo = criarSeta("proximo", "Próximo especialista", () => irPara(ativo + 1));
    const pontos = ordenados.map((link, indice) =>
      el("button", {
        type: "button",
        class: "carrossel__ponto",
        "aria-label": `Mostrar ${link.titulo}`,
        onclick: () => irPara(indice),
      })
    );

    function posicaoCentralizada(card) {
      return card.offsetLeft - (trilho.clientWidth - card.offsetWidth) / 2;
    }

    function irPara(indice) {
      const card = cards[Math.max(0, Math.min(cards.length - 1, indice))];
      trilho.scrollTo({ left: posicaoCentralizada(card), behavior: comportamentoDaRolagem() });
    }

    function marcarAtivo() {
      const centro = trilho.scrollLeft + trilho.clientWidth / 2;
      let maisPerto = 0;
      let menorDistancia = Infinity;
      cards.forEach((card, indice) => {
        const distancia = Math.abs(card.offsetLeft + card.offsetWidth / 2 - centro);
        if (distancia < menorDistancia) {
          menorDistancia = distancia;
          maisPerto = indice;
        }
      });
      if (maisPerto === ativo) return;
      ativo = maisPerto;
      cards.forEach((card, indice) => card.classList.toggle("ativo", indice === ativo));
      pontos.forEach((ponto, indice) => ponto.setAttribute("aria-current", String(indice === ativo)));
      anterior.disabled = ativo === 0;
      proximo.disabled = ativo === cards.length - 1;
    }

    let quadro;
    trilho.addEventListener("scroll", () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(marcarAtivo);
    });

    trilho.addEventListener("keydown", (evento) => {
      if (evento.target !== trilho) return;
      if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
        evento.preventDefault();
        irPara(ativo + (evento.key === "ArrowRight" ? 1 : -1));
      }
    });

    /* guarda qual card estava no centro quando o clique começou, porque o foco
       do clique já dispara a rolagem antes do evento "click" chegar */
    let ativoNoToque = null;
    cards.forEach((card, indice) => {
      card.addEventListener("pointerdown", () => {
        ativoNoToque = ativo;
      });
      /* card lateral: o primeiro clique só traz para o centro */
      card.addEventListener("click", (evento) => {
        const estavaNoCentro = (ativoNoToque === null ? ativo : ativoNoToque) === indice;
        ativoNoToque = null;
        if (estavaNoCentro || evento.target.closest(".card__copiar")) return;
        evento.preventDefault();
        irPara(indice);
      });
      card.addEventListener("focusin", () => {
        if (indice !== ativo) irPara(indice);
      });
    });

    /* mantém o card ativo centralizado quando a largura muda (e marca o primeiro ao montar) */
    new ResizeObserver(() => {
      if (ativo >= 0) trilho.scrollLeft = posicaoCentralizada(cards[ativo]);
      marcarAtivo();
    }).observe(trilho);

    return el("div", { class: "carrossel" }, [
      el("div", { class: "carrossel__palco" }, [anterior, trilho, proximo]),
      el("div", { class: "carrossel__pontos" }, pontos),
    ]);
  }

  function criarLista(links, categoriaId, emGrade) {
    if (emGrade) return el("div", { class: "grade" }, links.map(criarCard));
    if (categoriaId === ESPECIALISTAS) return criarCarrossel(links);
    return criarFaixa(links);
  }

  /* emGrade: resultados de busca ficam em grade, para mostrar tudo de uma vez */
  function criarSecao({ titulo, descricao, links, categoriaId, emGrade }) {
    let compartilhar = null;
    if (categoriaId) {
      compartilhar = el("button", {
        type: "button",
        class: "botao-texto",
        html: `${ICONE_COMPARTILHAR}<span>Copiar link da categoria</span>`,
        onclick: async () => {
          const ok = await copiar(urlDoHub({ categoria: categoriaId }));
          avisar(ok ? `Link da categoria ${titulo} copiado` : "Não foi possível copiar o link");
        },
      });
    }

    const classe = categoriaId === ESPECIALISTAS && !emGrade ? "secao secao--especialistas" : "secao";
    return el("section", { class: classe }, [
      el("div", { class: "secao__cabecalho" }, [
        el("div", {}, [el("h2", { texto: titulo }), descricao && el("p", { texto: descricao })]),
        compartilhar,
      ]),
      criarLista(links, categoriaId, emGrade),
    ]);
  }

  function criarVazio() {
    return el("div", { class: "vazio" }, [
      el("h2", { texto: "Nada encontrado" }),
      el("p", { texto: `Nenhum link corresponde a “${estado.busca}”. Tente outra palavra ou veja todas as categorias.` }),
      el("button", {
        type: "button",
        class: "botao-texto",
        texto: "Limpar busca e filtros",
        onclick: () => {
          estado.busca = "";
          estado.categoria = TODAS;
          elBusca.value = "";
          atualizar();
          elBusca.focus();
        },
      }),
    ]);
  }

  /* ---------- renderização ---------- */

  function renderizarFiltros() {
    const opcoes = [{ id: TODAS, nome: "Todos", total: LINKS.length }].concat(
      CATEGORIAS.map((categoria) => ({
        id: categoria.id,
        nome: categoria.nome,
        total: LINKS.filter((link) => link.categoria === categoria.id).length,
      })).filter((opcao) => opcao.total > 0)
    );

    elFiltros.replaceChildren(
      ...opcoes.map((opcao) =>
        el(
          "button",
          {
            type: "button",
            class: "chip",
            "aria-pressed": String(estado.categoria === opcao.id),
            onclick: () => {
              estado.categoria = opcao.id;
              atualizar();
            },
          },
          [el("span", { texto: opcao.nome }), el("span", { class: "chip__total", texto: String(opcao.total) })]
        )
      )
    );
  }

  function renderizarConteudo() {
    const resultado = filtrar();

    if (!resultado.length) {
      elConteudo.replaceChildren(criarVazio());
      return;
    }

    if (estado.busca) {
      const plural = resultado.length === 1 ? "resultado" : "resultados";
      elConteudo.replaceChildren(
        criarSecao({ titulo: `${resultado.length} ${plural} para “${estado.busca}”`, links: resultado, emGrade: true })
      );
      return;
    }

    const secoes = [];

    CATEGORIAS.forEach((categoria) => {
      const links = resultado.filter((link) => link.categoria === categoria.id);
      if (!links.length) return;
      secoes.push(
        criarSecao({ titulo: categoria.nome, descricao: categoria.descricao, links, categoriaId: categoria.id })
      );
    });

    elConteudo.replaceChildren(...secoes);
  }

  function atualizar() {
    salvarEstadoNaUrl();
    renderizarFiltros();
    renderizarConteudo();
  }

  /* ---------- eventos ---------- */

  elBusca.value = estado.busca;

  elBusca.addEventListener("input", () => {
    estado.busca = elBusca.value.trim();
    atualizar();
  });

  document.addEventListener("keydown", (evento) => {
    const digitando = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (evento.key === "/" && !digitando) {
      evento.preventDefault();
      elBusca.focus();
    } else if (evento.key === "Escape" && document.activeElement === elBusca && elBusca.value) {
      elBusca.value = "";
      estado.busca = "";
      atualizar();
    }
  });

  atualizar();
})();
