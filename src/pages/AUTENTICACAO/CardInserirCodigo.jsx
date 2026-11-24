import { useState } from "react";
import Input from "../../components/Gerais/Input/Input";
import Icone from "../../components/Gerais/Icone/Icone.jsx";
import setaVoltar from "../../img/icones/setaVoltar.svg";

function CardInserirCodigo({ email, voltarParaEsqueciSenha }) {
  const [codigo, setCodigo] = useState("");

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
        <p className="textoCabecalho">Enviamos um link para seu e-mail</p>
        <h2 className="textoGradiente">{email}</h2>
      </header>
      <Input
        tipo={"caracteres"}
        quantidade={4}
        valor={codigo}
        aoAlterar={(e) => setCodigo(e.target.value)}
      />
    </div>
  );
}

export default CardInserirCodigo;