import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './encontreInstituicao.css';

import ChaveIcone from '../../../img/icones/ChaveIcone.svg';
import LinkIcone from '../../../img/icones/Link.svg';
import InformacaoIcone from '../../../img/icones/InformacaoIcone.svg';
import VerificadoIcone from '../../../img/icones/IconeCerto.svg';
import PessoasIcone from '../../../img/icones/pessoasIcone.svg';
import AvancarIcone from '../../../img/icones/setaAvancarBrancaIcone.svg';

import Icone from '../../../components/Gerais/Icone/Icone.jsx';
import Input from '../../../components/Gerais/Input/Input.jsx';
import TransicaoJuntarInstituicao from './TransicaoJuntarInstituicao.jsx';

import {
    buscarInstituicaoPorCodigo,
    entrarInstituicaoPorCodigo
} from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";

function obterIniciais(nome = "") {
    const palavras = nome.trim().split(" ").filter(Boolean);
    if (palavras.length === 0) return "";
    if (palavras.length === 1) return palavras[0].slice(0, 3).toUpperCase();
    return (palavras[0][0] + palavras[1][0]).toUpperCase();
}

const FRASES_CALMAS_BUSCA = [
    "Verificando o código informado...",
    "Procurando sua comunidade...",
    "Preparando os detalhes da instituição..."
];

const CURVA_SUAVE = [0.22, 1, 0.36, 1];

function EncontreInstituicao({ onJuntar }) {
    const navigate = useNavigate();
    const fotoMolduraRef = useRef(null);

    const [codigo, setCodigo] = useState("");
    const [status, setStatus] = useState("inicial");
    const [instituicao, setInstituicao] = useState(null);
    const [indiceFrase, setIndiceFrase] = useState(0);

    const [entrando, setEntrando] = useState(false);
    const [erroJuntar, setErroJuntar] = useState("");
    const [participacaoCriada, setParticipacaoCriada] = useState(null);

    const [transicaoAtiva, setTransicaoAtiva] = useState(false);
    const [origemFotoRect, setOrigemFotoRect] = useState(null);

    useEffect(() => {
        let intervalo;
        if (status === "buscando") {
            setIndiceFrase(0);
            intervalo = setInterval(() => {
                setIndiceFrase((prev) =>
                    prev < FRASES_CALMAS_BUSCA.length - 1 ? prev + 1 : prev
                );
            }, 2100);
        } else {
            setIndiceFrase(0);
        }
        return () => clearInterval(intervalo);
    }, [status]);

    function aoDigitar(eventoOuValor) {
        const novoValor = eventoOuValor?.target !== undefined ? eventoOuValor.target.value : eventoOuValor;
        setCodigo(novoValor);
        setErroJuntar("");
        setParticipacaoCriada(null);
        if (status !== "inicial") {
            setStatus("inicial");
            setInstituicao(null);
        }
    }

    async function aoProcurar(evento) {
        evento.preventDefault();
        const codigoLimpo = codigo.trim();
        if (!codigoLimpo || status === "buscando" || entrando) return;

        setStatus("buscando");
        setErroJuntar("");
        setParticipacaoCriada(null);

        try {
            const [resultado] = await Promise.all([
                buscarInstituicaoPorCodigo(codigoLimpo),
                new Promise((resolve) => setTimeout(resolve, 4400))
            ]);

            if (resultado) {
                setInstituicao(resultado);
                setStatus("encontrada");
            } else {
                setInstituicao(null);
                setStatus("naoEncontrada");
            }
        } catch (erro) {
            setStatus("erro");
        }
    }

    async function iniciarTransicaoJuntar() {
        const jaVinculada = Boolean(instituicao?.jaVinculada || instituicao?.jaParticipa);
        if (!instituicao || jaVinculada || transicaoAtiva || entrando) return;

        setEntrando(true);
        setErroJuntar("");

        try {
            const resposta = await entrarInstituicaoPorCodigo(instituicao);

            if (!resposta?.sucesso) {
                if (resposta?.jaVinculada || resposta?.jaParticipa) {
                    setInstituicao((prev) =>
                        prev ? { ...prev, jaVinculada: true, jaParticipa: true } : prev
                    );
                }
                setErroJuntar(
                    resposta?.mensagem ||
                    resposta?.erro ||
                    "Não foi possível entrar na instituição."
                );
                return;
            }

            const instituicaoAtualizada = resposta.instituicao
                ? { ...instituicao, ...resposta.instituicao, jaVinculada: true, jaParticipa: true }
                : { ...instituicao, jaVinculada: true, jaParticipa: true };

            setInstituicao(instituicaoAtualizada);
            setParticipacaoCriada(resposta.participacao || null);

            if (fotoMolduraRef.current) {
                setOrigemFotoRect(fotoMolduraRef.current.getBoundingClientRect());
            }

            setTransicaoAtiva(true);
            onJuntar?.(instituicaoAtualizada, resposta.participacao);
        } catch (erro) {
            setErroJuntar(erro?.message || "Não foi possível entrar na instituição.");
        } finally {
            setEntrando(false);
        }
    }

    function concluirTransicaoJuntar() {
        navigate("/instituicao/instituicaoSobre", {
            state: {
                instituicao,
                participacao: participacaoCriada
            }
        });
    }

    const animacaoSuave = {
        hidden: { opacity: 0, scale: 0.96, y: 12, filter: "blur(4px)" },
        visible: {
            opacity: 1,
            scale: 1,
            y: 0,
            filter: "blur(0px)",
            transition: { duration: 0.5, ease: CURVA_SUAVE }
        },
        exit: {
            opacity: 0,
            scale: 0.97,
            y: -8,
            filter: "blur(4px)",
            transition: { duration: 0.3, ease: "easeInOut" }
        }
    };

    const containerCascataCalma = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.22,
                delayChildren: 0.05
            }
        },
        exit: { opacity: 0, transition: { duration: 0.25 } }
    };

    const estaBuscando = status === "buscando";
    const jaParticipa =
        Boolean(instituicao?.jaVinculada || instituicao?.jaParticipa) && !transicaoAtiva;

    return (
        <div className="encontre-instituicao">
            <TransicaoJuntarInstituicao
                ativa={transicaoAtiva}
                instituicao={instituicao}
                origemRect={origemFotoRect}
                aoFinalizar={concluirTransicaoJuntar}
            />

            <header className="encontre-cabecalho">
                <Icone imagem={ChaveIcone} largura="5.8vh" altura="5.8vh" />
                <div className="encontre-textos">
                    <h2 className="encontre-titulo">Encontre sua instituição</h2>
                    <p className="encontre-subtitulo">
                        Digite o código que você recebeu da sua escola ou curso.
                    </p>
                </div>
            </header>

            <form className="encontre-busca" onSubmit={aoProcurar}>
                <div className="encontre-campo-container">
                    <Input
                        tipo="codigo"
                        placeholder="XXXX-XXXX"
                        valor={codigo}
                        aoAlterar={aoDigitar}
                        imagem={LinkIcone}
                    />
                </div>

                <button
                    type="submit"
                    className="encontre-botao encontre-botao-busca containerVerde"
                    disabled={estaBuscando || transicaoAtiva || entrando}
                >
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                            key={estaBuscando ? "buscando" : "procurar"}
                            className="encontre-botao-conteudo"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ duration: 0.18, ease: "easeOut" }}
                        >
                            <span>{estaBuscando ? "Procurando" : "Procurar"}</span>
                            {estaBuscando ? (
                                <span className="encontre-spinner" aria-hidden="true" />
                            ) : (
                                <img src={AvancarIcone} alt="" className="encontre-seta" />
                            )}
                        </motion.span>
                    </AnimatePresence>
                </button>
            </form>

            <div className="encontre-aviso">
                <Icone imagem={InformacaoIcone} largura="2rem" altura="2rem" />
                <p>Não compartilhe esse código com pessoas de fora da instituição.</p>
            </div>

            <div className="containerResultadoEncontre">
                <AnimatePresence mode="wait">
                    {status === "naoEncontrada" && (
                        <motion.div
                            key="naoAchou"
                            variants={animacaoSuave}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="encontre-feedback-box liquid-suave"
                        >
                            <p className="encontre-mensagem">
                                Nenhuma instituição encontrada com esse código.
                            </p>
                        </motion.div>
                    )}

                    {status === "erro" && (
                        <motion.div
                            key="erro"
                            variants={animacaoSuave}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="encontre-feedback-box liquid-suave"
                        >
                            <p className="encontre-mensagem">
                                Não foi possível buscar agora. Tente novamente em instantes.
                            </p>
                        </motion.div>
                    )}

                    {estaBuscando && (
                        <motion.div
                            key="buscando"
                            variants={animacaoSuave}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="encontre-resultado-wrapper"
                        >
                            <div className="encontre-status liquid">
                                <span className="pontoRespiracaoBusca" />
                                <div className="janelaFraseCalma">
                                    <AnimatePresence mode="wait">
                                        <motion.p
                                            key={indiceFrase}
                                            initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                            exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                                            transition={{ duration: 0.55, ease: "easeInOut" }}
                                        >
                                            {FRASES_CALMAS_BUSCA[indiceFrase]}
                                        </motion.p>
                                    </AnimatePresence>
                                </div>
                            </div>

                            <article className="encontre-resultado liquid skeleton-card-calmo">
                                <div className="skeleton-onda-suave" />
                                <div className="encontre-resultado-topo">
                                    <div className="encontre-foto-moldura liquid">
                                        <div className="encontre-foto-interna skeleton-preenchimento" />
                                    </div>
                                    <div className="encontre-resultado-info skeleton-coluna-info">
                                        <div className="skeleton-preenchimento skeleton-linha-titulo" />
                                        <div className="skeleton-preenchimento skeleton-linha-subtitulo" />
                                        <div className="skeleton-preenchimento skeleton-linha-integrantes" />
                                    </div>
                                </div>
                                <div className="encontre-resultado-acoes">
                                    <div className="skeleton-preenchimento skeleton-pilula-botao" />
                                </div>
                            </article>
                        </motion.div>
                    )}

                    {status === "encontrada" && instituicao && (
                        <motion.div
                            key="achou"
                            variants={containerCascataCalma}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="encontre-resultado-wrapper"
                        >
                            <motion.div variants={animacaoSuave} className="encontre-status liquid">
                                <Icone
                                    imagem={jaParticipa ? InformacaoIcone : VerificadoIcone}
                                    largura="2.5rem"
                                    altura="2.5rem"
                                />
                                <p>
                                    {jaParticipa
                                        ? "Você já faz parte desta instituição"
                                        : "Instituição encontrada"}
                                </p>
                            </motion.div>

                            <motion.article variants={animacaoSuave} className="encontre-resultado liquid">
                                {instituicao.fundo && (
                                    <div
                                        className="encontre-resultado-fundo"
                                        style={{ backgroundImage: `url(${instituicao.fundo})` }}
                                        aria-hidden="true"
                                    />
                                )}

                                <div className="encontre-resultado-topo">
                                    <div
                                        ref={fotoMolduraRef}
                                        className="encontre-foto-moldura liquid"
                                        style={{ visibility: transicaoAtiva ? "hidden" : "visible" }}
                                    >
                                        <div className="encontre-foto-interna">
                                            {instituicao.foto ? (
                                                <img
                                                    src={instituicao.foto}
                                                    alt={instituicao.nome}
                                                    className="encontre-resultado-foto"
                                                />
                                            ) : (
                                                <span className="encontre-foto-iniciais">
                                                    {obterIniciais(instituicao.nome)}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="encontre-resultado-info">
                                        <div className="encontre-resultado-nome-linha">
                                            <h3 className="encontre-resultado-nome">{instituicao.nome}</h3>
                                            <Icone imagem={VerificadoIcone} largura="2rem" altura="2rem" />
                                        </div>
                                        <span className="encontre-resultado-tipo">
                                            {instituicao.tipo} • {instituicao.local}
                                        </span>
                                        <div className="encontre-resultado-integrantes">
                                            <Icone imagem={PessoasIcone} largura="2.5rem" altura="2.5rem" />
                                            <strong>
                                                {Number(instituicao.integrantes || 0).toLocaleString("pt-BR")}
                                            </strong>
                                            <span>Integrantes</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="encontre-resultado-acoes">
                                    {(erroJuntar || jaParticipa) && (
                                        <span className="encontre-aviso-juntar">
                                            {erroJuntar || "Saia da instituição para poder entrar novamente."}
                                        </span>
                                    )}

                                    <button
                                        type="button"
                                        className="encontre-botao containerVerde"
                                        onClick={iniciarTransicaoJuntar}
                                        disabled={jaParticipa || transicaoAtiva || entrando}
                                    >
                                        <span className="encontre-botao-conteudo">
                                            {jaParticipa ? (
                                                <span>Você já participa</span>
                                            ) : entrando ? (
                                                <>
                                                    <span>Entrando</span>
                                                    <span className="encontre-spinner" aria-hidden="true" />
                                                </>
                                            ) : (
                                                <>
                                                    <span>Se juntar à instituição</span>
                                                    <img src={AvancarIcone} alt="" className="encontre-seta" />
                                                </>
                                            )}
                                        </span>
                                    </button>
                                </div>
                            </motion.article>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

export default EncontreInstituicao;