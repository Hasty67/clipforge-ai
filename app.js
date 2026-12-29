const $=id=>document.getElementById(id);
const input=$('videoInput'),drop=$('dropzone'),video=$('sourceVideo'),editor=$('editorPanel');
let file=null,url=null,duration=0,format='9:16',toastTimer;
const showToast=msg=>{const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)};
const fmt=s=>{s=Math.max(0,Number(s)||0);const m=Math.floor(s/60),sec=Math.floor(s%60);return String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0')};
const clamp=(v,min,max)=>Math.min(max,Math.max(min,Number(v)||0));
function setFile(f){if(!f)return;if(!f.type.startsWith('video/'))return showToast('Please choose a video file.');if(f.size>500*1024*1024)return showToast('Please choose a video under 500 MB.');if(url)URL.revokeObjectURL(url);file=f;url=URL.createObjectURL(f);video.src=url;$('fileName').textContent=f.name;$('fileMeta').textContent=(f.size/1024/1024).toFixed(1)+' MB · Loading video…';$('fileInfo').classList.remove('hidden');drop.classList.add('hidden');editor.classList.remove('hidden');$('downloadLink').classList.add('hidden');$('progressWrap').classList.add('hidden');}
input.addEventListener('change',e=>setFile(e.target.files[0]));
['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('dragover')}));
['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('dragover')}));
drop.addEventListener('drop',e=>setFile(e.dataTransfer.files[0]));
$('removeVideo').onclick=()=>{if(url)URL.revokeObjectURL(url);url=null;file=null;video.removeAttribute('src');video.load();input.value='';drop.classList.remove('hidden');$('fileInfo').classList.add('hidden');editor.classList.add('hidden')};
video.addEventListener('loadedmetadata',()=>{duration=video.duration||0;$('fileMeta').textContent=fmt(duration)+' · '+(file?(file.size/1024/1024).toFixed(1)+' MB':'Remote video');$('startRange').max=duration;$('endRange').max=duration;$('endRange').value=Math.min(30,duration);$('endTime').value=Math.min(30,duration).toFixed(1);$('startTime').max=duration;$('endTime').max=duration;syncRange();$('durationBadge').textContent=fmt(0)+' / '+fmt(duration)});
document.querySelectorAll('.format-option').forEach(b=>b.onclick=()=>{document.querySelectorAll('.format-option').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');format=b.dataset.format});
$('clipLength').oninput=e=>$('lengthValue').textContent=e.target.value+' seconds';
$('captionToggle').onchange=e=>$('captionText').classList.toggle('hidden',!e.target.checked);
function syncRange(){let s=clamp($('startRange').value,0,duration),e=clamp($('endRange').value,0,duration);if(e<=s+.5){e=Math.min(duration,s+.5);$('endRange').value=e} $('startTime').value=s.toFixed(1);$('endTime').value=e.toFixed(1);$('timelineSelection').style.left=(duration?s/duration*100:0)+'%';$('timelineSelection').style.width=(duration?(e-s)/duration*100:0)+'%';$('selectedDuration').textContent=(e-s).toFixed(1)+'s selected';$('durationBadge').textContent=fmt(s)+' – '+fmt(e); }
$('startRange').oninput=()=>{if(Number($('startRange').value)>=Number($('endRange').value)-.5)$('startRange').value=Math.max(0,Number($('endRange').value)-.5);syncRange()};
$('endRange').oninput=()=>syncRange();
function setTimes(){let s=clamp($('startTime').value,0,duration),e=clamp($('endTime').value,s+.5,duration);$('startRange').value=s;$('endRange').value=e;syncRange()}
$('startTime').onchange=setTimes;$('endTime').onchange=setTimes;
$('previewBtn').onclick=async()=>{if(!file&&!url)return showToast('Load a video first.');const s=Number($('startTime').value),e=Number($('endTime').value);video.currentTime=s;try{await video.play();}catch{}const stop=()=>{if(video.currentTime>=e){video.pause();video.removeEventListener('timeupdate',stop)}};video.addEventListener('timeupdate',stop)};
function canvasDimensions(){if(format==='1:1')return[720,720];if(format==='16:9')return[1280,720];return[720,1280]}
function drawFrame(ctx,w,h){if(!video.videoWidth)return;const vw=video.videoWidth,vh=video.videoHeight,scale=Math.max(w/vw,h/vh),sw=w/scale,sh=h/scale,sx=(vw-sw)/2,sy=(vh-sh)/2;ctx.fillStyle='#08080b';ctx.fillRect(0,0,w,h);ctx.drawImage(video,sx,sy,sw,sh,0,0,w,h);if($('captionToggle').checked){const txt=$('captionText').value.trim();if(txt){const size=Math.max(25,Math.round(w*.045));ctx.font='bold '+size+'px Arial';ctx.textAlign='center';ctx.textBaseline='bottom';const lines=wrapText(ctx,txt,w*.84);const lineH=size*1.25,base=h*.88;ctx.fillStyle='rgba(0,0,0,.62)';const maxW=Math.max(...lines.map(l=>ctx.measureText(l).width));ctx.fillRect((w-maxW)/2-18,base-lines.length*lineH-12,maxW+36,lines.length*lineH+20);ctx.fillStyle='#fff';lines.forEach((line,i)=>ctx.fillText(line,w/2,base-(lines.length-1-i)*lineH))}}}
function wrapText(ctx,text,max){const words=text.split(/\s+/),lines=[];let line='';for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>max&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);return lines}
$('exportBtn').onclick=async()=>{if(!video.src)return showToast('Load a video first.');if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return showToast('This browser does not support local video export. Try the latest Chrome.');const start=Number($('startTime').value),end=Number($('endTime').value);if(end-start<1)return showToast('Choose a clip at least one second long.');const btn=$('exportBtn');btn.disabled=true;$('downloadLink').classList.add('hidden');$('progressWrap').classList.remove('hidden');$('progressLabel').textContent='Preparing your clip…';$('progressPercent').textContent='0%';$('progressBar').style.width='0%';let stream=null,raf=0,recorder=null,parts=[];try{video.pause();video.currentTime=start;await new Promise((resolve,reject)=>{const done=()=>{video.removeEventListener('seeked',done);resolve()};video.addEventListener('seeked',done);setTimeout(()=>reject(new Error('Video seek timed out')),8000)});const [w,h]=canvasDimensions(),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');drawFrame(ctx,w,h);stream=canvas.captureStream(30);const source=video.captureStream?video.captureStream():video.mozCaptureStream?.();if(source){source.getAudioTracks().forEach(t=>stream.addTrack(t))}const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};const stopped=new Promise(resolve=>recorder.onstop=resolve);recorder.start(250);const began=performance.now();const draw=()=>{drawFrame(ctx,w,h);const elapsed=(performance.now()-began)/1000,progress=Math.min(100,elapsed/(end-start)*100);$('progressBar').style.width=progress+'%';$('progressPercent').textContent=Math.floor(progress)+'%';$('progressLabel').textContent='Rendering your clip…';if(elapsed>=end-start){video.pause();if(recorder.state!=='inactive')recorder.stop();return}raf=requestAnimationFrame(draw)};video.currentTime=start;await video.play();draw();await stopped;cancelAnimationFrame(raf);const blob=new Blob(parts,{type:recorder.mimeType||'video/webm'});if(!blob.size)throw new Error('No video data was created.');const outUrl=URL.createObjectURL(blob);const a=$('downloadLink');a.href=outUrl;a.download='clipforge-'+Date.now()+'.webm';a.textContent='↓ Download your clip';a.classList.remove('hidden');a.style.display='block';$('progressBar').style.width='100%';$('progressPercent').textContent='100%';$('progressLabel').textContent='Clip ready — starting download';try{a.click()}catch(downloadError){console.warn('Automatic download was blocked; use the visible download link.',downloadError)}showToast('Clip is ready. If it did not download, click Download your clip below.');}catch(err){console.error(err);showToast(err.message||'Export failed. Try a shorter clip.');$('progressLabel').textContent='Export could not finish';}finally{cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(t=>t.stop());video.pause();btn.disabled=false}};
$('helpBtn').onclick=()=>showToast('Upload a video, choose a format, set your clip range, then export.');
$('clipLength').addEventListener('change',()=>{if(duration){const len=Math.min(Number($('clipLength').value),duration);$('endRange').value=Math.min(duration,Number($('startRange').value)+len);syncRange()}});

$('loadUrlBtn').onclick=()=>{const raw=$('videoUrl').value.trim();if(!raw)return showToast('Paste a direct MP4 or WebM file URL.');try{const parsed=new URL(raw);if(!/^https?:$/.test(parsed.protocol))throw new Error();if(!/\.(mp4|webm|mov)(\?|#|$)/i.test(parsed.pathname+parsed.search+parsed.hash))return showToast('Use a direct .mp4, .webm or .mov file URL. YouTube/Twitch page links are not direct files.');if(url)URL.revokeObjectURL(url);file=null;url=raw;video.crossOrigin='anonymous';video.src=raw;video.load();$('fileName').textContent=parsed.pathname.split('/').pop()||'Remote video';$('fileMeta').textContent='Direct link · loading';$('fileInfo').classList.remove('hidden');drop.classList.add('hidden');editor.classList.remove('hidden');$('downloadLink').classList.add('hidden');}catch(e){showToast('That URL is not valid.')}}; 
$('autoFindBtn').onclick=async()=>{if(!video.src||!duration)return showToast('Load a video and wait for it to finish loading first.');const btn=$('autoFindBtn');btn.disabled=true;btn.textContent='Scanning…';$('suggestions').classList.remove('hidden');$('suggestionList').innerHTML='<small>Scanning video frames on this device…</small>';try{const sampleStep=Math.max(1.5,Math.min(3,duration/90)),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});canvas.width=96;canvas.height=54;const samples=[];let previous=null;for(let t=0;t<duration;t+=sampleStep){video.currentTime=t;await new Promise((resolve,reject)=>{const done=()=>{video.removeEventListener('seeked',done);resolve()};video.addEventListener('seeked',done,{once:true});setTimeout(()=>{video.removeEventListener('seeked',done);resolve()},2500)});ctx.drawImage(video,0,0,96,54);const pixels=ctx.getImageData(0,0,96,54).data;let score=0;if(previous){for(let i=0;i<pixels.length;i+=16){score+=Math.abs(pixels[i]-previous[i])+Math.abs(pixels[i+1]-previous[i+1])+Math.abs(pixels[i+2]-previous[i+2])}score/=pixels.length/16*3*255;}samples.push({t,score});previous=new Uint8ClampedArray(pixels)}const clipLen=Math.min(Number($('clipLength').value)||30,duration);const candidates=[];const step=Math.max(2,clipLen*.55);for(let start=0;start+clipLen<=duration+.01;start+=step){const inside=samples.filter(x=>x.t>=start&&x.t<=start+clipLen);const avg=inside.length?inside.reduce((a,b)=>a+b.score,0)/inside.length:0;const peak=inside.length?Math.max(...inside.map(x=>x.score)):0;candidates.push({start,end:Math.min(duration,start+clipLen),score:avg*.65+peak*.35})}candidates.sort((a,b)=>b.score-a.score);const chosen=[];for(const c of candidates){if(chosen.every(x=>Math.abs(x.start-c.start)>clipLen*.7)){chosen.push(c);if(chosen.length===10)break}}chosen.sort((a,b)=>a.start-b.start);const list=$('suggestionList');list.innerHTML='';chosen.forEach((c,i)=>{const el=document.createElement('button');el.className='suggestion-card';el.innerHTML='<span class="rank">'+String(i+1).padStart(2,'0')+'</span><span><strong>'+fmt(c.start)+' – '+fmt(c.end)+'</strong><small>Visual activity score '+Math.round(c.score*100)+'</small></span>';el.onclick=()=>{document.querySelectorAll('.suggestion-card').forEach(x=>x.classList.remove('active'));el.classList.add('active');$('startRange').value=c.start;$('endRange').value=c.end;syncRange();video.currentTime=c.start;};list.appendChild(el)});$('suggestionCount').textContent=chosen.length+' found';if(!chosen.length)list.textContent='No moments found. Try a longer video.';showToast('Found '+chosen.length+' suggested moments. Choose one to preview and export.')}catch(err){console.error(err);$('suggestionList').textContent='Could not scan this video. Try uploading a local MP4 in Chrome.';showToast('Automatic scan failed.')}finally{btn.disabled=false;btn.textContent='Find moments';video.pause();}};


// ClipForge 0.3.0 — experimental local speech transcription and transcript-led highlights.
let transcriptWords=[];
let transcriptModel=null;
function captionAt(time){
  if(!transcriptWords.length)return null;
  const active=transcriptWords.filter(w=>time>=w.start&&time<=w.end);
  if(!active.length)return null;
  const first=active[0];
  const group=transcriptWords.filter(w=>w.start>=first.start&&w.start<first.start+2.4).slice(0,7);
  return group.map(w=>w.text).join(' ').replace(/\s+([,.!?])/g,'$1');
}
function drawTimedCaptions(ctx,w,h){
  if(!$('captionToggle').checked||!transcriptWords.length)return;
  const text=captionAt(video.currentTime);
  if(!text)return;
  const size=Math.max(22,Math.round(w*.047));
  ctx.save();ctx.font='800 '+size+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  const words=text.split(/\s+/),lines=[];let line='';
  for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>w*.82&&line){lines.push(line);line=word}else line=test}
  if(line)lines.push(line);
  const lineH=size*1.22,base=h*.79,maxW=Math.max(...lines.map(x=>ctx.measureText(x).width));
  ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect((w-maxW)/2-17,base-lines.length*lineH/2-12,maxW+34,lines.length*lineH+24);
  ctx.fillStyle='#fff';lines.forEach((x,i)=>ctx.fillText(x,w/2,base-(lines.length-1)*lineH/2+i*lineH));
  ctx.restore();
}
const drawFrameWithoutTimedCaptions=drawFrame;
drawFrame=function(ctx,w,h){drawFrameWithoutTimedCaptions(ctx,w,h);drawTimedCaptions(ctx,w,h)};
function rankTranscriptHighlights(words,totalSeconds){
  const length=Math.min(Number($('clipLength').value)||30,totalSeconds);
  const step=Math.max(5,length*.45),candidates=[];
  const hooks=/\b(but|however|secret|never|why|how|what|imagine|mistake|truth|shocking|because|wait|actually|finally|worst|best|love|hate|crazy|insane|money|free|first|problem|reason|learned|realized|surprise|story)\b/i;
  for(let start=0;start+Math.min(length,totalSeconds)<=totalSeconds+.01;start+=step){
    const end=Math.min(totalSeconds,start+length),inside=words.filter(x=>x.start>=start&&x.start<end);
    if(inside.length<5)continue;
    const text=inside.map(x=>x.text).join(' '),hookCount=(text.match(/\b(but|however|secret|never|why|how|what|imagine|mistake|truth|shocking|because|wait|actually|finally|worst|best|love|hate|crazy|insane|money|free|first|problem|reason|learned|realized|surprise|story)\b/gi)||[]).length;
    const questions=(text.match(/[?!]/g)||[]).length,wordsPerSec=inside.length/Math.max(1,end-start);
    const density=Math.min(1,wordsPerSec/2.5),hook=Math.min(1,hookCount/5),energy=Math.min(1,questions/3);
    const score=Math.round((hook*.48+density*.32+energy*.20)*100);
    candidates.push({start,end,score,text:text.slice(0,220)});
  }
  candidates.sort((x,y)=>y.score-x.score);
  const selected=[];
  for(const item of candidates){if(selected.every(x=>Math.abs(x.start-item.start)>length*.65)){selected.push(item);if(selected.length>=10)break}}
  return selected.sort((x,y)=>x.start-y.start);
}
$('transcribeBtn').onclick=async()=>{
  if(!file)return showToast('For this experimental feature, upload a local video file first.');
  if(!video.captureStream&&!video.mozCaptureStream)return showToast('This browser cannot capture the video audio. Try the latest Chrome.');
  const btn=$('transcribeBtn'),status=$('transcriptStatus');
  btn.disabled=true;status.classList.remove('hidden');status.textContent='Preparing audio capture…';
  try{
    const capture=video.captureStream?video.captureStream():video.mozCaptureStream();
    const tracks=capture.getAudioTracks();
    if(!tracks.length)throw new Error('No audio track was detected in this video.');
    const audioStream=new MediaStream(tracks);
    const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(x=>MediaRecorder.isTypeSupported(x));
    const recorder=new MediaRecorder(audioStream,mime?{mimeType:mime}:undefined),parts=[];
    recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
    const stopped=new Promise(resolve=>recorder.onstop=resolve);
    video.pause();video.currentTime=0;
    await new Promise((resolve,reject)=>{const done=()=>{video.removeEventListener('seeked',done);resolve()};video.addEventListener('seeked',done,{once:true});setTimeout(()=>reject(new Error('Could not seek to the start of the video.')),8000)});
    recorder.start(1000);
    const originalPlaybackRate=video.playbackRate;
    status.textContent="Capturing audio at 4× speed to reduce waiting time…";
    video.onended=()=>{if(recorder.state!=='inactive')recorder.stop()};
    video.playbackRate=4;
    video.preservesPitch=true;
    await video.play();
    await stopped;video.onended=null;video.pause();video.playbackRate=originalPlaybackRate;
    const audioBlob=new Blob(parts,{type:recorder.mimeType||'audio/webm'});
    if(!audioBlob.size)throw new Error('No audio was captured. Make sure the video has sound.');
    status.textContent='Loading the free speech model (first use downloads it)…';
    if(!transcriptModel){
      let transformers;
      try {
        transformers = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2');
      } catch (cdnError) {
        console.warn('jsDelivr failed; trying esm.sh for Transformers.js', cdnError);
        transformers = await import('https://esm.sh/@huggingface/transformers@3.7.2');
      }
      const {pipeline,env}=transformers;
      env.useBrowserCache=true;env.allowLocalModels=false;
      transcriptModel=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny',{dtype:'q8',progress_callback:p=>{
        if(p&&p.status==='progress'&&p.total)status.textContent='Downloading speech model: '+Math.round(p.progress||0)+'%';
        else if(p&&p.status==='downloading')status.textContent='Downloading speech model…';
      }});
    }
    status.textContent='Decoding captured audio…';
    const audioContext=new AudioContext(),buffer=await audioContext.decodeAudioData(await audioBlob.arrayBuffer());
    const targetRate=16000,sourceRate=buffer.sampleRate,mono=new Float32Array(buffer.length);
    for(let ch=0;ch<buffer.numberOfChannels;ch++){const data=buffer.getChannelData(ch);for(let i=0;i<data.length;i++)mono[i]+=data[i]/buffer.numberOfChannels}
    const outLength=Math.floor(mono.length*targetRate/sourceRate),resampled=new Float32Array(outLength);
    for(let i=0;i<outLength;i++){const pos=i*sourceRate/targetRate,lo=Math.floor(pos),hi=Math.min(mono.length-1,lo+1),mix=pos-lo;resampled[i]=mono[lo]*(1-mix)+mono[hi]*mix}
    status.textContent='Transcribing speech locally… This can take a while on a slower laptop.';
    const result=await transcriptModel(resampled,{sampling_rate:targetRate,chunk_length_s:30,stride_length_s:5,return_timestamps:'word'});
    await audioContext.close();
    transcriptWords=(result.chunks||[]).map(c=>({text:(c.text||'').trim(),start:Array.isArray(c.timestamp)?Number(c.timestamp[0])||0:0,end:Array.isArray(c.timestamp)?Number(c.timestamp[1])||0:0})).filter(x=>x.text&&x.end>=x.start);
    if(!transcriptWords.length&&result.text)throw new Error('Speech was detected, but word timestamps were unavailable. Try again with a shorter video.');
    const highlights=rankTranscriptHighlights(transcriptWords,duration);
    $('transcriptResults').classList.remove('hidden');$('transcriptCount').textContent=transcriptWords.length+' timed words · '+highlights.length+' suggestions';
    const list=$('transcriptList');list.innerHTML='';
    highlights.forEach((item,i)=>{
      const card=document.createElement('button');card.className='highlight-card';card.innerHTML='<span class="highlight-score">'+item.score+'/100</span><span><strong>'+fmt(item.start)+' – '+fmt(item.end)+'</strong><small>'+item.text.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</small></span>';
      card.onclick=()=>{document.querySelectorAll('.highlight-card').forEach(x=>x.classList.remove('active'));card.classList.add('active');$('startRange').value=item.start;$('endRange').value=item.end;syncRange();video.currentTime=item.start;};
      list.appendChild(card);
    });
    const transcriptTitle=document.createElement('div');transcriptTitle.className='transcript-line';transcriptTitle.textContent='Transcript preview: '+transcriptWords.slice(0,45).map(x=>x.text).join(' ')+(transcriptWords.length>45?'…':'');list.appendChild(transcriptTitle);
    $('captionToggle').checked=true;$('captionText').classList.add('hidden');
    status.textContent='Done. Captions are synchronised to speech and highlight suggestions are ready. Scores are heuristic, not guaranteed virality.';
    showToast('Transcript ready — '+highlights.length+' highlight suggestions found.');
  }catch(err){console.error(err);status.textContent=err.message||'Transcription failed. Try a shorter video with clear audio.';showToast('Could not transcribe this video.');}
  finally{video.pause();video.playbackRate=1;video.onended=null;btn.disabled=false;}
};
