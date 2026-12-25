
import { months } from "./months.js";
import { createGalaxy } from "./galaxy.js";

const container = document.getElementById("galaxy-container");

// PANEL DE RECUERDOS
const panel = document.createElement("div");

panel.id = "recuerdo-panel";

panel.innerHTML = `
    <button class="cerrar-panel" id="close-panel">✕</button>
    <div id="contenido-panel"></div>
`;

container.appendChild(panel);

// MOSTRAR MES
function showMonth(month) {
    const contenido = document.getElementById("contenido-panel");

    panel.style.display = "block";

    contenido.innerHTML = `
        <p class="panel-etiqueta">✦ UN RECUERDO NUESTRO ✦</p>

        <h2>MES ${month.number}</h2>

        <h3>${month.name}</h3>

        <p class="descripcion-recuerdo">
            ${month.description}
        </p>
    `;

    panel.classList.remove("panel-visible");

    requestAnimationFrame(() => {
        panel.classList.add("panel-visible");
    });

    // CERRAR
    document.getElementById("close-panel").onclick = () => {
        panel.classList.remove("panel-visible");

        setTimeout(() => {
            panel.style.display = "none";
        }, 250);
    };
}

// INICIAR GALAXIA
createGalaxy(container, months, showMonth);
