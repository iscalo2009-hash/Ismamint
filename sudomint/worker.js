importScripts("engine.js");
self.onmessage = ({data}) => {
  try { self.postMessage({id:data.id,puzzle:SudomintEngine.generate(data.options)}); }
  catch(error) { self.postMessage({id:data.id,error:String(error.message||error)}); }
};