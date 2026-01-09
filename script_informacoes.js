/* ===== SAVE THE DATE ===== */
function closeOverlay() {
  const overlay = document.getElementById("overlay");
  overlay.classList.add("hide");

  setTimeout(() => {
    overlay.style.display = "none";
    document.body.style.overflow = "auto";
  }, 1400); // acompanha a animação
}



/* ===== MODAIS ===== */
function openModal(tipo) {
  const modal = document.getElementById("modal");
  const body = document.getElementById("modal-body");

  if (tipo === "local") {
    body.innerHTML = `
      <h2>📍 Local do Casamento</h2>
       <p>Arujá - SP</p>
       <p> ⚠️ Após a confirmação de presença, enviaremos mais detalhes no convite oficial. <p>
    `;
  }


  if (tipo === "hospedagem") {
    body.innerHTML = `
      <h2>🏨 Hospedagem</h2>
      <p>Sítio localizado em Arujá, com estadia do dia 15/08/2026 (sábado) ao 16/08/2026 (domingo).<p>
      <p> Referente a alimentação de domingo será de responsabilidade de cada convidado.<p>

      <p>⚠️ Após a confirmação de presença, enviaremos mais detalhes no convite oficial.</p>
    `;
  }

  if (tipo === "confirmacao") {
  window.location.href = "principal.html";
}


  modal.style.display = "flex";
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
}
