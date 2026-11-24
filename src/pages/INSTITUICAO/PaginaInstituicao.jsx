import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Cabecalho from "../../components/Gerais/Cabecalho/Cabecalho";
import "./PaginaInstituicao.css";

import InstituicaoCard, {
  InstituicaoCardSkeleton,
} from "../../components/Instituicao/CardMinhasInstiuicoes/CardMinhasInstiuicoes.jsx";
import InstituicaoEntrar from "../../components/Instituicao/CardEntrarInstituicao/EntrarInstituicao.jsx";
import PesquisarInstituicao from "../../components/Instituicao/CardPesquisarInstituicao/PesquisarInstituicao.jsx";

import IconeInstituicao from "../../img/icones/instituicaoIcone.svg";
import CoracaoIcone from "../../img/icones/iconeCoracao.svg";
import PranchaIcone from "../../img/icones/PranchaIcone.svg";
import AvisoIcone from "../../img/icones/avisoIcone.svg";
import SetaAvancarIcone from "../../img/icones/setaAvancarBrancaIcone.svg";
import Icone from "../../components/Gerais/Icone/Icone.jsx";

import {
  obterMinhasInstituicoes,
  sairDaInstituicao,
} from "../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

const CURVA_SUAVE = [0.22, 1, 0.36, 1];

const RECURSOS_DESTAQUE = [
  { chave: "apoio", label: "Apoio psicológico", icone: CoracaoIcone },
  { chave: "avaliacoes", label: "Aulas e avaliações", icone: PranchaIcone },
  { chave: "denuncias", label: "Canal de denúncias", icone: AvisoIcone },
];

function Instituicao() {
  const navigate = useNavigate();
  const [minhasInstituicoes, setMinhasInstituicoes] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const carregarInstituicoes = useCallback(async () => {
    const dados = await obterMinhasInstituicoes();
    setMinhasInstituicoes(Array.isArray(dados) ? dados : []);
    setCarregando(false);
  }, []);

  useEffect(() => {
    carregarInstituicoes();

    const aoAtualizar = (evento) => {
      if (Array.isArray(evento?.detail)) {
        setMinhasInstituicoes(evento.detail);
      } else {
        carregarInstituicoes();
      }
    };

    window.addEventListener("instituicoesAtualizadas", aoAtualizar);
    return () =>
      window.removeEventListener("instituicoesAtualizadas", aoAtualizar);
  }, [carregarInstituicoes]);

  const handleAcessar = (instituicao) => {
    console.log("Acessando a instituição:", instituicao.nome);
  };

  const handleNotificacoes = (instituicao) => {
    console.log("Abrindo notificações de:", instituicao.nome);
  };

  const handleRemover = async (instituicao) => {
    setMinhasInstituicoes((prev) =>
      prev.filter((item) => item.id !== instituicao.id),
    );
    await sairDaInstituicao(instituicao.id);
  };

  return (
    <div className="paginaInstituicao">
      <div className="containerSecao">
        <Cabecalho
          voltar={false}
          titulo="Instituições"
          subtitulo="As instituições que você faz parte"
        />
      </div>

      <div className="containerConteudoInstituicao">
        <div className="esquerdaInstituicao liquid">
          <header className="instituicoes-cabecalho">
            <Icone imagem={IconeInstituicao} largura="6vh" altura="6vh" />

            <div className="instituicoes-textos">
              <h1 className="instituicoes-titulo">Minhas instituições</h1>
              <p className="instituicoes-subtitulo">
                Suas comunidades e espaços de apoio
              </p>
            </div>
          </header>

          <div
            className={`listaInstituicoes ${
              !carregando && minhasInstituicoes.length === 0
                ? "listaInstituicoes-vazia"
                : ""
            }`}
          >
            {carregando ? (
              <>
                <InstituicaoCardSkeleton />
                <InstituicaoCardSkeleton />
              </>
            ) : (
              <AnimatePresence mode="popLayout">
                {minhasInstituicoes.length > 0 ? (
                  minhasInstituicoes.map((inst) => (
                    <InstituicaoCard
                      key={inst.id}
                      instituicao={inst}
                      onAcessar={handleAcessar}
                      onNotificacoes={handleNotificacoes}
                      onRemover={handleRemover}
                    />
                  ))
                ) : (
                  <motion.div
                    key="estado-vazio-instituicoes"
                    className="instituicoes-vazio liquid"
                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.38, ease: CURVA_SUAVE }}
                  >
                    <div className="instituicoes-vazio-moldura liquid">
                      <Icone
                        imagem={IconeInstituicao}
                        largura="6.2vh"
                        altura="6.2vh"
                      />
                    </div>

                    <div className="instituicoes-vazio-textos">
                      <h2 className="instituicoes-vazio-titulo">
                        Nenhuma instituição vinculada
                      </h2>
                      <p className="instituicoes-vazio-descricao">
                        Você ainda não faz parte de nenhuma escola, curso ou
                        comunidade. Insira um código de convite para desbloquear
                        suas aulas, avisos e rede de apoio.
                      </p>
                    </div>

                    <ul className="instituicoes-vazio-recursos">
                      {RECURSOS_DESTAQUE.map((recurso) => (
                        <li
                          key={recurso.chave}
                          className="instituicoes-vazio-chip liquid"
                        >
                          <Icone
                            imagem={recurso.icone}
                            largura="3.4vh"
                            altura="3.4vh"
                          />
                          <span>{recurso.label}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      className="instituicoes-vazio-botao containerVerde"
                      onClick={() => navigate("/instituicao/inserirCodigo")}
                    >
                      <span>Inserir código de convite</span>
                      <img
                        src={SetaAvancarIcone}
                        alt=""
                        className="instituicoes-vazio-seta"
                      />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>

        <div className="direitaInstituicao">
          <div className="entrarInstiuicao liquid">
            <InstituicaoEntrar />
          </div>

          <div className="pesquisarInstiuicao liquid">
            <PesquisarInstituicao />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Instituicao;