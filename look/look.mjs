// Puts the scorched wood look and its woodworking moments on the shop page. add.mjs runs it last on public/index.html.
// Each change must fit in exactly one place, or the build stops and the live shop stays as it was.
import fs from 'node:fs';
export function look(html, dir) {
  const read = f => fs.readFileSync(new URL(f, dir)), swap = (a, b) => { if (html.split(a).length !== 2) throw new Error('The shop page changed shape near: ' + a.slice(0, 70)); html = html.replace(a, () => b); };
  const css = read('look.css').toString().replace('url(CHAR)', () => `url(data:image/jpeg;base64,${read('char.jpg').toString('base64')})`), js = read('look.js').toString();
  if (/<\/(script|style|head|body)>/i.test(css + js)) throw new Error('look: a closing tag inside the code');
  swap('family=Lilita+One&family=Nunito+Sans:wght@400;700&display=swap', 'family=Jost:wght@400;500;600&family=Yeseva+One&display=swap');
  swap('<script src="/season.js"></script>', '<meta name="theme-color" content="#0b0a0a"><script src="/season.js"></script>');
  swap('<body><div id="app">', `<body><style>${css}</style><div id="doors" aria-hidden="true"><i></i><i></i><b></b></div><div id="app">`);
  swap('<script src="/engine.js"></script><script>{', `<script src="/engine.js"></script><script>${js}</script><script>{`);
  // where the shop's code calls in: once at the start, each time the piece is rebuilt, every frame, and when the tab changes
  swap("scene.add(bits)}catch(e){R=null}", "scene.add(bits)}catch(e){R=null}\nconst fx=f=>{try{return f()}catch(e){console.error(e);FX.busy=false}};");
  swap("function part(p){", "fx(()=>FX.init({R,G,scene,cam,wood,edge,burn,shapes,st}));\nfunction part(p){");
  swap("wipe<1.05){wipe+=.028;", "wipe<1.05){if(FX.busy)wipe=0;wipe+=.028;");
  swap("spark.visible=wipe<1;", "spark.visible=wipe<1&&!FX.busy;"); swap("bits.visible=wipe<1;", "bits.visible=wipe<1&&!FX.busy;");
  swap(" R.render(scene,cam)}\nfunction loop", " fx(()=>FX.frame(t||performance.now()));R.render(scene,cam)}\nfunction loop");
  swap("if(fancy){pop=1;if(!calm)wipe=0}size3()", "if(fancy){pop=1;if(!calm)wipe=0}fx(()=>FX.built(fancy,all,box,[(b[0]-left+b[2])/2,b[1]+h/2]));size3()");
  swap("if(k==='p'||k==='s')tilt.x=", "if(k==='p'||k==='s')FX.next();if(k==='p'||k==='s')tilt.x=");
  swap("d.k=pick(Object.keys(CLOTH));face(false)", "d.k=pick(Object.keys(CLOTH));FX.next();face(false)");
  swap("count();panel();preview(1);if(R){", "count();panel();setTimeout(()=>{FX.next();preview(1)},document.getElementById('doors')?900:0);preview();if(R){");
  swap("scrollIntoView({block:'nearest',inline:'center'})}", "scrollIntoView({block:'nearest',inline:'center'});FX.tab(S.tab)}");
  return html;
}
