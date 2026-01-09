/* ===============================
   🔢 CONTADOR DE ACOMPANHANTES
================================ */
let contadorAcompanhantes = 0;

/* ===============================
   🔗 URL GOOGLE APPS SCRIPT
================================ */
const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxoAig3l3iZQ5K0nWhoEmtapiLz76TCfeuWC_pR1AsClz0YivjaC0fjgWmAv0NHAzuzxQ/exec";

/* ===============================
   👥 LISTA FIXA DE CONVIDADOS
================================ */
const convidados = [
  "PERFIL TESTE",
  "GLÓRIA REGINA",
  "VANDERLEI DANTAS",
  "LUCAS EDUARDO",
  "LEONARDO MATHEUS",
  "IVANIR DE JESUS",
  "JOSIAS FELIX",
  "VICTOR FELIX",
  "VINICIUS FELIX",
  "DIRCE APARECIDA",
  "MAURÍCIO TEODORO",
  "JUNIOR TEODORO",
  "CAMILA BRUMATI",
  "JHONY SOARES",
  "JOÃO BRUMATTI",
  "CONCEIÇÃO DE SOUZA",
  "LEISER TEODORO",
  "RODRIGO COUTINHO",
  "LUCCA TEODORO",
];

let convidadosDisponiveis = [];

/* ===============================
   🎯 ELEMENTOS
================================ */
const selectNome = document.getElementById("nome");
const formRSVP = document.getElementById("rsvpForm");

/* ===============================
   🔄 BUSCA BLOQUEADOS (SHEETS)
   🔒 FONTE ÚNICA DE VERDADE
================================ */
fetch(SCRIPT_URL)
  .then(res => res.json())
  .then(bloqueados => {
    convidadosDisponiveis = convidados.filter(
      nome => !bloqueados.includes(nome)
    );
    carregarSelectPrincipal();
  })
  .catch(() => {
    convidadosDisponiveis = convidados;
    carregarSelectPrincipal();
  });

/* ===============================
   📋 SELECT PRINCIPAL
================================ */
function carregarSelectPrincipal() {
  selectNome.innerHTML = `<option value="">-- Selecione --</option>`;
  convidadosDisponiveis.forEach(nome => {
    selectNome.innerHTML += `<option value="${nome}">${nome}</option>`;
  });
}

/* ===============================
   ➕ LIBERA ACOMPANHANTE
================================ */
function validarPresencaAntes() {
  adicionarAcompanhante();
}

/* ===============================
   ➕ ADICIONAR ACOMPANHANTE
   (DESIGN ORIGINAL)
================================ */
function adicionarAcompanhante() {
  const container = document.querySelector(".acompanhantes-form");
  container.style.display = "block";

  contadorAcompanhantes++;

  const div = document.createElement("div");
  div.className = "acompanhante-item";

  div.innerHTML = `
    <p><strong>Acompanhante ${contadorAcompanhantes}</strong></p>

    <select required class="select-acompanhante">
      <option value="">-- Selecione --</option>
    </select>

    <select required>
      <option value="">Confirma presença?</option>
      <option value="Confirmo, irei comparecer">Confirmo</option>
      <option value="Não irei comparecer">Não confirmo</option>
    </select>

    <button type="button" onclick="removerAcompanhante(this)">❌ Remover</button>
    <hr>
  `;

  container.appendChild(div);
  atualizarSelects();
}

/* ===============================
   🔄 ATUALIZA SELECTS
================================ */
function atualizarSelects() {
  const usados = [selectNome.value];

  document.querySelectorAll(".select-acompanhante").forEach(sel => {
    if (sel.value) usados.push(sel.value);
  });

  document.querySelectorAll(".select-acompanhante").forEach(sel => {
    const atual = sel.value;
    sel.innerHTML = `<option value="">-- Selecione --</option>`;

    convidadosDisponiveis
      .filter(n => !usados.includes(n) || n === atual)
      .forEach(n => {
        sel.innerHTML += `<option value="${n}">${n}</option>`;
      });

    sel.value = atual;
  });
}

/* ===============================
   ❌ REMOVER ACOMPANHANTE
================================ */
function removerAcompanhante(btn) {
  btn.parentElement.remove();
  atualizarSelects();
}

/* ===============================
   📤 ENVIO PARA O SHEETS
================================ */
formRSVP.addEventListener("submit", async function (e) {
  e.preventDefault();

  const nome = selectNome.value;
  const presenca = document.getElementById("presenca").value;

  if (!nome || !presenca) {
    alert("Preencha todos os campos obrigatórios.");
    return;
  }

  const params = new URLSearchParams();
  params.append("nome", nome);
  params.append("presenca", presenca);

  document.querySelectorAll(".acompanhante-item").forEach((item, i) => {
    const selects = item.querySelectorAll("select");
    params.append(`acompanhante_${i}_nome`, selects[0].value);
    params.append(`acompanhante_${i}_presenca`, selects[1].value);
  });

  try {
    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: params.toString()
    });

    const text = await response.text();
    if (text !== "OK") throw new Error();

    window.location.href = "confirmado.html";

  } catch (err) {
    console.error(err);
    alert("Erro ao salvar confirmação. Tente novamente.");
  }
});

/* ===============================
   ⏳ PRAZO RSVP
================================ */
const RSVP_DEADLINE = new Date("2026-01-30T23:59:59");

document.getElementById("deadlineDate").textContent =
  RSVP_DEADLINE.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });

function atualizarContagem() {
  const diff = RSVP_DEADLINE - new Date();

  if (diff <= 0) {
    document.getElementById("deadlineTimer").textContent =
      "⛔ O prazo foi encerrado.";
    return;
  }

  const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
  const horas = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutos = Math.floor((diff / (1000 * 60)) % 60);

  document.getElementById("deadlineTimer").textContent =
    `Faltam ${dias} dias, ${horas}h e ${minutos}min`;
}

atualizarContagem();
setInterval(atualizarContagem, 60000);



const form = document.querySelector("form");
const loading = document.getElementById("loadingWrapper");
const botao = document.getElementById("btnConfirmar");

form.addEventListener("submit", function (e) {
  e.preventDefault(); // impede reload
  loading.style.display = "block";
  botao.disabled = true;

  // aqui entra o envio real (Google Sheets)
  setTimeout(() => {
    loading.remove(); // remove e não volta mais
  }, 3000);
});





/* ===============================
   🔓 RESET ADMIN
================================ */
function resetarConfirmacoes() {
  if (!confirm("Tem certeza que deseja reabrir todas as confirmações?")) return;
  localStorage.removeItem("confirmadosLocal");
  location.reload();
}

