// Stand-in for window.claude, for testing only. window.__script = array of answers or functions.
window.__calls=[];window.__script=window.__script||[];
window.claude={use:async n=>{ if(n==='sample') return async(input,o)=>{window.__calls.push(input);const a=window.__script.shift()||'Got it.\n@@@\n{}';if(a.code)throw a;let t='';for(const w of a.split(/(?<= )/)){t+=w;o.onText?.({text:t});await new Promise(r=>setTimeout(r,2));}return {text:a,truncated:false}}; return null;}};
