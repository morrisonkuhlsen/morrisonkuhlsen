/* Cálculo do zero: o teste de base e o roteiro com as lições marcadas.
 *
 * Teste: cada pergunta (.quiz-q) diz a alternativa certa (data-certa) e a
 * lição de Matemática Elementar que ensina aquela conta (data-licao). Quem
 * erra, marca "Não sei" ou deixa em branco recebe o link da lição, na ordem
 * das perguntas, que já é a ordem em que as lições se apoiam.
 *
 * Roteiro: as caixas marcadas ficam em localStorage (mk-calculo-feitas),
 * uma lista de slugs.
 */
(() => {
  // Nome de cada lição de base, como aparece no índice de Matemática Elementar.
  const LICOES = {
    "negativos": "Números Negativos — Regra de Sinais",
    "expressoes": "Expressões — Ordem das Operações",
    "fracoes": "Frações",
    "potencias": "Potências — Regras de Potenciação",
    "equacao-1grau": "Equação do 1º Grau",
    "plano-cartesiano": "Plano Cartesiano",
    "funcao": "O que é uma Função",
    "funcao-1grau": "Função do 1º Grau",
    "produtos-notaveis": "Produtos Notáveis",
    "fracoes-algebricas": "Frações Algébricas",
  };

  // Resposta de cada pergunta: "certa", "errada" ou "nao-sei" (inclui em branco).
  function corrige(certa, marcada) {
    if (!marcada || marcada === "n") return "nao-sei";
    return marcada === certa ? "certa" : "errada";
  }

  // A recomendação depende só de quantas lições faltam.
  function recomenda(faltam) {
    if (faltam === 0) return "Sua base está pronta. Comece pela lição 1, <a href=\"taxa-variacao.html\">Taxa de Variação</a>.";
    if (faltam <= 3) return "Falta pouco. Revise as lições abaixo, na ordem, e depois comece pela lição 1, <a href=\"taxa-variacao.html\">Taxa de Variação</a>. Se preferir, comece o cálculo já e volte a cada uma quando a conta dela aparecer.";
    return "Vale revisar a base antes de começar: as lições abaixo, na ordem. Com essas contas em dia, as lições de cálculo ficam bem mais leves. Depois, refaça o teste.";
  }

  function initDiagnostico(sec) {
    const form = sec.querySelector(".diag-form");
    const out = sec.querySelector(".diag-out");
    const qs = [...form.querySelectorAll(".quiz-q")];

    form.addEventListener("submit", e => {
      e.preventDefault();
      let certas = 0;
      const revisar = [];
      qs.forEach(q => {
        const sel = q.querySelector("input:checked");
        const r = corrige(q.dataset.certa, sel && sel.value);
        q.classList.toggle("is-ok", r === "certa");
        q.classList.toggle("is-bad", r !== "certa");
        q.querySelector(".diag-exp").hidden = false;
        let marca = q.querySelector(".diag-marca");
        if (!marca) {
          marca = document.createElement("p");
          marca.className = "quiz-fb diag-marca";
          q.querySelector(".diag-exp").before(marca);
        }
        marca.className = `quiz-fb diag-marca ${r === "certa" ? "is-ok" : "is-bad"}`;
        marca.innerHTML = r === "certa" ? "<strong>✓ Certo.</strong>"
          : r === "errada" ? "<strong>✗ Ainda não.</strong>"
            : "<strong>Para revisar.</strong>";
        if (r === "certa") certas++;
        else revisar.push(q.dataset.licao);
      });

      const total = qs.length;
      let html = `<div class="tip"><p><strong>Você acertou ${certas} de ${total}.</strong> ${recomenda(revisar.length)}</p>`;
      if (revisar.length) {
        html += "<ol>" + revisar.map(s => `<li><a href="/matematica-basica/${s}.html">${LICOES[s]}</a></li>`).join("") + "</ol>";
      }
      html += "<p>Cada pergunta agora mostra a resolução logo abaixo das alternativas.</p></div>";
      out.innerHTML = html;
      out.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  /* ---------------------------------------------------------------- roteiro */

  const CHAVE = "mk-calculo-feitas";
  const le = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (e) { return []; } };
  const grava = l => { try { localStorage.setItem(CHAVE, JSON.stringify(l)); } catch (e) { /* sem armazenamento: só não guarda */ } };

  function initRoteiro(sec) {
    const caixas = [...sec.querySelectorAll("input[type=checkbox][data-licao]")];
    const status = sec.querySelector(".roteiro-status");
    const feitas = new Set(le());
    caixas.forEach(c => { c.checked = feitas.has(c.dataset.licao); });

    function atualiza() {
      const n = caixas.filter(c => c.checked).length;
      const prox = caixas.find(c => !c.checked);
      if (n === caixas.length) status.innerHTML = `Você marcou as ${n} lições. Parabéns: você percorreu o roteiro inteiro.`;
      else if (n === 0) status.innerHTML = "";
      else {
        const a = prox.parentElement.querySelector("a");
        status.innerHTML = `${n} de ${caixas.length} lições marcadas. Próxima sem marca: <a href="${a.getAttribute("href")}">${a.textContent}</a>.`;
      }
    }
    caixas.forEach(c => c.addEventListener("change", () => {
      grava(caixas.filter(x => x.checked).map(x => x.dataset.licao));
      atualiza();
    }));
    atualiza();
  }

  // Só nos testes (Node): expõe as funções puras.
  if (window.__TESTE__) window.__TESTE__.ca = { LICOES, corrige, recomenda };

  if (typeof document.querySelector !== "function" || !document.querySelector("#diagnostico")) return;
  Licao.renderTex();
  initDiagnostico(document.querySelector("#diagnostico"));
  initRoteiro(document.querySelector("#roteiro"));
})();
