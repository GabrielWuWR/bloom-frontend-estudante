import { useEffect } from "react";

function WidgetsAcessibilidade() {
  useEffect(() => {
    // 1) VLibras oficial (Gov.br)
    if (!document.getElementById("vlibras-script")) {
      const container = document.createElement("div");
      container.setAttribute("vw", "");
      container.className = "enabled";
      container.innerHTML = `
        <div vw-access-button class="active"></div>
        <div vw-plugin-wrapper>
          <div class="vw-plugin-top-wrapper"></div>
        </div>
      `;
      document.body.appendChild(container);

      const scriptVlibras = document.createElement("script");
      scriptVlibras.id = "vlibras-script";
      scriptVlibras.src = "https://vlibras.gov.br/app/vlibras-plugin.js";
      scriptVlibras.async = true;
      scriptVlibras.onload = () => {
        if (window.VLibras?.Widget && !window.__vlibrasInicializado) {
          window.__vlibrasInicializado = true;
          new window.VLibras.Widget({
            rootPath: "https://vlibras.gov.br/app",
            position: "R",
          });
        }
      };
      document.body.appendChild(scriptVlibras);
    }

    // 2) Menu de acessibilidade (Sienna)
    if (!document.getElementById("sienna-accessibility-script")) {
      const scriptSienna = document.createElement("script");
      scriptSienna.id = "sienna-accessibility-script";
      scriptSienna.src =
        "https://cdn.jsdelivr.net/npm/sienna-accessibility@latest/dist/sienna-accessibility.umd.js";
      scriptSienna.defer = true;
      document.body.appendChild(scriptSienna);
    }
  }, []);

  return null;
}

export default WidgetsAcessibilidade;