import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import Icone from "../../../components/Gerais/Icone/Icone.jsx";
import Input from "../../../components/Gerais/Input/Input.jsx";

import IconeCerto from "../../../img/icones/IconeCerto.svg";
import PesquisarIcon from "../../../img/icones/Pesquisar.svg";

import { pesquisarMinhasInstituicoes } from "../../../js/Rotas_INSTITUICAO/Rotas_INSTITUICAO.js";
import "./PesquisarInstituicao.css";

function obterIniciais(nome = "") {
    const palavras = nome.trim().split(" ").filter(Boolean);
    if (palavras.length === 0) return "";
    if (palavras.length === 1) return palavras[0].slice(0, 3).toUpperCase();
    return (palavras[0][0] + palavras[1][0]).toUpperCase();
}

const SKELETON_ITENS = [1, 2, 3];
const CURVA_SUAVE = [0.22, 1, 0.36, 1];

function PesquisarInstituicao({ onSelecionar }) {
    const navigate = useNavigate();

    const [busca, setBusca] = useState("");
    const [resultados, setResultados] = useState([]);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        let ativo = true;
        setCarregando(true);

        const timeout = setTimeout(async () => {
            try {
                const res = await pesquisarMinhasInstituicoes(busca);
                if (ativo) {
                    setResultados(Array.isArray(res) ? res : []);
                }
            } catch {
                if (ativo) {
                    setResultados([]);
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }, 320);

        return () => {
            ativo = false;
            clearTimeout(timeout);
        };
    }, [busca]);

    const atualizarBusca = (e) => {
        const novoValor = e?.target !== undefined ? e.target.value : e;
        setBusca(novoValor);
    };

    const selecionarInstituicao = (instituicao) => {
        onSelecionar?.(instituicao);
        navigate("/instituicao/instituicaoSobre", {
            state: { instituicao }
        });
    };

    return (
        <article className="pesquisar-instituicao">
            <header className="pesquisar-cabecalho">
                <Icone imagem={PesquisarIcon} largura="5.8vh" altura="5.8vh" />
                <div className="pesquisar-textos">
                    <h2 className="pesquisar-titulo">Pesquisar instituição</h2>
                    <p className="pesquisar-subtitulo">
                        Encontre sua escola, curso ou comunidade
                    </p>
                </div>
            </header>

            <div className="pesquisar-campo-container">
                <Input
                    tipo="texto"
                    placeholder="O que você está procurando?"
                    valor={busca}
                    aoAlterar={atualizarBusca}
                    imagem={PesquisarIcon}
                />
            </div>

            <ul className="pesquisar-lista">
                <AnimatePresence mode="wait">
                    {carregando ? (
                        <motion.div
                            key="skeleton-lista"
                            className="pesquisar-grupo-lista"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            {SKELETON_ITENS.map((item) => (
                                <li
                                    key={item}
                                    className="pesquisar-item liquid pesquisar-skeleton-card"
                                >
                                    <div className="pesquisar-skeleton-onda" />
                                    <div className="pesquisar-foto-moldura liquid">
                                        <div className="pesquisar-foto-interna pesquisar-skeleton-bloco" />
                                    </div>
                                    <div className="pesquisar-item-textos pesquisar-skeleton-textos">
                                        <div className="pesquisar-skeleton-bloco pesquisar-skeleton-titulo" />
                                        <div className="pesquisar-skeleton-bloco pesquisar-skeleton-subtitulo" />
                                    </div>
                                </li>
                            ))}
                        </motion.div>
                    ) : resultados.length > 0 ? (
                        <motion.div
                            key="resultados-lista"
                            className="pesquisar-grupo-lista"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            {resultados.map((instituicao, index) => (
                                <motion.li
                                    key={instituicao.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.32,
                                        delay: index * 0.04,
                                        ease: CURVA_SUAVE
                                    }}
                                >
                                    <button
                                        type="button"
                                        className="pesquisar-item liquid"
                                        onClick={() => selecionarInstituicao(instituicao)}
                                    >
                                        <div className="pesquisar-foto-moldura liquid">
                                            <div className="pesquisar-foto-interna">
                                                {instituicao.foto ? (
                                                    <img
                                                        src={instituicao.foto}
                                                        alt={instituicao.nome}
                                                        className="pesquisar-foto"
                                                    />
                                                ) : (
                                                    <span className="pesquisar-foto-iniciais">
                                                        {obterIniciais(instituicao.nome)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="pesquisar-item-textos">
                                            <div className="pesquisar-item-nome-linha">
                                                <span className="pesquisar-item-nome">
                                                    {instituicao.nome}
                                                </span>
                                                <Icone
                                                    imagem={IconeCerto}
                                                    largura="2rem"
                                                    altura="2rem"
                                                />
                                            </div>
                                            <span className="pesquisar-item-tipo">
                                                {instituicao.tipo}
                                            </span>
                                        </div>
                                    </button>
                                </motion.li>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.li
                            key="vazio"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="pesquisar-vazio liquid"
                        >
                            Nenhuma instituição encontrada
                        </motion.li>
                    )}
                </AnimatePresence>
            </ul>
        </article>
    );
}

export default PesquisarInstituicao;