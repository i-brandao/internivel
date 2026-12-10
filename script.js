const API_BASE = "http://localhost:8080/api";
const KEY = "internivel.mvp.v1";
const PERFIS = {
  atleta: "Atleta",
  organizador: "Organizador",
  professor: "Professor/Mestre",
  casa: "Casa beneficente",
};
const TAB = {
  atleta: "atleta",
  organizador: "organizador",
  professor: "professor_mestre",
  casa: "casa_beneficente",
};
const FIELDS = {
  atleta: ["modalidade_esportiva", "nivel_atividade"],
  organizador: ["cnpj_ou_id", "informacoes_contato"],
  professor: ["especializacao", "informacoes_contato"],
  casa: [
    "nome_instituicao",
    "cnpj_ou_id",
    "area_atuacao",
    "informacoes_contato",
  ],
};
const LBL = {
  modalidade_esportiva: "Modalidade esportiva",
  nivel_atividade: "Nível (Iniciante, Intermediário, Avançado)",
  cnpj_ou_id: "CNPJ ou identificação",
  informacoes_contato: "Informações de contato",
  especializacao: "Especialização",
  nome_instituicao: "Nome da instituição",
  area_atuacao: "Área de atuação",
};

const agora = () => new Date().toISOString().slice(0, 19);
const seed = () => ({
  seq: 100,
  modalidade: [
    "Jiu-jitsu",
    "Muay Thai",
    "Judô",
    "Taekwondo",
    "Karatê",
    "Capoeira",
  ].map((nome, i) => ({ id_modalidade: i + 1, nome })),
  usuario: [
    {
      id_usuario: 1,
      nome: "Ana Atleta",
      email: "atleta@internivel.com",
      senha: "123",
    },
    {
      id_usuario: 2,
      nome: "Carlos Organizador",
      email: "organizador@internivel.com",
      senha: "123",
    },
    {
      id_usuario: 3,
      nome: "Mestre Marina",
      email: "professor@internivel.com",
      senha: "123",
    },
    {
      id_usuario: 4,
      nome: "Projeto Esperança",
      email: "casa@internivel.com",
      senha: "123",
    },
  ],
  atleta: [
    {
      id_usuario: 1,
      modalidade_esportiva: "Jiu-jitsu",
      nivel_atividade: "Iniciante",
    },
  ],
  organizador: [
    {
      id_usuario: 2,
      cnpj_ou_id: "00.000.000/0001-00",
      informacoes_contato: "carlos@exemplo.com",
    },
  ],
  professor_mestre: [
    {
      id_usuario: 3,
      especializacao: "Muay Thai",
      informacoes_contato: "marina@exemplo.com",
    },
  ],
  casa_beneficente: [
    {
      id_usuario: 4,
      cnpj_ou_id: "11.111.111/0001-11",
      nome_instituicao: "Projeto Esperança",
      descricao: "",
      area_atuacao: "Esporte e educação",
      informacoes_contato: "esperanca@exemplo.com",
    },
  ],
  projeto_social: [
    {
      id_projeto: 1,
      id_usuario_casa: 4,
      descricao: "Aulas gratuitas de artes marciais.",
      objetivo: "Ampliar o acesso ao esporte para crianças de 8 a 14 anos.",
    },
  ],
  academia_dojo: [
    {
      id_academia: 1,
      nome: "Dojô Maré Viva",
      endereco: "Rua da Aurora, 100, Recife - PE",
      informacoes_contato: "mare@exemplo.com",
    },
    {
      id_academia: 2,
      nome: "Academia Ring Norte",
      endereco: "Av. Pan-Nordestina, 50, Olinda - PE",
      informacoes_contato: "ring@exemplo.com",
    },
  ],
  academia_modalidade: [
    { id_academia: 1, id_modalidade: 1 },
    { id_academia: 1, id_modalidade: 3 },
    { id_academia: 2, id_modalidade: 2 },
  ],
  evento: [
    {
      id_evento: 1,
      nome: "Campeonato Estadual de Jiu-jitsu",
      local: "Recife - PE",
      descricao: "Categorias por faixa e idade.",
      status: "Aberto",
      data_inicio: "2027-02-14T08:00:00",
      data_fim: "2027-02-14T17:00:00",
    },
    {
      id_evento: 2,
      nome: "Seminário de Muay Thai",
      local: "Olinda - PE",
      descricao: "Técnica e clinch com convidados.",
      status: "Planejado",
      data_inicio: "2027-01-30T08:00:00",
      data_fim: "2027-01-30T12:00:00",
    },
  ],
  evento_promotor: [
    { id_evento: 1, id_usuario: 2 },
    { id_evento: 2, id_usuario: 2 },
  ],
  inscricao: [],
  notificacao: [],
});
let db = JSON.parse(localStorage.getItem(KEY) || "null") || seed();
const save = () => localStorage.setItem(KEY, JSON.stringify(db));
const nid = () => ++db.seq;
const one = (t, k, v) => db[t].find((x) => x[k] == v);
const perfilDe = (id) =>
  Object.keys(TAB).find((p) => one(TAB[p], "id_usuario", id));
function notificar(id_usuario, tipo, mensagem) {
  db.notificacao.push({
    id_notificacao: nid(),
    id_usuario,
    tipo,
    mensagem,
    data_envio: agora(),
    status_leitura: false,
  });
}

const api = {
  login: async (email, senha) => {
    const u = db.usuario.find(
      (x) => x.email === email.trim().toLowerCase() && x.senha === senha,
    );
    return u ? { ...u, perfil: perfilDe(u.id_usuario) } : null;
  },
  cadastrar: async (d) => {
    if (db.usuario.some((u) => u.email === d.email))
      throw Error("Este e-mail já está cadastrado.");
    const id = nid(),
      p = d.perfil;
    db.usuario.push({
      id_usuario: id,
      nome: d.nome,
      email: d.email,
      senha: d.senha,
    });
    const row = { id_usuario: id };
    FIELDS[p].forEach((f) => (row[f] = d[f]));
    if (p === "casa") row.descricao = "";
    db[TAB[p]].push(row);
    save();
    return { id_usuario: id, nome: d.nome, email: d.email, perfil: p };
  },
  inscrever: async (id_usuario, id_evento) => {
    const ev = one("evento", "id_evento", id_evento);
    if (ev.status !== "Aberto")
      throw Error("As inscrições deste evento não estão abertas.");
    if (
      db.inscricao.some(
        (i) => i.id_usuario == id_usuario && i.id_evento == id_evento,
      )
    )
      throw Error("Você já está inscrito neste evento.");
    db.inscricao.push({
      id_inscricao: nid(),
      id_usuario,
      id_evento,
      valor: 0,
      data_inscricao: agora(),
      status: "Pendente",
    });
    notificar(id_usuario, "Inscricao", `Inscrição registrada em "${ev.nome}".`);
    db.evento_promotor
      .filter((p) => p.id_evento == id_evento)
      .forEach((p) =>
        notificar(p.id_usuario, "Evento", `Nova inscrição em "${ev.nome}".`),
      );
    save();
  },
  criarEvento: async (d, u) => {
    const id = nid();
    db.evento.push({ id_evento: id, ...d, status: "Planejado" });
    db.evento_promotor.push({ id_evento: id, id_usuario: u.id_usuario });
    save();
  },
  statusEvento: async (id, status) => {
    one("evento", "id_evento", id).status = status;
    save();
  },
  salvarProjeto: async (d, u) => {
    const p = db.projeto_social.find((x) => x.id_usuario_casa === u.id_usuario);
    p
      ? Object.assign(p, d)
      : db.projeto_social.push({
          id_projeto: nid(),
          id_usuario_casa: u.id_usuario,
          ...d,
        });
    save();
  },
  lerNotificacoes: async (id) => {
    db.notificacao
      .filter((n) => n.id_usuario === id)
      .forEach((n) => (n.status_leitura = true));
    save();
  },
};

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const fmtData = (d) => (d ? new Date(d).toLocaleDateString("pt-BR") : "—");
const fmtHora = (d) =>
  new Date(d).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
const tag = (s) => `<span class="tag st-${esc(s)}">${esc(s)}</span>`;
const nomeMod = (id) => one("modalidade", "id_modalidade", id)?.nome ?? "—";
const modOpts = (sel, todas) =>
  (todas ? '<option value="">Todas as modalidades</option>' : "") +
  db.modalidade
    .map(
      (m) =>
        `<option value="${m.id_modalidade}" ${m.id_modalidade == sel ? "selected" : ""}>${esc(m.nome)}</option>`,
    )
    .join("");
const extras = (p) =>
  FIELDS[p]
    .map((f) => `<label>${LBL[f]}<input name="${f}" required></label>`)
    .join("");
let user = JSON.parse(sessionStorage.getItem("internivel.user") || "null");
const setUser = (u) => {
  user = u;
  u
    ? sessionStorage.setItem("internivel.user", JSON.stringify(u))
    : sessionStorage.removeItem("internivel.user");
};
const toast = (m) => {
  const t = $("#toast");
  t.textContent = m;
  t.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("on"), 2800);
};
const fail = (e) => toast(e.message || "Algo deu errado. Tente novamente.");
const modal = (html) => {
  $("#modalBody").innerHTML = html;
  $("#modal").showModal();
};
const fechar = () => $("#modal").close();
const form = (f) => Object.fromEntries(new FormData(f));
const is = (...p) => user && p.includes(user.perfil);
const precisaLogin = () =>
  `<div class="empty"><p>Entre na sua conta para continuar.</p><a class="btn" href="#/entrar">Entrar</a></div>`;
const btns = (ok, txt) =>
  `<div class="full"><button class="btn">${ok}</button> <button type="button" class="btn sec2" data-act="cancelar">${txt || "Cancelar"}</button></div>`;

/* ---------- navegação ---------- */
function renderNav() {
  const rota = location.hash.split("/")[1] || "";
  const itens = [
    ["", "Início"],
    ["eventos", "Eventos"],
    ["locais", "Professores e dojôs"],
    ["acoes", "Ações sociais"],
  ];
  if (user) itens.push(["perfil", "Minha conta"]);
  const nao = user
    ? db.notificacao.filter(
        (n) => n.id_usuario === user.id_usuario && !n.status_leitura,
      ).length
    : 0;
  $("#nav").innerHTML =
    itens
      .map(
        ([r, t]) =>
          `<a href="#/${r}" ${r === rota ? 'aria-current="page"' : ""}>${t}${r === "perfil" && nao ? ` (${nao})` : ""}</a>`,
      )
      .join("") +
    (user
      ? '<button data-act="sair">Sair</button>'
      : `<a href="#/entrar" ${rota === "entrar" ? 'aria-current="page"' : ""}>Entrar</a>`);
}
$("#menuBtn").onclick = (e) => {
  const o = $("#nav").classList.toggle("open");
  e.target.setAttribute("aria-expanded", o);
};
const rotas = {
  "": viewInicio,
  eventos: viewEventos,
  locais: viewLocais,
  acoes: viewAcoes,
  perfil: viewPerfil,
  entrar: viewEntrar,
};
function router() {
  const [, r = ""] = location.hash.split("/");
  $("#app").innerHTML = (rotas[r] || viewInicio)();
  $("#nav").classList.remove("open");
  renderNav();
  window.scrollTo(0, 0);
}
addEventListener("hashchange", router);

/* ---------- telas ---------- */
const cardEvento = (
  e,
) => `<article class="card"><span class="meta">${tag(e.status)} · ${fmtData(e.data_inicio)}</span><h3>${esc(e.nome)}</h3><p>${esc(e.descricao)}</p><p class="meta">${esc(e.local)}</p>
  <div class="actions">${is("atleta") && e.status === "Aberto" ? `<button class="btn sm" data-act="inscrever" data-id="${e.id_evento}">Inscrever-se</button>` : ""}</div></article>`;
const cardProjeto = (p) => {
  const c = one("casa_beneficente", "id_usuario", p.id_usuario_casa);
  return `<article class="card"><span class="meta">${esc(c.nome_instituicao)} · ${esc(c.area_atuacao)}</span><h3>Projeto social</h3><p>${esc(p.descricao)}</p><p><strong>Objetivo:</strong> ${esc(p.objetivo)}</p><p class="meta">Contato: ${esc(c.informacoes_contato)}</p></article>`;
};

function viewInicio() {
  const prox = db.evento
    .filter((e) => e.status !== "Encerrado")
    .sort((a, b) => a.data_inicio.localeCompare(b.data_inicio))
    .slice(0, 3);
  return `<section class="hero"><h1>Do tatame<br>à comunidade.</h1><p>Encontre eventos, professores e dojôs e conheça projetos sociais ligados às artes marciais.</p>
    <form class="search" data-form="busca"><label>Modalidade<select name="mod">${modOpts("", true)}</select></label><label>Endereço ou cidade<input name="cidade" placeholder="Ex.: Recife"></label><button class="btn red" style="align-self:end">Buscar</button></form></section>
    <section class="sec"><div class="sec-head"><h2>Próximos eventos</h2><a href="#/eventos">Ver todos</a></div><div class="grid">${prox.map(cardEvento).join("") || '<p class="empty">Nenhum evento por aqui ainda.</p>'}</div></section>
    <section class="sec"><div class="sec-head"><h2>Projetos sociais</h2><a href="#/acoes">Ver ações sociais</a></div><div class="grid">${db.projeto_social.slice(0, 3).map(cardProjeto).join("")}</div></section>`;
}
function viewEventos() {
  const lista = [...db.evento].sort((a, b) =>
    a.data_inicio.localeCompare(b.data_inicio),
  );
  return `<div class="sec-head"><h2>Eventos</h2>${is("organizador") ? '<button class="btn" data-act="novo-evento">Criar evento</button>' : ""}</div>
    <div class="grid">${lista.map(cardEvento).join("") || '<p class="empty">Nenhum evento cadastrado.</p>'}</div>`;
}
function viewLocais() {
  const f = JSON.parse(sessionStorage.getItem("busca") || "{}");
  const ac = db.academia_dojo.filter(
    (a) =>
      (!f.mod ||
        db.academia_modalidade.some(
          (m) => m.id_academia === a.id_academia && m.id_modalidade == f.mod,
        )) &&
      (!f.cidade || a.endereco.toLowerCase().includes(f.cidade.toLowerCase())),
  );
  const mods = (a) =>
    db.academia_modalidade
      .filter((m) => m.id_academia === a.id_academia)
      .map((m) => nomeMod(m.id_modalidade))
      .join(", ") || "—";
  return `<h2>Professores e dojôs</h2>
    <form class="search" data-form="busca" style="margin-bottom:20px"><label>Modalidade<select name="mod">${modOpts(f.mod, true)}</select></label><label>Endereço ou cidade<input name="cidade" value="${esc(f.cidade || "")}"></label><button class="btn red" style="align-self:end">Buscar</button></form>
    <h3>Academias e dojôs</h3><div class="wrap-x"><table><thead><tr><th>Nome</th><th>Modalidades</th><th>Endereço</th><th>Contato</th></tr></thead><tbody>
    ${ac.map((a) => `<tr><td>${esc(a.nome)}</td><td>${esc(mods(a))}</td><td>${esc(a.endereco)}</td><td>${esc(a.informacoes_contato)}</td></tr>`).join("") || '<tr><td colspan="4">Nenhum resultado. Tente outra cidade ou modalidade.</td></tr>'}</tbody></table></div>
    <h3 style="margin-top:28px">Professores e mestres</h3><div class="wrap-x"><table><thead><tr><th>Nome</th><th>Especialização</th><th>Contato</th></tr></thead><tbody>
    ${db.professor_mestre.map((p) => `<tr><td>${esc(one("usuario", "id_usuario", p.id_usuario).nome)}</td><td>${esc(p.especializacao)}</td><td>${esc(p.informacoes_contato)}</td></tr>`).join("")}</tbody></table></div>`;
}
function viewAcoes() {
  return `<div class="sec-head"><h2>Ações sociais</h2>${is("casa") ? '<button class="btn" data-act="projeto">Cadastrar ou editar meu projeto</button>' : ""}</div>
    <div class="grid">${db.projeto_social.map(cardProjeto).join("") || '<p class="empty">Nenhum projeto social cadastrado.</p>'}</div>`;
}
function viewPerfil() {
  if (!user) return precisaLogin();
  const id = user.id_usuario,
    not = db.notificacao.filter((n) => n.id_usuario === id).reverse(),
    ins = db.inscricao.filter((i) => i.id_usuario === id);
  const meus = db.evento_promotor
    .filter((p) => p.id_usuario === id)
    .map((p) => one("evento", "id_evento", p.id_evento));
  return `<h2>${esc(user.nome)}</h2><p class="meta">${PERFIS[user.perfil]} · ${esc(user.email)}</p>
    <section class="sec"><h3>Notificações</h3>${not.map((n) => `<p class="card">${esc(n.mensagem)} <span class="meta">${fmtHora(n.data_envio)}</span></p>`).join("") || '<p class="empty">Sem notificações por enquanto.</p>'}
      ${not.some((n) => !n.status_leitura) ? '<button class="btn sm sec2" data-act="ler">Marcar como lidas</button>' : ""}</section>
    ${is("atleta") ? `<section class="sec"><h3>Minhas inscrições</h3>${ins.map((i) => `<p class="card">${esc(one("evento", "id_evento", i.id_evento).nome)} ${tag(i.status)} <span class="meta">${fmtData(i.data_inscricao)}</span></p>`).join("") || '<p class="empty">Você ainda não se inscreveu em nenhum evento.</p>'}</section>` : ""}
    ${
      is("organizador")
        ? `<section class="sec"><h3>Meus eventos</h3>${
            meus
              .map(
                (
                  e,
                ) => `<div class="card"><strong>${esc(e.nome)}</strong> ${tag(e.status)}<div class="actions">
      ${e.status === "Planejado" ? `<button class="btn sm" data-act="status" data-id="${e.id_evento}" data-s="Aberto">Abrir inscrições</button>` : ""}${e.status === "Aberto" ? `<button class="btn sm sec2" data-act="status" data-id="${e.id_evento}" data-s="Encerrado">Encerrar</button>` : ""}</div></div>`,
              )
              .join("") || '<p class="empty">Você ainda não criou eventos.</p>'
          }</section>`
        : ""
    }`;
}
function viewEntrar() {
  return `<div class="two"><div><h2>Entrar</h2><form class="form" data-form="login"><label>E-mail<input type="email" name="email" required autocomplete="username"></label>
    <label>Senha<input type="password" name="senha" required autocomplete="current-password"></label><button class="btn red">Entrar</button></form>
    <p class="hint" style="margin-top:16px">Contas de teste (senha 123): atleta@, organizador@, professor@, casa@internivel.com</p></div>
    <div><h2>Criar conta</h2><form class="form" data-form="cadastro"><label>Nome<input name="nome" required></label><label>E-mail<input type="email" name="email" required></label>
    <label>Senha<input type="password" name="senha" minlength="3" required></label>
    <label>Perfil<select name="perfil" data-act="perfil-cad">${Object.entries(
      PERFIS,
    )
      .map(([k, v]) => `<option value="${k}">${v}</option>`)
      .join("")}</select></label>
    <div class="form" id="extras">${extras("atleta")}</div><button class="btn">Criar conta</button></form></div></div>`;
}

/* ---------- ações ---------- */
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const { act, id, s } = el.dataset;
  try {
    if (act === "sair") {
      setUser(null);
      location.hash = "#/";
      router();
    }
    if (act === "cancelar") fechar();
    if (act === "inscrever") {
      if (!user) return (location.hash = "#/entrar");
      await api.inscrever(user.id_usuario, +id);
      toast("Inscrição feita. Ela aparece em Minha conta.");
      router();
    }
    if (act === "status") {
      await api.statusEvento(+id, s);
      toast("Evento atualizado.");
      router();
    }
    if (act === "ler") {
      await api.lerNotificacoes(user.id_usuario);
      router();
    }
    if (act === "novo-evento")
      modal(`<h2>Criar evento</h2><form class="form wide" data-form="evento"><label class="full">Nome<input name="nome" required></label>
      <label>Início<input type="datetime-local" name="data_inicio" required></label><label>Fim<input type="datetime-local" name="data_fim" required></label>
      <label class="full">Local<input name="local" required></label><label class="full">Descrição<textarea name="descricao"></textarea></label>${btns("Criar evento")}</form>`);
    if (act === "projeto") {
      const p =
        db.projeto_social.find((x) => x.id_usuario_casa === user.id_usuario) ||
        {};
      modal(
        `<h2>Meu projeto social</h2><form class="form" data-form="projeto"><label>Descrição<textarea name="descricao" required>${esc(p.descricao)}</textarea></label><label>Objetivo<textarea name="objetivo" required>${esc(p.objetivo)}</textarea></label>${btns("Salvar")}</form>`,
      );
    }
  } catch (err) {
    fail(err);
  }
});
document.addEventListener("change", (e) => {
  if (e.target.dataset.act === "perfil-cad")
    $("#extras").innerHTML = extras(e.target.value);
});
document.addEventListener("submit", async (e) => {
  const f = e.target,
    tipo = f.dataset.form;
  if (!tipo) return;
  e.preventDefault();
  const d = form(f);
  try {
    if (tipo === "busca") {
      sessionStorage.setItem("busca", JSON.stringify(d));
      location.hash = "#/locais";
      router();
    }
    if (tipo === "login") {
      const u = await api.login(d.email, d.senha);
      if (!u)
        throw Error("E-mail ou senha incorretos. Confira e tente de novo.");
      setUser(u);
      location.hash = "#/";
      router();
      toast(`Olá, ${u.nome}.`);
    }
    if (tipo === "cadastro") {
      const u = await api.cadastrar({ ...d, email: d.email.toLowerCase() });
      setUser(u);
      location.hash = "#/";
      router();
      toast("Conta criada.");
    }
    if (tipo === "evento") {
      await api.criarEvento(d, user);
      fechar();
      toast("Evento criado. Abra as inscrições em Minha conta.");
      router();
    }
    if (tipo === "projeto") {
      await api.salvarProjeto(d, user);
      fechar();
      toast("Projeto salvo.");
      router();
    }
  } catch (err) {
    fail(err);
  }
});
$("#modal").addEventListener("click", (e) => {
  if (e.target.id === "modal") fechar();
});
router();
