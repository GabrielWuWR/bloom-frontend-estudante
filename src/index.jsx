import { restaurarSessao } from "./js/integracao/api.js";
import { useEffect, useState } from "react";
import { obterUsuarioLogado } from "./js/Rotas_LOGIN/rotas_LOGIN.js";
import Conquistas from "./pages/GERAIS/Conquistas.jsx";
import Notificacoes from "./pages/GERAIS/Notificacoes.jsx";
import Configuracoes from "./pages/GERAIS/Configuracoes.jsx";
import { createRoot } from "react-dom/client";
import WidgetsAcessibilidade from "./components/Gerais/Acessibilidade/WidgetsAcessibilidade.jsx";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./css/global.css";
import MainLayout from "./components/Gerais/Layouts/MainLayout.jsx";
import Home from "./pages/HOME/Home.jsx";
import RegistroDiario from "./pages/ESTUDAR/REGISTRO_DIARIO/Registro_Diario.jsx";
import VerRegistroDiario from "./pages/ESTUDAR/VER_REGISTROS/Ver_Registros.jsx";
import Autenticar from "./pages/AUTENTICACAO/Autenticacao.jsx";
import Organizar from "./pages/ESTUDAR/Organizar.jsx";
import Pomodoro from "./pages/ORGANIZAR/POMODORO/Pomodoro.jsx";
import Instiuicao from "./pages/INSTITUICAO/PaginaInstituicao.jsx";
import PaginaAdicionarCodigo from "./pages/INSTITUICAO/ADICIONAR_CODIGO/PaginaAdicionarCodigo.jsx";
import Pagina_SobreInstituicao from "./pages/INSTITUICAO/SOBREINSTITUICAO/PaginaSobreInstituicao.jsx";
import Pagina_Pontos_de_Apoio from "./pages/INSTITUICAO/PONTOS_APOIO/PaginaPontosApoio.jsx";
import Anotacoes from "./pages/ESTUDAR/ANOTACOES/Anotacoes.jsx";
import Chatbot from "./pages/HOME/CHATBOT/Chatbot.jsx";
import Estudar from "./pages/ORGANIZAR/Estudar.jsx";
import Modo_FOCO from "./pages/ORGANIZAR/Modo_FOCO/Modo_FOCO.jsx";
import Musicas from "./pages/ORGANIZAR/MUSICAS/Musicas.jsx";
import Calendario from "./pages/ORGANIZAR/Calendario/Calendario.jsx";
import Exercicios from "./pages/EXERCICIOS/Exercicios.jsx";
import Pagina_Minhas_Aulas from "./pages/INSTITUICAO/MINHAS_AULAS/PaginaMinhasAulas.jsx";
import Avaliar_Aula from "./pages/INSTITUICAO/MINHAS_AULAS/AVALIAR_AULA/AVALIAR_AULA.jsx";
import Denuncia from "./pages/INSTITUICAO/Denuncia/Denuncia.jsx";
import AcompanharDenuncia from "./pages/INSTITUICAO/Denuncia/ACOMPANHAR_DENUNCIA/AcompanharDenuncia.jsx";
import Noticias from "./pages/INSTITUICAO/Noticias/Noticias.jsx";
import DetalhesNoticia from "./pages/INSTITUICAO/Noticias/DetalhesNoticia/DetalhesNoticia.jsx";
import Desacelera from "./pages/EXERCICIOS/Desacelera/Desacelera.jsx";
import DurmaBem from "./pages/EXERCICIOS/DurmaBem/DurmaBem.jsx";
import NaoEsquenta from "./pages/EXERCICIOS/NaoEsquenta/NaoEsquenta.jsx";
import Radiante from "./pages/EXERCICIOS/Radiante/Radiante.jsx";
import AquiEAgora from "./pages/EXERCICIOS/AquiEAgora/AquiEAgora.jsx";
import FuiLaEFiz from "./pages/EXERCICIOS/FuiLaEFiz/FuiLaEFiz.jsx";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID;

window.fbAsyncInit = function () {
  window.FB.init({
    appId: facebookAppId,
    cookie: true,
    xfbml: true,
    version: "v18.0",
  });
};

(function (d, s, id) {
  var js,
    fjs = d.getElementsByTagName(s)[0];
  if (d.getElementById(id)) {
    return;
  }
  js = d.createElement(s);
  js.id = id;
  js.src = "https://connect.facebook.net/pt_BR/sdk.js";
  fjs.parentNode.insertBefore(js, fjs);
})(document, "script", "facebook-jssdk");

await restaurarSessao();
function useSessao() {
  const [usuario, setUsuario] = useState(obterUsuarioLogado);
  useEffect(() => {
    const f = () => setUsuario(obterUsuarioLogado());
    window.addEventListener("bloom:sessao", f);
    return () => window.removeEventListener("bloom:sessao", f);
  }, []);
  return usuario;
}

const RotaProtegida = () => {
  const logado = useSessao();
  return logado ? <Outlet /> : <Navigate to="/login" replace />;
};

const RotaInicial = () => {
  const logado = useSessao();
  return logado ? (
    <Navigate to="/home" replace />
  ) : (
    <Navigate to="/login" replace />
  );
};

const RotaLogin = () => {
  const logado = useSessao();
  return logado ? <Navigate to="/home" replace /> : <Autenticar />;
};

createRoot(document.getElementById("root")).render(
  <GoogleOAuthProvider clientId={googleClientId}>
    <BrowserRouter>
      <WidgetsAcessibilidade />
      <Routes>
        <Route path="/" element={<RotaInicial />} />

        <Route element={<RotaProtegida />}>
          <Route element={<MainLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/home/chatbot" element={<Chatbot />} />
            <Route path="/estudar" element={<Estudar />} />
            <Route path="/estudar/pomodoro" element={<Pomodoro />} />
            <Route path="/estudar/modoFoco" element={<Modo_FOCO />} />
            <Route path="/estudar/musicas" element={<Musicas />} />
            <Route path="/estudar/calendario" element={<Calendario />} />
            <Route path="/organizar" element={<Organizar />} />
            <Route
              path="/organizar/registroDiario"
              element={<RegistroDiario />}
            />
            <Route
              path="/organizar/verRegistrosDiario"
              element={<VerRegistroDiario />}
            />
            <Route path="/organizar/anotacoes" element={<Anotacoes />} />
            <Route path="/exercicios" element={<Exercicios />} />
            <Route path="/exercicios/desacelera" element={<Desacelera />} />
            <Route path="/exercicios/durmaBem" element={<DurmaBem />} />
            <Route path="/exercicios/naoEsquenta" element={<NaoEsquenta />} />
            <Route path="/exercicios/radiante" element={<Radiante />} />
            <Route path="/exercicios/aquiEAgora" element={<AquiEAgora />} />
            <Route path="/exercicios/fuiLaEFiz" element={<FuiLaEFiz />} />
            <Route path="/instituicao" element={<Instiuicao />} />
            <Route path="/conquistas" element={<h1>Nada por aqui</h1>} />
            <Route path="/notificacoes" element={<h1>Nada por aqui</h1>} />
            <Route
              path="/instituicao/inserirCodigo"
              element={<PaginaAdicionarCodigo />}
            />
            <Route
              path="/instituicao/instituicaoSobre"
              element={<Pagina_SobreInstituicao />}
            />
            <Route
              path="/instituicao/avaliarAulas"
              element={<Pagina_Minhas_Aulas />}
            />
            <Route
              path="/instituicao/avaliacaoAula"
              element={<Avaliar_Aula />}
            />
            <Route
              path="/instituicao/pontosApoio"
              element={<Pagina_Pontos_de_Apoio />}
            />
            <Route path="/instituicao/denuncia" element={<Denuncia />} />
            <Route
              path="/instituicao/acompanhar-denuncia"
              element={<AcompanharDenuncia />}
            />
            <Route path="/instituicao/noticias" element={<Noticias />} />
            <Route
              path="/instituicao/noticias/detalhesNoticia/:id"
              element={<DetalhesNoticia />}
            />
            <Route path="/configuracoes" element={<h1>Nada por aqui</h1>} />
          </Route>
        </Route>

        <Route path="/login" element={<RotaLogin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </GoogleOAuthProvider>,
);
