import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawn} from 'node:child_process';

// A rendered regression check for the portrait falling below the media section.
// GitHub's Ubuntu runner includes Chrome; local Windows content checks still run.
export async function checkHomeLayout(root) {
  if (process.platform !== 'linux') return;
  root = path.resolve(root);
  const fixture = `<!doctype html><html><body><pre id="result" data-result="pending">Waiting</pre><iframe id="frame" title="Homepage layout check" style="border:0;width:1280px;height:2400px"></iframe><script>
  (async()=>{
    const output=document.getElementById('result'),frame=document.getElementById('frame');
    const expect=(ok,message)=>{if(!ok)throw new Error(message)};
    try{
      await new Promise((resolve,reject)=>{frame.onload=()=>{if(frame.contentDocument.querySelector('.profile-portrait'))resolve();};frame.onerror=reject;frame.src='/index.html';});
      const records=[];
      for(const width of [1280,900,768,600,390,320]){
        frame.style.width=width+'px';await new Promise(resolve=>setTimeout(resolve,80));
        const doc=frame.contentDocument,box=selector=>{const r=doc.querySelector(selector).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
        const identity=box('.home-identity'),portrait=box('.profile-portrait'),profile=box('.profile-panel'),bio=box('.home-intro'),stats=box('.home-stats'),media=box('.media-carousel');
        expect(doc.querySelectorAll('.profile-portrait').length===1,'Portrait duplicated at '+width);
        const image=doc.querySelector('.profile-portrait');
        expect(image.complete&&image.naturalWidth>0,'Portrait image did not load at '+width);
        expect(doc.documentElement.scrollWidth<=width+1,'Horizontal overflow at '+width);
        expect(portrait.top<stats.top&&portrait.top<media.top,'Portrait fell below the page content at '+width);
        if(frame.contentWindow.matchMedia('(min-width: 761px)').matches){expect(portrait.left>=identity.right-1,'Portrait is not beside the introduction at '+width);expect(Math.abs(portrait.top-identity.top)<5,'Portrait is not at the top at '+width);}
        else{expect(identity.bottom<=portrait.top+1,'Portrait is not below name/title at '+width);expect(profile.bottom<=bio.top+1,'Portrait is not before biography at '+width);}
        const icons=[...doc.querySelectorAll('.profile-links a')].map(el=>el.getBoundingClientRect());
        expect(icons.length===5,'Missing profile icons at '+width);
        expect(Math.max(...icons.map(r=>r.top))-Math.min(...icons.map(r=>r.top))<2,'Profile icons wrapped at '+width);
        expect(icons.every(r=>r.left>=0&&r.right<=width),'Profile icons overflow at '+width);
        records.push({width,portraitTop:portrait.top,mediaTop:media.top});
      }
      output.dataset.result='pass';output.textContent=JSON.stringify(records);
    }catch(error){output.dataset.result='fail';output.textContent=error.message;}
  })();
  </script></body></html>`;
  const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2'};
  const server=http.createServer(async(req,res)=>{
    try{
      let pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
      if(pathname==='/__layout-check'){res.writeHead(200,{'content-type':'text/html'});res.end(fixture);return;}
      let file=path.resolve(root,'.'+pathname);
      if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
      if((await fs.stat(file)).isDirectory())file=path.join(file,'index.html');
      let body=await fs.readFile(file);const extension=path.extname(file);
      // The check is offline: use the site's font fallbacks and local assets,
      // avoiding unrelated third-party network requests on the build runner.
      if(extension==='.html')body=Buffer.from(body.toString().replace(/<link\b[^>]*href=["']https?:\/\/[^>]*>/gi,'').replace(/<script\b[^>]*src=["']https?:\/\/[^>]*>[\s\S]*?<\/script>/gi,''));
      if(extension==='.css')body=Buffer.from(body.toString().replace(/@import\s+url\(\s*["']?https?:[^)]*\)\s*;?/gi,''));
      res.writeHead(200,{'content-type':mime[extension]||'application/octet-stream'});res.end(body);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    const profile=await fs.mkdtemp(path.join(os.tmpdir(),'homepage-layout-'));
    const url=`http://127.0.0.1:${server.address().port}/__layout-check`;
    const html=await new Promise((resolve,reject)=>{
      const child=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--disable-background-timer-throttling','--no-first-run',`--user-data-dir=${profile}`,'--window-size=1440,1000','--virtual-time-budget=10000','--dump-dom',url]);
      let stdout='',stderr='';const timer=setTimeout(()=>{child.kill('SIGKILL');reject(new Error('Homepage browser check timed out'));},45000);
      child.stdout.on('data',data=>stdout+=data);child.stderr.on('data',data=>stderr+=data);
      child.on('error',error=>{clearTimeout(timer);reject(error);});
      child.on('close',code=>{clearTimeout(timer);code===0?resolve(stdout):reject(new Error(`Chrome exited ${code}: ${stderr.slice(-2000)}`));});
    });
    const result=html.match(/<pre id="result" data-result="([^"]+)"[^>]*>([\s\S]*?)<\/pre>/);
    if(!result||result[1]!=='pass')throw new Error('Homepage responsive layout check failed: '+(result?.[2]||'No browser result'));
    console.log('Rendered homepage layout passed at 1280, 900, 768, 600, 390 and 320px: '+result[2]);
  }finally{await new Promise(resolve=>server.close(resolve));}
}
