import "./OpcaoAcessoRapido.css";
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

function OpcaoAcessoRapido({ nome, cor, icone, vaiPara, index }) {
    const navigate = useNavigate();
    function navegar() {
        navigate(vaiPara)
    }

    const deslocamentoX = -(Math.pow(index + 1, 1.8) * 10); 
    const deslocamentoY = -((index + 1) * 75);

    return (
        <motion.div 
          className="containerOpcao" 
          style={{ "--cor-tema": cor }} 
          onClick={navegar}
          initial={{ opacity: 0, scale: 0.2, x: 0, y: 0 }}
          animate={{ opacity: 1, scale: 1, x: deslocamentoX, y: deslocamentoY }}
          exit={{ opacity: 0, scale: 0.2, x: 0, y: 0, transition: { duration: 0.2 } }}
          transition={{ 
            type: "spring", 
            stiffness: 260, 
            damping: 20, 
            delay: index * 0.05
          }}
        >
            <span className="nomeOpcaoFlutuante liquid">{nome}</span>
            <div className="iconeOpcaoAcessoRapido liquid">
                <img src={icone} alt={`Icone ${nome}`} />
            </div>
        </motion.div>
    );
}
export default OpcaoAcessoRapido;