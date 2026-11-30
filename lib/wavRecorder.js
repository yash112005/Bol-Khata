const TARGET_RATE=16000;

function downsample(samples,inputRate){
  if(inputRate===TARGET_RATE)return samples;
  const ratio=inputRate/TARGET_RATE,outLength=Math.round(samples.length/ratio),output=new Float32Array(outLength);
  for(let i=0;i<outLength;i++){
    const start=Math.floor(i*ratio),end=Math.min(Math.floor((i+1)*ratio),samples.length);
    let sum=0;for(let j=start;j<end;j++)sum+=samples[j];output[i]=sum/Math.max(1,end-start);
  }
  return output;
}

function toBase64Wav(samples){
  const pcmBytes=samples.length*2,buffer=new ArrayBuffer(44+pcmBytes),view=new DataView(buffer);
  const write=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i))};
  write(0,'RIFF');view.setUint32(4,36+pcmBytes,true);write(8,'WAVE');write(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,TARGET_RATE,true);view.setUint32(28,TARGET_RATE*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,'data');view.setUint32(40,pcmBytes,true);
  for(let i=0;i<samples.length;i++){const sample=Math.max(-1,Math.min(1,samples[i]));view.setInt16(44+i*2,sample<0?sample*0x8000:sample*0x7fff,true)}
  const bytes=new Uint8Array(buffer),chunk=0x8000;let binary='';for(let i=0;i<bytes.length;i+=chunk)binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+chunk,bytes.length)));return btoa(binary);
}

export async function startWavRecording({onSilence,silenceMs=2000}={}){
  if(!navigator.mediaDevices?.getUserMedia)throw new Error('Microphone capture is unavailable. Open Bol-Khata in Chrome/Edge on localhost or HTTPS.');
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx){stream.getTracks().forEach(t=>t.stop());throw new Error('Audio recording is not supported by this browser.')}
  let context,source,processor,silentGain,timer=null,stopped=false,finishing=false;const chunks=[];let hasSpeech=false,silenceStarted=0;
  try{context=new AudioCtx({sampleRate:TARGET_RATE});await context.resume();source=context.createMediaStreamSource(stream);processor=context.createScriptProcessor(4096,1,1);silentGain=context.createGain();silentGain.gain.value=0;source.connect(processor);processor.connect(silentGain);silentGain.connect(context.destination);processor.onaudioprocess=e=>{if(stopped)return;const input=e.inputBuffer.getChannelData(0),copy=new Float32Array(input);chunks.push(copy);let energy=0;for(let i=0;i<input.length;i++)energy+=input[i]*input[i];const rms=Math.sqrt(energy/Math.max(1,input.length));if(rms>0.012){hasSpeech=true;silenceStarted=0}else if(hasSpeech){if(!silenceStarted)silenceStarted=Date.now();if(Date.now()-silenceStarted>=silenceMs&&!finishing){finishing=true;clearTimeout(timer);onSilence?.()}}};timer=setTimeout(()=>{if(!finishing){finishing=true;onSilence?.()}},60000)}catch(error){stream.getTracks().forEach(t=>t.stop());try{await context?.close()}catch{}throw error}
  async function stop(){if(stopped)return '';stopped=true;clearTimeout(timer);try{processor.onaudioprocess=null;source.disconnect();processor.disconnect();silentGain.disconnect()}catch{}stream.getTracks().forEach(t=>t.stop());try{await context.close()}catch{}const length=chunks.reduce((n,x)=>n+x.length,0);if(!length)throw new Error('Awaaz capture nahi hui. Mic ke paas bolkar dobara try karein.');const merged=new Float32Array(length);let offset=0;for(const chunk of chunks){merged.set(chunk,offset);offset+=chunk.length}return toBase64Wav(downsample(merged,context.sampleRate||TARGET_RATE))}
  return {stop};
}
