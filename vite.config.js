import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),'');
 const proxy=(target,prefix)=>({target,changeOrigin:true,rewrite:path=>path.replace(prefix,''),configure:p=>p.on('proxyReq',req=>req.removeHeader('origin'))});
 return {server:{port:5174,strictPort:true,proxy:{'/api-auth':proxy(env.AUTH_PROXY_TARGET||'http://localhost:8080','/api-auth'),'/api-aluno':proxy(env.ALUNO_PROXY_TARGET||'http://localhost:8081','/api-aluno')}},plugins:[react()]};
});
