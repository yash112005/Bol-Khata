const API='/api';
export async function apiFetch(path,options={}){const res=await fetch(`${API}${path}`,{credentials:'same-origin',headers:{'Content-Type':'application/json',...(options.headers||{})},...options});const data=await res.json().catch(()=>({}));if(!res.ok){const staleSignup=path==='/auth/signup'&&res.status===404;const e=new Error(data.error||(staleSignup?'Signup API was not found. Restart both services with npm run start:all and open the new Vite URL printed in the terminal.':`Request failed (${res.status})`));e.status=res.status;e.code=data.code;throw e}return data}
export const loadAccount=async()=>{const result=await apiFetch('/auth/me');return result.account};
export const syncAccount=(accountId,account)=>apiFetch(`/account/${encodeURIComponent(accountId)}`,{method:'PUT',body:JSON.stringify(account)});
export const executeVoiceCommand=payload=>apiFetch('/voice-execute',{method:'POST',body:JSON.stringify(payload)});
export const undoTransaction=payload=>apiFetch('/transactions/undo',{method:'POST',body:JSON.stringify(payload)});
export const loadWisprStatus=()=>apiFetch('/wispr-status');
export const transcribeWispr=({audioBase64,businessCategory,beforeText='',apiKey=''})=>apiFetch('/wispr-transcribe',{method:'POST',headers:apiKey?{'x-wispr-api-key':apiKey}:{},body:JSON.stringify({audioBase64,businessCategory,beforeText})});
