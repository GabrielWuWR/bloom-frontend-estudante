import { ler, gravar, idContaAtual } from '../_cache/storage.js';
let iframe, pronto;
const origem = () => new URL(import.meta.env?.VITE_ADM_ORIGIN || 'http://localhost:5173').origin;
function iniciar(){
  if(pronto)return pronto;
  pronto=new Promise((resolve,reject)=>{
    iframe=document.createElement('iframe');iframe.hidden=true;iframe.title='Integração Bloom';iframe.src=origem()+'/ponte.html';
    const timer=setTimeout(()=>{iframe.remove();pronto=null;reject(new Error('Abra o projeto administrativo na porta configurada.'));},5000);
    iframe.onload=()=>{clearTimeout(timer);resolve();};document.body.appendChild(iframe);
  });return pronto;
}
export async function rpc(acao,p={}){
  await iniciar();const req=crypto.randomUUID();return new Promise((resolve,reject)=>{
    const limpar=()=>{clearTimeout(timer);window.removeEventListener('message',receber);};
    const receber=e=>{if(e.origin!==origem()||e.source!==iframe.contentWindow||e.data?.canal!=='bloom-ponte-v1'||e.data.req!==req)return;limpar();e.data.ok?resolve(e.data.dados):reject(new Error(e.data.erro));};
    const timer=setTimeout(()=>{limpar();iframe.remove();pronto=null;reject(new Error('Conexão com a instituição indisponível.'));},5000);
    window.addEventListener('message',receber);iframe.contentWindow.postMessage({canal:'bloom-ponte-v1',req,acao,p},origem());
  });
}
export const tokens=()=>ler('tokensPonte',{},true);
export const integrado=id=>!!tokens()[id];
export function salvarToken(id,token){const t=tokens();if(token)t[id]=token;else delete t[id];gravar('tokensPonte',t,true);}
export const remoto=(id,acao,p={})=>rpc(acao,{...p,token:tokens()[id]});
const cache=new Map();
const pendentes=new Map();
export async function snapshot(id){const chave=`${idContaAtual()}:${id}`;if(pendentes.has(chave))return pendentes.get(chave);const p=remoto(id,'snapshot').then(s=>{cache.set(chave,s);return s;}).finally(()=>pendentes.delete(chave));pendentes.set(chave,p);return p;}
export const cacheSnapshot=id=>cache.get(`${idContaAtual()}:${id}`);
export async function sincronizar(){if(!idContaAtual())return;await Promise.all(Object.keys(tokens()).map(id=>snapshot(id)));}
