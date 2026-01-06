let contadorAcompanhantes = 0;

// 🔗 URL DO GOOGLE APPS SCRIPT
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxnGMTYX4RqfVg1Zl1_KN5cywrJzj8N4IuzzVj3B2LFw3zwcTKxNVK93lVoNwzx9sbU/exec";

// 👥 Lista fixa de convidados
const convidados = ["JOÃO", "PAULO", "MATHEUS", "LUCAS","MARIO"];

// 📦 Confirmados (simulação front-end)
let confirmados = JSON.parse(localStorage.getItem("confirmados")) || [];

// 🔄 Convidados disponíveis
let convidadosDisponiveis = convidados.filter(n => !confirmados.includes(n));

// 🎯 Select principal
const selectNome = document.getElementById("nome");

function carregarSelectPrincipal() {
    selectNome.innerHTML = `<option value="">-- Selecione --</option>`;
    convidadosDisponiveis.forEach(nome => {
        selectNome.innerHTML += `<option value="${nome}">${nome}</option>`;
    });
}

carregarSelectPrincipal();

// ✅ Valida presença
function validarPresencaAntes() {
    const presenca = document.getElementById("presenca").value;
    if (presenca !== "Confirmo, irei comparecer") {
        alert("Confirme presença para adicionar acompanhantes.");
        return;
    }
    adicionarAcompanhante();
}

// ➕ Adiciona acompanhante com SELECT
function adicionarAcompanhante() {
    const container = document.querySelector(".acompanhantes-form");
    container.style.display = "block";

    contadorAcompanhantes++;

    const div = document.createElement("div");
    div.classList.add("acompanhante-item");

    let options = convidadosDisponiveis
        .filter(n => n !== selectNome.value)
        .map(n => `<option value="${n}">${n}</option>`)
        .join("");

    div.innerHTML = `
        <p><strong>Acompanhante ${contadorAcompanhantes}</strong></p>

        <select required class="select-acompanhante">
            <option value="">-- Selecione --</option>
            ${options}
        </select>

        <select required>
            <option value="">Confirma presença?</option>
            <option value="Confirmo, irei comparecer">Confirmo</option>
            <option value="Não irei comparecer">Não confirmo</option>
        </select>

        <button type="button" onclick="removerAcompanhante(this)">
            ❌ Remover
        </button>
        <hr>
    `;

    container.appendChild(div);

    atualizarSelects();
}

// 🔄 Atualiza selects removendo nomes já usados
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

// ❌ Remove acompanhante
function removerAcompanhante(btn) {
    btn.parentElement.remove();
    atualizarSelects();
}

// 📤 ENVIO
document.getElementById("rsvpForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const nomePrincipal = selectNome.value;

    confirmados.push(nomePrincipal);
    localStorage.setItem("confirmados", JSON.stringify(confirmados));

    const formData = new FormData();
    formData.append("nome", nomePrincipal);
    formData.append("presenca", document.getElementById("presenca").value);

    document.querySelectorAll(".acompanhante-item").forEach((item, index) => {
        const selects = item.querySelectorAll("select");
        formData.append(`acompanhante_${index}_nome`, selects[0].value);
        formData.append(`acompanhante_${index}_presenca`, selects[1].value);
        confirmados.push(selects[0].value);
    });

    localStorage.setItem("confirmados", JSON.stringify(confirmados));

    fetch(SCRIPT_URL, { method: "POST", body: formData });

    alert("Presença confirmada com sucesso!");
    window.location.href = "confirmado.html";
});

// ⏳ PRAZO EM TEMPO REAL
const RSVP_DEADLINE = new Date("2026-02-15T23:59:59");

document.getElementById("deadlineDate").textContent =
    RSVP_DEADLINE.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });

function atualizarContagem() {
    const agora = new Date();
    const diff = RSVP_DEADLINE - agora;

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


function resetarConfirmacoes() {
    if (!confirm("Tem certeza que deseja reabrir todas as confirmações?")) return;

    localStorage.removeItem("confirmados");
    location.reload();
}
