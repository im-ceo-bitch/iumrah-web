// Dependency-free structural + animation lifecycle tests.
// This does not replace real GPU shader compilation or visual browser QA.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { renderProject, renderProjectError } from './render.mjs';
import { motionExperienceJS } from './motion-client.mjs';
import { projectCSS } from './styles.mjs';

for (const locale of ['en','ru','ar']) {
  const html=renderProject(locale);
  assert.match(html,/class="project-motion"/);
  assert.match(html,/data-experience="motion-3.0"/);
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.match(html,/<canvas class="motion-canvas" aria-hidden="true"><\/canvas>/);
  assert.match(html,/data-motion-control[^>]+hidden/);
  assert.match(html,/class="motion-orbit-fallback"/);
  assert.match(html,/id="product-showcase"/);
  assert.match(html,/id="overview"/);
  assert.match(html,/data-package-demo/);
  assert.match(html,/data-agency-demo/);
  assert.match(html,/data-finance-demo/);
  assert.match(html,/class="site-header wrap"/);
  assert(!/<(?:iframe|video)\b|(?:style|onclick)="|<script(?![^>]*src=)/.test(html));
}
for(const status of [404,410])assert(!renderProjectError(status).includes('class="project-motion"'));
assert.match(projectCSS,/prefers-reduced-motion:reduce/);
assert.match(projectCSS,/data-renderer=webgl/);
assert(!/https?:\/\//.test(motionExperienceJS));

function harness({reduced=false,mobile=false,available=true,throws=false}={}){
  const listeners=new Map(), frames=new Map(), observerCallbacks=[];
  let next=0,draws=0,count=0;
  const attrs=new Map(),host={dataset:{},addEventListener:(k,f)=>listeners.set('host:'+k,f)};
  const control={dataset:{pause:'Pause',resume:'Resume'},hidden:true,setAttribute:(k,v)=>attrs.set(k,v),addEventListener:(k,f)=>listeners.set(k,f)};
  const noop=()=>{};
  const gl={VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,
    createShader:()=>({}),shaderSource:noop,compileShader:noop,getShaderParameter:()=>true,deleteShader:noop,
    createProgram:()=>({}),attachShader:noop,linkProgram:noop,getProgramParameter:()=>true,deleteProgram:noop,useProgram:noop,
    createBuffer:()=>({}),bindBuffer:noop,bufferData:(_,data)=>assert(data.length>5000),
    getAttribLocation:(_,key)=>key==='p'?0:1,enableVertexAttribArray:noop,vertexAttribPointer:noop,
    getUniformLocation:(_,key)=>key,enable:noop,blendFunc:noop,clearColor:noop,
    viewport:noop,clear:noop,uniform2f:noop,uniform1f:noop,drawArrays:(_mode,_start,n)=>{draws++;count=n;}
  };
  const canvas={clientWidth:600,clientHeight:600,width:0,height:0,
    getContext:()=>{if(throws)throw Error('Disabled');return available?gl:null;},addEventListener:(k,f)=>listeners.set(k,f)};
  host.querySelector=(s)=>s==='canvas'?canvas:control;
  const media={matches:reduced,addEventListener:(_,f)=>listeners.set('reduced',f)};
  const doc={hidden:false,querySelector:()=>({querySelector:()=>host,querySelectorAll:()=>[]}),addEventListener:(k,f)=>listeners.set(k,f)};
  const ctx={document:doc,devicePixelRatio:2,matchMedia:s=>s.includes('reduce')?media:{matches:mobile},
    requestAnimationFrame:f=>{frames.set(++next,f);return next;},cancelAnimationFrame:id=>frames.delete(id),
    IntersectionObserver:class{constructor(cb){this.cb=cb;observerCallbacks.push(cb)}observe(){}},
    ResizeObserver:class{constructor(cb){this.cb=cb}observe(){}},Element:{prototype:{}},
    innerHeight:800};
  ctx.window=ctx;
  vm.runInNewContext(motionExperienceJS,ctx);
  return {host,control,attrs,frames,listeners,observerCallbacks,canvas,media,doc,getDraws:()=>draws,getCount:()=>count};
}
const active=harness();
assert.equal(active.host.dataset.renderer,'webgl');
assert.equal(active.control.hidden,false);
assert.equal(active.getCount(),6950);
assert.equal(active.canvas.width,1050);
assert.equal(active.frames.size,1);
active.listeners.get('click')();
assert.equal(active.frames.size,0);
assert.equal(active.attrs.get('aria-pressed'),'true');
active.listeners.get('click')();
assert.equal(active.frames.size,1);
active.observerCallbacks[0]([{isIntersecting:false}]);
assert.equal(active.frames.size,0);
active.observerCallbacks[0]([{isIntersecting:true}]);
assert.equal(active.frames.size,1);
active.doc.hidden=true;active.listeners.get('visibilitychange')();
assert.equal(active.frames.size,0);
active.doc.hidden=false;active.listeners.get('visibilitychange')();
assert.equal(active.frames.size,1);
active.media.matches=true;active.listeners.get('reduced')();
assert.equal(active.frames.size,0);
assert.equal(active.control.hidden,true);
active.media.matches=false;active.listeners.get('reduced')();
assert.equal(active.frames.size,1);
active.listeners.get('webglcontextlost')({preventDefault(){}});
assert.equal(active.host.dataset.renderer,undefined);
assert.equal(active.frames.size,0);
active.listeners.get('webglcontextrestored')();
assert.equal(active.host.dataset.renderer,'webgl');
assert.equal(active.frames.size,1);
const reduced=harness({reduced:true});
assert.equal(reduced.getDraws(),1);
assert.equal(reduced.frames.size,0);
assert.equal(reduced.control.hidden,true);
assert.equal(harness({mobile:true}).getCount(),3700);
for(const failed of [harness({available:false}),harness({throws:true})]){
  assert.equal(failed.host.dataset.renderer,undefined);
  assert.equal(failed.frames.size,0);
  assert.equal(failed.control.hidden,true);
}
console.log('PASS: localized motion homepage, isolated HTML, CSP-compatible markup, mocked WebGL lifecycle, pause, visibility, reduced motion and fallback');
