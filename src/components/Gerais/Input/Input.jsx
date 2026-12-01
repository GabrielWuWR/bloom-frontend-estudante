import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import Icone from "../Icone/Icone";
import "./Input.css";
import iconeCadeado from "../../../img/icones/cadeadoBrancoIcone.svg";
import iconeOlho from "../../../img/icones/olhoBrancoIcone.svg";
import iconeOlhoFechado from "../../../img/icones/olhoFechadoBrancoIcone.svg";
import iconeEmail from "../../../img/icones/emailIcone.svg";
import iconePhone from "../../../img/icones/telefoneIcone.svg";
import iconeLapis from "../../../img/icones/iconeLapis.svg";
import iconeCamera from "../../../img/icones/cameraIcone.svg";
import iconeCalendario from "../../../img/icones/calendarioIcone.svg";
import iconeSeta from "../../../img/icones/setaEsquerdaEscuraIcone.svg";
import { motion, AnimatePresence } from "framer-motion";

function Input({
  placeholder,
  tipo,
  classeName,
  imagem,
  valor,
  aoAlterar,
  erro,
  aoPressionarTecla,
  aoLidarErro,
  aoPerderFoco,
  minimo,
  maximo,
  quantidade,
  altura,
  largura,
  titulo,
  descricao,
  tempoAudio,
  opcoes,
  passo,
}) {
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const inputArquivoRef = useRef(null);
  const [preview, setPreview] = useState(
    typeof valor === "string" ? valor : null,
  );

  useEffect(() => {
    if (tipo !== "imagem") return;

    if (typeof valor === "string" && valor) {
      setPreview(valor);
      return;
    }

    if (valor instanceof Blob) {
      const url = URL.createObjectURL(valor);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }

    if (valor === null || valor === "") {
      setPreview(null);
      if (inputArquivoRef.current) {
        inputArquivoRef.current.value = "";
      }
    }
  }, [tipo, valor]);

  const validarFormatoEmail = (email) => {
    const regex = /^[a-zA-Z0-9._%+-]{2,}@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(email);
  };

  const formatarTelefone = (valor) => {
    if (!valor) return "";
    let v = valor.replace(/\D/g, "");
    v = v.substring(0, 11);

    if (v.length > 10) {
      v = v.replace(/^(\d{2})(\d{5})(\d{4}).*/, "($1) $2-$3");
    } else if (v.length > 6) {
      v = v.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, "($1) $2-$3");
    } else if (v.length > 2) {
      v = v.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
    } else if (v.length > 0) {
      v = v.replace(/^(\d*)/, "($1");
    }
    return v;
  };

  if (tipo === "email") {
    const lidarAlteracaoEmail = (e) => {
      if (aoAlterar) aoAlterar(e);
    };

    const lidarPerderFocoEmail = (e) => {
      const valorAtual = e.target.value;
      if (aoLidarErro) {
        if (valorAtual.trim() === "") {
          aoLidarErro("vazio");
        } else if (!validarFormatoEmail(valorAtual)) {
          aoLidarErro("formato_invalido");
        } else {
          aoLidarErro("valido");
        }
      }
      if (aoPerderFoco) aoPerderFoco(e);
    };

    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInput ${classeName || ""} ${erro ? "campo-invalido" : ""}`}
      >
        <Icone
          className="iconeInput"
          imagem={iconeEmail}
          altura={"2.7rem"}
          largura={"2.7rem"}
        />
        <input
          type="email"
          className="liquid"
          placeholder={placeholder}
          value={valor}
          onChange={lidarAlteracaoEmail}
          onBlur={lidarPerderFocoEmail}
          onKeyDown={aoPressionarTecla}
          spellCheck={false}
          maxLength={maximo}
        />
      </motion.div>
    );
  } else if (tipo === "texto") {
    const lidarAlteracaoTexto = (e) => {
      if (aoAlterar) aoAlterar(e);
    };
    const lidarPerderFocoTexto = (e) => {
      const valorAtual = e.target.value;
      if (aoLidarErro && minimo !== undefined) {
        if (valorAtual.trim() === "" || valorAtual.length < minimo) {
          aoLidarErro("minimo_nao_atingido");
        } else {
          aoLidarErro("valido");
        }
      }
      if (aoPerderFoco) aoPerderFoco(e);
    };

    if (titulo) {
      return (
        <motion.div
          animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className={`containerInputNumero liquid ${classeName || ""} ${erro ? "campo-invalido" : ""}`}
        >
          {imagem && (
            <Icone
              className="iconeInputNumero"
              imagem={imagem}
              altura="3.2rem"
              largura="3.2rem"
            />
          )}
          <div className="conteudoOpcaoNumero">
            <h4 className="tituloOpcaoNumero">{titulo}</h4>
            {descricao && <p className="subtituloOpcaoNumero">{descricao}</p>}
            <div className="caixaInputTextoPremium">
              <input
                type="text"
                className="inputTextoPremium"
                placeholder={placeholder}
                value={valor}
                onChange={lidarAlteracaoTexto}
                onBlur={lidarPerderFocoTexto}
                onKeyDown={aoPressionarTecla}
                spellCheck={false}
                minLength={minimo}
                maxLength={maximo}
              />
            </div>
          </div>
        </motion.div>
      );
    }

    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInput ${classeName || ""} ${erro ? "campo-invalido" : ""}`}
      >
        <Icone
          className="iconeInput"
          imagem={imagem}
          altura={"2.7rem"}
          largura={"2.7rem"}
        />
        <input
          type="text"
          className="liquid"
          placeholder={placeholder}
          value={valor}
          onChange={lidarAlteracaoTexto}
          onBlur={lidarPerderFocoTexto}
          onKeyDown={aoPressionarTecla}
          spellCheck={false}
          minLength={minimo}
          maxLength={maximo}
        />
      </motion.div>
    );
  } else if (tipo === "phone") {
    const lidarAlteracaoTelefone = (e) => {
      e.target.value = formatarTelefone(e.target.value);
      if (aoAlterar) aoAlterar(e);
    };

    const lidarPerderFocoTelefone = (e) => {
      const valorAtual = e.target.value;
      if (aoLidarErro) {
        if (valorAtual.trim() === "" || valorAtual.length < 14) {
          aoLidarErro("invalido");
        } else {
          aoLidarErro("valido");
        }
      }
      if (aoPerderFoco) aoPerderFoco(e);
    };

    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInput ${classeName || ""} ${erro ? "campo-invalido" : ""}`}
      >
        <Icone
          className="iconeInput"
          imagem={imagem || iconePhone}
          altura={"2.7rem"}
          largura={"2.7rem"}
        />
        <input
          type="tel"
          className="liquid"
          placeholder={placeholder}
          value={valor}
          onChange={lidarAlteracaoTelefone}
          onBlur={lidarPerderFocoTelefone}
          onKeyDown={aoPressionarTecla}
          spellCheck={false}
          maxLength={15}
        />
      </motion.div>
    );
  } else if (tipo === "senha") {
    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInput ${classeName || ""} ${erro ? "campo-invalido" : ""}`}
      >
        <Icone
          className="iconeInput"
          imagem={imagem || iconeCadeado}
          altura={"2.7rem"}
          largura={"2.7rem"}
        />
        <input
          type={mostrarSenha ? "text" : "password"}
          className="liquid"
          placeholder={placeholder}
          value={valor}
          onChange={aoAlterar}
          onBlur={aoPerderFoco}
          onKeyDown={aoPressionarTecla}
          minLength={minimo}
          maxLength={maximo}
        />
        <button
          type="button"
          className="botaoVerSenha"
          onClick={() => setMostrarSenha(!mostrarSenha)}
        >
          <Icone
            imagem={mostrarSenha ? iconeOlho : iconeOlhoFechado}
            altura={"2.4rem"}
            largura={"2.4rem"}
          />
        </button>
      </motion.div>
    );
  } else if (tipo === "caracteres") {
    const qtd = quantidade || 4;
    const stringValor = typeof valor === "string" ? valor : "";
    const valoresArray = Array.from(
      { length: qtd },
      (_, i) => stringValor[i] || "",
    );

    const lidarMudancaChar = (e, index) => {
      const textoEntrada = e.target.value;
      let novoValorArr = stringValor.split("");

      if (textoEntrada.length > 0) {
        novoValorArr[index] = textoEntrada[textoEntrada.length - 1];
      } else {
        novoValorArr[index] = "";
      }

      const valorFinal = novoValorArr.join("").slice(0, qtd);

      if (aoAlterar) {
        aoAlterar({ target: { value: valorFinal } });
      }

      if (textoEntrada.length > 0 && index < qtd - 1) {
        const containerPai = e.target.closest(".containerGrupoCaracteres");
        const inputs = containerPai?.querySelectorAll("input");
        setTimeout(() => inputs?.[index + 1]?.focus(), 10);
      }
    };

    const lidarKeyDownChar = (e, index) => {
      if (e.key === "Backspace") {
        e.preventDefault();
        let arr = stringValor.split("");

        if (arr[index]) {
          arr[index] = "";
        } else if (index > 0) {
          arr[index - 1] = "";
          const containerPai = e.target.closest(".containerGrupoCaracteres");
          const inputs = containerPai?.querySelectorAll("input");
          inputs?.[index - 1]?.focus();
        }

        const valorFinal = arr.join("");
        if (aoAlterar) {
          aoAlterar({ target: { value: valorFinal } });
        }
      }
      if (aoPressionarTecla) aoPressionarTecla(e);
    };

    const lidarColarChar = (e) => {
      e.preventDefault();
      const textoColado = e.clipboardData.getData("text").slice(0, qtd);

      if (aoAlterar) {
        aoAlterar({ target: { value: textoColado } });
      }

      const containerPai = e.target.closest(".containerGrupoCaracteres");
      const inputs = containerPai?.querySelectorAll("input");
      const proximoIndex = Math.min(textoColado.length, qtd - 1);
      setTimeout(() => inputs?.[proximoIndex]?.focus(), 10);
    };

    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerGrupoCaracteres ${classeName || ""}`}
      >
        {valoresArray.map((val, index) => (
          <div
            key={index}
            className={`containerInput containerInputChar ${erro ? "campo-invalido" : ""}`}
          >
            <input
              type="text"
              inputMode="text"
              className="liquid inputChar"
              value={val}
              onChange={(e) => lidarMudancaChar(e, index)}
              onKeyDown={(e) => lidarKeyDownChar(e, index)}
              onPaste={lidarColarChar}
              maxLength={2}
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        ))}
      </motion.div>
    );
  } else if (tipo === "caixa") {
    const lidarAlteracaoCaixa = (e) => {
      if (aoAlterar) aoAlterar(e);
    };

    const lidarPerderFocoCaixa = (e) => {
      const valorAtual = e.target.value;
      if (aoLidarErro && minimo !== undefined) {
        if (valorAtual.trim() === "" || valorAtual.length < minimo) {
          aoLidarErro("minimo_nao_atingido");
        } else {
          aoLidarErro("valido");
        }
      }
      if (aoPerderFoco) aoPerderFoco(e);
    };

    const tamanhoAtual = typeof valor === "string" ? valor.length : 0;
    const iconeCaixa = imagem || iconeLapis;

    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInput containerCaixa ${classeName || ""} ${erro ? "campo-invalido" : ""}`}
        style={{ height: altura || "12rem", width: largura || "100%" }}
      >
        <div className="wrapperIconeCaixa">
          <Icone
            className="iconeInput"
            imagem={iconeCaixa}
            altura={"2.7rem"}
            largura={"2.7rem"}
          />
        </div>
        <textarea
          className="liquid textareaCaixa"
          placeholder={placeholder}
          value={valor || ""}
          onChange={lidarAlteracaoCaixa}
          onBlur={lidarPerderFocoCaixa}
          onKeyDown={aoPressionarTecla}
          spellCheck={false}
          minLength={minimo}
          maxLength={maximo}
        />
        {maximo && (
          <span className="contadorCaracteres">
            {tamanhoAtual}/{maximo}
          </span>
        )}
      </motion.div>
    );
  } else if (tipo === "imagem") {
    const lidarMudancaArquivo = (e) => {
      const arquivo = e.target.files?.[0];
      if (arquivo) {
        if (valor === undefined) {
          const url = URL.createObjectURL(arquivo);
          setPreview(url);
        }
        if (aoAlterar) {
          aoAlterar({ target: { value: arquivo } });
        }
        e.target.value = "";
      }
    };

    const limparArquivo = (e) => {
      e.stopPropagation();
      setPreview(null);
      if (inputArquivoRef.current) {
        inputArquivoRef.current.value = "";
      }
      if (aoAlterar) {
        aoAlterar({ target: { value: null } });
      }
    };

    const iconeUpload = imagem || iconeCamera;

    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInput containerInputImagem liquid ${classeName || ""} ${erro ? "campo-invalido" : ""}`}
        style={{ height: altura || "25rem", width: largura || "100%" }}
        onClick={() => !preview && inputArquivoRef.current.click()}
      >
        <input
          type="file"
          accept="image/*"
          ref={inputArquivoRef}
          style={{ display: "none" }}
          onChange={lidarMudancaArquivo}
        />

        <AnimatePresence mode="wait">
          {preview ? (
            <motion.div
              key="imagem-preview"
              initial={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.96, filter: "blur(4px)" }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="previewImagemContainer"
            >
              <img src={preview} alt="Preview" className="imagemPreview" />

              <button
                type="button"
                className="botaoRemoverImagem liquid"
                onClick={limparArquivo}
              >
                ✕
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="placeholderImagemContainer"
            >
              <Icone imagem={iconeUpload} altura={"5rem"} largura={"5rem"} />

              <h3 className="tituloInputImagem">
                {titulo || "Adicionar foto"}
              </h3>
              <p className="descricaoInputImagem">
                {descricao || "Registre um momento do seu dia."}
              </p>

              <button
                type="button"
                className="containerVerde botaoFotoEscolher"
                onClick={(e) => {
                  e.stopPropagation();
                  inputArquivoRef.current.click();
                }}
              >
                Escolher foto
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  } else if (tipo === "audio") {
    const totalBarras = 22;
    const ondaBase = [
      26, 36, 52, 38, 66, 48, 32, 58, 42, 74, 52, 78, 46, 68, 40, 62, 34, 54,
      42, 60, 36, 26,
    ];

    const [status, setStatus] = useState("ocioso");
    const [tempo, setTempo] = useState(0);
    const [duracaoTotal, setDuracaoTotal] = useState(0);
    const [progressoPlay, setProgressoPlay] = useState(0);
    const [ondaGravada, setOndaGravada] = useState(ondaBase);

    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const barrasRef = useRef([]);
    const reqFrameRef = useRef(null);
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const streamRef = useRef(null);
    const audioPlayerRef = useRef(null);
    const duracaoFinalRef = useRef(0);
    const historicoPicosRef = useRef([]);
    const ondaGravadaRef = useRef(ondaBase);
    const ultimoBlobLocalRef = useRef(null);
    const urlObjetoRef = useRef(null);
    const tempoMaximo = tempoAudio || 180;

    const aplicarAlturas = (alturas) => {
      alturas.forEach((altura, i) => {
        if (barrasRef.current[i]) {
          barrasRef.current[i].style.height = `${altura}%`;
        }
      });
    };

    const limparPlayerAtual = () => {
      if (reqFrameRef.current) {
        cancelAnimationFrame(reqFrameRef.current);
        reqFrameRef.current = null;
      }
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.onended = null;
        audioPlayerRef.current.ontimeupdate = null;
        audioPlayerRef.current.src = "";
        audioPlayerRef.current = null;
      }
      if (urlObjetoRef.current) {
        URL.revokeObjectURL(urlObjetoRef.current);
        urlObjetoRef.current = null;
      }
    };

    const configurarPlayerAudio = (url, duracaoInicial = 0) => {
      const audio = new Audio(url);
      audioPlayerRef.current = audio;

      const atualizarDuracao = () => {
        if (audio.duration && isFinite(audio.duration)) {
          const total = Math.max(1, Math.round(audio.duration));
          duracaoFinalRef.current = total;
          setDuracaoTotal(total);
          if (audio.paused) {
            setTempo(total);
          }
        }
      };

      if (duracaoInicial > 0) {
        duracaoFinalRef.current = duracaoInicial;
        setDuracaoTotal(duracaoInicial);
        setTempo(duracaoInicial);
      }

      audio.addEventListener("loadedmetadata", atualizarDuracao);
      audio.addEventListener("durationchange", atualizarDuracao);

      audio.onended = () => {
        if (reqFrameRef.current) cancelAnimationFrame(reqFrameRef.current);
        setStatus("gravado");
        setProgressoPlay(1);
        setTempo(duracaoFinalRef.current);
        aplicarAlturas(ondaGravadaRef.current);
      };

      audio.ontimeupdate = () => {
        if (audioPlayerRef.current && !audioPlayerRef.current.paused) {
          const atual = audioPlayerRef.current.currentTime;
          const total =
            duracaoFinalRef.current ||
            (isFinite(audioPlayerRef.current.duration)
              ? audioPlayerRef.current.duration
              : 1);
          setTempo(Math.floor(atual));
          setProgressoPlay(Math.min(1, atual / Math.max(1, total)));
        }
      };
    };

    useEffect(() => {
      if (valor === undefined) return;

      if (valor && valor === ultimoBlobLocalRef.current) {
        return;
      }

      if (!valor) {
        ultimoBlobLocalRef.current = null;
        limparPlayerAtual();
        duracaoFinalRef.current = 0;
        ondaGravadaRef.current = ondaBase;
        setOndaGravada(ondaBase);
        setTempo(0);
        setDuracaoTotal(0);
        setProgressoPlay(0);
        setStatus((atual) => (atual === "gravando" ? atual : "ocioso"));
        return;
      }

      let cancelado = false;
      limparPlayerAtual();

      let src = null;
      if (typeof valor === "string") {
        src = valor;
      } else if (valor instanceof Blob) {
        src = URL.createObjectURL(valor);
        urlObjetoRef.current = src;
      }

      if (!src) return;

      ondaGravadaRef.current = ondaBase;
      setOndaGravada(ondaBase);
      duracaoFinalRef.current = 0;
      setDuracaoTotal(0);
      setTempo(0);
      setProgressoPlay(1);
      setStatus("gravado");
      configurarPlayerAudio(src);
      setTimeout(() => aplicarAlturas(ondaBase), 20);

      const analisarAudioSalvo = async () => {
        try {
          const resposta = await fetch(src);
          const buffer = await resposta.arrayBuffer();
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          const ctx = new AudioCtx();
          const audioBuffer = await ctx.decodeAudioData(buffer);
          if (ctx.state !== "closed") ctx.close();
          if (cancelado) return;

          const duracaoReal = Math.max(1, Math.round(audioBuffer.duration));
          duracaoFinalRef.current = duracaoReal;
          setDuracaoTotal(duracaoReal);
          setTempo(duracaoReal);

          const canal = audioBuffer.getChannelData(0);
          const tamanhoBloco = Math.max(
            1,
            Math.floor(canal.length / totalBarras),
          );
          const picos = [];
          let maiorPico = 0.01;

          for (let i = 0; i < totalBarras; i++) {
            const inicio = i * tamanhoBloco;
            let soma = 0;
            const fim = Math.min(canal.length, inicio + tamanhoBloco);
            for (let j = inicio; j < fim; j++) {
              soma += Math.abs(canal[j]);
            }
            const media = soma / Math.max(1, fim - inicio);
            picos.push(media);
            if (media > maiorPico) maiorPico = media;
          }

          const novaOnda = picos.map((pico, i) =>
            Math.max(
              22,
              Math.min(
                78,
                Math.round((pico / maiorPico) * 58 + ondaBase[i] * 0.28),
              ),
            ),
          );

          ondaGravadaRef.current = novaOnda;
          setOndaGravada(novaOnda);
          setTimeout(() => aplicarAlturas(novaOnda), 20);
        } catch {
          // Mantém a onda padrão se o navegador não conseguir decodificar o formato
        }
      };

      analisarAudioSalvo();

      return () => {
        cancelado = true;
      };
    }, [valor]);

    useEffect(() => {
      let intervalo;
      if (status === "gravando" && tempo < tempoMaximo) {
        intervalo = setInterval(() => {
          setTempo((t) => {
            duracaoFinalRef.current = t + 1;
            return t + 1;
          });
        }, 1000);
      } else if (tempo >= tempoMaximo && status === "gravando") {
        pararGravacao();
      }
      return () => clearInterval(intervalo);
    }, [status, tempo]);

    useEffect(() => {
      return () => {
        limparPlayerAtual();
        if (
          audioContextRef.current &&
          audioContextRef.current.state !== "closed"
        ) {
          audioContextRef.current.close();
        }
        if (streamRef.current)
          streamRef.current.getTracks().forEach((t) => t.stop());
      };
    }, []);

    const animarOndasGravacao = () => {
      if (!analyserRef.current) return;
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      analyserRef.current.getByteFrequencyData(dataArray);

      let soma = 0;
      for (let i = 0; i < totalBarras; i++) {
        const indiceFreq = Math.floor(Math.abs(i - totalBarras / 2) * 0.75);
        const valFreq = dataArray[indiceFreq] || 0;
        soma += valFreq;
        const proporcaoSom = valFreq / 255;

        const alturaDinamica = Math.max(
          20,
          Math.min(82, ondaBase[i] * 0.35 + proporcaoSom * 68),
        );

        if (barrasRef.current[i]) {
          barrasRef.current[i].style.height = `${alturaDinamica}%`;
        }
      }

      const mediaVolume = soma / totalBarras;
      historicoPicosRef.current.push(
        Math.max(24, Math.min(80, Math.round((mediaVolume / 255) * 90 + 22))),
      );

      reqFrameRef.current = requestAnimationFrame(animarOndasGravacao);
    };

    const iniciarGravacao = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        streamRef.current = stream;
        const formato = [
          "audio/mp4",
          "audio/ogg;codecs=opus",
          "audio/webm;codecs=opus",
          "audio/webm",
        ].find((t) => MediaRecorder.isTypeSupported(t));
        mediaRecorderRef.current = formato
          ? new MediaRecorder(stream, { mimeType: formato })
          : new MediaRecorder(stream);
        chunksRef.current = [];
        historicoPicosRef.current = [];
        duracaoFinalRef.current = 0;

        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioContextRef.current = new AudioContext();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.smoothingTimeConstant = 0.8;
        analyserRef.current.fftSize = 64;

        const source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(analyserRef.current);

        mediaRecorderRef.current.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };

        mediaRecorderRef.current.onstop = () => {
          const audioBlob = new Blob(chunksRef.current, {
            type:
              mediaRecorderRef.current?.mimeType ||
              chunksRef.current[0]?.type ||
              "audio/webm",
          });
          limparPlayerAtual();
          const url = URL.createObjectURL(audioBlob);
          urlObjetoRef.current = url;
          ultimoBlobLocalRef.current = audioBlob;

          const picos = historicoPicosRef.current;
          let novaOnda = ondaBase;
          if (picos.length >= totalBarras) {
            const passoOnda = picos.length / totalBarras;
            novaOnda = Array.from({ length: totalBarras }, (_, idx) => {
              const amostra =
                picos[Math.floor(idx * passoOnda)] || ondaBase[idx];
              return Math.max(
                22,
                Math.min(78, Math.round((amostra + ondaBase[idx]) / 2)),
              );
            });
          }
          ondaGravadaRef.current = novaOnda;
          setOndaGravada(novaOnda);

          const tempoFinal = Math.max(1, duracaoFinalRef.current);
          configurarPlayerAudio(url, tempoFinal);

          if (aoAlterar) aoAlterar({ target: { value: audioBlob } });

          streamRef.current.getTracks().forEach((track) => track.stop());
          if (
            audioContextRef.current &&
            audioContextRef.current.state !== "closed"
          ) {
            audioContextRef.current.close();
          }
          if (reqFrameRef.current) cancelAnimationFrame(reqFrameRef.current);

          setProgressoPlay(1);
          setStatus("gravado");
          setTimeout(() => aplicarAlturas(novaOnda), 20);
        };

        mediaRecorderRef.current.start();
        setStatus("gravando");
        setTempo(0);
        setProgressoPlay(0);
        setTimeout(() => animarOndasGravacao(), 30);
      } catch (err) {
        console.error("Erro ao acessar microfone:", err);
        if (aoLidarErro) aoLidarErro("permissao_negada");
      }
    };

    const pararGravacao = () => {
      if (mediaRecorderRef.current && status === "gravando") {
        mediaRecorderRef.current.stop();
      }
    };

    const tocarAudio = () => {
      if (audioPlayerRef.current) {
        if (progressoPlay >= 1 || audioPlayerRef.current.ended) {
          audioPlayerRef.current.currentTime = 0;
          setProgressoPlay(0);
        }
        const animarReproducao = () => {
          ondaGravadaRef.current.forEach((base, i) => {
            const variacao = Math.sin(Date.now() / 140 + i * 0.55) * 10;
            const novaAltura = Math.max(20, Math.min(80, base + variacao));
            if (barrasRef.current[i]) {
              barrasRef.current[i].style.height = `${novaAltura}%`;
            }
          });
          reqFrameRef.current = requestAnimationFrame(animarReproducao);
        };

        audioPlayerRef.current
          .play()
          .then(() => {
            setStatus("tocando");
            animarReproducao();
          })
          .catch((err) => console.error("Erro ao reproduzir áudio:", err));
      }
    };

    const pausarAudio = () => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        if (reqFrameRef.current) cancelAnimationFrame(reqFrameRef.current);
        aplicarAlturas(ondaGravadaRef.current);
        setStatus("gravado");
      }
    };

    const pularParaPosicao = (e) => {
      if (
        (status !== "gravado" && status !== "tocando") ||
        !audioPlayerRef.current
      )
        return;
      const rect = e.currentTarget.getBoundingClientRect();
      const posClique = Math.max(
        0,
        Math.min(1, (e.clientX - rect.left) / rect.width),
      );
      const total =
        duracaoTotal ||
        (isFinite(audioPlayerRef.current.duration)
          ? audioPlayerRef.current.duration
          : 1);
      audioPlayerRef.current.currentTime = posClique * total;
      setProgressoPlay(posClique);
      setTempo(Math.floor(posClique * total));
    };

    const descartarGravacao = () => {
      ultimoBlobLocalRef.current = null;
      limparPlayerAtual();
      duracaoFinalRef.current = 0;
      ondaGravadaRef.current = ondaBase;
      setOndaGravada(ondaBase);
      setTempo(0);
      setDuracaoTotal(0);
      setProgressoPlay(0);
      setStatus("ocioso");
      if (aoAlterar) aoAlterar({ target: { value: null } });
    };

    const formatarTempo = (segundos) => {
      const min = Math.floor(segundos / 60);
      const seg = segundos % 60;
      return `${min}:${seg.toString().padStart(2, "0")}`;
    };

    const IconeMic = () => (
      <svg width="27" height="27" viewBox="0 0 24 24" fill="none">
        <rect
          x="8.5"
          y="2.5"
          width="7"
          height="11"
          rx="3.5"
          fill="currentColor"
        />
        <path
          d="M5.5 11C5.5 14.59 8.41 17.5 12 17.5C15.59 17.5 18.5 14.59 18.5 11"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M12 17.5V21"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </svg>
    );

    const IconeParar = () => (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
        <rect x="6" y="4.5" width="4.5" height="15" rx="2.2" />
        <rect x="13.5" y="4.5" width="4.5" height="15" rx="2.2" />
      </svg>
    );

    const IconePlay = () => (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="currentColor"
        style={{ marginLeft: "2px" }}
      >
        <path d="M7 5.2C7 3.95 8.38 3.2 9.42 3.88L18.6 9.68C19.55 10.29 19.55 11.71 18.6 12.32L9.42 18.12C8.38 18.8 7 18.05 7 16.8V5.2Z" />
      </svg>
    );

    const iconeAtual =
      status === "ocioso"
        ? "mic"
        : status === "gravando" || status === "tocando"
          ? "pause"
          : "play";

    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInput containerInputAudio liquid ${classeName || ""} ${erro ? "campo-invalido" : ""}`}
      >
        <div className="wrapperBotaoAudio liquid">
          <button
            type="button"
            className={`botaoAcaoAudio containerVerde ${status === "gravando" ? "gravandoAtivo" : ""}`}
            onClick={() => {
              if (status === "ocioso") iniciarGravacao();
              else if (status === "gravando") pararGravacao();
              else if (status === "gravado") tocarAudio();
              else if (status === "tocando") pausarAudio();
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={iconeAtual}
                initial={{ opacity: 0, scale: 0.5, filter: "blur(3px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.5, filter: "blur(3px)" }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {iconeAtual === "mic" && <IconeMic />}
                {iconeAtual === "pause" && <IconeParar />}
                {iconeAtual === "play" && <IconePlay />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>

        <div className="areaCentralAudio">
          <AnimatePresence mode="wait">
            {status === "ocioso" ? (
              <motion.span
                key="texto-ocioso"
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 6 }}
                transition={{ duration: 0.25 }}
                className="textoOciosoAudio"
              >
                Toque para gravar...
              </motion.span>
            ) : (
              <motion.div
                key="onda-barras"
                initial={{ opacity: 0, scaleY: 0.5 }}
                animate={{ opacity: 1, scaleY: 1 }}
                exit={{ opacity: 0, scaleY: 0.5 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className={`ondaVisualizer ${status === "gravado" || status === "tocando" ? "interativo" : ""}`}
                onClick={pularParaPosicao}
              >
                {ondaGravada.map((alturaInicial, index) => {
                  const percentualBarra = (index + 1) / totalBarras;
                  const ativa =
                    status === "gravando" || percentualBarra <= progressoPlay;

                  return (
                    <div
                      key={index}
                      ref={(el) => (barrasRef.current[index] = el)}
                      className={`barraOnda ${ativa ? "ativa" : ""}`}
                      style={{ height: `${alturaInicial}%` }}
                    />
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="areaDireitaAudio">
          <div className="topoDireitaAudio">
            <AnimatePresence mode="wait">
              {status === "gravando" && (
                <motion.span
                  key="ponto-gravando"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  className="indicadorGravando"
                />
              )}
              {(status === "gravado" || status === "tocando") && (
                <motion.button
                  key="btn-descartar"
                  type="button"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.2 }}
                  className="botaoDescartar"
                  onClick={descartarGravacao}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <span className="tempoGravacao">
            {formatarTempo(tempo)}/{formatarTempo(tempoMaximo)}
          </span>
        </div>
      </motion.div>
    );
  } else if (tipo === "playerAudio") {
    const totalBarras = 24;
    const ondaBase = [
      28, 52, 36, 68, 44, 76, 58, 34, 64, 82, 48, 72, 38, 86, 54, 74, 42, 66,
      50, 78, 40, 60, 34, 28,
    ];

    const [tocando, setTocando] = useState(false);
    const [tempoAtual, setTempoAtual] = useState(0);
    const [duracao, setDuracao] = useState(tempoAudio || 180);
    const [progresso, setProgresso] = useState(0);

    const containerPlayerRef = useRef(null);
    const audioRef = useRef(null);
    const barrasPlayerRef = useRef([]);
    const reqAnimRef = useRef(null);

    const urlValida = valor;

    useEffect(() => {
      const el = containerPlayerRef.current;
      if (!el) return;

      const F = (e) => e.stopPropagation();
      const eventos = [
        "mousedown",
        "mouseup",
        "click",
        "pointerdown",
        "pointerup",
        "touchstart",
        "touchend",
      ];

      eventos.forEach((ev) => el.addEventListener(ev, F));
      return () => eventos.forEach((ev) => el.removeEventListener(ev, F));
    }, []);

    useEffect(() => {
      const audio = audioRef.current;
      if (!audio) return;

      const restaurarBarras = () => {
        if (reqAnimRef.current) cancelAnimationFrame(reqAnimRef.current);
        ondaBase.forEach((altura, i) => {
          if (barrasPlayerRef.current[i]) {
            barrasPlayerRef.current[i].style.height = `${altura}%`;
          }
        });
      };

      const aoCarregarMetadados = () => {
        if (audio.duration && isFinite(audio.duration)) {
          setDuracao(Math.floor(audio.duration));
        }
      };

      const aoAtualizarTempo = () => {
        const atual = audio.currentTime;
        const total =
          audio.duration && isFinite(audio.duration)
            ? audio.duration
            : duracao || 180;
        setTempoAtual(Math.floor(atual));
        setProgresso(Math.min(1, atual / total));
      };

      const aoTerminar = () => {
        setTocando(false);
        setProgresso(1);
        restaurarBarras();
      };

      const fadeOutAudio = () => {
        if (audio.paused) return;
        let volumeAtual = audio.volume;
        const step = volumeAtual / 10;
        const fadeInterval = setInterval(() => {
          if (volumeAtual > 0.1) {
            volumeAtual -= step;
            audio.volume = Math.max(0, volumeAtual);
          } else {
            clearInterval(fadeInterval);
            audio.pause();
            audio.volume = 1.0;
            setTocando(false);
            restaurarBarras();
          }
        }, 70);
      };

      const aoVirarPagina = () => {
        fadeOutAudio();
      };

      audio.addEventListener("loadedmetadata", aoCarregarMetadados);
      audio.addEventListener("timeupdate", aoAtualizarTempo);
      audio.addEventListener("ended", aoTerminar);
      window.addEventListener("paginaViradaComSucesso", aoVirarPagina);
      window.addEventListener("pausarTodosAudiosDiario", aoVirarPagina);

      return () => {
        restaurarBarras();
        audio.pause();
        audio.removeEventListener("loadedmetadata", aoCarregarMetadados);
        audio.removeEventListener("timeupdate", aoAtualizarTempo);
        audio.removeEventListener("ended", aoTerminar);
        window.removeEventListener("paginaViradaComSucesso", aoVirarPagina);
        window.removeEventListener("pausarTodosAudiosDiario", aoVirarPagina);
      };
    }, []);

    const animarBarrasPlay = () => {
      ondaBase.forEach((base, i) => {
        const variacao = Math.sin(Date.now() / 130 + i * 0.6) * 12;
        const novaAltura = Math.max(20, Math.min(88, base + variacao));
        if (barrasPlayerRef.current[i]) {
          barrasPlayerRef.current[i].style.height = `${novaAltura}%`;
        }
      });
      reqAnimRef.current = requestAnimationFrame(animarBarrasPlay);
    };

    const alternarPlayPause = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const audio = audioRef.current;

      if (!audio) return;

      if (!audio.paused) {
        audio.pause();
        if (reqAnimRef.current) cancelAnimationFrame(reqAnimRef.current);
        ondaBase.forEach((altura, i) => {
          if (barrasPlayerRef.current[i]) {
            barrasPlayerRef.current[i].style.height = `${altura}%`;
          }
        });
        setTocando(false);
      } else {
        window.dispatchEvent(new Event("pausarTodosAudiosDiario"));
        if (progresso >= 1) {
          audio.currentTime = 0;
          setProgresso(0);
        }

        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setTocando(true);
              animarBarrasPlay();
            })
            .catch((err) => {
              console.error("Erro ao reproduzir áudio:", err);
            });
        }
      }
    };

    const buscarPosicao = (e) => {
      e.stopPropagation();
      const audio = audioRef.current;
      if (!audio) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const posClique = Math.max(
        0,
        Math.min(1, (e.clientX - rect.left) / rect.width),
      );
      const total =
        audio.duration && isFinite(audio.duration)
          ? audio.duration
          : duracao || 180;
      audio.currentTime = posClique * total;
      setProgresso(posClique);
      setTempoAtual(Math.floor(posClique * total));
    };

    const formatarTempoPlayer = (segundos) => {
      const min = Math.floor(segundos / 60);
      const seg = Math.floor(segundos % 60);
      return `${min}:${seg.toString().padStart(2, "0")}`;
    };

    return (
      <div
        ref={containerPlayerRef}
        className={`containerInput containerPlayerAudio liquid ${classeName || ""}`}
      >
        <audio ref={audioRef} src={urlValida} preload="metadata" />

        <div className="wrapperBotaoAudio liquid">
          <button
            type="button"
            className="botaoAcaoAudio containerVerde"
            onPointerDownCapture={alternarPlayPause}
          >
            {tocando ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="6" y="4.5" width="4.5" height="15" rx="2.2" />
                <rect x="13.5" y="4.5" width="4.5" height="15" rx="2.2" />
              </svg>
            ) : (
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="currentColor"
                style={{ marginLeft: "2px" }}
              >
                <path d="M7 5.2C7 3.95 8.38 3.2 9.42 3.88L18.6 9.68C19.55 10.29 19.55 11.71 18.6 12.32L9.42 18.12C8.38 18.8 7 18.05 7 16.8V5.2Z" />
              </svg>
            )}
          </button>
        </div>

        <div className="areaCentralAudio">
          <div className="ondaVisualizer interativo" onClick={buscarPosicao}>
            {ondaBase.map((alturaInicial, index) => {
              const percentualBarra = (index + 1) / totalBarras;
              const ativa = percentualBarra <= progresso;
              return (
                <div
                  key={index}
                  ref={(el) => (barrasPlayerRef.current[index] = el)}
                  className={`barraOnda ${ativa ? "ativa" : ""}`}
                  style={{ height: `${alturaInicial}%` }}
                />
              );
            })}
          </div>
        </div>

        <span className="tempoPlayerAudio">
          {formatarTempoPlayer(tempoAtual)}/{formatarTempoPlayer(duracao)}
        </span>
      </div>
    );
  } else if (tipo === "selecao") {
    return (
      <div
        className={`containerInputSelecao liquid ${valor ? "ativo" : ""} ${classeName || ""}`}
        onClick={() => {
          if (aoAlterar) aoAlterar({ target: { value: !valor } });
        }}
      >
        {imagem && <Icone imagem={imagem} altura="3.4rem" largura="3.4rem" />}

        <span className="textoSelecao">{titulo}</span>

        <div className="areaCheckSelecao">
          <div className="bolinhaCinzaDesmarcada"></div>

          <AnimatePresence>
            {valor && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, ease: "linear" }}
                className="iconeCheckSelecao containerVerde"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <motion.polyline
                    points="4 12 9 17 20 6"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{
                      duration: 0.25,
                      ease: "easeOut",
                      delay: 0.05,
                    }}
                  />
                </svg>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  } else if (tipo === "data") {
    const parseDataSegura = (val) => {
      if (!val) return null;
      if (val instanceof Date) return val;
      if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
        const [ano, mes, dia] = val.split("-").map(Number);
        return new Date(ano, mes - 1, dia);
      }
      const d = new Date(val);
      return isNaN(d.getTime()) ? null : d;
    };

    const [mostrarCalendario, setMostrarCalendario] = useState(false);
    const [dataLocal, setDataLocal] = useState(() => parseDataSegura(valor));
    const [dataVisualizacao, setDataVisualizacao] = useState(
      () => parseDataSegura(valor) || new Date(),
    );
    const [modoVisao, setModoVisao] = useState("dias");
    const [direcaoAnimacao, setDirecaoAnimacao] = useState("nenhuma");
    const [posicao, setPosicao] = useState({ top: 0, left: 0 });

    const containerDataRef = useRef(null);
    const popoverRef = useRef(null);
    const atualizarPosicao = () => {
      if (!containerDataRef.current) return;

      const rect = containerDataRef.current.getBoundingClientRect();
      const popoverWidth = 275;
      const popoverHeight = 330;

      let top = rect.top - popoverHeight + 50;
      let left = rect.left + rect.width / 2 - popoverWidth / 2;
      if (top < 10) {
        top = rect.bottom + 8;
      }

      if (left + popoverWidth > window.innerWidth) {
        left = window.innerWidth - popoverWidth - 16;
      }

      if (left < 16) {
        left = 16;
      }

      setPosicao({ top, left });
    };

    useEffect(() => {
      if (valor !== undefined) {
        const novaData = parseDataSegura(valor);
        setDataLocal(novaData);
        if (novaData) setDataVisualizacao(novaData);
      }
    }, [valor]);

    useEffect(() => {
      const fecharAoClicarFora = (e) => {
        if (
          containerDataRef.current &&
          !containerDataRef.current.contains(e.target) &&
          popoverRef.current &&
          !popoverRef.current.contains(e.target)
        ) {
          setMostrarCalendario(false);
          setTimeout(() => setModoVisao("dias"), 300);
        }
      };
      document.addEventListener("mousedown", fecharAoClicarFora);
      return () =>
        document.removeEventListener("mousedown", fecharAoClicarFora);
    }, []);

    useEffect(() => {
      if (mostrarCalendario) {
        atualizarPosicao();
        window.addEventListener("scroll", atualizarPosicao, true);
        window.addEventListener("resize", atualizarPosicao);
        return () => {
          window.removeEventListener("scroll", atualizarPosicao, true);
          window.removeEventListener("resize", atualizarPosicao);
        };
      }
    }, [mostrarCalendario]);

    const mesesNomes = [
      "Janeiro",
      "Fevereiro",
      "Março",
      "Abril",
      "Maio",
      "Junho",
      "Julho",
      "Agosto",
      "Setembro",
      "Outubro",
      "Novembro",
      "Dezembro",
    ];
    const mesesCurtos = [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ];
    const diasSemanaLetras = ["D", "S", "T", "Q", "Q", "S", "S"];

    const formatarDataInput = (data) => {
      if (!data) return placeholder || "Selecionar data";
      return `${String(data.getDate()).padStart(2, "0")}/${String(
        data.getMonth() + 1,
      ).padStart(2, "0")}/${data.getFullYear()}`;
    };

    const navegar = (e, dir) => {
      e.stopPropagation();
      setDirecaoAnimacao(dir > 0 ? "direita" : "esquerda");
      if (modoVisao === "dias") {
        setDataVisualizacao(
          new Date(
            dataVisualizacao.getFullYear(),
            dataVisualizacao.getMonth() + dir,
            1,
          ),
        );
      } else if (modoVisao === "meses") {
        setDataVisualizacao(
          new Date(
            dataVisualizacao.getFullYear() + dir,
            dataVisualizacao.getMonth(),
            1,
          ),
        );
      } else if (modoVisao === "anos") {
        setDataVisualizacao(
          new Date(
            dataVisualizacao.getFullYear() + dir * 12,
            dataVisualizacao.getMonth(),
            1,
          ),
        );
      }
    };

    const trocarModoVisao = (e, novoModo) => {
      e.stopPropagation();
      if (modoVisao === "dias" && novoModo === "meses")
        setDirecaoAnimacao("cima");
      if (modoVisao === "meses" && novoModo === "anos")
        setDirecaoAnimacao("cima");
      if (modoVisao === "anos" && novoModo === "meses")
        setDirecaoAnimacao("baixo");
      if (modoVisao === "meses" && novoModo === "dias")
        setDirecaoAnimacao("baixo");
      setModoVisao(novoModo);
    };

    const gerarDias = () => {
      const ano = dataVisualizacao.getFullYear();
      const mes = dataVisualizacao.getMonth();
      const primeiroDia = new Date(ano, mes, 1);
      const ultimoDia = new Date(ano, mes + 1, 0);
      const dias = [];
      const ultimoDiaMesAnterior = new Date(ano, mes, 0).getDate();

      for (let i = primeiroDia.getDay() - 1; i >= 0; i--) {
        dias.push({
          dia: ultimoDiaMesAnterior - i,
          atual: false,
          data: new Date(ano, mes - 1, ultimoDiaMesAnterior - i),
        });
      }
      for (let i = 1; i <= ultimoDia.getDate(); i++) {
        dias.push({ dia: i, atual: true, data: new Date(ano, mes, i) });
      }

      const totalSlots = Math.max(35, Math.ceil(dias.length / 7) * 7);
      const vagasRestantes = totalSlots - dias.length;

      for (let i = 1; i <= vagasRestantes; i++) {
        dias.push({ dia: i, atual: false, data: new Date(ano, mes + 1, i) });
      }
      return dias;
    };

    const gerarAnos = () => {
      const anoAtual = dataVisualizacao.getFullYear();
      const anoInicial = anoAtual - (anoAtual % 12);
      return Array.from({ length: 12 }, (_, i) => anoInicial + i);
    };

    const isMesmoDia = (d1, d2) => {
      return (
        d1 &&
        d2 &&
        d1.getDate() === d2.getDate() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getFullYear() === d2.getFullYear()
      );
    };

    const variantesConteudo = {
      entrar: (dir) => {
        if (dir === "direita")
          return { opacity: 0, x: 18, scale: 0.96, filter: "blur(3px)" };
        if (dir === "esquerda")
          return { opacity: 0, x: -18, scale: 0.96, filter: "blur(3px)" };
        if (dir === "cima")
          return { opacity: 0, y: 15, scale: 0.92, filter: "blur(3px)" };
        if (dir === "baixo")
          return { opacity: 0, y: -15, scale: 1.08, filter: "blur(3px)" };
        return { opacity: 0, scale: 0.96 };
      },
      centro: { opacity: 1, x: 0, y: 0, scale: 1, filter: "blur(0px)" },
      sair: (dir) => {
        if (dir === "direita")
          return { opacity: 0, x: -18, scale: 0.96, filter: "blur(3px)" };
        if (dir === "esquerda")
          return { opacity: 0, x: 18, scale: 0.96, filter: "blur(3px)" };
        if (dir === "cima")
          return { opacity: 0, y: -15, scale: 1.08, filter: "blur(3px)" };
        if (dir === "baixo")
          return { opacity: 0, y: 15, scale: 0.92, filter: "blur(3px)" };
        return { opacity: 0, scale: 0.96 };
      },
    };

    const variantesTitulo = {
      entrar: (dir) => ({
        opacity: 0,
        y: dir === "cima" ? 8 : dir === "baixo" ? -8 : 0,
        x: dir === "direita" ? 10 : dir === "esquerda" ? -10 : 0,
      }),
      centro: { opacity: 1, y: 0, x: 0 },
      sair: (dir) => ({
        opacity: 0,
        y: dir === "cima" ? -8 : dir === "baixo" ? 8 : 0,
        x: dir === "direita" ? -10 : dir === "esquerda" ? 10 : 0,
      }),
    };

    const chaveAnimacao =
      modoVisao === "dias"
        ? `dias-${dataVisualizacao.getFullYear()}-${dataVisualizacao.getMonth()}`
        : modoVisao === "meses"
          ? `meses-${dataVisualizacao.getFullYear()}`
          : `anos-${Math.floor(dataVisualizacao.getFullYear() / 12)}`;

    const textoDataAtual = formatarDataInput(dataLocal);
    const anosLista = gerarAnos();

    const renderPortalCalendario = () => {
      return createPortal(
        <AnimatePresence>
          {mostrarCalendario && (
            <motion.div
              ref={popoverRef}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.95, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(6px)" }}
              transition={{
                duration: 0.22,
                ease: [0.16, 1, 0.3, 1],
                layout: { type: "spring", stiffness: 350, damping: 28 },
              }}
              className="popoverCalendario liquid"
              style={{
                top: posicao.top,
                left: posicao.left,
              }}
            >
              <header className="headerMiniCalendario liquid">
                <div className="acoesHeaderMini">
                  <div
                    className="botaoMudarMini liquid"
                    onClick={(e) => navegar(e, -1)}
                  >
                    <img src={iconeSeta} alt="Anterior" />
                  </div>
                </div>

                <div className="tituloHeaderCalendario">
                  <AnimatePresence
                    mode="wait"
                    custom={direcaoAnimacao}
                    initial={false}
                  >
                    {modoVisao === "dias" && (
                      <motion.div
                        key={`hd-${dataVisualizacao.getMonth()}-${dataVisualizacao.getFullYear()}`}
                        custom={direcaoAnimacao}
                        variants={variantesTitulo}
                        initial="entrar"
                        animate="centro"
                        exit="sair"
                        transition={{ duration: 0.18 }}
                        className="grupoTituloMini cursor-pointer"
                        onClick={(e) => trocarModoVisao(e, "meses")}
                      >
                        <span>
                          {mesesNomes[dataVisualizacao.getMonth()].substring(
                            0,
                            3,
                          )}
                        </span>
                        <span>{dataVisualizacao.getFullYear()}</span>
                      </motion.div>
                    )}

                    {modoVisao === "meses" && (
                      <motion.div
                        key={`hm-${dataVisualizacao.getFullYear()}`}
                        custom={direcaoAnimacao}
                        variants={variantesTitulo}
                        initial="entrar"
                        animate="centro"
                        exit="sair"
                        transition={{ duration: 0.18 }}
                        className="grupoTituloMini cursor-pointer"
                        onClick={(e) => trocarModoVisao(e, "anos")}
                      >
                        <span>{dataVisualizacao.getFullYear()}</span>
                      </motion.div>
                    )}

                    {modoVisao === "anos" && (
                      <motion.div
                        key={`ha-${anosLista[0]}`}
                        custom={direcaoAnimacao}
                        variants={variantesTitulo}
                        initial="entrar"
                        animate="centro"
                        exit="sair"
                        transition={{ duration: 0.18 }}
                        className="grupoTituloMini cursor-pointer"
                        onClick={(e) => trocarModoVisao(e, "dias")}
                      >
                        <span>
                          {anosLista[0]} - {anosLista[11]}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="acoesHeaderMini direita">
                  <button
                    type="button"
                    className="botaoIrParaHoje"
                    title="Focar em hoje"
                    onClick={(e) => {
                      e.stopPropagation();
                      const hoje = new Date();
                      setDirecaoAnimacao(
                        dataVisualizacao < hoje ? "direita" : "esquerda",
                      );
                      setDataVisualizacao(hoje);
                      setModoVisao("dias");
                    }}
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect
                        x="3"
                        y="4"
                        width="18"
                        height="18"
                        rx="2"
                        ry="2"
                      ></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                      <circle
                        cx="12"
                        cy="16"
                        r="2.2"
                        fill="currentColor"
                      ></circle>
                    </svg>
                  </button>

                  <div
                    className="botaoMudarMini avancar liquid"
                    onClick={(e) => navegar(e, 1)}
                  >
                    <img src={iconeSeta} alt="Próximo" />
                  </div>
                </div>
              </header>

              <div className="corpoMiniCalendario">
                <AnimatePresence
                  mode="wait"
                  custom={direcaoAnimacao}
                  initial={false}
                >
                  <motion.div
                    key={chaveAnimacao}
                    custom={direcaoAnimacao}
                    variants={variantesConteudo}
                    initial="entrar"
                    animate="centro"
                    exit="sair"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="wrapperAnimacaoCalendario"
                  >
                    {modoVisao === "dias" && (
                      <>
                        <div className="gradeDiasSemanaMini">
                          {diasSemanaLetras.map((letra, i) => (
                            <span
                              key={i}
                              className={
                                i === 0 || i === 6 ? "fimDeSemanaMini" : ""
                              }
                            >
                              {letra}
                            </span>
                          ))}
                        </div>
                        <div className="gradeDiasMini">
                          {gerarDias().map((item, i) => (
                            <div
                              key={i}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!item.atual) return;

                                setDataLocal(item.data);
                                setDataVisualizacao(item.data);

                                if (aoAlterar) {
                                  const ano = item.data.getFullYear();
                                  const mes = String(
                                    item.data.getMonth() + 1,
                                  ).padStart(2, "0");
                                  const dia = String(
                                    item.data.getDate(),
                                  ).padStart(2, "0");
                                  aoAlterar({
                                    target: { value: `${ano}-${mes}-${dia}` },
                                  });
                                }

                                setMostrarCalendario(false);
                                setTimeout(() => setModoVisao("dias"), 300);
                              }}
                              className={`itemGradeMini ${item.atual ? "atual" : "outro"} ${
                                isMesmoDia(item.data, dataLocal)
                                  ? "selecionado"
                                  : ""
                              } ${isMesmoDia(item.data, new Date()) ? "hoje" : ""}`}
                            >
                              {item.dia}
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {modoVisao === "meses" && (
                      <div className="gradeMesesAnosMini">
                        {mesesCurtos.map((mes, index) => (
                          <div
                            key={mes}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDirecaoAnimacao("baixo");
                              setDataVisualizacao(
                                new Date(
                                  dataVisualizacao.getFullYear(),
                                  index,
                                  1,
                                ),
                              );
                              setModoVisao("dias");
                            }}
                            className={`itemGradeMini pilula ${
                              dataVisualizacao.getMonth() === index &&
                              (!dataLocal ||
                                dataLocal.getFullYear() ===
                                  dataVisualizacao.getFullYear())
                                ? "selecionado"
                                : ""
                            }`}
                          >
                            {mes}
                          </div>
                        ))}
                      </div>
                    )}

                    {modoVisao === "anos" && (
                      <div className="gradeMesesAnosMini">
                        {anosLista.map((ano) => (
                          <div
                            key={ano}
                            onClick={(e) => {
                              e.stopPropagation();
                              setDirecaoAnimacao("baixo");
                              setDataVisualizacao(
                                new Date(ano, dataVisualizacao.getMonth(), 1),
                              );
                              setModoVisao("meses");
                            }}
                            className={`itemGradeMini pilula ${
                              dataVisualizacao.getFullYear() === ano
                                ? "selecionado"
                                : ""
                            }`}
                          >
                            {ano}
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      );
    };

    return (
      <motion.div
        ref={containerDataRef}
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInputDataWrapper ${classeName || ""}`}
      >
        <div
          className={`containerInputData liquid ${erro ? "campo-invalido" : ""}`}
          onClick={() => {
            if (mostrarCalendario) {
              setMostrarCalendario(false);
              setTimeout(() => setModoVisao("dias"), 300);
            } else {
              atualizarPosicao();
              setMostrarCalendario(true);
            }
          }}
        >
          <div className="textosInputData">
            <span className="tituloInputData">{titulo || "De"}</span>
            <div className="slotValorInputData">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={textoDataAtual}
                  initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className={
                    dataLocal ? "valorInputData" : "placeholderInputData"
                  }
                >
                  {textoDataAtual}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <Icone
            imagem={imagem || iconeCalendario}
            altura="2.8rem"
            largura="2.8rem"
          />
        </div>

        {renderPortalCalendario()}
      </motion.div>
    );
  } else if (tipo === "multiselect") {
    const [mostrarLista, setMostrarLista] = useState(false);
    const [posicao, setPosicao] = useState({ top: 0, left: 0, width: 0 });
    const containerRef = useRef(null);
    const popoverRef = useRef(null);
    const itensSelecionados = Array.isArray(valor) ? valor : [];
    const listaOpcoes = opcoes || [];

    const atualizarPosicao = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const popoverHeight = 280;

      let top = rect.bottom + 8;

      if (
        top + popoverHeight > window.innerHeight &&
        rect.top - popoverHeight - 75 > 0
      ) {
        top = rect.top - popoverHeight - 75;
      }

      setPosicao({ top, left: rect.left, width: rect.width });
    };

    useEffect(() => {
      const fecharAoClicarFora = (e) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(e.target) &&
          popoverRef.current &&
          !popoverRef.current.contains(e.target)
        ) {
          setMostrarLista(false);
        }
      };
      document.addEventListener("mousedown", fecharAoClicarFora);
      return () =>
        document.removeEventListener("mousedown", fecharAoClicarFora);
    }, []);

    useEffect(() => {
      if (mostrarLista) {
        atualizarPosicao();
        window.addEventListener("scroll", atualizarPosicao, true);
        window.addEventListener("resize", atualizarPosicao);
        return () => {
          window.removeEventListener("scroll", atualizarPosicao, true);
          window.removeEventListener("resize", atualizarPosicao);
        };
      }
    }, [mostrarLista]);

    const toggleItem = (id, e) => {
      e.stopPropagation();
      if (!aoAlterar) return;

      const novoValor = itensSelecionados.includes(id)
        ? itensSelecionados.filter((itemId) => itemId !== id)
        : [...itensSelecionados, id];

      aoAlterar({ target: { value: novoValor } });
    };

    const marcarTodas = (e) => {
      e.stopPropagation();
      if (aoAlterar)
        aoAlterar({ target: { value: listaOpcoes.map((op) => op.id) } });
    };

    const desmarcarTodas = (e) => {
      e.stopPropagation();
      if (aoAlterar) aoAlterar({ target: { value: [] } });
    };

    const getTextoDisplay = () => {
      if (itensSelecionados.length === 0)
        return placeholder || "Selecione a instituição";
      const nomes = listaOpcoes
        .filter((op) => itensSelecionados.includes(op.id))
        .map((op) => op.nome);
      return nomes.join(", ");
    };

    const textoAtual = getTextoDisplay();

    const renderPortalLista = () => {
      return createPortal(
        <AnimatePresence>
          {mostrarLista && (
            <motion.div
              ref={popoverRef}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.95, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(6px)" }}
              transition={{
                duration: 0.22,
                ease: [0.16, 1, 0.3, 1],
                layout: { type: "spring", stiffness: 350, damping: 28 },
              }}
              className="popoverMulti liquid"
              style={{
                top: posicao.top,
                left: posicao.left,
                width: posicao.width,
              }}
            >
              <header className="headerMulti">
                <span onClick={marcarTodas}>Selecionar todas</span>
                <span onClick={desmarcarTodas}>Desmarcar todas</span>
              </header>

              <div className="listaMulti scroll-liquid">
                {listaOpcoes.map((op) => {
                  const selecionado = itensSelecionados.includes(op.id);
                  return (
                    <div
                      key={op.id}
                      className={`itemMulti ${selecionado ? "ativo" : ""}`}
                      onClick={(e) => toggleItem(op.id, e)}
                    >
                      <img
                        src={op.imagem}
                        alt={op.nome}
                        className="avatarMulti"
                      />
                      <p className="nomeMulti">{op.nome}</p>

                      <div className="checkboxMulti">
                        <AnimatePresence>
                          {selecionado && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 25,
                              }}
                              className="checkboxMultiPreenchido containerVerde"
                            >
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="20 6 9 17 4 12"></polyline>
                              </svg>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  );
                })}
                {listaOpcoes.length === 0 && (
                  <p className="textoVazioMulti">Nenhuma opção disponível.</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      );
    };

    return (
      <motion.div
        ref={containerRef}
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInputDataWrapper ${classeName || ""}`}
      >
        <div
          className={`containerInputMulti liquid ${erro ? "campo-invalido" : ""}`}
          onClick={() => setMostrarLista(!mostrarLista)}
        >
          <div className="esquerdaInputMulti">
            <Icone imagem={imagem} altura="2.8rem" largura="2.8rem" />

            <div className="slotValorInputMulti">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={textoAtual}
                  initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className={
                    itensSelecionados.length > 0
                      ? "valorInputMulti"
                      : "placeholderInputMulti"
                  }
                >
                  {textoAtual}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <motion.svg
            animate={{ rotate: mostrarLista ? 180 : 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="setaDropdownMulti"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </motion.svg>
        </div>

        {renderPortalLista()}
      </motion.div>
    );
  } else if (tipo === "numero") {
    const [direcao, setDirecao] = useState(1);
    const valorNumerico = Number(valor) || 0;
    const tamanhoPasso = passo || 1;

    const lidarAjuste = (sinal) => {
      let novoValor = valorNumerico + sinal * tamanhoPasso;
      if (minimo !== undefined && novoValor < minimo) novoValor = minimo;
      if (maximo !== undefined && novoValor > maximo) novoValor = maximo;

      if (novoValor !== valorNumerico) {
        setDirecao(sinal > 0 ? 1 : -1);
        if (aoAlterar) aoAlterar({ target: { value: novoValor } });
      }
    };

    const variantsNumero = {
      entrar: (dir) => ({
        opacity: 0,
        y: dir > 0 ? 10 : -10,
        filter: "blur(3px)",
      }),
      centro: { opacity: 1, y: 0, filter: "blur(0px)" },
      sair: (dir) => ({
        opacity: 0,
        y: dir > 0 ? -10 : 10,
        filter: "blur(3px)",
      }),
    };

    const noMinimo = minimo !== undefined && valorNumerico <= minimo;
    const noMaximo = maximo !== undefined && valorNumerico >= maximo;

    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInputNumero liquid ${classeName || ""}`}
      >
        {imagem && (
          <Icone
            className="iconeInputNumero"
            imagem={imagem}
            altura="3.4rem"
            largura="3.4rem"
          />
        )}

        <div className="conteudoOpcaoNumero">
          <h4 className="tituloOpcaoNumero">{titulo}</h4>

          <div className="caixaControleNumero">
            <div className="valorControleNumero">
              <AnimatePresence mode="wait" custom={direcao} initial={false}>
                <motion.span
                  key={valorNumerico}
                  custom={direcao}
                  variants={variantsNumero}
                  initial="entrar"
                  animate="centro"
                  exit="sair"
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className={
                    placeholder ? "textoValorComUnidade" : "textoValorDestaque"
                  }
                >
                  {valorNumerico}
                  {placeholder ? ` ${placeholder}` : ""}
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="grupoBotoesNumero">
              <button
                type="button"
                className="btnAjusteNumero"
                onClick={() => lidarAjuste(1)}
                disabled={noMaximo}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>

              <button
                type="button"
                className="btnAjusteNumero"
                onClick={() => lidarAjuste(-1)}
                disabled={noMinimo}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
            </div>
          </div>

          {descricao && <p className="subtituloOpcaoNumero">{descricao}</p>}
        </div>
      </motion.div>
    );
  } else if (tipo === "hora") {
    const [mostrarHoraPopup, setMostrarHoraPopup] = useState(false);
    const containerHoraRef = useRef(null);
    const popoverHoraRef = useRef(null);
    const [posicaoHora, setPosicaoHora] = useState({ top: 0, left: 0 });
    const valorHoraStr = typeof valor === "string" && valor ? valor : "14:00";
    const [horaAtualStr, minutoAtualStr] = valorHoraStr.split(":");
    const horaNum = parseInt(horaAtualStr || "14", 10);
    const minutoNum = parseInt(minutoAtualStr || "00", 10);

    const atualizarPosicaoHora = () => {
      if (!containerHoraRef.current) return;
      const rect = containerHoraRef.current.getBoundingClientRect();
      const popoverWidth = 220;
      const popoverHeight = 250;
      let top = rect.top - popoverHeight - 8;
      let left = rect.left + rect.width / 2 - popoverWidth / 2;

      if (top < 10) {
        top = rect.bottom + 8;
      }
      if (left + popoverWidth > window.innerWidth) {
        left = window.innerWidth - popoverWidth - 16;
      }
      if (left < 16) {
        left = 16;
      }
      setPosicaoHora({ top, left });
    };

    useEffect(() => {
      const fecharAoClicarFora = (e) => {
        if (
          containerHoraRef.current &&
          !containerHoraRef.current.contains(e.target) &&
          popoverHoraRef.current &&
          !popoverHoraRef.current.contains(e.target)
        ) {
          setMostrarHoraPopup(false);
        }
      };
      document.addEventListener("mousedown", fecharAoClicarFora);
      return () =>
        document.removeEventListener("mousedown", fecharAoClicarFora);
    }, []);

    useEffect(() => {
      if (mostrarHoraPopup) {
        atualizarPosicaoHora();
        window.addEventListener("scroll", atualizarPosicaoHora, true);
        window.addEventListener("resize", atualizarPosicaoHora);
        return () => {
          window.removeEventListener("scroll", atualizarPosicaoHora, true);
          window.removeEventListener("resize", atualizarPosicaoHora);
        };
      }
    }, [mostrarHoraPopup]);

    const selecionarHorario = (novoH, novoM) => {
      const hFormatado = String(novoH).padStart(2, "0");
      const mFormatado = String(novoM).padStart(2, "0");
      const horarioFinal = `${hFormatado}:${mFormatado}`;
      if (aoAlterar) {
        aoAlterar({ target: { value: horarioFinal } });
      }
    };

    const horasLista = Array.from({ length: 24 }, (_, i) => i);
    const minutosLista = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

    const renderPortalHora = () => {
      return createPortal(
        <AnimatePresence>
          {mostrarHoraPopup && (
            <motion.div
              ref={popoverHoraRef}
              initial={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 8, scale: 0.95, filter: "blur(6px)" }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="popoverHora liquid"
              style={{
                top: posicaoHora.top,
                left: posicaoHora.left,
              }}
            >
              <div className="containerSeletorHorasMinutos">
                <div className="colunaSeletorTempo scroll-liquid">
                  <span className="tituloColunaTempo">Hora</span>
                  <div className="listaItensTempo">
                    {horasLista.map((h) => {
                      const hStr = String(h).padStart(2, "0");
                      const selecionado = h === horaNum;
                      return (
                        <div
                          key={`h-${h}`}
                          className={`itemTempoHora ${selecionado ? "selecionado" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            selecionarHorario(h, minutoNum);
                          }}
                        >
                          {hStr}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <span className="divisorDoisPontosTempo">:</span>

                <div className="colunaSeletorTempo scroll-liquid">
                  <span className="tituloColunaTempo">Min</span>
                  <div className="listaItensTempo">
                    {minutosLista.map((m) => {
                      const mStr = String(m).padStart(2, "0");
                      const selecionado = m === minutoNum;
                      return (
                        <div
                          key={`m-${m}`}
                          className={`itemTempoHora ${selecionado ? "selecionado" : ""}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            selecionarHorario(horaNum, m);
                          }}
                        >
                          {mStr}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      );
    };

    return (
      <motion.div
        ref={containerHoraRef}
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInputDataWrapper ${classeName || ""}`}
      >
        <div
          className={`containerInputData liquid ${erro ? "campo-invalido" : ""}`}
          onClick={() => setMostrarHoraPopup(!mostrarHoraPopup)}
        >
          <div className="textosInputData">
            <span className="tituloInputData">{titulo || "Hora"}</span>
            <div className="slotValorInputData">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={valorHoraStr}
                  initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="valorInputData"
                >
                  {valorHoraStr}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
          <Icone
            imagem={imagem || iconeCalendario}
            altura="2.8rem"
            largura="2.8rem"
          />
        </div>
        {renderPortalHora()}
      </motion.div>
    );
  } else if (tipo === "icone") {
    const ICONE_LIVRO_BRANCO_PADRAO =
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'><path d='M4 3.75C4 2.7835 4.7835 2 5.75 2H18.25C19.2165 2 20 2.7835 20 3.75V17.25C20 18.7688 18.7688 20 17.25 20H6.75C5.23122 20 4 18.7688 4 17.25V3.75ZM5.5 17.25C5.5 17.9404 6.05964 18.5 6.75 18.5H17.25C17.9404 18.5 18.5 17.9404 18.5 17.25V3.5H5.75C5.61193 3.5 5.5 3.61193 5.5 3.75V17.25Z'/></svg>";

    const CATEGORIAS_ICONES_PT = {
      Destaques: [
        { id: "mingcute:book-2-fill", rotulo: "Estudar" },
        { id: "mingcute:leaf-fill", rotulo: "Plantas" },
        { id: "mingcute:cap-fill", rotulo: "Aula" },
        { id: "mingcute:code-fill", rotulo: "Código" },
        { id: "mingcute:calculator-fill", rotulo: "Cálculo" },
        { id: "mingcute:fitness-fill", rotulo: "Treino" },
        { id: "mingcute:home-4-fill", rotulo: "Casa" },
        { id: "mingcute:coffee-fill", rotulo: "Pausa" },
        { id: "mingcute:target-fill", rotulo: "Meta" },
        { id: "mingcute:shopping-cart-fill", rotulo: "Compras" },
        { id: "mingcute:music-2-fill", rotulo: "Música" },
        { id: "mingcute:heartbeat-fill", rotulo: "Saúde" },
      ],
      Estudos: [
        { id: "mingcute:book-2-fill", rotulo: "Leitura" },
        { id: "mingcute:notebook-fill", rotulo: "Resumo" },
        { id: "mingcute:cap-fill", rotulo: "Faculdade" },
        { id: "mingcute:calculator-fill", rotulo: "Matemática" },
        { id: "mingcute:flask-fill", rotulo: "Química" },
        { id: "mingcute:atom-fill", rotulo: "Física" },
        { id: "mingcute:dna-fill", rotulo: "Biologia" },
        { id: "mingcute:earth-fill", rotulo: "Geografia" },
        { id: "mingcute:building-3-fill", rotulo: "História" },
        { id: "mingcute:translate-fill", rotulo: "Idiomas" },
        { id: "mingcute:code-fill", rotulo: "Programar" },
        { id: "mingcute:presentation-fill", rotulo: "Seminário" },
      ],
      Rotina: [
        { id: "mingcute:home-4-fill", rotulo: "Casa" },
        { id: "mingcute:broom-fill", rotulo: "Limpar" },
        { id: "mingcute:bowl-fill", rotulo: "Cozinhar" },
        { id: "mingcute:shopping-bag-2-fill", rotulo: "Mercado" },
        { id: "mingcute:leaf-fill", rotulo: "Jardim" },
        { id: "mingcute:t-shirt-fill", rotulo: "Roupas" },
        { id: "mingcute:dog-fill", rotulo: "Pet" },
        { id: "mingcute:car-fill", rotulo: "Veículo" },
        { id: "mingcute:wallet-fill", rotulo: "Finanças" },
        { id: "mingcute:briefcase-fill", rotulo: "Trabalho" },
        { id: "mingcute:mail-fill", rotulo: "E-mails" },
        { id: "mingcute:calendar-fill", rotulo: "Agenda" },
      ],
      Saúde: [
        { id: "mingcute:fitness-fill", rotulo: "Academia" },
        { id: "mingcute:walk-fill", rotulo: "Caminhada" },
        { id: "mingcute:riding-fill", rotulo: "Bicicleta" },
        { id: "mingcute:water-fill", rotulo: "Água" },
        { id: "mingcute:apple-fill", rotulo: "Dieta" },
        { id: "mingcute:moon-fill", rotulo: "Dormir" },
        { id: "mingcute:heartbeat-fill", rotulo: "Saúde" },
        { id: "mingcute:pill-fill", rotulo: "Remédio" },
        { id: "mingcute:brain-fill", rotulo: "Mente" },
        { id: "mingcute:happy-fill", rotulo: "Feliz" },
        { id: "mingcute:sun-fill", rotulo: "Manhã" },
        { id: "mingcute:pulse-fill", rotulo: "Cardio" },
      ],
      Lazer: [
        { id: "mingcute:game-2-fill", rotulo: "Jogos" },
        { id: "mingcute:movie-fill", rotulo: "Filme" },
        { id: "mingcute:music-2-fill", rotulo: "Música" },
        { id: "mingcute:headphone-fill", rotulo: "Podcast" },
        { id: "mingcute:palette-fill", rotulo: "Pintura" },
        { id: "mingcute:camera-fill", rotulo: "Fotos" },
        { id: "mingcute:flight-takeoff-fill", rotulo: "Viagem" },
        { id: "mingcute:tent-fill", rotulo: "Passeio" },
        { id: "mingcute:coffee-fill", rotulo: "Café" },
        { id: "mingcute:gift-fill", rotulo: "Presente" },
        { id: "mingcute:user-group-fill", rotulo: "Amigos" },
        { id: "mingcute:music-fill", rotulo: "Instrumento" },
      ],
    };

    const [mostrarModalIcones, setMostrarModalIcones] = useState(false);
    const [categoriaAtiva, setCategoriaAtiva] = useState("Destaques");
    const [termoBusca, setTermoBusca] = useState("");
    const [listaIconesApi, setListaIconesApi] = useState([]);
    const [carregandoIcones, setCarregandoIcones] = useState(false);

    const containerIconeRef = useRef(null);
    const popoverIconesRef = useRef(null);
    const [posicaoPopover, setPosicaoPopover] = useState({ top: 0, left: 0 });

    const iconeAtual =
      typeof valor === "string" && valor ? valor : ICONE_LIVRO_BRANCO_PADRAO;

    const converterIconifyParaUrlBranca = (iconeStr) => {
      if (!iconeStr) return ICONE_LIVRO_BRANCO_PADRAO;
      if (
        iconeStr.startsWith("data:image/svg+xml") ||
        iconeStr.startsWith("blob:") ||
        iconeStr.startsWith("http")
      ) {
        return iconeStr.replace("color=%231a2e20", "color=white");
      }
      return `https://api.iconify.design/${iconeStr.replace(":", "/")}.svg?color=white`;
    };

    const traduzirNomesLoteParaPt = async (arrayNomesEn, signal) => {
      const queryStr = arrayNomesEn.join(" | ");
      if (cacheTraducao.has(queryStr)) {
        return cacheTraducao.get(queryStr);
      }
      try {
        const res = await fetch(
          `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(queryStr)}`,
          { signal },
        );
        const data = await res.json();
        const traducaoCompleta = data[0].map((bloco) => bloco[0]).join("");
        const arrayTraduzido = traducaoCompleta.split("|").map((n) => n.trim());
        cacheTraducao.set(queryStr, arrayTraduzido);
        return arrayTraduzido;
      } catch (error) {
        return arrayNomesEn;
      }
    };

    useEffect(() => {
      const textoLimpo = termoBusca.trim();
      if (textoLimpo.length < 2) {
        setListaIconesApi([]);
        setCarregandoIcones(false);
        return;
      }

      const controler = new AbortController();
      setCarregandoIcones(true);

      const buscarNaApi = async () => {
        try {
          const termoIngles = await traduzirParaIngles(
            textoLimpo,
            controler.signal,
          );

          if (cacheBuscaIcones.has(termoIngles)) {
            setListaIconesApi(cacheBuscaIcones.get(termoIngles));
            setCarregandoIcones(false);
            return;
          }

          const resposta = await fetch(
            `https://api.iconify.design/search?query=${encodeURIComponent(
              termoIngles,
            )}&prefixes=mingcute,solar,iconamoon,fluent,lucide&limit=24`,
            { signal: controler.signal },
          );

          const dados = await resposta.json();

          if (dados && Array.isArray(dados.icons) && dados.icons.length > 0) {
            const idsOriginais = dados.icons;
            const nomesEn = idsOriginais.map(
              (id) => id.split(":")[1]?.replace(/-/g, " ") || "icone",
            );

            const nomesPt = await traduzirNomesLoteParaPt(
              nomesEn,
              controler.signal,
            );

            const resultadoFinal = idsOriginais.map((idIcone, idx) => {
              const nomeTraduzido = nomesPt[idx] || nomesEn[idx];
              const primeiroNome = nomeTraduzido.split(" ")[0];
              return {
                id: idIcone,
                rotulo: primeiroNome,
              };
            });

            cacheBuscaIcones.set(termoIngles, resultadoFinal);
            setListaIconesApi(resultadoFinal);
          } else {
            setListaIconesApi([]);
          }
        } catch (err) {
          if (err.name !== "AbortError") console.error("Erro na API:", err);
        } finally {
          setCarregandoIcones(false);
        }
      };

      const timer = setTimeout(buscarNaApi, 450);
      return () => {
        clearTimeout(timer);
        controler.abort();
      };
    }, [termoBusca]);

    const atualizarPosicaoPopover = () => {
      if (!containerIconeRef.current) return;
      const rect = containerIconeRef.current.getBoundingClientRect();
      const popoverWidth = 360;
      const popoverHeight = 420;
      let top = rect.bottom + 10;
      let left = rect.right - popoverWidth;

      if (top + popoverHeight > window.innerHeight - 12) {
        top = Math.max(12, rect.top - popoverHeight - 10);
      }
      if (left < 16) left = 16;
      if (left + popoverWidth > window.innerWidth - 16) {
        left = window.innerWidth - popoverWidth - 16;
      }
      setPosicaoPopover({ top, left });
    };

    useEffect(() => {
      const fecharAoClicarFora = (e) => {
        if (
          containerIconeRef.current &&
          !containerIconeRef.current.contains(e.target) &&
          popoverIconesRef.current &&
          !popoverIconesRef.current.contains(e.target)
        ) {
          setMostrarModalIcones(false);
        }
      };
      document.addEventListener("mousedown", fecharAoClicarFora);
      return () =>
        document.removeEventListener("mousedown", fecharAoClicarFora);
    }, []);

    useEffect(() => {
      if (mostrarModalIcones) {
        atualizarPosicaoPopover();
        window.addEventListener("scroll", atualizarPosicaoPopover, true);
        window.addEventListener("resize", atualizarPosicaoPopover);
        return () => {
          window.removeEventListener("scroll", atualizarPosicaoPopover, true);
          window.removeEventListener("resize", atualizarPosicaoPopover);
        };
      }
    }, [mostrarModalIcones]);

    const selecionarIcone = (idOuUrl) => {
      const urlFinal = converterIconifyParaUrlBranca(idOuUrl);
      if (aoAlterar) aoAlterar({ target: { value: urlFinal } });
      setMostrarModalIcones(false);
    };

    const lidarUploadArquivoProprio = (e) => {
      const arquivo = e.target.files?.[0];
      if (arquivo) {
        if (
          ![
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "image/svg+xml",
          ].includes(arquivo.type) ||
          arquivo.size > 15 * 1024 * 1024
        ) {
          window.alert(
            "Use uma imagem JPG, PNG, WebP, GIF ou SVG de até 15 MB.",
          );
          return;
        }
        const leitor = new FileReader();
        leitor.onload = () => {
          if (aoAlterar)
            aoAlterar({ target: { value: String(leitor.result) } });
          setMostrarModalIcones(false);
        };
        leitor.onerror = () => window.alert("Não foi possível ler o ícone.");
        leitor.readAsDataURL(arquivo);
      }
    };

    const itensExibidos =
      termoBusca.trim().length >= 2
        ? listaIconesApi
        : CATEGORIAS_ICONES_PT[categoriaAtiva] ||
          CATEGORIAS_ICONES_PT.Destaques;

    const renderPortalSeletorIconeApi = () => {
      return createPortal(
        <AnimatePresence>
          {mostrarModalIcones && (
            <motion.div
              ref={popoverIconesRef}
              initial={{ opacity: 0, y: 12, scale: 0.96, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 10, scale: 0.96, filter: "blur(6px)" }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="popoverSeletorIconesAvancado liquid"
              style={{ top: posicaoPopover.top, left: posicaoPopover.left }}
            >
              <div className="cabecalhoSeletorIconesAvancado">
                <div className="textosCabecalhoSeletorIcones">
                  <h4>Biblioteca de ícones</h4>
                  <span>Escolha um ícone ou envie do computador</span>
                </div>
                <button
                  type="button"
                  className="botaoUploadPcAvancado liquid"
                  onClick={(e) => {
                    e.stopPropagation();
                    inputArquivoRef.current?.click();
                  }}
                >
                  Enviar foto
                </button>
              </div>

              <div className="caixaBuscaIcones liquid">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  placeholder="Pesquisar ícones..."
                  value={termoBusca}
                  onChange={(e) => setTermoBusca(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                />
                {termoBusca && (
                  <button
                    type="button"
                    className="btnLimparBuscaIcone"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTermoBusca("");
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>

              {termoBusca.trim().length < 2 && (
                <div className="abasCategoriasIcones">
                  {Object.keys(CATEGORIAS_ICONES_PT).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`pilulaCategoriaIcone ${
                        categoriaAtiva === cat
                          ? "ativa containerVerde"
                          : "liquid"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCategoriaAtiva(cat);
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              <div className="gradeIconesScrollavelAvancado scroll-liquid">
                {carregandoIcones ? (
                  Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={`skel-${i}`}
                      className="esqueletoIconeGrid liquid"
                    >
                      <div className="esqueletoBola"></div>
                      <div className="esqueletoTexto"></div>
                    </div>
                  ))
                ) : itensExibidos.length > 0 ? (
                  <AnimatePresence mode="popLayout">
                    {itensExibidos.map((item, idx) => {
                      const urlSvgBranco = converterIconifyParaUrlBranca(
                        item.id,
                      );
                      const selecionado = iconeAtual === urlSvgBranco;
                      return (
                        <motion.div
                          layout
                          initial={{ opacity: 0, scale: 0.3 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.3 }}
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 25,
                          }}
                          key={`${item.id}-${idx}`}
                          className={`opcaoIconeGridAvancado liquid ${
                            selecionado ? "selecionado" : ""
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            selecionarIcone(item.id);
                          }}
                          title={item.rotulo}
                        >
                          <Icone
                            imagem={urlSvgBranco}
                            largura="2.85rem"
                            altura="2.85rem"
                          />
                          <span className="legendaItemIconeGrade">
                            {item.rotulo}
                          </span>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                ) : (
                  <p className="textoVazioBuscaIcones">
                    Nenhum ícone encontrado para "{termoBusca}".
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      );
    };

    const isImagemPC = iconeAtual && iconeAtual.startsWith("blob:");

    return (
      <motion.div
        ref={containerIconeRef}
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInputDataWrapper ${classeName || ""}`}
      >
        <input
          type="file"
          accept="image/*"
          ref={inputArquivoRef}
          style={{ display: "none" }}
          onChange={lidarUploadArquivoProprio}
        />

        <div
          className={`gatilhoInputIconeTarefa liquid ${
            mostrarModalIcones ? "aberto" : ""
          } ${erro ? "campo-invalido" : ""}`}
          onClick={() => setMostrarModalIcones(!mostrarModalIcones)}
        >
          <div className="miniMolduraIconeSelecionado liquid">
            <AnimatePresence mode="wait">
              <motion.div
                key={iconeAtual}
                initial={{ opacity: 0, scale: 0.3, rotate: -60 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.3, rotate: 60 }}
                transition={{ type: "spring", stiffness: 350, damping: 22 }}
                className={`wrapperAnimacaoIconeSelecionado ${isImagemPC ? "modoImagemPC" : ""}`}
              >
                <Icone
                  imagem={converterIconifyParaUrlBranca(iconeAtual)}
                  altura={isImagemPC ? "100%" : "2.2rem"}
                  largura={isImagemPC ? "100%" : "2.2rem"}
                />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="textosGatilhoIconeTarefa">
            <span className="rotuloPrincipalGatilhoIcone">Trocar ícone</span>
            <span className="subtituloGatilhoIcone">Abrir biblioteca</span>
          </div>
        </div>

        {renderPortalSeletorIconeApi()}
      </motion.div>
    );
  } else if (tipo === "codigo") {
    const lidarAlteracaoCodigo = (e) => {
      let val = e.target.value
        .toUpperCase()
        .replace(/[^A-HJ-NP-Z2-9]/g, "")
        .slice(0, 6);

      const eventoFalso = { target: { value: val } };
      if (aoAlterar) aoAlterar(eventoFalso);
    };

    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInputCodigo liquid-suave ${classeName || ""} ${erro ? "campo-invalido" : ""}`}
      >
        {imagem && (
          <Icone
            className="iconeInputCodigo"
            imagem={imagem}
            altura="2.7rem"
            largura="2.7rem"
          />
        )}
        <input
          type="text"
          className="inputCodigoFormatado"
          placeholder={placeholder || "XXXXXX"}
          value={valor}
          onChange={lidarAlteracaoCodigo}
          onBlur={aoPerderFoco}
          onKeyDown={aoPressionarTecla}
          spellCheck={false}
          maxLength={6}
        />
      </motion.div>
    );
  } else if (tipo === "horario") {
    const [mostrarRelogio, setMostrarRelogio] = useState(false);
    const [modoRelogio, setModoRelogio] = useState("hora");
    const [arrastando, setArrastando] = useState(false);
    const [posicaoRelogio, setPosicaoRelogio] = useState({ top: 0, left: 0 });

    const containerRelogioRef = useRef(null);
    const popoverRelogioRef = useRef(null);
    const mostradorRef = useRef(null);
    const editandoRef = useRef(null);

    const valorSeguro =
      typeof valor === "string" && /^\d{1,2}:\d{1,2}$/.test(valor) ? valor : "";

    const [hInicial, mInicial] = valorSeguro
      ? valorSeguro.split(":").map((n) => parseInt(n, 10))
      : [14, 30];

    const [horaLocal, setHoraLocal] = useState(hInicial);
    const [minutoLocal, setMinutoLocal] = useState(mInicial);
    const [textoHora, setTextoHora] = useState(
      String(hInicial).padStart(2, "0"),
    );
    const [textoMinuto, setTextoMinuto] = useState(
      String(mInicial).padStart(2, "0"),
    );

    const calcularAnguloContinuo = (atual, alvo) => {
      const atualNorm = ((atual % 360) + 360) % 360;
      const diff = ((alvo - atualNorm + 540) % 360) - 180;
      return atual + diff;
    };

    const [anguloHoraCont, setAnguloHoraCont] = useState((hInicial % 12) * 30);
    const [anguloMinutoCont, setAnguloMinutoCont] = useState(mInicial * 6);

    useEffect(() => {
      if (arrastando) return;
      const alvoH = (horaLocal % 12) * 30;
      const alvoM = minutoLocal * 6;
      setAnguloHoraCont((prev) => calcularAnguloContinuo(prev, alvoH));
      setAnguloMinutoCont((prev) => calcularAnguloContinuo(prev, alvoM));
    }, [horaLocal, minutoLocal, arrastando]);

    useEffect(() => {
      if (valorSeguro) {
        const [h, m] = valorSeguro.split(":").map((n) => parseInt(n, 10));
        if (!isNaN(h) && !isNaN(m)) {
          setHoraLocal(h);
          setMinutoLocal(m);
          if (editandoRef.current !== "hora") {
            setTextoHora(String(h).padStart(2, "0"));
          }
          if (editandoRef.current !== "minuto") {
            setTextoMinuto(String(m).padStart(2, "0"));
          }
        }
      }
    }, [valorSeguro]);

    const emitirHorario = (h, m, formatarCampos = true) => {
      const hClamp = Math.min(23, Math.max(0, h));
      const mClamp = Math.min(59, Math.max(0, m));
      setHoraLocal(hClamp);
      setMinutoLocal(mClamp);
      if (formatarCampos) {
        setTextoHora(String(hClamp).padStart(2, "0"));
        setTextoMinuto(String(mClamp).padStart(2, "0"));
      }
      if (aoAlterar) {
        aoAlterar({
          target: {
            value: `${String(hClamp).padStart(2, "0")}:${String(mClamp).padStart(2, "0")}`,
          },
        });
      }
    };

    const fecharEFormatar = () => {
      editandoRef.current = null;
      emitirHorario(horaLocal, minutoLocal, true);
      setMostrarRelogio(false);
      setModoRelogio("hora");
    };

    const atualizarPosicaoRelogio = () => {
      if (!containerRelogioRef.current) return;
      const rect = containerRelogioRef.current.getBoundingClientRect();
      const popoverWidth = 285;
      const popoverHeight = 365;

      let top = rect.top - popoverHeight - 10;
      let left = rect.left + rect.width / 2 - popoverWidth / 2;

      if (top < 12) top = rect.bottom + 10;
      if (left + popoverWidth > window.innerWidth - 16) {
        left = window.innerWidth - popoverWidth - 16;
      }
      if (left < 16) left = 16;

      setPosicaoRelogio({ top, left });
    };

    useEffect(() => {
      const fecharAoClicarFora = (e) => {
        if (
          containerRelogioRef.current &&
          !containerRelogioRef.current.contains(e.target) &&
          popoverRelogioRef.current &&
          !popoverRelogioRef.current.contains(e.target)
        ) {
          fecharEFormatar();
        }
      };
      document.addEventListener("mousedown", fecharAoClicarFora);
      return () =>
        document.removeEventListener("mousedown", fecharAoClicarFora);
    }, [horaLocal, minutoLocal]);

    useEffect(() => {
      if (mostrarRelogio) {
        atualizarPosicaoRelogio();
        window.addEventListener("scroll", atualizarPosicaoRelogio, true);
        window.addEventListener("resize", atualizarPosicaoRelogio);
        return () => {
          window.removeEventListener("scroll", atualizarPosicaoRelogio, true);
          window.removeEventListener("resize", atualizarPosicaoRelogio);
        };
      }
    }, [mostrarRelogio]);

    const calcularPeloPonteiro = (clientX, clientY) => {
      if (!mostradorRef.current) return;
      editandoRef.current = null;
      const rect = mostradorRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let angulo =
        Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI) + 90;
      if (angulo < 0) angulo += 360;

      if (modoRelogio === "hora") {
        setAnguloHoraCont((prev) => calcularAnguloContinuo(prev, angulo));
        const h12 = Math.round(angulo / 30) % 12;
        const ehTardeNoite = horaLocal >= 12;
        emitirHorario(ehTardeNoite ? h12 + 12 : h12, minutoLocal, true);
      } else {
        setAnguloMinutoCont((prev) => calcularAnguloContinuo(prev, angulo));
        const novoM = Math.round(angulo / 6) % 60;
        emitirHorario(horaLocal, novoM, true);
      }
    };

    useEffect(() => {
      if (!arrastando) return;
      const aoMover = (e) => calcularPeloPonteiro(e.clientX, e.clientY);
      const aoSoltar = () => setArrastando(false);
      window.addEventListener("pointermove", aoMover);
      window.addEventListener("pointerup", aoSoltar);
      return () => {
        window.removeEventListener("pointermove", aoMover);
        window.removeEventListener("pointerup", aoSoltar);
      };
    }, [arrastando, modoRelogio, horaLocal, minutoLocal]);

    const ehTardeNoite = horaLocal >= 12;
    const textoExibido = valorSeguro || placeholder || "Selecionar";

    const numerosMostrador = Array.from({ length: 12 }, (_, i) => {
      const idx = i === 0 ? 12 : i;
      const rad = (i * 30 - 90) * (Math.PI / 180);
      const x = 100 + 72 * Math.cos(rad);
      const y = 100 + 72 * Math.sin(rad);

      const rotulo =
        modoRelogio === "hora"
          ? ehTardeNoite
            ? i === 0
              ? "12"
              : String(i + 12)
            : String(i).padStart(2, "0")
          : String(i * 5).padStart(2, "0");

      const ativo =
        modoRelogio === "hora"
          ? horaLocal % 12 === i
          : Math.round(minutoLocal / 5) % 12 === i;

      return { idx, x, y, rotulo, ativo };
    });

    const renderPortalRelogio = () =>
      createPortal(
        <AnimatePresence>
          {mostrarRelogio && (
            <motion.div
              ref={popoverRelogioRef}
              initial={{ opacity: 0, y: 12, scale: 0.95, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(6px)" }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="popoverRelogio liquid"
              style={{ top: posicaoRelogio.top, left: posicaoRelogio.left }}
            >
              <div className="topoPopoverRelogio">
                <div className="seletorPeriodoRelogio liquid">
                  <button
                    type="button"
                    className={`btnPeriodoRelogio ${!ehTardeNoite ? "ativo containerVerdeClaro" : ""}`}
                    onClick={() => {
                      editandoRef.current = null;
                      emitirHorario(horaLocal % 12, minutoLocal, true);
                    }}
                  >
                    00–11h
                  </button>
                  <button
                    type="button"
                    className={`btnPeriodoRelogio ${ehTardeNoite ? "ativo containerVerdeClaro" : ""}`}
                    onClick={() => {
                      editandoRef.current = null;
                      emitirHorario((horaLocal % 12) + 12, minutoLocal, true);
                    }}
                  >
                    12–23h
                  </button>
                </div>

                <button
                  type="button"
                  className="btnAgoraRelogio liquid"
                  onClick={() => {
                    editandoRef.current = null;
                    const agora = new Date();
                    emitirHorario(agora.getHours(), agora.getMinutes(), true);
                  }}
                >
                  Agora
                </button>
              </div>

              <div
                ref={mostradorRef}
                className={`mostradorRelogio liquid ${arrastando ? "arrastando" : ""}`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  setArrastando(true);
                  calcularPeloPonteiro(e.clientX, e.clientY);
                }}
              >
                <svg viewBox="0 0 200 200" className="svgRelogio">
                  {Array.from({ length: 60 }, (_, i) => {
                    const ang = (i * 6 - 90) * (Math.PI / 180);
                    const r1 = i % 5 === 0 ? 88 : 91;
                    const r2 = 95;
                    return (
                      <line
                        key={i}
                        x1={100 + r1 * Math.cos(ang)}
                        y1={100 + r1 * Math.sin(ang)}
                        x2={100 + r2 * Math.cos(ang)}
                        y2={100 + r2 * Math.sin(ang)}
                        stroke="currentColor"
                        strokeWidth={i % 5 === 0 ? "1.8" : "1"}
                        opacity={i % 5 === 0 ? "0.35" : "0.16"}
                        strokeLinecap="round"
                      />
                    );
                  })}

                  <line
                    x1="100"
                    y1="100"
                    x2="100"
                    y2="56"
                    className={`ponteiroRelogio ponteiroHora ${
                      modoRelogio === "hora" ? "ativo" : ""
                    } ${arrastando && modoRelogio === "hora" ? "arrastando" : ""}`}
                    style={{ transform: `rotate(${anguloHoraCont}deg)` }}
                  />

                  <line
                    x1="100"
                    y1="100"
                    x2="100"
                    y2="38"
                    className={`ponteiroRelogio ponteiroMinuto ${
                      modoRelogio === "minuto" ? "ativo" : ""
                    } ${arrastando && modoRelogio === "minuto" ? "arrastando" : ""}`}
                    style={{ transform: `rotate(${anguloMinutoCont}deg)` }}
                  />

                  <circle
                    cx="100"
                    cy="100"
                    r="5.5"
                    className="pinoCentralRelogio"
                  />
                </svg>

                {numerosMostrador.map((n) => (
                  <span
                    key={n.idx}
                    className={`numeroMostradorRelogio ${
                      n.ativo ? "ativo containerVerdeClaro" : ""
                    }`}
                    style={{
                      left: `${(n.x / 200) * 100}%`,
                      top: `${(n.y / 200) * 100}%`,
                    }}
                  >
                    {n.rotulo}
                  </span>
                ))}
              </div>

              <div className="camposDigitaveisRelogio">
                <div className="campoUnidadeRelogio">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={textoHora}
                    onFocus={(e) => {
                      editandoRef.current = "hora";
                      setModoRelogio("hora");
                      e.target.select();
                    }}
                    onChange={(e) => {
                      const limpo = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 2);
                      setTextoHora(limpo);
                      if (limpo !== "") {
                        const num = Math.min(23, parseInt(limpo, 10));
                        emitirHorario(num, minutoLocal, false);
                      }
                    }}
                    onBlur={() => {
                      editandoRef.current = null;
                      const num =
                        textoHora === ""
                          ? horaLocal
                          : Math.min(23, parseInt(textoHora, 10));
                      emitirHorario(num, minutoLocal, true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") fecharEFormatar();
                    }}
                    className={`inputDigitoRelogio liquid ${
                      modoRelogio === "hora" ? "ativo" : ""
                    }`}
                    aria-label="Hora"
                  />
                  <span className="legendaDigitoRelogio">Hora</span>
                </div>

                <span className="separadorDigitoRelogio">:</span>

                <div className="campoUnidadeRelogio">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={textoMinuto}
                    onFocus={(e) => {
                      editandoRef.current = "minuto";
                      setModoRelogio("minuto");
                      e.target.select();
                    }}
                    onChange={(e) => {
                      const limpo = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 2);
                      setTextoMinuto(limpo);
                      if (limpo !== "") {
                        const num = Math.min(59, parseInt(limpo, 10));
                        emitirHorario(horaLocal, num, false);
                      }
                    }}
                    onBlur={() => {
                      editandoRef.current = null;
                      const num =
                        textoMinuto === ""
                          ? minutoLocal
                          : Math.min(59, parseInt(textoMinuto, 10));
                      emitirHorario(horaLocal, num, true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") fecharEFormatar();
                    }}
                    className={`inputDigitoRelogio liquid ${
                      modoRelogio === "minuto" ? "ativo" : ""
                    }`}
                    aria-label="Minuto"
                  />
                  <span className="legendaDigitoRelogio">Minuto</span>
                </div>

                <button
                  type="button"
                  className="btnConfirmarRelogio containerVerde"
                  onClick={fecharEFormatar}
                >
                  OK
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      );

    return (
      <motion.div
        ref={containerRelogioRef}
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInputDataWrapper ${classeName || ""}`}
      >
        <div
          className={`containerInputHorarioCard liquid ${erro ? "campo-invalido" : ""}`}
          onClick={() => {
            if (mostrarRelogio) {
              fecharEFormatar();
            } else {
              atualizarPosicaoRelogio();
              setMostrarRelogio(true);
            }
          }}
        >
          <Icone
            imagem={imagem || iconeCalendario}
            altura="3rem"
            largura="3rem"
          />

          <div className="textosInputData">
            <span className="tituloInputData">
              {titulo || "Horário aproximado"}
            </span>
            <div className="slotValorInputData">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={textoExibido}
                  initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className={
                    valorSeguro ? "valorInputData" : "placeholderInputData"
                  }
                >
                  {textoExibido}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <svg
            className="setaInputCardDireita"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>

        {renderPortalRelogio()}
      </motion.div>
    );
  } else if (tipo === "select") {
    const [mostrarSelect, setMostrarSelect] = useState(false);
    const [posicaoSelect, setPosicaoSelect] = useState({
      top: 0,
      left: 0,
      width: 0,
    });
    const containerSelectRef = useRef(null);
    const popoverSelectRef = useRef(null);
    const listaOpcoes = Array.isArray(opcoes) ? opcoes : [];

    const atualizarPosicaoSelect = () => {
      if (!containerSelectRef.current) return;
      const rect = containerSelectRef.current.getBoundingClientRect();
      const popoverHeight = 280;

      let top = rect.bottom + 8;
      if (
        top + popoverHeight > window.innerHeight - 12 &&
        rect.top - popoverHeight - 8 > 0
      ) {
        top = rect.top - popoverHeight - 8;
      }

      setPosicaoSelect({ top, left: rect.left, width: rect.width });
    };

    useEffect(() => {
      const fecharAoClicarFora = (e) => {
        if (
          containerSelectRef.current &&
          !containerSelectRef.current.contains(e.target) &&
          popoverSelectRef.current &&
          !popoverSelectRef.current.contains(e.target)
        ) {
          setMostrarSelect(false);
        }
      };
      document.addEventListener("mousedown", fecharAoClicarFora);
      return () =>
        document.removeEventListener("mousedown", fecharAoClicarFora);
    }, []);

    useEffect(() => {
      if (mostrarSelect) {
        atualizarPosicaoSelect();
        window.addEventListener("scroll", atualizarPosicaoSelect, true);
        window.addEventListener("resize", atualizarPosicaoSelect);
        return () => {
          window.removeEventListener("scroll", atualizarPosicaoSelect, true);
          window.removeEventListener("resize", atualizarPosicaoSelect);
        };
      }
    }, [mostrarSelect]);

    const opcaoSelecionada = listaOpcoes.find((op) => op.id === valor);
    const textoAtual =
      opcaoSelecionada?.nome ||
      opcaoSelecionada?.titulo ||
      placeholder ||
      "Selecione uma opção";

    const selecionarOpcao = (op, e) => {
      e.stopPropagation();
      if (aoAlterar) {
        aoAlterar({ target: { value: op.id } });
      }
      setMostrarSelect(false);
    };

    const renderPortalSelect = () =>
      createPortal(
        <AnimatePresence>
          {mostrarSelect && (
            <motion.div
              ref={popoverSelectRef}
              initial={{ opacity: 0, y: 10, scale: 0.97, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 8, scale: 0.97, filter: "blur(6px)" }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="popoverMulti popoverSelectUnico liquid"
              style={{
                top: posicaoSelect.top,
                left: posicaoSelect.left,
                width: posicaoSelect.width,
              }}
            >
              <div className="listaSelectUnico scroll-liquid">
                {listaOpcoes.map((op) => {
                  const ativo = op.id === valor;
                  return (
                    <button
                      type="button"
                      key={op.id}
                      className={`itemSelectUnico ${ativo ? "ativo liquid" : ""}`}
                      onClick={(e) => selecionarOpcao(op, e)}
                    >
                      <span className="nomeItemSelectUnico">
                        {op.nome || op.titulo}
                      </span>

                      <span className="indicadorSelectUnico">
                        <AnimatePresence>
                          {ativo && (
                            <motion.span
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{
                                type: "spring",
                                stiffness: 420,
                                damping: 24,
                              }}
                              className="checkSelectUnico containerVerdeClaro"
                            >
                              <svg
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                    </button>
                  );
                })}

                {listaOpcoes.length === 0 && (
                  <p className="textoVazioMulti">Nenhuma opção disponível.</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      );

    return (
      <motion.div
        ref={containerSelectRef}
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInputDataWrapper ${classeName || ""}`}
      >
        <div
          className={`containerInputMulti liquid ${erro ? "campo-invalido" : ""}`}
          onClick={() => setMostrarSelect((prev) => !prev)}
        >
          <div className="esquerdaInputMulti">
            {imagem && (
              <Icone imagem={imagem} altura="2.9rem" largura="2.9rem" />
            )}

            <div className="slotValorInputMulti">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={textoAtual}
                  initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className={
                    opcaoSelecionada
                      ? "valorInputMulti"
                      : "placeholderInputMulti"
                  }
                >
                  {textoAtual}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <motion.svg
            animate={{ rotate: mostrarSelect ? 180 : 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="setaDropdownMulti"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </motion.svg>
        </div>

        {renderPortalSelect()}
      </motion.div>
    );
  } else if (tipo === "arquivos") {
    const limiteArquivos = maximo || 4;
    const listaArquivos = Array.isArray(valor) ? valor : [];
    const [arrastandoSobre, setArrastandoSobre] = useState(false);
    const [avisoLimite, setAvisoLimite] = useState(false);
    const inputMultiArquivoRef = useRef(null);
    const previewsMapRef = useRef(new Map());

    const obterPreview = (arquivo) => {
      if (!arquivo || typeof arquivo === "string") return arquivo;
      if (!arquivo.type?.startsWith("image/")) return null;
      if (!previewsMapRef.current.has(arquivo)) {
        previewsMapRef.current.set(arquivo, URL.createObjectURL(arquivo));
      }
      return previewsMapRef.current.get(arquivo);
    };

    useEffect(() => {
      return () => {
        previewsMapRef.current.forEach((url) => URL.revokeObjectURL(url));
        previewsMapRef.current.clear();
      };
    }, []);

    const formatarTamanho = (bytes) => {
      if (!bytes && bytes !== 0) return "";
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const obterExtensao = (nome = "") => {
      const partes = nome.split(".");
      return partes.length > 1 ? partes.pop().toUpperCase().slice(0, 4) : "ARQ";
    };

    const adicionarArquivos = (filesList) => {
      const novos = Array.from(filesList || []);
      if (novos.length === 0) return;

      const vagasDisponiveis = limiteArquivos - listaArquivos.length;
      if (vagasDisponiveis <= 0) {
        setAvisoLimite(true);
        setTimeout(() => setAvisoLimite(false), 2200);
        return;
      }

      if (novos.length > vagasDisponiveis) {
        setAvisoLimite(true);
        setTimeout(() => setAvisoLimite(false), 2200);
      }

      const aceitos = novos.slice(0, vagasDisponiveis);
      if (aoAlterar) {
        aoAlterar({ target: { value: [...listaArquivos, ...aceitos] } });
      }
    };

    const removerArquivo = (indice, e) => {
      e.stopPropagation();
      const removido = listaArquivos[indice];
      if (previewsMapRef.current.has(removido)) {
        URL.revokeObjectURL(previewsMapRef.current.get(removido));
        previewsMapRef.current.delete(removido);
      }
      const novaLista = listaArquivos.filter((_, i) => i !== indice);
      if (aoAlterar) {
        aoAlterar({ target: { value: novaLista } });
      }
    };

    const atingiuLimite = listaArquivos.length >= limiteArquivos;

    return (
      <motion.div
        animate={erro ? { x: [-8, 8, -5, 5, -2, 2, 0] } : { x: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`containerInputArquivos liquid ${classeName || ""} ${
          erro ? "campo-invalido" : ""
        }`}
      >
        <input
          ref={inputMultiArquivoRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,audio/*,.pdf"
          style={{ display: "none" }}
          onChange={(e) => {
            adicionarArquivos(e.target.files);
            e.target.value = "";
          }}
        />

        <div className="topoInputArquivos">
          <div className="tituloGrupoInputArquivos">
            {imagem && (
              <Icone imagem={imagem} altura="2.5rem" largura="2.5rem" />
            )}
            <div className="textosTopoInputArquivos">
              <h4>{titulo || "Anexar provas"}</h4>
              <span>
                {descricao || "Imagens, vídeos, áudios ou PDF (opcional)"}
              </span>
            </div>
          </div>

          <span
            className={`contadorInputArquivos ${
              listaArquivos.length > 0 ? "containerVerdeClaro ativo" : "liquid"
            }`}
          >
            {listaArquivos.length}/{limiteArquivos}
          </span>
        </div>

        <div
          className={`zonaDropArquivos liquid ${
            arrastandoSobre ? "arrastando" : ""
          } ${atingiuLimite ? "limite" : ""}`}
          onClick={() =>
            !atingiuLimite && inputMultiArquivoRef.current?.click()
          }
          onDragOver={(e) => {
            e.preventDefault();
            if (!atingiuLimite) setArrastandoSobre(true);
          }}
          onDragLeave={() => setArrastandoSobre(false)}
          onDrop={(e) => {
            e.preventDefault();
            setArrastandoSobre(false);
            if (!atingiuLimite) adicionarArquivos(e.dataTransfer.files);
          }}
        >
          <div className="iconeDropArquivos liquid">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>

          <div className="textosDropArquivos">
            <p className="tituloDropArquivos">
              {atingiuLimite
                ? `Limite de ${limiteArquivos} arquivos atingido`
                : arrastandoSobre
                  ? "Solte os arquivos aqui"
                  : placeholder ||
                    "Arraste seus arquivos ou clique para selecionar"}
            </p>
            {!atingiuLimite && (
              <span className="subtituloDropArquivos">
                {avisoLimite
                  ? `Você pode anexar no máximo ${limiteArquivos} arquivos.`
                  : `Até ${limiteArquivos} arquivos • Máx. 10 MB cada`}
              </span>
            )}
          </div>

          {!atingiuLimite && (
            <button
              type="button"
              className="btnSelecionarArquivos containerVerde"
              onClick={(e) => {
                e.stopPropagation();
                inputMultiArquivoRef.current?.click();
              }}
            >
              Escolher
            </button>
          )}
        </div>

        <div className="areaPreviewsArquivos">
          <AnimatePresence mode="wait" initial={false}>
            {listaArquivos.length === 0 ? (
              <motion.div
                key="sem-arquivos"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="vazioPreviewsArquivos"
              >
                <span>Nenhum arquivo anexado ainda</span>
              </motion.div>
            ) : (
              <motion.div
                key="com-arquivos"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="gradePreviewsArquivos"
              >
                <AnimatePresence mode="popLayout">
                  {listaArquivos.map((arquivo, idx) => {
                    const previewUrl = obterPreview(arquivo);
                    const nomeArquivo = arquivo?.name || `Arquivo ${idx + 1}`;
                    const tamanhoArquivo = formatarTamanho(arquivo?.size);
                    const extensao = obterExtensao(nomeArquivo);

                    return (
                      <motion.div
                        layout
                        key={`${nomeArquivo}-${arquivo?.size || idx}-${idx}`}
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.88 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="cardPreviewArquivo liquid"
                      >
                        <div className="thumbPreviewArquivo">
                          {previewUrl ? (
                            <img src={previewUrl} alt={nomeArquivo} />
                          ) : (
                            <span className="badgeExtensaoArquivo containerVerde">
                              {extensao}
                            </span>
                          )}
                        </div>

                        <div className="infoPreviewArquivo">
                          <span
                            className="nomePreviewArquivo"
                            title={nomeArquivo}
                          >
                            {nomeArquivo}
                          </span>
                          <span className="metaPreviewArquivo">
                            {tamanhoArquivo || extensao}
                          </span>
                        </div>

                        <button
                          type="button"
                          className="btnRemoverArquivo"
                          onClick={(e) => removerArquivo(idx, e)}
                          title="Remover arquivo"
                          aria-label={`Remover ${nomeArquivo}`}
                        >
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                          </svg>
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  }

  return null;
}

export default Input;
