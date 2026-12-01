import { useGoogleOAuth } from "@react-oauth/google";
import { autenticarUsuarioGoogle } from "../../js/Rotas_LOGIN/rotas_LOGIN.js";
export function AutenticacaoGoogle(aoLogarComSucesso, aoFalhar) {
  const { clientId, scriptLoadedSuccessfully } = useGoogleOAuth();
  return () => {
    if (!scriptLoadedSuccessfully || !window.google?.accounts?.id) {
      aoFalhar?.("Google ainda não está disponível.");
      return;
    }
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (r) => {
        const d = await autenticarUsuarioGoogle(r.credential);
        d.sucesso ? aoLogarComSucesso(d.usuario) : aoFalhar?.(d.mensagem);
      },
    });
    window.google.accounts.id.prompt();
  };
}
