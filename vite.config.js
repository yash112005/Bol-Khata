import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({mode})=>{
  const env=loadEnv(mode,process.cwd(),'BOLKHATA_');
  const apiPort=Number(env.BOLKHATA_API_PORT||5002);
  return {plugins:[react()],server:{proxy:{'/api':{target:`http://127.0.0.1:${apiPort}`,changeOrigin:true}}}};
});
