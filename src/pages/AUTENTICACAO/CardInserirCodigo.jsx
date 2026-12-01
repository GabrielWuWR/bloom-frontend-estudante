import {
  verificarCodigo,
  enviarEmail,
} from "../../js/Rotas_RECUPERAR_SENHA/rotas_RECUPERAR_SENHA.js";
import { useState } from "react";
import Input from "../../components/Gerais/Input/Input";
import Icone from "../../components/Gerais/Icone/Icone.jsx";
import setaVoltar from "../../img/icones/setaVoltar.svg";

function CardInserirCodigo({ email, voltarParaEsqueciSenha, aoValidar }) {
  const [codigo, setCodigo] = useState("");

  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [reenviarEm, setReenviarEm] = useState(Date.now() + 60000);
  const executar = async (reenvio = false) => {
    if (ocupado) return;
    setOcupado(true);
    setErro("");
    try {
      if (reenvio) {
        if (Date.now() < reenviarEm)
          throw new Error("Aguarde 60 segundos para reenviar.");
        await enviarEmail(email);
        setCodigo("");
        setReenviarEm(Date.now() + 60000);
      } else {
        await verificarCodigo(codigo);
        aoValidar();
      }
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <div className="conteudoCard cardRecuperarAcesso">
      <div className="containerLogo">
        <div className="containerVoltar" onClick={voltarParaEsqueciSenha}>
          <Icone
            className={"botaoVoltar"}
            imagem={setaVoltar}
            largura={"3.5rem"}
            altura={"3.5rem"}
          />
        </div>
      </div>
      <header className="cabecalhoAut">
        <h1 className="textoGradiente">Recupere seu acesso</h1>
        <p className="textoCabecalho">
          Se a conta existir, enviaremos um código para seu e-mail
        </p>
        <h2 className="textoGradiente">{email}</h2>
      </header>
      <Input
        tipo={"caracteres"}
        quantidade={4}
        valor={codigo}
        aoAlterar={(e) =>
          setCodigo(e.target.value.replace(/\D/g, "").slice(0, 4))
        }
      />
      <div className="blocoMensagemErro">
        <span className="mensagemErro">{erro}</span>
      </div>
      <div className="botaoVerificar containerVerde" onClick={() => executar()}>
        <h1>Verificar</h1>
      </div>
      <div className="esqueceuSenha" onClick={() => executar(true)}>
        <p className="textoGradiente textoSenha">Reenviar código</p>
      </div>
    </div>
  );
}

export default CardInserirCodigo;
