// All new rules are scoped to successful project landing pages.
export const motionStyle = `
.project-motion{--motion-ink:#101416;--motion-gold:#e1c6a1;--motion-ivory:#f3f2ee;--motion-green:#9ccdbb;background:#faf9f7}
.project-motion .site-header.wrap{width:min(calc(100% - 32px),1240px);background:rgba(250,249,247,.94);box-shadow:0 5px 25px rgba(22,25,23,.065)}
.project-motion .site-header .brand{width:104px}
.project-motion .motion-hero-frame{max-width:1520px;margin:clamp(12px,1.4vw,22px) auto 0;padding-inline:clamp(10px,2vw,28px)}
.project-motion .motion-hero{display:grid;grid-template-columns:minmax(0,1.03fr) minmax(0,1fr);grid-template-rows:1fr auto;position:relative;isolation:isolate;overflow:hidden;min-height:clamp(580px,calc(100svh - 113px),820px);border-radius:32px;background:radial-gradient(ellipse at 78% 48%,#19362f 0%,#162722 23%,#0e1918 42%,#101416 69%);color:#fff;padding:clamp(25px,5vw,80px);padding-bottom:20px;column-gap:clamp(2px,1vw,20px)}
.project-motion .motion-hero:before{content:"";position:absolute;inset:0;border:1px solid #ffffff1a;border-radius:inherit;pointer-events:none;z-index:4}
.project-motion .motion-hero-copy{align-self:center;position:relative;z-index:2;padding-block:30px 38px;min-width:0}
.project-motion .motion-eyebrow{color:#b5d3c6;font-size:clamp(13px,1.15vw,16px);font-weight:600;line-height:1.45;margin:0 0 28px}
.project-motion .motion-hero h1{font-size:clamp(47px,5.5vw,84px);font-weight:650;line-height:1.015;letter-spacing:-.067em;max-width:12ch;overflow-wrap:normal}
.project-motion .motion-hero h1 span{display:block}
.project-motion .motion-hero h1 span+span{color:#d2d8d1}
.project-motion .motion-hero .motion-intro{font-size:clamp(17px,1.52vw,21px);line-height:1.55;max-width:500px;color:#c0ccc6;margin:28px 0 32px;text-wrap:pretty}
.project-motion .motion-actions{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
.project-motion .motion-actions .pill{min-height:54px;padding:14px 22px;font-size:15px;transition:transform .25s,background .25s,color .25s}
.project-motion .motion-actions .pill--primary{color:#101416;background:#f4f5ef;border-color:#f4f5ef}
.project-motion .motion-actions .pill--primary:hover{background:#d4eddf;transform:translateY(-2px)}
.project-motion .motion-actions .pill--secondary{color:#f3f2ee;background:#ffffff08;border-color:#ffffff43}
.project-motion .motion-actions .pill--secondary:hover{background:#ffffff18;transform:translateY(-2px)}
.project-motion .motion-orbit{position:relative;min-width:0;isolation:isolate;min-height:370px;width:100%;align-self:center;aspect-ratio:1/1;direction:ltr}
.project-motion .motion-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1;opacity:0;transition:opacity 500ms ease}
.project-motion .motion-orbit[data-renderer=webgl] .motion-canvas{opacity:1}
.project-motion .motion-orbit-fallback{position:absolute;inset:15%;border-radius:50%;background:radial-gradient(circle at 48% 48%,#dce7d808 12%,#8fc5b419 37%,#87c7b45c 52%,#1b453d60 56%,transparent 73%);transition:opacity .4s}
.project-motion .motion-orbit-fallback:after{content:"";position:absolute;inset:9%;border-radius:50%;border:1px solid #b9ddd5a0;box-shadow:0 0 40px #a0dfbd22,inset 0 0 36px #95d9bd25;background:radial-gradient(circle at 66% 22%,#c2ebde29,transparent 47%)}
.project-motion .motion-orbit-fallback i{position:absolute;inset:0;border:1px solid #b6e8da6b;border-radius:50%;transform:rotate(-30deg) scaleY(.42)}
.project-motion .motion-orbit-fallback i:nth-child(2){transform:rotate(37deg) scaleY(.6)}
.project-motion .motion-orbit-fallback i:nth-child(3){transform:rotate(90deg) scaleY(.45)}
.project-motion .motion-orbit[data-renderer=webgl] .motion-orbit-fallback{opacity:.12}
.project-motion .motion-orbit-center{position:absolute;inset:50% auto auto 50%;width:16px;height:16px;transform:translate(-50%,-50%);display:grid;place-items:center;z-index:2;pointer-events:none}
.project-motion .motion-orbit-center span{width:7px;height:7px;border-radius:50%;background:#f7d697;box-shadow:0 0 17px 5px #e5ba77}
.project-motion .motion-orbit-center i{position:absolute;width:28px;height:28px;border:1px solid #f6d7a27a;border-radius:50%;box-shadow:0 0 24px #e7bb7628}
.project-motion .motion-orbit-center i:nth-child(3){width:46px;height:46px;opacity:.4}
.project-motion .motion-orbit-center i:nth-child(4){width:68px;height:68px;opacity:.18}
.project-motion .motion-orbit-label{position:absolute;z-index:3;display:flex;align-items:center;gap:9px;color:#ecded0;letter-spacing:.08em;font-size:11px;font-weight:600;pointer-events:none}
.project-motion .motion-orbit-label span{width:6px;height:6px;border-radius:50%;background:var(--motion-gold);box-shadow:0 0 9px var(--motion-gold)}
.project-motion .motion-orbit-label--first{top:31%;left:13%}
.project-motion .motion-orbit-label--second{bottom:32%;right:8%}
.project-motion .motion-orbit-caption{position:absolute;z-index:2;bottom:2%;left:15%;right:15%;text-align:center;color:#c1d0c8;font-size:12px;line-height:1.5;direction:inherit}
.project-motion .motion-control{position:absolute;bottom:0;right:0;width:42px;height:42px;border:1px solid #ffffff38;border-radius:50%;background:#ffffff0a;display:grid;place-items:center;color:#e9eee9;cursor:pointer;z-index:5}
.project-motion .motion-control:hover{background:#ffffff20}
.project-motion .motion-control span{display:block;height:13px;width:10px;border-inline:2px solid currentColor}
.project-motion .motion-control[aria-pressed=true] span{height:0;width:0;border:0;border-block:6px solid transparent;border-left:10px solid currentColor;margin-left:3px}
.project-motion .motion-hero :is(a,button):focus-visible{outline:2px solid #f2d7a8;outline-offset:4px}
.project-motion .motion-services{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:70px;padding-block-start:18px;border-top:1px solid #ffffff27;z-index:3}
.project-motion .motion-services ul{display:flex;align-items:center;justify-content:space-between;gap:clamp(14px,2.3vw,48px);flex:1;list-style:none;padding:0;margin:0}
.project-motion .motion-services li{display:flex;align-items:center;gap:8px;font-size:clamp(12px,1.1vw,15px);font-weight:500;color:#d8e0da}
.project-motion .motion-services li i{width:6px;height:6px;flex:none;border-radius:50%;background:#c1d9cf}
.project-motion .motion-scroll{margin-inline-start:clamp(8px,3vw,52px);display:grid;place-items:center;width:44px;height:44px;flex:none;border:1px solid #ffffff38;border-radius:50%;color:#f3f2ee;font-size:24px;transition:background .25s,transform .25s}
.project-motion .motion-scroll:hover{background:#ffffff20;transform:translateY(3px)}
.project-motion .motion-showcase{max-width:1240px;padding-block:clamp(62px,8vw,110px)}
.project-motion .motion-showcase-heading{display:flex;align-items:end;justify-content:space-between;gap:24px;margin-bottom:30px}
.project-motion .motion-showcase-heading h2{font-size:clamp(31px,4.6vw,60px);font-weight:650;line-height:1.06;letter-spacing:-.05em;max-width:15ch}
.project-motion .motion-showcase-heading a{flex:none;font-size:15px;white-space:nowrap}
.project-motion .motion-showcase .hero-showcase{margin:0}
.project-motion .motion-showcase .showcase-stage{background:#efede8;border:1px solid #e8e5df}
.project-motion .project-chapter--sand{background:#f1efeb}
.project-motion .project-chapter--sage{background:#edf1ed}
.project-motion .section-heading h2{font-weight:650}
.project-motion .business-card,.project-motion .product-media figure{transition:transform .3s ease,box-shadow .3s ease}
@media(hover:hover){.project-motion .business-card:hover,.project-motion .product-media figure:hover{transform:translateY(-4px);box-shadow:0 16px 34px #172b1f0b}}
.project-motion .meter,.project-motion meter{transition:opacity .25s}
.project-motion .project-chapter--ink{background:radial-gradient(ellipse at 45% 100%,#233d32 0%,#101716 64%)}
[dir=rtl] .project-motion .motion-hero h1{line-height:1.25;letter-spacing:0;max-width:14ch}
[dir=rtl] .project-motion .motion-showcase-heading h2{letter-spacing:0;line-height:1.25}
[dir=rtl] .project-motion .motion-orbit-caption{direction:rtl}
@media(min-width:850px) and (max-width:1100px){.project-motion .motion-hero{padding-inline:32px}.project-motion .motion-hero h1{font-size:clamp(47px,6vw,68px)}}
@media(max-width:849px){
  .project-motion .motion-hero{grid-template-columns:1fr;grid-template-rows:auto auto auto;min-height:0;padding:34px clamp(18px,5vw,42px) 18px;column-gap:0;border-radius:26px;background:radial-gradient(ellipse at 50% 53%,#1b362f 0%,#101819 43%,#101416 83%)}
  .project-motion .motion-hero-copy{padding:10px 0 0;text-align:center;justify-self:center;max-width:660px}
  .project-motion .motion-eyebrow{margin-bottom:19px;font-size:13px}
  .project-motion .motion-hero h1{font-size:clamp(39px,8vw,63px);max-width:15ch;margin-inline:auto;line-height:1.04;letter-spacing:-.055em}
  .project-motion .motion-hero .motion-intro{margin:20px auto 23px;font-size:17px;max-width:530px}
  .project-motion .motion-actions{justify-content:center}
  .project-motion .motion-actions .pill{font-size:14px;min-height:48px;padding:11px 17px}
  .project-motion .motion-orbit{width:min(100%,530px);min-height:0;justify-self:center;margin-block:6px 18px;aspect-ratio:1.08}
  .project-motion .motion-orbit-caption{bottom:1%;font-size:11px}
  .project-motion .motion-services{min-height:64px;padding-block:15px 2px;gap:8px}
  .project-motion .motion-services ul{justify-content:flex-start;flex-wrap:wrap;gap:10px 17px}
  .project-motion .motion-services li{font-size:12px}
  .project-motion .motion-scroll{margin-inline-start:0;width:40px;height:40px}
  .project-motion .motion-showcase-heading{align-items:flex-start;flex-direction:column;gap:14px;margin-bottom:24px}
  .project-motion .motion-showcase-heading h2{max-width:17ch}
}
@media(max-width:380px){
 .project-motion .motion-hero{padding-inline:16px}
 .project-motion .motion-hero h1{font-size:37px}
 .project-motion .motion-actions{gap:8px}
 .project-motion .motion-actions .pill{width:100%}
 .project-motion .motion-orbit-label{font-size:9px}
}
@media(prefers-reduced-motion:reduce){.project-motion .motion-canvas{transition:none}.project-motion .motion-actions .pill:hover,.project-motion .motion-scroll:hover,.project-motion .business-card:hover,.project-motion .product-media figure:hover{transform:none}}
`;
