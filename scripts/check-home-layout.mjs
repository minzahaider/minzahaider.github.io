import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawn} from 'node:child_process';

// Rendered regression checks for homepage order and native site navigation.
// GitHub's Ubuntu runner includes Chrome; local Windows content checks still run.
export async function checkHomeLayout(root) {
  if (process.platform !== 'linux') return;
  root = path.resolve(root);
  const fixture = `<!doctype html><html><body><pre id="result" data-result="pending">Waiting</pre><iframe id="frame" title="Homepage and navigation check" style="border:0;width:1280px;height:2400px"></iframe><script>
  (async()=>{
    const output=document.getElementById('result'),frame=document.getElementById('frame');
    const expect=(ok,message)=>{if(!ok)throw new Error(message)};
    const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    const visible=el=>{const style=frame.contentWindow.getComputedStyle(el);return style.display!=='none'&&style.visibility!=='hidden'&&el.getClientRects().length>0;};
    function menuElements(){
      const doc=frame.contentDocument,header=doc.querySelector('header[data-menu-ready]'),nav=doc.querySelector('nav#site-menu'),toggle=doc.querySelector('button.site-menu-toggle');
      expect(header&&nav&&toggle,'Native menu did not initialize on '+frame.contentWindow.location.pathname);
      return {doc,header,nav,toggle};
    }
    function hittable(anchor,label){
      const doc=frame.contentDocument,r=anchor.getBoundingClientRect();
      expect(r.width>0&&r.height>0,'Navigation link is hidden: '+label);
      const hit=doc.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      expect(hit&&(hit===anchor||anchor.contains(hit)),'Navigation link is covered or outside the viewport: '+label);
    }
    async function loadRoute(route,anchor){
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>finish(new Error('Navigation timed out: '+route)),6000);
        const finish=error=>{clearTimeout(timer);frame.removeEventListener('load',onload);frame.removeEventListener('error',onerror);error?reject(error):resolve();};
        const onload=()=>{if(frame.contentWindow.location.pathname===route)finish();},onerror=()=>finish(new Error('Navigation failed: '+route));
        frame.addEventListener('load',onload);frame.addEventListener('error',onerror,{once:true});
        if(anchor)anchor.click();else frame.src=route;
      });
      await delay(60);
      expect(frame.contentWindow.location.pathname===route,'Wrong route after navigation: '+route+' -> '+frame.contentWindow.location.pathname);
      menuElements();
    }
    async function checkMenu(width){
      const {doc,nav,toggle}=menuElements(),desktop=frame.contentWindow.matchMedia('(min-width: 1040px)').matches;
      const assertClosed=()=>{expect(!nav.classList.contains('is-open')&&toggle.getAttribute('aria-expanded')==='false','Menu did not close at '+width);expect(!visible(nav),'Closed menu is visible at '+width);};
      if(desktop){
        expect(visible(nav),'Desktop navigation is hidden at '+width);
        expect(!visible(toggle),'Desktop menu toggle is visible at '+width);
      }else{
        expect(visible(toggle),'Mobile menu toggle is hidden at '+width);
        if(nav.classList.contains('is-open'))toggle.click();
        assertClosed();
        hittable(toggle,'Menu toggle at '+width);toggle.click();await delay(30);
        expect(nav.classList.contains('is-open')&&toggle.getAttribute('aria-expanded')==='true'&&visible(nav),'Menu did not open at '+width+' '+JSON.stringify({classes:nav.className,expanded:toggle.getAttribute('aria-expanded'),display:frame.contentWindow.getComputedStyle(nav).display,desktop}));
      }
      const anchors=[...nav.querySelectorAll('a[href]')].filter(anchor=>new URL(anchor.href).origin===location.origin);
      expect(anchors.length===5,'Expected Home and four internal page links at '+width);
      anchors.forEach(anchor=>hittable(anchor,anchor.textContent.trim()+' at '+width));
      const resume=nav.querySelector('.resume-link');
      expect(resume,'Missing Résumé navigation link at '+width);
      const style=frame.contentWindow.getComputedStyle(resume);
      expect(['borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth'].every(side=>parseFloat(style[side])===0),'Résumé link has a resting border at '+width);
      if(!desktop){
        toggle.click();await delay(30);assertClosed();
        toggle.click();await delay(30);anchors[0].focus();
        anchors[0].dispatchEvent(new frame.contentWindow.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
        await delay(30);assertClosed();
        expect(doc.activeElement===toggle,'Escape did not restore toggle focus at '+width);
      }
    }
    try{
      await loadRoute('/index.html');
      const records=[],navigation=[];
      for(const width of [1280,900,768,600,390,320]){
        frame.style.width=width+'px';await delay(80);
        const doc=frame.contentDocument,box=selector=>{const r=doc.querySelector(selector).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};};
        const identity=box('.home-identity'),portrait=box('.profile-portrait'),profile=box('.profile-panel'),bio=box('.home-intro'),stats=box('.home-stats'),media=box('.media-carousel');
        expect(doc.querySelectorAll('.profile-portrait').length===1,'Portrait duplicated at '+width);
        const image=doc.querySelector('.profile-portrait');
        expect(image.complete&&image.naturalWidth>0,'Portrait image did not load at '+width);
        expect(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+1,'Horizontal overflow at '+width);
        expect(portrait.top<stats.top&&portrait.top<media.top,'Portrait fell below the page content at '+width);
        if(frame.contentWindow.matchMedia('(min-width: 761px)').matches){expect(portrait.left>=identity.right-1,'Portrait is not beside the introduction at '+width);expect(Math.abs(portrait.top-identity.top)<5,'Portrait is not at the top at '+width);}
        else{expect(identity.bottom<=portrait.top+1,'Portrait is not below name/title at '+width);expect(profile.bottom<=bio.top+1,'Portrait is not before biography at '+width);}
        const icons=[...doc.querySelectorAll('.profile-links a')].map(el=>el.getBoundingClientRect());
        expect(icons.length===5,'Missing profile icons at '+width);
        expect(Math.max(...icons.map(r=>r.top))-Math.min(...icons.map(r=>r.top))<2,'Profile icons wrapped at '+width);
        expect(icons.every(r=>r.left>=0&&r.right<=doc.documentElement.clientWidth+1),'Profile icons overflow at '+width);
        await checkMenu(width);
        records.push({width,portraitTop:portrait.top,mediaTop:media.top});
      }
      for(const width of [1280,390]){
        frame.style.width=width+'px';await delay(80);
        for(const route of ['/research/','/publications/','/teaching/','/consulting/','/']){
          const {nav,toggle}=menuElements();
          if(!frame.contentWindow.matchMedia('(min-width: 1040px)').matches&&!nav.classList.contains('is-open')){toggle.click();await delay(30);}
          const anchor=[...nav.querySelectorAll('a[href]')].find(el=>{const url=new URL(el.href);return url.origin===location.origin&&url.pathname===route;});
          expect(anchor,'Missing navigation link for '+route+' at '+width);
          expect(!anchor.hasAttribute('target')||anchor.target==='_self','Internal link opens another window: '+route);
          hittable(anchor,route+' at '+width);
          await loadRoute(route,anchor);
          expect(visible(frame.contentDocument.querySelector('#site-menu'))===frame.contentWindow.matchMedia('(min-width: 1040px)').matches,'Unexpected menu state after navigating to '+route+' at '+width);
          navigation.push({width,route});
        }
      }
      output.dataset.result='pass';output.textContent=JSON.stringify({layouts:records,navigation});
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
      if(extension==='.html')body=Buffer.from(body.toString()
        .replace(/<link\b[^>]*href=["'](?:https?:)?\/\/[^>]*>/gi,'')
        .replace(/<script\b[^>]*src=["'](?:https?:)?\/\/[^>]*>[\s\S]*?<\/script>/gi,'')
        .replace(/<img\b[^>]*>/gi,tag=>tag
          .replace(/\bsrc\s*=\s*(["'])(?:https?:)?\/\/[^"']*\1/gi,'src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="')
          .replace(/\s+srcset\s*=\s*(["'])[^"']*(?:https?:)?\/\/[^"']*\1/gi,'')));
      if(extension==='.css')body=Buffer.from(body.toString().replace(/@import\s+url\(\s*["']?https?:[^)]*\)\s*;?/gi,''));
      res.writeHead(200,{'content-type':mime[extension]||'application/octet-stream'});res.end(body);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    const profile=await fs.mkdtemp(path.join(os.tmpdir(),'homepage-layout-'));
    const url=`http://127.0.0.1:${server.address().port}/__layout-check`;
    const html=await new Promise((resolve,reject)=>{
      const child=spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--disable-background-timer-throttling','--no-first-run',`--user-data-dir=${profile}`,'--window-size=1440,1000','--virtual-time-budget=25000','--dump-dom',url]);
      let stdout='',stderr='';const timer=setTimeout(()=>{child.kill('SIGKILL');reject(new Error('Homepage browser check timed out'));},45000);
      child.stdout.on('data',data=>stdout+=data);child.stderr.on('data',data=>stderr+=data);
      child.on('error',error=>{clearTimeout(timer);reject(error);});
      child.on('close',code=>{clearTimeout(timer);code===0?resolve(stdout):reject(new Error(`Chrome exited ${code}: ${stderr.slice(-2000)}`));});
    });
    const result=html.match(/<pre id="result" data-result="([^"]+)"[^>]*>([\s\S]*?)<\/pre>/);
    if(!result||result[1]!=='pass')throw new Error('Homepage layout/navigation check failed: '+(result?.[2]||'No browser result'));
    console.log('Rendered homepage layout and native menu passed at six widths; actual navigation passed at 1280 and 390px: '+result[2]);
  }finally{await new Promise(resolve=>server.close(resolve));}
}
