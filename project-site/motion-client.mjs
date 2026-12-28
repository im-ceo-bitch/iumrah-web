// Self-contained WebGL effect. Procedural visual, not a geographical or live network map.
export const motionExperienceJS = `
(() => {
  'use strict';
  const page = document.querySelector('.project-motion');
  if (!page) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const host = page.querySelector('[data-motion-orbit]');
  const canvas = host?.querySelector('canvas');
  const control = host?.querySelector('[data-motion-control]');
  if (canvas && control) {
    let gl=null;
    try {gl=canvas.getContext('webgl', {alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false});} catch { /* static CSS fallback */ }
    if (gl) {
      const vertex = [
        'attribute vec3 p; attribute vec2 a;',
        'uniform float uTime; uniform vec2 uAspect; uniform vec2 uPointer; uniform float uDpr;',
        'varying vec3 vColor; varying float vAlpha;',
        'void main(){',
        'float yaw=uTime*.105+uPointer.x*.23; float pitch=-.20+uPointer.y*.19;',
        'vec3 q=p;',
        'q.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*q.xz;',
        'q.yz=mat2(cos(pitch),-sin(pitch),sin(pitch),cos(pitch))*q.yz;',
        'float perspective=3.9/(4.8-q.z);',
        'vec2 projected=q.xy*perspective*uAspect*.74;',
        'gl_Position=vec4(projected,0.,1.);',
        'float glow=clamp((q.z+1.6)/3.1,.10,1.);',
        'float twinkle=.79+.21*sin(uTime*1.25+a.y*15.);',
        'vec3 teal=mix(vec3(.20,.55,.49),vec3(.80,1.,.92),glow);',
        'vec3 gold=mix(vec3(.56,.40,.25),vec3(1.,.86,.64),glow);',
        'vColor=mix(teal,gold,smoothstep(.48,.9,a.x));',
        'vAlpha=(.23+.61*glow)*twinkle*(a.x>.75?.80:1.);',
        'gl_PointSize=clamp((1.10+1.33*glow+a.y*.85)*uDpr,1.,5.5);',
        '}'
      ].join(' ');
      const fragment = [
        'precision mediump float;',
        'varying vec3 vColor; varying float vAlpha;',
        'void main(){vec2 d=gl_PointCoord-.5; float r=length(d);',
        'float alpha=(1.-smoothstep(.10,.50,r))*vAlpha;',
        'gl_FragColor=vec4(vColor,alpha);}'
      ].join(' ');
      const compile = (kind,src) => {
        const shader=gl.createShader(kind);
        if(!shader) return null;
        gl.shaderSource(shader,src);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}
        return shader;
      };
      let program=null,buffer=null,raf=0,visible=true,paused=false,lost=false,initialized=false,elapsed=0,last=0;
      let px=0,py=0,tx=0,ty=0,locations=null,count=0;
      let seed=38249;
      const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
      const setup = () => {
        const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
        if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return false;}
        program=gl.createProgram();
        gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
        gl.deleteShader(vs);gl.deleteShader(fs);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);program=null;return false;}
        // Equal-area shell with gently perturbed radii and five original inclined orbital belts.
        seed=38249;
        const mobile=matchMedia('(max-width: 849px)').matches;
        const amount=mobile?2500:4800, data=[];
        const add=(x,y,z,t)=>data.push(x,y,z,t,random());
        for(let i=0;i<amount;i++){
          const y=1-2*(i+.5)/amount, theta=i*2.3999632297;
          const radial=Math.sqrt(1-y*y), band=.86+.13*Math.sin(theta*2+y*9);
          const r=(.87+.24*random())*band;
          add(r*radial*Math.cos(theta),r*y,r*radial*Math.sin(theta),random()*.76);
        }
        for(let k=0;k<5;k++){
          const inclination=-.86+k*.43, rotation=k*1.18+.25, points=mobile?240:430;
          for(let i=0;i<points;i++){
            const t=i/points*Math.PI*2;
            const r=1.18+k*.085+(random()-.5)*.085+Math.sin(t*3+k)*.036;
            const x=Math.cos(t)*r, y=Math.sin(t)*r;
            const a=x*Math.cos(inclination), b=y, c=x*Math.sin(inclination);
            add(a*Math.cos(rotation)-b*Math.sin(rotation),a*Math.sin(rotation)+b*Math.cos(rotation),c,.48+.52*random());
          }
        }
        count=data.length/5;
        gl.useProgram(program);
        buffer=gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
        const pos=gl.getAttribLocation(program,'p'),attrs=gl.getAttribLocation(program,'a');
        gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,20,0);
        gl.enableVertexAttribArray(attrs);gl.vertexAttribPointer(attrs,2,gl.FLOAT,false,20,12);
        locations={
          time:gl.getUniformLocation(program,'uTime'),
          aspect:gl.getUniformLocation(program,'uAspect'),
          dpr:gl.getUniformLocation(program,'uDpr'),
          pointer:gl.getUniformLocation(program,'uPointer')
        };
        gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0,0,0,0);
        return true;
      };
      const draw = () => {
        if(!initialized||lost) return;
        const w=canvas.clientWidth,h=canvas.clientHeight;
        if(!w||!h)return;
        const dpr=Math.min(devicePixelRatio||1,1.75,1100/Math.max(w,h));
        const W=Math.max(1,Math.round(w*dpr)),H=Math.max(1,Math.round(h*dpr));
        if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
        gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(locations.aspect,Math.min(1,h/w),Math.min(1,w/h));
        gl.uniform1f(locations.dpr,dpr);gl.uniform1f(locations.time,elapsed*.001);
        gl.uniform2f(locations.pointer,px,py);
        gl.drawArrays(gl.POINTS,0,count);
      };
      const canRun=()=>initialized&&!lost&&!paused&&!reduced.matches&&visible&&!document.hidden;
      const stop=()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=0;};
      const tick=now=>{
        raf=0;if(!canRun()){last=0;return;}
        const delta=last?Math.min(50,now-last):16;
        last=now;elapsed+=delta;
        const smooth=1-Math.exp(-delta/180);
        px+=(tx-px)*smooth;py+=(ty-py)*smooth;
        draw();raf=requestAnimationFrame(tick);
      };
      const state=()=>{
        control.hidden=!initialized||lost||reduced.matches;
        control.setAttribute('aria-pressed',String(paused));
        control.setAttribute('aria-label',paused?control.dataset.resume:control.dataset.pause);
        if(canRun()){if(!raf){last=0;raf=requestAnimationFrame(tick);}}
        else stop();
      };
      if(setup()){
        initialized=true;host.dataset.renderer='webgl';draw();state();
        control.addEventListener('click',()=>{paused=!paused;state();});
        host.addEventListener('pointermove',event=>{
          if(event.pointerType==='touch')return;
          const r=host.getBoundingClientRect();
          tx=(event.clientX-r.left)/r.width*2-1;ty=(event.clientY-r.top)/r.height*2-1;
        },{passive:true});
        host.addEventListener('pointerleave',()=>{tx=0;ty=0;},{passive:true});
        if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
          visible=entries[0].isIntersecting;state();
        },{rootMargin:'24px'}).observe(host);
        if('ResizeObserver' in window)new ResizeObserver(()=>{draw();}).observe(host);
        else window.addEventListener('resize',draw,{passive:true});
        document.addEventListener('visibilitychange',state);
        reduced.addEventListener?.('change',()=>{if(reduced.matches){px=py=tx=ty=0;draw();}state();});
        canvas.addEventListener('webglcontextlost',event=>{
          event.preventDefault();lost=true;delete host.dataset.renderer;state();
        });
        canvas.addEventListener('webglcontextrestored',()=>{
          lost=false;initialized=setup();if(initialized){host.dataset.renderer='webgl';draw();}state();
        });
      }
    }
  }
  // Progressive, once-only scroll transitions. Content is never CSS-hidden;
  // browsers without animations or with reduced motion get the complete static view.
  if(!('IntersectionObserver' in window)||reduced.matches||!Element.prototype.animate)return;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      observer.unobserve(entry.target);
      if(reduced.matches)continue;
      entry.target.animate([{opacity:.28,transform:'translateY(20px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:620,easing:'cubic-bezier(.2,.75,.24,1)',fill:'none'});
    }
  },{threshold:.12});
  for(const element of page.querySelectorAll('.motion-showcase-heading,.project-chapter .section-heading,.business-card,.product-media figure,.tech-node,.founder-photo')){
    if(element.getBoundingClientRect().top>innerHeight*.9)observer.observe(element);
  }
})();
`;
