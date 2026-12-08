/* FeedSmart – protótipo de aplicativo (HTML + CSS + JS puro). Dados ficam no localStorage. */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = n => n.toFixed(1).replace(".", ",");
const stars = n => "★".repeat(n) + "☆".repeat(5 - n);
const CATS = ["Atendimento", "Qualidade do serviço", "Preço", "Suporte técnico", "Experiência geral"];
const HINT = ["", "Muito ruim", "Ruim", "Regular", "Bom", "Excelente"];
const LOGO = '<svg viewBox="0 0 24 24" fill="none"><path d="M4 5.5h13a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-4.5 3v-3H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" fill="#fff"/><path d="M8 2.5h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-1v-7a2 2 0 0 0-2-2H8v-3Z" fill="#cfe4ff"/></svg>';
const SEED = [
["Juliana M.",5,"Atendimento excelente! Resolveram minha solicitação muito rápido.","Atendimento","Virtex"],
["Carlos R.",4,"O serviço funciona muito bem. Só achei o processo inicial um pouco confuso.","Experiência geral","Virtex"],
["Mariana S.",2,"Tive dificuldade para conseguir suporte e demoraram a responder.","Suporte técnico","Virtex"],
["Pedro A.",5,"Ótima qualidade e equipe muito atenciosa. Recomendo!","Qualidade do serviço","Virtex"],
["Ana Clara",3,"A experiência foi razoável. O preço poderia ser mais acessível.","Preço","Virtex"],
["Rafael T.",4,"Bom atendimento e serviço estável. Gostei bastante.","Atendimento","Virtex"],
["Beatriz L.",1,"Minha solicitação não foi resolvida. Fiquei bastante insatisfeita.","Suporte técnico","Virtex"],
["Lucas F.",5,"Tudo perfeito, rápido e fácil de utilizar!","Experiência geral","Virtex"],
["Fernanda C.",4,"Equipe prestativa e boa qualidade no serviço.","Qualidade do serviço","Virtex"],
["Mateus G.",3,"Atendeu ao que eu precisava, mas ainda pode melhorar.","Experiência geral","Virtex"],
["Sofia P.",5,"Excelente experiência do começo ao fim.","Atendimento","Virtex"],
["Bruno V.",2,"O atendimento demorou e não tive retorno claro.","Atendimento","Virtex"],
["João L.",5,"Ótimo serviço. Nada a reclamar.","Atendimento","Lilian ateliê"],
["Luana G.",4,"Ótimo atendimento, porém a informação não foi clara.","Atendimento","Lilian ateliê"],
["Anônimo",4,"Ótimo custo benefício. Demora no atendimento.","Preço","Nectar"],
["Camila R.",5,"Açaí perfeito e entrega rápida!","Qualidade do serviço","Açaí no grau"]];
const seedFb = () => SEED.map((a, i) => ({n:a[0], r:a[1], t:a[2], c:a[3], co:a[4], ts:Date.now() - i * 7.2e6, m:""}));
const fresh = () => ({user:"", role:"", myco:"", companies:["Virtex","Lilian ateliê","Nectar","Açaí no grau"], fb:seedFb(), pts:0, mine:[]});
let S; try { S = JSON.parse(localStorage.getItem("feedsmart-app")) || fresh(); } catch (e) { S = fresh(); }
const save = () => { try { localStorage.setItem("feedsmart-app", JSON.stringify(S)); } catch (e) {} };
let ui = {tab:"home", screen:"", co:"", rate:0, cat:CATS[0], mood:"", anon:false, q:"", authRole:"c", fr:"all", sq:"", done:null,
  chat:[{b:1, t:"Olá! Sou o chatbot do FeedSmart. Pergunte sobre pontos, anonimato, painel da empresa ou IA."}]};

const BD = [["Primeiro feedback","Envie 1 avaliação",m=>m.length>=1],["Colaborador","Envie 3 avaliações",m=>m.length>=3],
  ["Detalhista","Comentário com 80+ caracteres",m=>m.some(x=>x.len>=80)],["Explorador","Avalie 2 empresas",m=>new Set(m.map(x=>x.co)).size>=2]];
const BOT = [[/ponto|badge|n[ií]vel/,"Você ganha 10 pontos por avaliação e +5 se o comentário tiver 80 caracteres ou mais. Veja seus badges no Perfil."],
  [/an[oô]nim/,"Ative “Enviar de forma anônima” ao avaliar: seu nome não aparece para a empresa nem para outros clientes."],
  [/empresa|painel/,"A empresa vê notas, gráfico de avaliações, sentimento, tags por categoria e todos os comentários."],
  [/\bia\b|intelig/,"No produto final, a IA vai categorizar os feedbacks e antecipar tendências. Nesta demonstração o sentimento vem da nota."],
  [/oi|ol[aá]|ajuda|como/,"Escolha uma empresa no Início, dê sua nota e conte como foi. A empresa transforma isso em melhorias."]];

const list = co => S.fb.filter(x => x.co === co);
const avg = co => { const l = list(co); return l.length ? l.reduce((a, b) => a + b.r, 0) / l.length : 0; };
const ago = ts => { const m = Math.max(0, (Date.now() - ts) / 6e4); return m < 2 ? "agora" : m < 60 ? "há " + Math.round(m) + " min" : m < 1440 ? "há " + Math.round(m / 60) + " h" : "há " + Math.round(m / 1440) + " d"; };
const sentOf = r => r >= 4 ? ["Positivo", "g"] : r <= 2 ? ["Negativo", "r"] : ["Neutro", "y"];
const toast = t => { const e = $("#toast"); e.textContent = t; e.hidden = false; setTimeout(() => e.hidden = true, 2400); };
const fbItem = (x, showCo) => `<div class="fb"><span class="st">${stars(x.r)}</span> ${x.m || ""}<div>${esc(x.t)}</div><small>${esc(x.n)} · ${esc(x.c)}${showCo ? " · " + esc(x.co) : ""} · ${ago(x.ts)}</small></div>`;

function authView() {
  const c = ui.authRole === "c";
  return `<div class="auth"><div class="logo" style="margin:0 auto">${LOGO}</div><h1>FeedSmart</h1>
  <p class="mut">Feedbacks que geram ações, transformam negócios.</p>
  <div class="seg"><button data-a="role" data-v="c" class="${c ? "on" : ""}">Sou cliente</button><button data-a="role" data-v="e" class="${c ? "" : "on"}">Sou empresa</button></div>
  <div class="card">${c ? `<label for="nm">Seu nome</label><input class="in" id="nm" maxlength="30" placeholder="Como podemos te chamar?">
    <label for="mail">E-mail</label><input class="in" id="mail" type="email" placeholder="voce@email.com">
    <button class="btn p" data-a="login">Entrar</button><button class="btn" data-a="guest">Continuar como visitante</button>`
  : `<label for="cn">Nome da empresa</label><input class="in" id="cn" maxlength="40" placeholder="Ex.: Minha Loja">
    <label for="cj">CNPJ</label><input class="in" id="cj" inputmode="numeric" placeholder="00.000.000/0000-00">
    <button class="btn p" data-a="reg">Cadastrar empresa</button><button class="btn" data-a="demo">Ver painel de exemplo (Virtex)</button>`}</div>
  <p class="note">Protótipo demonstrativo · Projeto Integrador · IFPI Campus Picos</p></div>`;
}
const coList = () => { const q = ui.q.toLowerCase(); return S.companies.filter(c => c.toLowerCase().includes(q)).map(c => `<button class="row" data-a="co" data-v="${esc(c)}"><div class="av">${esc(c[0])}</div><div class="grow"><b>${esc(c)}</b><small>${list(c).length} avaliações</small></div><span class="rt">★ ${list(c).length ? fmt(avg(c)) : "–"}</span></button>`).join("") || '<p class="mut">Nenhuma empresa encontrada.</p>'; };
const homeView = () => `<div class="hd"><div><small>Olá,</small><h2>${esc(S.user)}</h2></div><div class="chip">★ ${S.pts} pts</div></div>
  <input class="in" id="q" placeholder="Pesquisar empresas..." value="${esc(ui.q)}"><h3 style="margin-top:18px">Selecione uma empresa para avaliar</h3><div id="colist">${coList()}</div>`;
const coView = () => { const l = list(ui.co); return `<button class="back" data-a="back">← Voltar</button><div class="card"><div class="av" style="width:54px;height:54px;font-size:22px">${esc(ui.co[0])}</div>
  <h2 style="margin-top:10px">${esc(ui.co)}</h2><p class="mut"><span class="rt">★ ${l.length ? fmt(avg(ui.co)) : "–"}</span> · ${l.length} avaliações</p><button class="btn p" data-a="rate">Avaliar esta empresa</button></div>
  <h3>O que outros estão dizendo</h3>${l.slice(0, 6).map(x => fbItem(x)).join("") || '<p class="mut">Seja o primeiro a avaliar!</p>'}`; };
const rateView = () => `<button class="back" data-a="back">← Cancelar</button><h2>Avalie ${esc(ui.co)}</h2>
  <label>Avaliação geral</label><div class="stars">${[1,2,3,4,5].map(i => `<button data-a="star" data-v="${i}" aria-label="${i} estrelas">★</button>`).join("")}</div><small id="hint"> </small>
  <label>Categoria</label><div class="chips">${CATS.map((c, i) => `<button data-a="cat" data-v="${i}" class="${i === 0 ? "s" : ""}">${c}</button>`).join("")}</div>
  <label for="cm">Conte mais sobre sua experiência</label><textarea class="in" id="cm" maxlength="400" placeholder="O que você gostou? O que poderia melhorar?"></textarea>
  <label>Como você se sente com o serviço?</label><div class="moods">${["😊","😐","😠","🥰","😞","🤔"].map(m => `<button data-a="mood" data-v="${m}" aria-label="humor ${m}">${m}</button>`).join("")}</div>
  <label class="tg"><input type="checkbox" id="an"> Enviar de forma anônima</label><button class="btn p" data-a="send">Enviar feedback →</button>`;
const doneView = () => `<div class="big"><div class="logo">${LOGO}</div><h2>Obrigado pelo feedback!</h2><p class="mut">Sua avaliação já aparece no painel da empresa.</p>
  <div class="chip" style="display:inline-block;margin:10px 0">+${ui.done.pts} pontos</div>${ui.done.nb.map(b => `<p>🏅 Novo badge: <b>${b}</b></p>`).join("")}
  <button class="btn p" data-a="tab" data-v="feed">Ver comunidade</button><button class="btn" data-a="back">Voltar ao início</button></div>`;
const feedView = () => `<h2>Feedbacks da comunidade</h2><p class="mut">Avaliações recentes de todas as empresas.</p>${[...S.fb].sort((a, b) => b.ts - a.ts).slice(0, 30).map(x => fbItem(x, 1)).join("")}`;
const chatView = () => `<h2>Chatbot FeedSmart</h2><p class="mut">Tire suas dúvidas sobre o aplicativo.</p><div class="card"><div class="chat" id="chat">${ui.chat.map(m => `<div class="bub ${m.b ? "" : "u"}">${esc(m.t)}</div>`).join("")}</div>
  <div class="chips" style="margin-bottom:10px">${["Como ganho pontos?","Posso ser anônimo?","O que a empresa vê?"].map(q => `<button data-a="qk" data-v="${q}">${q}</button>`).join("")}</div>
  <input class="in" id="ci" placeholder="Digite sua pergunta..."><button class="btn p" data-a="ask">Enviar</button></div><p class="note">Chatbot de demonstração com respostas pré-definidas, sem IA real.</p>`;
const meView = () => { const lv = Math.floor(S.pts / 30) + 1, pr = (S.pts % 30) / 30 * 100; return `<div class="hd"><div><small>Perfil</small><h2>${esc(S.user)}</h2></div><div class="av">${esc(S.user[0].toUpperCase())}</div></div>
  <div class="card"><h3>Nível ${lv}</h3><div class="bar"><i style="width:${pr}%"></i></div><small>${S.pts} pontos · faltam ${30 - S.pts % 30} para o próximo nível</small></div>
  <h3>Badges</h3><div class="grid2" style="margin-top:8px">${BD.map(b => `<div class="badge ${b[2](S.mine) ? "on" : ""}"><b>${b[2](S.mine) ? "🏅" : "○"} ${b[0]}</b><br><small>${b[1]}</small></div>`).join("")}</div>
  <p class="mut" style="margin-top:14px">Você enviou ${S.mine.length} feedback(s).</p><button class="btn" data-a="logout">Sair</button><button class="btn" data-a="reset">Restaurar demonstração</button>`; };
function clientView() {
  const b = ui.screen === "co" ? coView() : ui.screen === "rate" ? rateView() : ui.screen === "done" ? doneView() : {home:homeView, feed:feedView, chat:chatView, me:meView}[ui.tab]();
  const nav = ui.screen ? "" : `<nav class="nav">${[["home","⌂","Início"],["feed","☰","Feedbacks"],["chat","💬","Chat"],["me","☺","Perfil"]].map(x => `<button data-a="tab" data-v="${x[0]}" class="${ui.tab === x[0] ? "on" : ""}"><span>${x[1]}</span>${x[2]}</button>`).join("")}</nav>`;
  return `<div class="scr">${b}</div>${nav}`;
}
function dashRows(co) {
  const q = ui.sq.toLowerCase(), f = ui.fr;
  return list(co).filter(x => (x.t + x.n + x.c).toLowerCase().includes(q) && (f === "all" || (f === "p" && x.r >= 4) || (f === "n" && x.r === 3) || (f === "x" && x.r <= 2)))
    .map(x => { const s = sentOf(x.r); return `<tr><td><b>${esc(x.n)}</b><br><small>${ago(x.ts)}</small></td><td><span class="st">${stars(x.r)}</span></td><td>${x.m || ""} ${esc(x.t)}</td><td><span class="pill">${esc(x.c)}</span></td><td><span class="pill ${s[1]}">${s[0]}</span></td></tr>`; }).join("") || '<tr><td colspan="5" class="mut">Nenhum feedback encontrado.</td></tr>';
}
function dashView() {
  const co = S.myco, l = list(co), n = l.length, p = l.filter(x => x.r >= 4).length, ng = l.filter(x => x.r <= 2).length;
  const a = n ? Math.round(p / n * 100) : 0, b = n ? Math.round(ng / n * 100) : 0, cn = [1,2,3,4,5].map(i => l.filter(x => x.r === i).length), mx = Math.max(1, ...cn);
  const cats = {}; l.forEach(x => (cats[x.c] = cats[x.c] || []).push(x.r));
  const arr = Object.entries(cats).map(([k, v]) => [k, v.length, v.reduce((s, y) => s + y, 0) / v.length]).sort((x, y) => x[2] - y[2]);
  const ins = arr.length ? `Prioridade: <b>${esc(arr[0][0])}</b> (média ${fmt(arr[0][2])}). Ponto forte: <b>${esc(arr[arr.length - 1][0])}</b> (média ${fmt(arr[arr.length - 1][2])}).` : "Ainda sem avaliações. Peça para clientes avaliarem sua empresa!";
  return `<div class="top"><div class="brand"><div class="logo">${LOGO}</div>FeedSmart</div><div><small>${esc(co)}</small> <button class="btn sm" data-a="logout">Sair</button></div></div>
  <div class="scr"><h1>Painel de feedbacks</h1><p class="mut">Transforme a opinião dos clientes em ações de melhoria.</p>
  <div class="kpis" style="margin-top:16px"><div class="card"><small>Feedbacks</small><b>${n}</b></div><div class="card"><small>Nota média</small><b>${n ? fmt(avg(co)) : "–"}/5</b></div>
  <div class="card"><small>Recomendações (4-5★)</small><b style="color:var(--ok)">${p}</b></div><div class="card"><small>Atenção (1-2★)</small><b style="color:var(--bad)">${ng}</b></div></div>
  <div class="two"><div class="card"><h3>Avaliações recebidas</h3><div class="bars">${cn.map((v, i) => `<div class="bc">${v}<div style="height:${Math.max(3, v / mx * 78)}%"></div>${i + 1}★</div>`).join("")}</div></div>
  <div class="card"><h3>Gráfico de sentimento</h3><div class="sent"><div class="donut" style="background:${n ? `conic-gradient(#34D399 0 ${a}%,#F87171 ${a}% ${a + b}%,#FBBF24 ${a + b}% 100%)` : "#22304A"}"></div>
  <div class="leg"><div><span>🟢 Positivo</span><b>${a}%</b></div><div><span>🔴 Negativo</span><b>${b}%</b></div><div><span>🟡 Neutro</span><b>${n ? 100 - a - b : 0}%</b></div></div></div></div></div>
  <div class="card"><h3>Tags e insight</h3><div style="margin:8px 0">${arr.map(t => `<span class="pill ${t[2] >= 4 ? "g" : t[2] <= 2.5 ? "r" : "y"}">#${esc(t[0])} · ${t[1]}</span>`).join("") || "—"}</div><p style="margin:0">${ins}</p></div>
  <div class="card"><h3>Feedbacks recentes</h3><div class="flt"><input class="in" id="sq" placeholder="Buscar comentário..." value="${esc(ui.sq)}"><select class="in" id="fr" style="max-width:190px"><option value="all">Todas as notas</option><option value="p">4–5 estrelas</option><option value="n">3 estrelas</option><option value="x">1–2 estrelas</option></select></div>
  <div class="tw"><table><thead><tr><th>CLIENTE</th><th>NOTA</th><th>COMENTÁRIO</th><th>CATEGORIA</th><th>SENTIMENTO</th></tr></thead><tbody id="rows">${dashRows(co)}</tbody></table></div></div>
  <p class="note">Sentimento calculado pela nota (demonstração, sem IA). <a href="#" data-a="reset" style="color:var(--blue2)">Restaurar demonstração</a></p></div>`;
}
function render() {
  const a = $("#app"); a.className = "shell" + (S.role === "e" ? " wide" : "");
  a.innerHTML = !S.role ? authView() : S.role === "e" ? dashView() : clientView();
  const f = $("#fr"); if (f) f.value = ui.fr;
  const c = $("#chat"); if (c) c.scrollTop = 1e9;
  scrollTo(0, 0);
}
const ACT = {
  role: v => { ui.authRole = v; render(); },
  login: () => { S.user = $("#nm").value.trim() || "Visitante"; S.role = "c"; ui.tab = "home"; save(); render(); },
  guest: () => { S.user = "Visitante"; S.role = "c"; ui.tab = "home"; save(); render(); },
  reg: () => { const n = $("#cn").value.trim(); if (!n) return toast("Informe o nome da empresa."); if (!S.companies.includes(n)) S.companies.push(n); S.myco = n; S.role = "e"; save(); render(); },
  demo: () => { S.myco = "Virtex"; S.role = "e"; save(); render(); },
  logout: () => { S.role = ""; S.user = ""; ui.screen = ""; save(); render(); },
  tab: v => { ui.tab = v; ui.screen = ""; render(); },
  co: v => { ui.co = v; ui.screen = "co"; render(); },
  back: () => { ui.screen = ui.screen === "rate" ? "co" : ""; if (ui.screen === "" ) ui.tab = "home"; render(); },
  rate: () => { ui.rate = 0; ui.cat = CATS[0]; ui.mood = ""; ui.screen = "rate"; render(); },
  star: v => { ui.rate = +v; document.querySelectorAll("[data-a=star]").forEach(b => b.classList.toggle("s", +b.dataset.v <= ui.rate)); $("#hint").textContent = HINT[ui.rate]; },
  cat: v => { ui.cat = CATS[+v]; document.querySelectorAll("[data-a=cat]").forEach(b => b.classList.toggle("s", b.dataset.v === v)); },
  mood: v => { ui.mood = v; document.querySelectorAll("[data-a=mood]").forEach(b => b.classList.toggle("s", b.dataset.v === v)); },
  send: () => {
    const t = $("#cm").value.trim(); if (!ui.rate) return toast("Selecione uma nota."); if (!t) return toast("Escreva um comentário.");
    const before = BD.filter(b => b[2](S.mine)).length;
    S.fb.unshift({n: $("#an").checked ? "Anônimo" : S.user, r: ui.rate, t, c: ui.cat, co: ui.co, ts: Date.now(), m: ui.mood});
    S.mine.push({co: ui.co, len: t.length}); const pts = 10 + (t.length >= 80 ? 5 : 0); S.pts += pts; save();
    ui.done = {pts, nb: BD.filter(b => b[2](S.mine)).map(b => b[0]).slice(before)}; ui.screen = "done"; render();
  },
  ask: () => { const v = $("#ci").value.trim(); if (v) say(v); },
  qk: v => say(v),
  reset: () => { const u = S.user, r = S.role, m = S.myco; S = fresh(); S.user = u; S.role = r; S.myco = m; save(); render(); toast("Demonstração restaurada."); }
};
function say(v) {
  ui.chat.push({b: 0, t: v}); const r = BOT.find(x => x[0].test(v.toLowerCase()));
  ui.chat.push({b: 1, t: r ? r[1] : "Ainda não sei responder isso. Pergunte sobre pontos, anonimato, painel da empresa ou IA."}); render();
}
document.addEventListener("click", e => { const a = e.target.closest("[data-a]"); if (a && ACT[a.dataset.a]) { e.preventDefault(); ACT[a.dataset.a](a.dataset.v); } });
document.addEventListener("input", e => {
  if (e.target.id === "q") { ui.q = e.target.value; $("#colist").innerHTML = coList(); }
  if (e.target.id === "sq") { ui.sq = e.target.value; $("#rows").innerHTML = dashRows(S.myco); }
});
document.addEventListener("change", e => { if (e.target.id === "fr") { ui.fr = e.target.value; $("#rows").innerHTML = dashRows(S.myco); } });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "ci") ACT.ask(); });
render();
