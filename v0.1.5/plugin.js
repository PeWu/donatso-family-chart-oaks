"use strict";(()=>{var ve=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},Et=new Map;function Ni(e){return Et.get(e)}function Pi(e,t){let n=null,i=!1,r=0,o=null,a=new Map,s=new Set,c=null,u=(m,_)=>{!n||i||(_&&_.length>0?n.postMessage(m,_):n.postMessage(m))},h=m=>u(m),p=(m,_,y)=>{if(i||!n)return Promise.reject(new ve({code:"CANCELLED",message:"Plugin session is not active"}));if(y?.aborted)return Promise.reject(new ve({code:"CANCELLED",message:"Request aborted"}));let v=`p_${++r}`;return new Promise((b,D)=>{let N;if(y){let R=()=>{a.get(v)&&(a.delete(v),h({kind:"notification",method:"cancelRequest",params:{requestId:v}}),D(new ve({code:"CANCELLED",message:"Request cancelled"})))};y.addEventListener("abort",R,{once:!0}),N=()=>y.removeEventListener("abort",R)}a.set(v,{resolve:b,reject:D,cleanupAbort:N}),u({kind:"request",requestId:v,method:m,params:_})})},f=m=>({get init(){return o??m},getPeople:(_,y)=>p("getPeople",_,y?.signal),getAncestors:(_,y)=>p("getAncestors",_,y?.signal),getDescendants:(_,y)=>p("getDescendants",_,y?.signal),getAll:_=>p("getAll",{},_?.signal),getMedia:(_,y)=>p("getMedia",_,y?.signal),async getMediaObjectUrl(_,y){let v=await p("getMedia",{mediaId:_,maxWidth:y?.maxWidth,maxHeight:y?.maxHeight},y?.signal),b=new Blob([v.data],{type:v.mimeType||"application/octet-stream"}),D=URL.createObjectURL(b);return s.add(D),Et.set(D,b),D},revokeMediaObjectUrl(_){if(s.delete(_)){Et.delete(_);try{URL.revokeObjectURL(_)}catch{}}},openPersonLink:(_,y)=>p("openPersonLink",{personId:_,url:y}),selectPerson:_=>h({kind:"notification",method:"selectPerson",params:{personId:_}}),setRootPerson:_=>h({kind:"notification",method:"requestRootPerson",params:{personId:_}}),setPluginState:_=>h({kind:"notification",method:"updatePluginState",params:{pluginState:_}}),setSettingsSchema:_=>h({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:_}}),reportFatalError:(_,y)=>h({kind:"notification",method:"fatalError",params:{message:_,stack:y}})}),l=null,d=async m=>{if(i)return;let _=m.data;if(!(!_||typeof _!="object")){if(_.kind==="response"){let y=a.get(_.requestId);if(!y)return;a.delete(_.requestId),y.cleanupAbort?.();let v=_.payload;v.ok?y.resolve(v.result):y.reject(new ve(v.error));return}if(_.kind==="request"&&_.method==="export"){if(!l||!e.onExport){u({kind:"response",requestId:_.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${_.params.format}" is not implemented`}}});return}try{let y=await e.onExport(_.params.format,_.params.options,l),v=y.data instanceof ArrayBuffer?[y.data]:[];u({kind:"response",requestId:_.requestId,payload:{ok:!0,result:y}},v)}catch(y){let v=y instanceof Error?y.message:String(y);u({kind:"response",requestId:_.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:v}}})}return}if(_.kind==="notification")try{switch(_.method){case"init":{o=_.params,l=f(_.params);let y=await e.onInit(_.params,l);h({kind:"notification",method:"ready",params:y});break}case"setRootPerson":{o&&(o={...o,rootPersonId:_.params.personId}),l&&e.onRootPersonChange&&await e.onRootPersonChange(_.params.personId,l);break}case"setSelectedPerson":{o&&(o={...o,selectedPersonId:_.params.personId}),l&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(_.params.personId,l);break}case"setSettings":{o&&(o={...o,settings:_.params.settings}),l&&e.onSettingsChange&&await e.onSettingsChange(_.params.settings,l);break}case"setLocale":{o&&(o={...o,locale:_.params.locale}),l&&e.onLocaleChange&&await e.onLocaleChange(_.params.locale,l);break}case"setTheme":{o&&(o={...o,theme:_.params.theme}),l&&e.onThemeChange&&await e.onThemeChange(_.params.theme,l);break}case"cancelRequest":break}}catch(y){let v=y instanceof Error?y.message:String(y),b=y instanceof Error?y.stack:void 0;h({kind:"notification",method:"fatalError",params:{message:v,stack:b}})}}},g=m=>{n||i||(n=m,n.onmessage=_=>{d(_)},n.start(),h({kind:"notification",method:"booted"}))};if(t?.port)g(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)g(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(g),c=m=>{if(m.source!==window.parent)return;let _=m.data;!_||_.type!=="oaks:bootstrap"||_.protocolVersion!=="1"||!m.ports?.[0]||(c&&(window.removeEventListener("message",c),c=null),g(m.ports[0]))},window.addEventListener("message",c);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!i){i=!0,c&&typeof window<"u"&&(window.removeEventListener("message",c),c=null);for(let[,m]of a)m.cleanupAbort?.(),m.reject(new ve({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let m of s){Et.delete(m);try{URL.revokeObjectURL(m)}catch{}}if(s.clear(),n){try{n.close()}catch{}n=null}e.onDestroy?.()}}}}var Ta={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Aa={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Ia=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function nt(e){return e.replace(/[&<>"']/g,t=>Ta[t]??t)}function Fe(e){return e.replace(Ia,"").replace(/[&<>"']/g,t=>Aa[t]??t)}function Tt(e,t){if(t){let i=document.getElementById(t);if(i&&i.tagName.toLowerCase()==="style")return i.textContent=e,i}let n=document.createElement("style");return t&&(n.id=t),n.textContent=e,(document.head??document.documentElement).appendChild(n),n}var Li={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}};function Hi(e){let t=e.toLowerCase().split(/[-_]/)[0]??"en";return Li[t]??Li.en}function $a(e,t,n,i){if(!t||t==="exact")return n?`${e}\u2013${n}`:e;switch(t){case"about":return`${i.about}${e}`;case"before":return`${i.before}${e}`;case"after":return`${i.after}${e}`;case"calculated":return`${i.calculated}${e}`;case"estimated":return`${i.estimated}${e}`;case"between":return n?`${i.betweenPrefix}${e}${i.betweenJoin}${n}`:`${i.betweenPrefix}${e}`;case"from_to":return n?`${i.fromPrefix}${e}${i.fromJoin}${n}`:e}}function Mt(e,t={}){if(!e)return"";if(e.year===void 0)return e.raw?.trim()??"";let n=t.locale??"en",i=t.includeQualifier??!0,r=String(e.year),o=e.end?.year!==void 0?String(e.end.year):"";return i?$a(r,e.qualifier,o,Hi(n)):o?`${r}\u2013${o}`:r}function Oi(e){if(e)return"date"in e||"place"in e||"type"in e||"description"in e?e.date:e}function Bi(e,t,n={}){let i=Mt(Oi(e),n),r=Mt(Oi(t),n);if(i&&r)return`${i}\u2013${r}`;let o=Hi(n.locale??"en");return i?`${o.born}${i}`:r?`${o.died}${r}`:""}function At(e,t){let n=new Map;for(let r of e.individuals)n.set(r.id,r);for(let r of t.individuals){let o=n.get(r.id);o?n.set(r.id,{...o,...r,famc:[...new Set([...o.famc,...r.famc])],fams:[...new Set([...o.fams,...r.fams])],mediaIds:[...new Set([...o.mediaIds,...r.mediaIds])]}):n.set(r.id,r)}let i=new Map;for(let r of e.families)i.set(r.id,r);for(let r of t.families){let o=i.get(r.id);o?i.set(r.id,{...o,...r,husb:r.husb??o.husb,wife:r.wife??o.wife,children:[...new Set([...o.children,...r.children])]}):i.set(r.id,r)}return{individuals:[...n.values()],families:[...i.values()]}}function qi(e){let t=new Map;for(let r of e.individuals)t.set(r.id,r);let n=new Map;for(let r of e.families)n.set(r.id,r);let i=(r,o)=>{let a=new Set,s=[];for(let c of r){if(!c||c===o||a.has(c))continue;a.add(c);let u=t.get(c);u&&s.push(u)}return s};return{peopleById:t,familiesById:n,getPerson:r=>r?t.get(r):void 0,getFamily:r=>r?n.get(r):void 0,getParents(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(c.husb,c.wife)}return i(a,r)},getSpouses(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&(c.husb&&c.husb!==r&&a.push(c.husb),c.wife&&c.wife!==r&&a.push(c.wife))}return i(a,r)},getChildren(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&a.push(...c.children)}return i(a,r)},getSiblings(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(...c.children)}return i(a,r)},hasUnfetchedParents(r){let o=t.get(r);if(!o)return!1;for(let a of o.famc){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0}return!1},hasUnfetchedSpouseFamilies(r){let o=t.get(r);if(!o)return!1;for(let a of o.fams){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0;for(let c of s.children)if(!t.has(c))return!0}return!1}}}function Vi(e,t={}){let n=new Map,i=new Map,r=0,o=(a,s)=>{let c=s?.maxWidth??t.maxWidth??"",u=s?.maxHeight??t.maxHeight??"";return`${a}@${c}x${u}`};return{peek(a,s){return n.get(o(a,s))},async get(a,s){let c=o(a,s);if(n.has(c))return n.get(c)??null;let u=i.get(c);if(u)return u;let h=r,p=e.getMediaObjectUrl(a,{maxWidth:s?.maxWidth??t.maxWidth,maxHeight:s?.maxHeight??t.maxHeight,signal:s?.signal}).then(f=>h!==r?(e.revokeMediaObjectUrl(f),null):(n.set(c,f),f)).catch(f=>(h===r&&!it(f)&&n.set(c,null),null)).finally(()=>{i.get(c)===p&&i.delete(c)});return i.set(c,p),p},clear(){r+=1;for(let a of n.values())a&&e.revokeMediaObjectUrl(a);n.clear(),i.clear()}}}function it(e){return!!(e instanceof ve&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function xn(){let e=0,t=null,n=()=>{e+=1,t?.abort(),t=null},i=()=>{t?.abort();let r=++e,o=new AbortController;return t=o,{seq:r,signal:o.signal,isCurrent:()=>r===e&&!o.signal.aborted}};return{begin:i,cancel:n,async run(r){let o=i();try{let a=await r(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||it(a))return;throw a}}}}function zi(e){return new Promise((t,n)=>{let i=new FileReader;i.onload=()=>{typeof i.result=="string"?t(i.result):n(new Error("Failed to encode blob as data URL"))},i.onerror=()=>n(i.error??new Error("FileReader error")),i.readAsDataURL(e)})}function Ra(e){return new Promise((t,n)=>{let i=new Image;i.onload=()=>{let r=i.naturalWidth||i.width,o=i.naturalHeight||i.height;if(r<=0||o<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=r,a.height=o;let s=a.getContext("2d");if(!s){n(new Error("Could not obtain 2D canvas context"));return}s.drawImage(i,0,0);try{t(a.toDataURL("image/png"))}catch(c){n(c instanceof Error?c:new Error(String(c)))}},i.onerror=()=>n(new Error("Failed to load blob image")),i.src=e})}async function Da(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let t=Ni(e);if(t)return zi(t);if(typeof Image<"u"&&typeof document<"u")return Ra(e);let n=await fetch(e);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return zi(await n.blob())}async function Na(e){let t=e.cloneNode(!0),n=new Map,i=a=>{let s=n.get(a);return s||(s=Da(a),n.set(a,s)),s},r=Array.from(t.querySelectorAll("image")),o=Array.from(t.querySelectorAll("foreignObject img, img"));return await Promise.all([...r.map(async a=>{let s=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(s.startsWith("blob:"))try{let c=await i(s);a.setAttribute("href",c),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",c)}catch{}}),...o.map(async a=>{let s=a.getAttribute("src")??"";if(s.startsWith("blob:"))try{let c=await i(s);a.setAttribute("src",c)}catch{}})]),t}async function It(e,t={}){let i=t.inlineBlobImages??!0?await Na(e):e.cloneNode(!0);for(let r of t.stripSelectors??[])i.querySelectorAll(r).forEach(o=>o.remove());if(t.css){let r=document.createElementNS("http://www.w3.org/2000/svg","style");r.textContent=t.css,i.insertBefore(r,i.firstChild)}return t.width!==void 0&&Number.isFinite(t.width)&&t.width>0&&i.setAttribute("width",String(Math.round(t.width))),t.height!==void 0&&Number.isFinite(t.height)&&t.height>0&&i.setAttribute("height",String(Math.round(t.height))),i.getAttribute("xmlns")||i.setAttribute("xmlns","http://www.w3.org/2000/svg"),i.getAttribute("xmlns:xlink")||i.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(i)}function Fi(e){if(!e)return;let t=e.trim();if(!t||t.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(t);if(!n)return;let i=Number(n[1]);return Number.isFinite(i)&&i>0?i:void 0}function Pa(e){let t=e.viewBox?.baseVal;if(t&&t.width>0&&t.height>0)return{width:t.width,height:t.height};let n=Fi(e.getAttribute("width")),i=Fi(e.getAttribute("height"));if(n!==void 0&&i!==void 0)return{width:n,height:i};let r=e.getBoundingClientRect();return{width:Math.max(1,Math.round(r.width||800)),height:Math.max(1,Math.round(r.height||600))}}async function Ui(e,t={}){let n=Pa(e),i=t.width??n.width,r=t.height??n.height,o=t.scale??2;if(!Number.isFinite(i)||!Number.isFinite(r)||i<=0||r<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(o)||o<=0)throw new Error("PNG export scale must be a positive finite number");let a=Math.max(1,Math.round(i)),s=Math.max(1,Math.round(r)),c=Math.max(.25,o),u=t.maxCanvasPixels??64e6;a*c*(s*c)>u&&(c=Math.sqrt(u/(a*s)));let p=await It(e,{inlineBlobImages:t.inlineBlobImages??!0,css:t.css,stripSelectors:t.stripSelectors,width:a,height:s}),f=new Blob([p],{type:"image/svg+xml;charset=utf-8"}),l=URL.createObjectURL(f);try{let d=await new Promise((y,v)=>{let b=new Image;b.onload=()=>y(b),b.onerror=()=>v(new Error("Failed to load serialized SVG into Image")),b.src=l}),g=document.createElement("canvas");g.width=Math.max(1,Math.round(a*c)),g.height=Math.max(1,Math.round(s*c));let m=g.getContext("2d");if(!m)throw new Error("Could not obtain 2D canvas context");return t.backgroundColor&&(m.fillStyle=t.backgroundColor,m.fillRect(0,0,g.width,g.height)),m.scale(c,c),m.drawImage(d,0,0,a,s),await(await new Promise((y,v)=>{g.toBlob(b=>b?y(b):v(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}finally{URL.revokeObjectURL(l)}}var La=`:root {
  color-scheme: light;
  --oaks-bg: #ffffff;
  --oaks-canvas: #f8fafc;
  --oaks-surface: rgba(255, 255, 255, 0.94);
  --oaks-surface-hover: #f1f5f9;
  --oaks-text: #0f172a;
  --oaks-text-muted: #64748b;
  --oaks-border: #e2e8f0;
  --oaks-border-strong: #cbd5e1;
  --oaks-accent: #2563eb;
  --oaks-accent-soft: rgba(37, 99, 235, 0.14);
  --oaks-accent-text: #1d4ed8;
  --oaks-shadow: 0 2px 12px rgba(15, 23, 42, 0.1);
  --oaks-warn-bg: #fffbeb;
  --oaks-warn-border: #f59e0b;
  --oaks-warn-text: #92400e;
  --oaks-info-bg: #eff6ff;
  --oaks-info-border: #bfdbfe;
  --oaks-info-text: #1e40af;
  --oaks-radius: 8px;
}
[data-theme="dark"] {
  color-scheme: dark;
  --oaks-bg: #0f172a;
  --oaks-canvas: #0f172a;
  --oaks-surface: rgba(30, 41, 59, 0.94);
  --oaks-surface-hover: #334155;
  --oaks-text: #f1f5f9;
  --oaks-text-muted: #94a3b8;
  --oaks-border: #334155;
  --oaks-border-strong: #475569;
  --oaks-accent: #60a5fa;
  --oaks-accent-soft: rgba(96, 165, 250, 0.2);
  --oaks-accent-text: #93c5fd;
  --oaks-shadow: 0 2px 14px rgba(0, 0, 0, 0.45);
  --oaks-warn-bg: #292014;
  --oaks-warn-border: #d97706;
  --oaks-warn-text: #fcd34d;
  --oaks-info-bg: #172554;
  --oaks-info-border: #1d4ed8;
  --oaks-info-text: #bfdbfe;
}
.oaks-toolbar {
  position: absolute;
  right: 14px;
  bottom: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-surface);
  border: 1px solid var(--oaks-border-strong);
  box-shadow: var(--oaks-shadow);
}
.oaks-toolbar-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 8px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--oaks-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.oaks-toolbar-btn:hover {
  background: var(--oaks-surface-hover);
}
.oaks-toolbar-btn:focus-visible,
.oaks-pill-btn:focus-visible,
.oaks-notice-close:focus-visible {
  outline: 2px solid var(--oaks-accent);
  outline-offset: 1px;
}
.oaks-selection-pill {
  position: absolute;
  left: 14px;
  bottom: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: min(360px, calc(100% - 160px));
  padding: 6px 10px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-surface);
  border: 1px solid var(--oaks-border-strong);
  box-shadow: var(--oaks-shadow);
  color: var(--oaks-text);
  font-size: 12.5px;
}
.oaks-selection-pill[hidden],
.oaks-notice[hidden],
.oaks-empty[hidden] {
  display: none !important;
}
.oaks-pill-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}
.oaks-pill-meta {
  flex: 0 0 auto;
  font-size: 11px;
  color: var(--oaks-text-muted);
}
.oaks-pill-btn {
  flex: 0 0 auto;
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--oaks-accent);
  background: var(--oaks-accent-soft);
  color: var(--oaks-accent-text);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
}
.oaks-pill-btn:hover {
  background: var(--oaks-accent);
  color: #ffffff;
}
[data-theme="dark"] .oaks-pill-btn:hover {
  color: #0f172a;
}
@media (max-width: 420px) {
  .oaks-selection-pill {
    bottom: 60px;
    max-width: calc(100% - 28px);
    overflow: hidden;
  }
}
.oaks-notice {
  position: absolute;
  top: 12px;
  left: 14px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: min(520px, calc(100% - 28px));
  padding: 6px 10px 6px 12px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-info-bg);
  border: 1px solid var(--oaks-info-border);
  color: var(--oaks-info-text);
  font-size: 12px;
  line-height: 1.35;
  box-shadow: var(--oaks-shadow);
}
.oaks-notice-close {
  border: none;
  background: transparent;
  color: inherit;
  font-size: 16px;
  line-height: 1;
  padding: 2px 4px;
  border-radius: 4px;
  cursor: pointer;
  flex-shrink: 0;
}
.oaks-notice-close:hover {
  background: rgba(128, 128, 128, 0.18);
}
.oaks-empty {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  font-size: 14px;
  color: var(--oaks-text-muted);
  pointer-events: none;
}
`;function $t(e){let t=e==="dark"?"dark":"light";Tt(La,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function Zi(e){let t=document.createElement("div");t.className="oaks-toolbar";let n=document.createElement("button");n.type="button",n.className="oaks-toolbar-btn",n.textContent="\u2212",n.addEventListener("click",e.onZoomOut);let i=document.createElement("button");i.type="button",i.className="oaks-toolbar-btn",i.textContent="\u2922",i.addEventListener("click",e.onFit);let r=document.createElement("button");r.type="button",r.className="oaks-toolbar-btn",r.textContent="+",r.addEventListener("click",e.onZoomIn);let o=a=>{n.title=a.zoomOut,n.setAttribute("aria-label",a.zoomOut),i.title=a.zoomFit,i.setAttribute("aria-label",a.zoomFit),r.title=a.zoomIn,r.setAttribute("aria-label",a.zoomIn)};return o(e.labels),t.append(n,i,r),{element:t,setLabels:o}}function Gi(){let e=document.createElement("div");return e.className="oaks-selection-pill",e.hidden=!0,{element:e,update(t){if(!t){e.hidden=!0,e.replaceChildren();return}e.replaceChildren();let n=document.createElement("span");if(n.className="oaks-pill-label",n.textContent=t.label,e.append(n),t.meta){let i=document.createElement("span");i.className="oaks-pill-meta",i.textContent=t.meta,e.append(i)}if(t.actionLabel&&t.onAction){let i=document.createElement("button");i.type="button",i.className="oaks-pill-btn",i.textContent=t.actionLabel,i.addEventListener("click",t.onAction),e.append(i)}e.hidden=!1}}}function Yi(){let e=document.createElement("div");e.className="oaks-notice",e.setAttribute("role","status"),e.hidden=!0;let t=!1;return{element:e,show(n,i){if(t){e.hidden=!0;return}e.replaceChildren();let r=document.createElement("span");r.textContent=n;let o=document.createElement("button");o.type="button",o.className="oaks-notice-close",o.textContent="\xD7",o.title=i,o.setAttribute("aria-label",i),o.addEventListener("click",()=>{t=!0,e.hidden=!0}),e.append(r,o),e.hidden=!1},hide(){e.hidden=!0},isDismissed(){return t},resetDismissed(){t=!1}}}function Xi(){let e=document.createElement("div");return e.className="oaks-empty",e.hidden=!0,{element:e,show(t){e.textContent=t,e.hidden=!1},hide(){e.hidden=!0}}}function Rt(e,t){return{...e,...t??{}}}function Dt(e,t){return e==null||t==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function Oa(e,t){return e==null||t==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function Wi(e){let t,n,i;e.length!==2?(t=Dt,n=(s,c)=>Dt(e(s),c),i=(s,c)=>e(s)-c):(t=e===Dt||e===Oa?e:za,n=e,i=e);function r(s,c,u=0,h=s.length){if(u<h){if(t(c,c)!==0)return h;do{let p=u+h>>>1;n(s[p],c)<0?u=p+1:h=p}while(u<h)}return u}function o(s,c,u=0,h=s.length){if(u<h){if(t(c,c)!==0)return h;do{let p=u+h>>>1;n(s[p],c)<=0?u=p+1:h=p}while(u<h)}return u}function a(s,c,u=0,h=s.length){let p=r(s,c,u,h-1);return p>u&&i(s[p-1],c)>-i(s[p],c)?p-1:p}return{left:r,center:a,right:o}}function za(){return 0}function Fa(e){return e===null?NaN:+e}var ji=Wi(Dt),ch=ji.right,uh=ji.left,fh=Wi(Fa).center;var dh=Ki(Ji),hh=Ki(Ha);function Ki(e){return function(t,n,i=n){if(!((n=+n)>=0))throw new RangeError("invalid rx");if(!((i=+i)>=0))throw new RangeError("invalid ry");let{data:r,width:o,height:a}=t;if(!((o=Math.floor(o))>=0))throw new RangeError("invalid width");if(!((a=Math.floor(a!==void 0?a:r.length/o))>=0))throw new RangeError("invalid height");if(!o||!a||!n&&!i)return t;let s=n&&e(n),c=i&&e(i),u=r.slice();return s&&c?(He(s,u,r,o,a),He(s,r,u,o,a),He(s,u,r,o,a),Be(c,r,u,o,a),Be(c,u,r,o,a),Be(c,r,u,o,a)):s?(He(s,r,u,o,a),He(s,u,r,o,a),He(s,r,u,o,a)):c&&(Be(c,r,u,o,a),Be(c,u,r,o,a),Be(c,r,u,o,a)),t}}function He(e,t,n,i,r){for(let o=0,a=i*r;o<a;)e(t,n,o,o+=i,1)}function Be(e,t,n,i,r){for(let o=0,a=i*r;o<i;++o)e(t,n,o,o+a,i)}function Ha(e){let t=Ji(e);return(n,i,r,o,a)=>{r<<=2,o<<=2,a<<=2,t(n,i,r+0,o+0,a),t(n,i,r+1,o+1,a),t(n,i,r+2,o+2,a),t(n,i,r+3,o+3,a)}}function Ji(e){let t=Math.floor(e);if(t===e)return Ba(e);let n=e-t,i=2*e+1;return(r,o,a,s,c)=>{if(!((s-=c)>=a))return;let u=t*o[a],h=c*t,p=h+c;for(let f=a,l=a+h;f<l;f+=c)u+=o[Math.min(s,f)];for(let f=a,l=s;f<=l;f+=c)u+=o[Math.min(s,f+h)],r[f]=(u+n*(o[Math.max(a,f-p)]+o[Math.min(s,f+p)]))/i,u-=o[Math.max(a,f-h)]}}function Ba(e){let t=2*e+1;return(n,i,r,o,a)=>{if(!((o-=a)>=r))return;let s=e*i[r],c=a*e;for(let u=r,h=r+c;u<h;u+=a)s+=i[Math.min(o,u)];for(let u=r,h=o;u<=h;u+=a)s+=i[Math.min(o,u+c)],n[u]=s/t,s-=i[Math.max(r,u-c)]}}function Nt(e,t){let n,i;if(t===void 0)for(let r of e)r!=null&&(n===void 0?r>=r&&(n=i=r):(n>r&&(n=r),i<r&&(i=r)));else{let r=-1;for(let o of e)(o=t(o,++r,e))!=null&&(n===void 0?o>=o&&(n=i=o):(n>o&&(n=o),i<o&&(i=o)))}return[n,i]}var qa=Array.prototype,ph=qa.slice;var gh=Math.sqrt(50),mh=Math.sqrt(10),_h=Math.sqrt(2);var vh=Va(Math.random);function Va(e){return function(n,i=0,r=n.length){let o=r-(i=+i);for(;o;){let a=e()*o--|0,s=n[o+i];n[o+i]=n[a+i],n[a+i]=s}return n}}var Ua={value:()=>{}};function rt(){for(var e=0,t=arguments.length,n={},i;e<t;++e){if(!(i=arguments[e]+"")||i in n||/[\s.]/.test(i))throw new Error("illegal type: "+i);n[i]=[]}return new Pt(n)}function Pt(e){this._=e}function Za(e,t){return e.trim().split(/^|\s+/).map(function(n){var i="",r=n.indexOf(".");if(r>=0&&(i=n.slice(r+1),n=n.slice(0,r)),n&&!t.hasOwnProperty(n))throw new Error("unknown type: "+n);return{type:n,name:i}})}Pt.prototype=rt.prototype={constructor:Pt,on:function(e,t){var n=this._,i=Za(e+"",n),r,o=-1,a=i.length;if(arguments.length<2){for(;++o<a;)if((r=(e=i[o]).type)&&(r=Ga(n[r],e.name)))return r;return}if(t!=null&&typeof t!="function")throw new Error("invalid callback: "+t);for(;++o<a;)if(r=(e=i[o]).type)n[r]=Qi(n[r],e.name,t);else if(t==null)for(r in n)n[r]=Qi(n[r],e.name,null);return this},copy:function(){var e={},t=this._;for(var n in t)e[n]=t[n].slice();return new Pt(e)},call:function(e,t){if((r=arguments.length-2)>0)for(var n=new Array(r),i=0,r,o;i<r;++i)n[i]=arguments[i+2];if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(o=this._[e],i=0,r=o.length;i<r;++i)o[i].value.apply(t,n)},apply:function(e,t,n){if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(var i=this._[e],r=0,o=i.length;r<o;++r)i[r].value.apply(t,n)}};function Ga(e,t){for(var n=0,i=e.length,r;n<i;++n)if((r=e[n]).name===t)return r.value}function Qi(e,t,n){for(var i=0,r=e.length;i<r;++i)if(e[i].name===t){e[i]=Ua,e=e.slice(0,i).concat(e.slice(i+1));break}return n!=null&&e.push({name:t,value:n}),e}var bn="http://www.w3.org/1999/xhtml",er={svg:"http://www.w3.org/2000/svg",xhtml:bn,xlink:"http://www.w3.org/1999/xlink",xml:"http://www.w3.org/XML/1998/namespace",xmlns:"http://www.w3.org/2000/xmlns/"};function ot(e){var t=e+="",n=t.indexOf(":");return n>=0&&(t=e.slice(0,n))!=="xmlns"&&(e=e.slice(n+1)),er.hasOwnProperty(t)?{space:er[t],local:e}:e}function Ya(e){return function(){var t=this.ownerDocument,n=this.namespaceURI;return n===bn&&t.documentElement.namespaceURI===bn?t.createElement(e):t.createElementNS(n,e)}}function Xa(e){return function(){return this.ownerDocument.createElementNS(e.space,e.local)}}function kn(e){var t=ot(e);return(t.local?Xa:Ya)(t)}function Wa(){}function Ot(e){return e==null?Wa:function(){return this.querySelector(e)}}function ja(e){typeof e!="function"&&(e=Ot(e));for(var t=this._groups,n=t.length,i=new Array(n),r=0;r<n;++r)for(var o=t[r],a=o.length,s=i[r]=new Array(a),c,u,h=0;h<a;++h)(c=o[h])&&(u=e.call(c,c.__data__,h,o))&&("__data__"in c&&(u.__data__=c.__data__),s[h]=u);return new oe(i,this._parents)}function Ka(e){return e==null?[]:Array.isArray(e)?e:Array.from(e)}function Ja(){return[]}function Cn(e){return e==null?Ja:function(){return this.querySelectorAll(e)}}function Qa(e){return function(){return Ka(e.apply(this,arguments))}}function es(e){typeof e=="function"?e=Qa(e):e=Cn(e);for(var t=this._groups,n=t.length,i=[],r=[],o=0;o<n;++o)for(var a=t[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&(i.push(e.call(c,c.__data__,u,a)),r.push(c));return new oe(i,r)}function Sn(e){return function(){return this.matches(e)}}function tr(e){return function(t){return t.matches(e)}}var ts=Array.prototype.find;function ns(e){return function(){return ts.call(this.children,e)}}function is(){return this.firstElementChild}function rs(e){return this.select(e==null?is:ns(typeof e=="function"?e:tr(e)))}var os=Array.prototype.filter;function as(){return Array.from(this.children)}function ss(e){return function(){return os.call(this.children,e)}}function ls(e){return this.selectAll(e==null?as:ss(typeof e=="function"?e:tr(e)))}function cs(e){typeof e!="function"&&(e=Sn(e));for(var t=this._groups,n=t.length,i=new Array(n),r=0;r<n;++r)for(var o=t[r],a=o.length,s=i[r]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new oe(i,this._parents)}function nr(e){return new Array(e.length)}function us(){return new oe(this._enter||this._groups.map(nr),this._parents)}function Lt(e,t){this.ownerDocument=e.ownerDocument,this.namespaceURI=e.namespaceURI,this._next=null,this._parent=e,this.__data__=t}Lt.prototype={constructor:Lt,appendChild:function(e){return this._parent.insertBefore(e,this._next)},insertBefore:function(e,t){return this._parent.insertBefore(e,t)},querySelector:function(e){return this._parent.querySelector(e)},querySelectorAll:function(e){return this._parent.querySelectorAll(e)}};function fs(e){return function(){return e}}function ds(e,t,n,i,r,o){for(var a=0,s,c=t.length,u=o.length;a<u;++a)(s=t[a])?(s.__data__=o[a],i[a]=s):n[a]=new Lt(e,o[a]);for(;a<c;++a)(s=t[a])&&(r[a]=s)}function hs(e,t,n,i,r,o,a){var s,c,u=new Map,h=t.length,p=o.length,f=new Array(h),l;for(s=0;s<h;++s)(c=t[s])&&(f[s]=l=a.call(c,c.__data__,s,t)+"",u.has(l)?r[s]=c:u.set(l,c));for(s=0;s<p;++s)l=a.call(e,o[s],s,o)+"",(c=u.get(l))?(i[s]=c,c.__data__=o[s],u.delete(l)):n[s]=new Lt(e,o[s]);for(s=0;s<h;++s)(c=t[s])&&u.get(f[s])===c&&(r[s]=c)}function ps(e){return e.__data__}function gs(e,t){if(!arguments.length)return Array.from(this,ps);var n=t?hs:ds,i=this._parents,r=this._groups;typeof e!="function"&&(e=fs(e));for(var o=r.length,a=new Array(o),s=new Array(o),c=new Array(o),u=0;u<o;++u){var h=i[u],p=r[u],f=p.length,l=ms(e.call(h,h&&h.__data__,u,i)),d=l.length,g=s[u]=new Array(d),m=a[u]=new Array(d),_=c[u]=new Array(f);n(h,p,g,m,_,l,t);for(var y=0,v=0,b,D;y<d;++y)if(b=g[y]){for(y>=v&&(v=y+1);!(D=m[v])&&++v<d;);b._next=D||null}}return a=new oe(a,i),a._enter=s,a._exit=c,a}function ms(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function _s(){return new oe(this._exit||this._groups.map(nr),this._parents)}function vs(e,t,n){var i=this.enter(),r=this,o=this.exit();return typeof e=="function"?(i=e(i),i&&(i=i.selection())):i=i.append(e+""),t!=null&&(r=t(r),r&&(r=r.selection())),n==null?o.remove():n(o),i&&r?i.merge(r).order():r}function ys(e){for(var t=e.selection?e.selection():e,n=this._groups,i=t._groups,r=n.length,o=i.length,a=Math.min(r,o),s=new Array(r),c=0;c<a;++c)for(var u=n[c],h=i[c],p=u.length,f=s[c]=new Array(p),l,d=0;d<p;++d)(l=u[d]||h[d])&&(f[d]=l);for(;c<r;++c)s[c]=n[c];return new oe(s,this._parents)}function xs(){for(var e=this._groups,t=-1,n=e.length;++t<n;)for(var i=e[t],r=i.length-1,o=i[r],a;--r>=0;)(a=i[r])&&(o&&a.compareDocumentPosition(o)^4&&o.parentNode.insertBefore(a,o),o=a);return this}function bs(e){e||(e=ws);function t(p,f){return p&&f?e(p.__data__,f.__data__):!p-!f}for(var n=this._groups,i=n.length,r=new Array(i),o=0;o<i;++o){for(var a=n[o],s=a.length,c=r[o]=new Array(s),u,h=0;h<s;++h)(u=a[h])&&(c[h]=u);c.sort(t)}return new oe(r,this._parents).order()}function ws(e,t){return e<t?-1:e>t?1:e>=t?0:NaN}function ks(){var e=arguments[0];return arguments[0]=this,e.apply(null,arguments),this}function Cs(){return Array.from(this)}function Ss(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var i=e[t],r=0,o=i.length;r<o;++r){var a=i[r];if(a)return a}return null}function Es(){let e=0;for(let t of this)++e;return e}function Ms(){return!this.node()}function Ts(e){for(var t=this._groups,n=0,i=t.length;n<i;++n)for(var r=t[n],o=0,a=r.length,s;o<a;++o)(s=r[o])&&e.call(s,s.__data__,o,r);return this}function As(e){return function(){this.removeAttribute(e)}}function Is(e){return function(){this.removeAttributeNS(e.space,e.local)}}function $s(e,t){return function(){this.setAttribute(e,t)}}function Rs(e,t){return function(){this.setAttributeNS(e.space,e.local,t)}}function Ds(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttribute(e):this.setAttribute(e,n)}}function Ns(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttributeNS(e.space,e.local):this.setAttributeNS(e.space,e.local,n)}}function Ps(e,t){var n=ot(e);if(arguments.length<2){var i=this.node();return n.local?i.getAttributeNS(n.space,n.local):i.getAttribute(n)}return this.each((t==null?n.local?Is:As:typeof t=="function"?n.local?Ns:Ds:n.local?Rs:$s)(n,t))}function ir(e){return e.ownerDocument&&e.ownerDocument.defaultView||e.document&&e||e.defaultView}function Ls(e){return function(){this.style.removeProperty(e)}}function Os(e,t,n){return function(){this.style.setProperty(e,t,n)}}function zs(e,t,n){return function(){var i=t.apply(this,arguments);i==null?this.style.removeProperty(e):this.style.setProperty(e,i,n)}}function Fs(e,t,n){return arguments.length>1?this.each((t==null?Ls:typeof t=="function"?zs:Os)(e,t,n??"")):Ae(this.node(),e)}function Ae(e,t){return e.style.getPropertyValue(t)||ir(e).getComputedStyle(e,null).getPropertyValue(t)}function Hs(e){return function(){delete this[e]}}function Bs(e,t){return function(){this[e]=t}}function qs(e,t){return function(){var n=t.apply(this,arguments);n==null?delete this[e]:this[e]=n}}function Vs(e,t){return arguments.length>1?this.each((t==null?Hs:typeof t=="function"?qs:Bs)(e,t)):this.node()[e]}function rr(e){return e.trim().split(/^|\s+/)}function En(e){return e.classList||new or(e)}function or(e){this._node=e,this._names=rr(e.getAttribute("class")||"")}or.prototype={add:function(e){var t=this._names.indexOf(e);t<0&&(this._names.push(e),this._node.setAttribute("class",this._names.join(" ")))},remove:function(e){var t=this._names.indexOf(e);t>=0&&(this._names.splice(t,1),this._node.setAttribute("class",this._names.join(" ")))},contains:function(e){return this._names.indexOf(e)>=0}};function ar(e,t){for(var n=En(e),i=-1,r=t.length;++i<r;)n.add(t[i])}function sr(e,t){for(var n=En(e),i=-1,r=t.length;++i<r;)n.remove(t[i])}function Us(e){return function(){ar(this,e)}}function Zs(e){return function(){sr(this,e)}}function Gs(e,t){return function(){(t.apply(this,arguments)?ar:sr)(this,e)}}function Ys(e,t){var n=rr(e+"");if(arguments.length<2){for(var i=En(this.node()),r=-1,o=n.length;++r<o;)if(!i.contains(n[r]))return!1;return!0}return this.each((typeof t=="function"?Gs:t?Us:Zs)(n,t))}function Xs(){this.textContent=""}function Ws(e){return function(){this.textContent=e}}function js(e){return function(){var t=e.apply(this,arguments);this.textContent=t??""}}function Ks(e){return arguments.length?this.each(e==null?Xs:(typeof e=="function"?js:Ws)(e)):this.node().textContent}function Js(){this.innerHTML=""}function Qs(e){return function(){this.innerHTML=e}}function el(e){return function(){var t=e.apply(this,arguments);this.innerHTML=t??""}}function tl(e){return arguments.length?this.each(e==null?Js:(typeof e=="function"?el:Qs)(e)):this.node().innerHTML}function nl(){this.nextSibling&&this.parentNode.appendChild(this)}function il(){return this.each(nl)}function rl(){this.previousSibling&&this.parentNode.insertBefore(this,this.parentNode.firstChild)}function ol(){return this.each(rl)}function al(e){var t=typeof e=="function"?e:kn(e);return this.select(function(){return this.appendChild(t.apply(this,arguments))})}function sl(){return null}function ll(e,t){var n=typeof e=="function"?e:kn(e),i=t==null?sl:typeof t=="function"?t:Ot(t);return this.select(function(){return this.insertBefore(n.apply(this,arguments),i.apply(this,arguments)||null)})}function cl(){var e=this.parentNode;e&&e.removeChild(this)}function ul(){return this.each(cl)}function fl(){var e=this.cloneNode(!1),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function dl(){var e=this.cloneNode(!0),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function hl(e){return this.select(e?dl:fl)}function pl(e){return arguments.length?this.property("__data__",e):this.node().__data__}function gl(e){return function(t){e.call(this,t,this.__data__)}}function ml(e){return e.trim().split(/^|\s+/).map(function(t){var n="",i=t.indexOf(".");return i>=0&&(n=t.slice(i+1),t=t.slice(0,i)),{type:t,name:n}})}function _l(e){return function(){var t=this.__on;if(t){for(var n=0,i=-1,r=t.length,o;n<r;++n)o=t[n],(!e.type||o.type===e.type)&&o.name===e.name?this.removeEventListener(o.type,o.listener,o.options):t[++i]=o;++i?t.length=i:delete this.__on}}}function vl(e,t,n){return function(){var i=this.__on,r,o=gl(t);if(i){for(var a=0,s=i.length;a<s;++a)if((r=i[a]).type===e.type&&r.name===e.name){this.removeEventListener(r.type,r.listener,r.options),this.addEventListener(r.type,r.listener=o,r.options=n),r.value=t;return}}this.addEventListener(e.type,o,n),r={type:e.type,name:e.name,value:t,listener:o,options:n},i?i.push(r):this.__on=[r]}}function yl(e,t,n){var i=ml(e+""),r,o=i.length,a;if(arguments.length<2){var s=this.node().__on;if(s){for(var c=0,u=s.length,h;c<u;++c)for(r=0,h=s[c];r<o;++r)if((a=i[r]).type===h.type&&a.name===h.name)return h.value}return}for(s=t?vl:_l,r=0;r<o;++r)this.each(s(i[r],t,n));return this}function lr(e,t,n){var i=ir(e),r=i.CustomEvent;typeof r=="function"?r=new r(t,n):(r=i.document.createEvent("Event"),n?(r.initEvent(t,n.bubbles,n.cancelable),r.detail=n.detail):r.initEvent(t,!1,!1)),e.dispatchEvent(r)}function xl(e,t){return function(){return lr(this,e,t)}}function bl(e,t){return function(){return lr(this,e,t.apply(this,arguments))}}function wl(e,t){return this.each((typeof t=="function"?bl:xl)(e,t))}function*kl(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var i=e[t],r=0,o=i.length,a;r<o;++r)(a=i[r])&&(yield a)}var cr=[null];function oe(e,t){this._groups=e,this._parents=t}function Ie(){return new oe([[document.documentElement]],cr)}function Cl(){return this}oe.prototype=Ie.prototype={constructor:oe,select:ja,selectAll:es,selectChild:rs,selectChildren:ls,filter:cs,data:gs,enter:us,exit:_s,join:vs,merge:ys,selection:Cl,order:xs,sort:bs,call:ks,nodes:Cs,node:Ss,size:Es,empty:Ms,each:Ts,attr:Ps,style:Fs,property:Vs,classed:Ys,text:Ks,html:tl,raise:il,lower:ol,append:al,insert:ll,remove:ul,clone:hl,datum:pl,on:yl,dispatch:wl,[Symbol.iterator]:kl};function E(e){return typeof e=="string"?new oe([[document.querySelector(e)]],[document.documentElement]):new oe([[e]],cr)}function Ee(e){return E(kn(e).call(document.documentElement))}var Sl=0;function El(){return new wn}function wn(){this._="@"+(++Sl).toString(36)}wn.prototype=El.prototype={constructor:wn,get:function(e){for(var t=this._;!(t in e);)if(!(e=e.parentNode))return;return e[t]},set:function(e,t){return e[this._]=t},remove:function(e){return this._ in e&&delete e[this._]},toString:function(){return this._}};function Ml(e){let t;for(;t=e.sourceEvent;)e=t;return e}function ye(e,t){if(e=Ml(e),t===void 0&&(t=e.currentTarget),t){var n=t.ownerSVGElement||t;if(n.createSVGPoint){var i=n.createSVGPoint();return i.x=e.clientX,i.y=e.clientY,i=i.matrixTransform(t.getScreenCTM().inverse()),[i.x,i.y]}if(t.getBoundingClientRect){var r=t.getBoundingClientRect();return[e.clientX-r.left-t.clientLeft,e.clientY-r.top-t.clientTop]}}return[e.pageX,e.pageY]}var Mn={capture:!0,passive:!1};function Tn(e){e.preventDefault(),e.stopImmediatePropagation()}function ur(e){var t=e.document.documentElement,n=E(e).on("dragstart.drag",Tn,Mn);"onselectstart"in t?n.on("selectstart.drag",Tn,Mn):(t.__noselect=t.style.MozUserSelect,t.style.MozUserSelect="none")}function fr(e,t){var n=e.document.documentElement,i=E(e).on("dragstart.drag",null);t&&(i.on("click.drag",Tn,Mn),setTimeout(function(){i.on("click.drag",null)},0)),"onselectstart"in n?i.on("selectstart.drag",null):(n.style.MozUserSelect=n.__noselect,delete n.__noselect)}function Tl(e,{sourceEvent:t,subject:n,target:i,identifier:r,active:o,x:a,y:s,dx:c,dy:u,dispatch:h}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},subject:{value:n,enumerable:!0,configurable:!0},target:{value:i,enumerable:!0,configurable:!0},identifier:{value:r,enumerable:!0,configurable:!0},active:{value:o,enumerable:!0,configurable:!0},x:{value:a,enumerable:!0,configurable:!0},y:{value:s,enumerable:!0,configurable:!0},dx:{value:c,enumerable:!0,configurable:!0},dy:{value:u,enumerable:!0,configurable:!0},_:{value:h}})}Tl.prototype.on=function(){var e=this._.on.apply(this._,arguments);return e===this._?this:e};function Ze(e,t,n){e.prototype=t.prototype=n,n.constructor=e}function lt(e,t){var n=Object.create(e.prototype);for(var i in t)n[i]=t[i];return n}function Me(){}var Ne=.7,Ue=1/Ne,qe="\\s*([+-]?\\d+)\\s*",at="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*",fe="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*",Al=/^#([0-9a-f]{3,8})$/,Il=new RegExp(`^rgb\\(${qe},${qe},${qe}\\)$`),$l=new RegExp(`^rgb\\(${fe},${fe},${fe}\\)$`),Rl=new RegExp(`^rgba\\(${qe},${qe},${qe},${at}\\)$`),Dl=new RegExp(`^rgba\\(${fe},${fe},${fe},${at}\\)$`),Nl=new RegExp(`^hsl\\(${at},${fe},${fe}\\)$`),Pl=new RegExp(`^hsla\\(${at},${fe},${fe},${at}\\)$`),dr={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074};Ze(Me,Pe,{copy(e){return Object.assign(new this.constructor,this,e)},displayable(){return this.rgb().displayable()},hex:hr,formatHex:hr,formatHex8:Ll,formatHsl:Ol,formatRgb:pr,toString:pr});function hr(){return this.rgb().formatHex()}function Ll(){return this.rgb().formatHex8()}function Ol(){return kr(this).formatHsl()}function pr(){return this.rgb().formatRgb()}function Pe(e){var t,n;return e=(e+"").trim().toLowerCase(),(t=Al.exec(e))?(n=t[1].length,t=parseInt(t[1],16),n===6?gr(t):n===3?new Q(t>>8&15|t>>4&240,t>>4&15|t&240,(t&15)<<4|t&15,1):n===8?zt(t>>24&255,t>>16&255,t>>8&255,(t&255)/255):n===4?zt(t>>12&15|t>>8&240,t>>8&15|t>>4&240,t>>4&15|t&240,((t&15)<<4|t&15)/255):null):(t=Il.exec(e))?new Q(t[1],t[2],t[3],1):(t=$l.exec(e))?new Q(t[1]*255/100,t[2]*255/100,t[3]*255/100,1):(t=Rl.exec(e))?zt(t[1],t[2],t[3],t[4]):(t=Dl.exec(e))?zt(t[1]*255/100,t[2]*255/100,t[3]*255/100,t[4]):(t=Nl.exec(e))?vr(t[1],t[2]/100,t[3]/100,1):(t=Pl.exec(e))?vr(t[1],t[2]/100,t[3]/100,t[4]):dr.hasOwnProperty(e)?gr(dr[e]):e==="transparent"?new Q(NaN,NaN,NaN,0):null}function gr(e){return new Q(e>>16&255,e>>8&255,e&255,1)}function zt(e,t,n,i){return i<=0&&(e=t=n=NaN),new Q(e,t,n,i)}function Nn(e){return e instanceof Me||(e=Pe(e)),e?(e=e.rgb(),new Q(e.r,e.g,e.b,e.opacity)):new Q}function ct(e,t,n,i){return arguments.length===1?Nn(e):new Q(e,t,n,i??1)}function Q(e,t,n,i){this.r=+e,this.g=+t,this.b=+n,this.opacity=+i}Ze(Q,ct,lt(Me,{brighter(e){return e=e==null?Ue:Math.pow(Ue,e),new Q(this.r*e,this.g*e,this.b*e,this.opacity)},darker(e){return e=e==null?Ne:Math.pow(Ne,e),new Q(this.r*e,this.g*e,this.b*e,this.opacity)},rgb(){return this},clamp(){return new Q(Re(this.r),Re(this.g),Re(this.b),Ht(this.opacity))},displayable(){return-.5<=this.r&&this.r<255.5&&-.5<=this.g&&this.g<255.5&&-.5<=this.b&&this.b<255.5&&0<=this.opacity&&this.opacity<=1},hex:mr,formatHex:mr,formatHex8:zl,formatRgb:_r,toString:_r}));function mr(){return`#${$e(this.r)}${$e(this.g)}${$e(this.b)}`}function zl(){return`#${$e(this.r)}${$e(this.g)}${$e(this.b)}${$e((isNaN(this.opacity)?1:this.opacity)*255)}`}function _r(){let e=Ht(this.opacity);return`${e===1?"rgb(":"rgba("}${Re(this.r)}, ${Re(this.g)}, ${Re(this.b)}${e===1?")":`, ${e})`}`}function Ht(e){return isNaN(e)?1:Math.max(0,Math.min(1,e))}function Re(e){return Math.max(0,Math.min(255,Math.round(e)||0))}function $e(e){return e=Re(e),(e<16?"0":"")+e.toString(16)}function vr(e,t,n,i){return i<=0?e=t=n=NaN:n<=0||n>=1?e=t=NaN:t<=0&&(e=NaN),new le(e,t,n,i)}function kr(e){if(e instanceof le)return new le(e.h,e.s,e.l,e.opacity);if(e instanceof Me||(e=Pe(e)),!e)return new le;if(e instanceof le)return e;e=e.rgb();var t=e.r/255,n=e.g/255,i=e.b/255,r=Math.min(t,n,i),o=Math.max(t,n,i),a=NaN,s=o-r,c=(o+r)/2;return s?(t===o?a=(n-i)/s+(n<i)*6:n===o?a=(i-t)/s+2:a=(t-n)/s+4,s/=c<.5?o+r:2-o-r,a*=60):s=c>0&&c<1?0:a,new le(a,s,c,e.opacity)}function qt(e,t,n,i){return arguments.length===1?kr(e):new le(e,t,n,i??1)}function le(e,t,n,i){this.h=+e,this.s=+t,this.l=+n,this.opacity=+i}Ze(le,qt,lt(Me,{brighter(e){return e=e==null?Ue:Math.pow(Ue,e),new le(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?Ne:Math.pow(Ne,e),new le(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=this.h%360+(this.h<0)*360,t=isNaN(e)||isNaN(this.s)?0:this.s,n=this.l,i=n+(n<.5?n:1-n)*t,r=2*n-i;return new Q(An(e>=240?e-240:e+120,r,i),An(e,r,i),An(e<120?e+240:e-120,r,i),this.opacity)},clamp(){return new le(yr(this.h),Ft(this.s),Ft(this.l),Ht(this.opacity))},displayable(){return(0<=this.s&&this.s<=1||isNaN(this.s))&&0<=this.l&&this.l<=1&&0<=this.opacity&&this.opacity<=1},formatHsl(){let e=Ht(this.opacity);return`${e===1?"hsl(":"hsla("}${yr(this.h)}, ${Ft(this.s)*100}%, ${Ft(this.l)*100}%${e===1?")":`, ${e})`}`}}));function yr(e){return e=(e||0)%360,e<0?e+360:e}function Ft(e){return Math.max(0,Math.min(1,e||0))}function An(e,t,n){return(e<60?t+(n-t)*e/60:e<180?n:e<240?t+(n-t)*(240-e)/60:t)*255}var Cr=Math.PI/180,Sr=180/Math.PI,Bt=18,Er=.96422,Mr=1,Tr=.82521,Ar=4/29,Ve=6/29,Ir=3*Ve*Ve,Fl=Ve*Ve*Ve;function $r(e){if(e instanceof de)return new de(e.l,e.a,e.b,e.opacity);if(e instanceof xe)return Dr(e);e instanceof Q||(e=Nn(e));var t=Dn(e.r),n=Dn(e.g),i=Dn(e.b),r=In((.2225045*t+.7168786*n+.0606169*i)/Mr),o,a;return t===n&&n===i?o=a=r:(o=In((.4360747*t+.3850649*n+.1430804*i)/Er),a=In((.0139322*t+.0971045*n+.7141733*i)/Tr)),new de(116*r-16,500*(o-r),200*(r-a),e.opacity)}function Rr(e,t,n,i){return arguments.length===1?$r(e):new de(e,t,n,i??1)}function de(e,t,n,i){this.l=+e,this.a=+t,this.b=+n,this.opacity=+i}Ze(de,Rr,lt(Me,{brighter(e){return new de(this.l+Bt*(e??1),this.a,this.b,this.opacity)},darker(e){return new de(this.l-Bt*(e??1),this.a,this.b,this.opacity)},rgb(){var e=(this.l+16)/116,t=isNaN(this.a)?e:e+this.a/500,n=isNaN(this.b)?e:e-this.b/200;return t=Er*$n(t),e=Mr*$n(e),n=Tr*$n(n),new Q(Rn(3.1338561*t-1.6168667*e-.4906146*n),Rn(-.9787684*t+1.9161415*e+.033454*n),Rn(.0719453*t-.2289914*e+1.4052427*n),this.opacity)}}));function In(e){return e>Fl?Math.pow(e,1/3):e/Ir+Ar}function $n(e){return e>Ve?e*e*e:Ir*(e-Ar)}function Rn(e){return 255*(e<=.0031308?12.92*e:1.055*Math.pow(e,1/2.4)-.055)}function Dn(e){return(e/=255)<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function Hl(e){if(e instanceof xe)return new xe(e.h,e.c,e.l,e.opacity);if(e instanceof de||(e=$r(e)),e.a===0&&e.b===0)return new xe(NaN,0<e.l&&e.l<100?0:NaN,e.l,e.opacity);var t=Math.atan2(e.b,e.a)*Sr;return new xe(t<0?t+360:t,Math.sqrt(e.a*e.a+e.b*e.b),e.l,e.opacity)}function Vt(e,t,n,i){return arguments.length===1?Hl(e):new xe(e,t,n,i??1)}function xe(e,t,n,i){this.h=+e,this.c=+t,this.l=+n,this.opacity=+i}function Dr(e){if(isNaN(e.h))return new de(e.l,0,0,e.opacity);var t=e.h*Cr;return new de(e.l,Math.cos(t)*e.c,Math.sin(t)*e.c,e.opacity)}Ze(xe,Vt,lt(Me,{brighter(e){return new xe(this.h,this.c,this.l+Bt*(e??1),this.opacity)},darker(e){return new xe(this.h,this.c,this.l-Bt*(e??1),this.opacity)},rgb(){return Dr(this).rgb()}}));var Nr=-.14861,Pn=1.78277,Ln=-.29227,Ut=-.90649,st=1.97294,xr=st*Ut,br=st*Pn,wr=Pn*Ln-Ut*Nr;function Bl(e){if(e instanceof De)return new De(e.h,e.s,e.l,e.opacity);e instanceof Q||(e=Nn(e));var t=e.r/255,n=e.g/255,i=e.b/255,r=(wr*i+xr*t-br*n)/(wr+xr-br),o=i-r,a=(st*(n-r)-Ln*o)/Ut,s=Math.sqrt(a*a+o*o)/(st*r*(1-r)),c=s?Math.atan2(a,o)*Sr-120:NaN;return new De(c<0?c+360:c,s,r,e.opacity)}function Zt(e,t,n,i){return arguments.length===1?Bl(e):new De(e,t,n,i??1)}function De(e,t,n,i){this.h=+e,this.s=+t,this.l=+n,this.opacity=+i}Ze(De,Zt,lt(Me,{brighter(e){return e=e==null?Ue:Math.pow(Ue,e),new De(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?Ne:Math.pow(Ne,e),new De(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=isNaN(this.h)?0:(this.h+120)*Cr,t=+this.l,n=isNaN(this.s)?0:this.s*t*(1-t),i=Math.cos(e),r=Math.sin(e);return new Q(255*(t+n*(Nr*i+Pn*r)),255*(t+n*(Ln*i+Ut*r)),255*(t+n*(st*i)),this.opacity)}}));function Or(e,t,n,i,r){var o=e*e,a=o*e;return((1-3*e+3*o-a)*t+(4-6*o+3*a)*n+(1+3*e+3*o-3*a)*i+a*r)/6}function ql(e){var t=e.length-1;return function(n){var i=n<=0?n=0:n>=1?(n=1,t-1):Math.floor(n*t),r=e[i],o=e[i+1],a=i>0?e[i-1]:2*r-o,s=i<t-1?e[i+2]:2*o-r;return Or((n-i/t)*t,a,r,o,s)}}function Vl(e){var t=e.length;return function(n){var i=Math.floor(((n%=1)<0?++n:n)*t),r=e[(i+t-1)%t],o=e[i%t],a=e[(i+1)%t],s=e[(i+2)%t];return Or((n-i/t)*t,r,o,a,s)}}var Hn=e=>()=>e;function zr(e,t){return function(n){return e+n*t}}function Ul(e,t,n){return e=Math.pow(e,n),t=Math.pow(t,n)-e,n=1/n,function(i){return Math.pow(e+i*t,n)}}function Bn(e,t){var n=t-e;return n?zr(e,n>180||n<-180?n-360*Math.round(n/360):n):Hn(isNaN(e)?t:e)}function Zl(e){return(e=+e)==1?re:function(t,n){return n-t?Ul(t,n,e):Hn(isNaN(t)?n:t)}}function re(e,t){var n=t-e;return n?zr(e,n):Hn(isNaN(e)?t:e)}var qn=(function e(t){var n=Zl(t);function i(r,o){var a=n((r=ct(r)).r,(o=ct(o)).r),s=n(r.g,o.g),c=n(r.b,o.b),u=re(r.opacity,o.opacity);return function(h){return r.r=a(h),r.g=s(h),r.b=c(h),r.opacity=u(h),r+""}}return i.gamma=e,i})(1);function Fr(e){return function(t){var n=t.length,i=new Array(n),r=new Array(n),o=new Array(n),a,s;for(a=0;a<n;++a)s=ct(t[a]),i[a]=s.r||0,r[a]=s.g||0,o[a]=s.b||0;return i=e(i),r=e(r),o=e(o),s.opacity=1,function(c){return s.r=i(c),s.g=r(c),s.b=o(c),s+""}}}var Eh=Fr(ql),Mh=Fr(Vl);function be(e,t){return e=+e,t=+t,function(n){return e*(1-n)+t*n}}var zn=/[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,On=new RegExp(zn.source,"g");function Gl(e){return function(){return e}}function Yl(e){return function(t){return e(t)+""}}function Hr(e,t){var n=zn.lastIndex=On.lastIndex=0,i,r,o,a=-1,s=[],c=[];for(e=e+"",t=t+"";(i=zn.exec(e))&&(r=On.exec(t));)(o=r.index)>n&&(o=t.slice(n,o),s[a]?s[a]+=o:s[++a]=o),(i=i[0])===(r=r[0])?s[a]?s[a]+=r:s[++a]=r:(s[++a]=null,c.push({i:a,x:be(i,r)})),n=On.lastIndex;return n<t.length&&(o=t.slice(n),s[a]?s[a]+=o:s[++a]=o),s.length<2?c[0]?Yl(c[0].x):Gl(t):(t=c.length,function(u){for(var h=0,p;h<t;++h)s[(p=c[h]).i]=p.x(u);return s.join("")})}var Pr=180/Math.PI,Fn={translateX:0,translateY:0,rotate:0,skewX:0,scaleX:1,scaleY:1};function Br(e,t,n,i,r,o){var a,s,c;return(a=Math.sqrt(e*e+t*t))&&(e/=a,t/=a),(c=e*n+t*i)&&(n-=e*c,i-=t*c),(s=Math.sqrt(n*n+i*i))&&(n/=s,i/=s,c/=s),e*i<t*n&&(e=-e,t=-t,c=-c,a=-a),{translateX:r,translateY:o,rotate:Math.atan2(t,e)*Pr,skewX:Math.atan(c)*Pr,scaleX:a,scaleY:s}}var Gt;function Xl(e){let t=new(typeof DOMMatrix=="function"?DOMMatrix:WebKitCSSMatrix)(e+"");return t.isIdentity?Fn:Br(t.a,t.b,t.c,t.d,t.e,t.f)}function Wl(e){return e==null||(Gt||(Gt=document.createElementNS("http://www.w3.org/2000/svg","g")),Gt.setAttribute("transform",e),!(e=Gt.transform.baseVal.consolidate()))?Fn:(e=e.matrix,Br(e.a,e.b,e.c,e.d,e.e,e.f))}function qr(e,t,n,i){function r(u){return u.length?u.pop()+" ":""}function o(u,h,p,f,l,d){if(u!==p||h!==f){var g=l.push("translate(",null,t,null,n);d.push({i:g-4,x:be(u,p)},{i:g-2,x:be(h,f)})}else(p||f)&&l.push("translate("+p+t+f+n)}function a(u,h,p,f){u!==h?(u-h>180?h+=360:h-u>180&&(u+=360),f.push({i:p.push(r(p)+"rotate(",null,i)-2,x:be(u,h)})):h&&p.push(r(p)+"rotate("+h+i)}function s(u,h,p,f){u!==h?f.push({i:p.push(r(p)+"skewX(",null,i)-2,x:be(u,h)}):h&&p.push(r(p)+"skewX("+h+i)}function c(u,h,p,f,l,d){if(u!==p||h!==f){var g=l.push(r(l)+"scale(",null,",",null,")");d.push({i:g-4,x:be(u,p)},{i:g-2,x:be(h,f)})}else(p!==1||f!==1)&&l.push(r(l)+"scale("+p+","+f+")")}return function(u,h){var p=[],f=[];return u=e(u),h=e(h),o(u.translateX,u.translateY,h.translateX,h.translateY,p,f),a(u.rotate,h.rotate,p,f),s(u.skewX,h.skewX,p,f),c(u.scaleX,u.scaleY,h.scaleX,h.scaleY,p,f),u=h=null,function(l){for(var d=-1,g=f.length,m;++d<g;)p[(m=f[d]).i]=m.x(l);return p.join("")}}}var Vr=qr(Xl,"px, ","px)","deg)"),Ur=qr(Wl,", ",")",")"),jl=1e-12;function Lr(e){return((e=Math.exp(e))+1/e)/2}function Kl(e){return((e=Math.exp(e))-1/e)/2}function Jl(e){return((e=Math.exp(2*e))-1)/(e+1)}var Zr=(function e(t,n,i){function r(o,a){var s=o[0],c=o[1],u=o[2],h=a[0],p=a[1],f=a[2],l=h-s,d=p-c,g=l*l+d*d,m,_;if(g<jl)_=Math.log(f/u)/t,m=function(R){return[s+R*l,c+R*d,u*Math.exp(t*R*_)]};else{var y=Math.sqrt(g),v=(f*f-u*u+i*g)/(2*u*n*y),b=(f*f-u*u-i*g)/(2*f*n*y),D=Math.log(Math.sqrt(v*v+1)-v),N=Math.log(Math.sqrt(b*b+1)-b);_=(N-D)/t,m=function(R){var P=R*_,q=Lr(D),F=u/(n*y)*(q*Jl(t*P+D)-Kl(D));return[s+F*l,c+F*d,u*q/Lr(t*P+D)]}}return m.duration=Math.abs(_)*1e3*t/Math.SQRT2,m}return r.rho=function(o){var a=Math.max(.001,+o),s=a*a,c=s*s;return e(a,s,c)},r})(Math.SQRT2,2,4);function Gr(e){return function(t,n){var i=e((t=qt(t)).h,(n=qt(n)).h),r=re(t.s,n.s),o=re(t.l,n.l),a=re(t.opacity,n.opacity);return function(s){return t.h=i(s),t.s=r(s),t.l=o(s),t.opacity=a(s),t+""}}}var Th=Gr(Bn),Ah=Gr(re);function Yr(e){return function(t,n){var i=e((t=Vt(t)).h,(n=Vt(n)).h),r=re(t.c,n.c),o=re(t.l,n.l),a=re(t.opacity,n.opacity);return function(s){return t.h=i(s),t.c=r(s),t.l=o(s),t.opacity=a(s),t+""}}}var Ih=Yr(Bn),$h=Yr(re);function Xr(e){return(function t(n){n=+n;function i(r,o){var a=e((r=Zt(r)).h,(o=Zt(o)).h),s=re(r.s,o.s),c=re(r.l,o.l),u=re(r.opacity,o.opacity);return function(h){return r.h=a(h),r.s=s(h),r.l=c(Math.pow(h,n)),r.opacity=u(h),r+""}}return i.gamma=t,i})(1)}var Rh=Xr(Bn),Dh=Xr(re);var Ge=0,ft=0,ut=0,jr=1e3,Yt,dt,Xt=0,Le=0,jt=0,ht=typeof performance=="object"&&performance.now?performance:Date,Kr=typeof window=="object"&&window.requestAnimationFrame?window.requestAnimationFrame.bind(window):function(e){setTimeout(e,17)};function Kt(){return Le||(Kr(Ql),Le=ht.now()+jt)}function Ql(){Le=0}function Wt(){this._call=this._time=this._next=null}Wt.prototype=Un.prototype={constructor:Wt,restart:function(e,t,n){if(typeof e!="function")throw new TypeError("callback is not a function");n=(n==null?Kt():+n)+(t==null?0:+t),!this._next&&dt!==this&&(dt?dt._next=this:Yt=this,dt=this),this._call=e,this._time=n,Vn()},stop:function(){this._call&&(this._call=null,this._time=1/0,Vn())}};function Un(e,t,n){var i=new Wt;return i.restart(e,t,n),i}function ec(){Kt(),++Ge;for(var e=Yt,t;e;)(t=Le-e._time)>=0&&e._call.call(void 0,t),e=e._next;--Ge}function Wr(){Le=(Xt=ht.now())+jt,Ge=ft=0;try{ec()}finally{Ge=0,nc(),Le=0}}function tc(){var e=ht.now(),t=e-Xt;t>jr&&(jt-=t,Xt=e)}function nc(){for(var e,t=Yt,n,i=1/0;t;)t._call?(i>t._time&&(i=t._time),e=t,t=t._next):(n=t._next,t._next=null,t=e?e._next=n:Yt=n);dt=e,Vn(i)}function Vn(e){if(!Ge){ft&&(ft=clearTimeout(ft));var t=e-Le;t>24?(e<1/0&&(ft=setTimeout(Wr,Math.ceil(e-ht.now()-jt)+1)),ut&&(ut=clearInterval(ut))):(ut||(Xt=ht.now(),ut=setInterval(tc,jr)),Ge=1,Kr(Wr))}}function Zn(e,t,n){var i=new Wt;return t=t==null?0:+t,i.restart(r=>{i.stop(),e(r+t)},t,n),i}function Qr(e){return((e*=2)<=1?e*e*e:(e-=2)*e*e+2)/2}var Gn=3,Lh=(function e(t){t=+t;function n(i){return Math.pow(i,t)}return n.exponent=e,n})(Gn),Oh=(function e(t){t=+t;function n(i){return 1-Math.pow(1-i,t)}return n.exponent=e,n})(Gn),zh=(function e(t){t=+t;function n(i){return((i*=2)<=1?Math.pow(i,t):2-Math.pow(2-i,t))/2}return n.exponent=e,n})(Gn),ic=Math.PI,Fh=ic/2;function Jt(e){return(Math.pow(2,-10*e)-.0009765625)*1.0009775171065494}var Jr=4/11,Hh=6/11,Bh=8/11,qh=3/4,Vh=9/11,Uh=10/11,Zh=15/16,Gh=21/22,Yh=63/64,Xh=1/Jr/Jr;var Yn=1.70158,Wh=(function e(t){t=+t;function n(i){return(i=+i)*i*(t*(i-1)+i)}return n.overshoot=e,n})(Yn),jh=(function e(t){t=+t;function n(i){return--i*i*((i+1)*t+i)+1}return n.overshoot=e,n})(Yn),Kh=(function e(t){t=+t;function n(i){return((i*=2)<1?i*i*((t+1)*i-t):(i-=2)*i*((t+1)*i+t)+2)/2}return n.overshoot=e,n})(Yn),Ye=2*Math.PI,Xn=1,Wn=.3,Jh=(function e(t,n){var i=Math.asin(1/(t=Math.max(1,t)))*(n/=Ye);function r(o){return t*Jt(- --o)*Math.sin((i-o)/n)}return r.amplitude=function(o){return e(o,n*Ye)},r.period=function(o){return e(t,o)},r})(Xn,Wn),Qh=(function e(t,n){var i=Math.asin(1/(t=Math.max(1,t)))*(n/=Ye);function r(o){return 1-t*Jt(o=+o)*Math.sin((o+i)/n)}return r.amplitude=function(o){return e(o,n*Ye)},r.period=function(o){return e(t,o)},r})(Xn,Wn),ep=(function e(t,n){var i=Math.asin(1/(t=Math.max(1,t)))*(n/=Ye);function r(o){return((o=o*2-1)<0?t*Jt(-o)*Math.sin((i-o)/n):2-t*Jt(o)*Math.sin((i+o)/n))/2}return r.amplitude=function(o){return e(o,n*Ye)},r.period=function(o){return e(t,o)},r})(Xn,Wn);var rc=rt("start","end","cancel","interrupt"),oc=[],no=0,eo=1,jn=2,Qt=3,to=4,Kn=5,en=6;function tn(e,t,n,i,r,o){var a=e.__transition;if(!a)e.__transition={};else if(n in a)return;ac(e,n,{name:t,index:i,group:r,on:rc,tween:oc,time:o.time,delay:o.delay,duration:o.duration,ease:o.ease,timer:null,state:no})}function Jn(e,t){var n=ce(e,t);if(n.state>no)throw new Error("too late; already scheduled");return n}function he(e,t){var n=ce(e,t);if(n.state>Qt)throw new Error("too late; already running");return n}function ce(e,t){var n=e.__transition;if(!n||!(n=n[t]))throw new Error("transition not found");return n}function ac(e,t,n){var i=e.__transition,r;i[t]=n,n.timer=Un(o,0,n.time);function o(u){n.state=eo,n.timer.restart(a,n.delay,n.time),n.delay<=u&&a(u-n.delay)}function a(u){var h,p,f,l;if(n.state!==eo)return c();for(h in i)if(l=i[h],l.name===n.name){if(l.state===Qt)return Zn(a);l.state===to?(l.state=en,l.timer.stop(),l.on.call("interrupt",e,e.__data__,l.index,l.group),delete i[h]):+h<t&&(l.state=en,l.timer.stop(),l.on.call("cancel",e,e.__data__,l.index,l.group),delete i[h])}if(Zn(function(){n.state===Qt&&(n.state=to,n.timer.restart(s,n.delay,n.time),s(u))}),n.state=jn,n.on.call("start",e,e.__data__,n.index,n.group),n.state===jn){for(n.state=Qt,r=new Array(f=n.tween.length),h=0,p=-1;h<f;++h)(l=n.tween[h].value.call(e,e.__data__,n.index,n.group))&&(r[++p]=l);r.length=p+1}}function s(u){for(var h=u<n.duration?n.ease.call(null,u/n.duration):(n.timer.restart(c),n.state=Kn,1),p=-1,f=r.length;++p<f;)r[p].call(e,h);n.state===Kn&&(n.on.call("end",e,e.__data__,n.index,n.group),c())}function c(){n.state=en,n.timer.stop(),delete i[t];for(var u in i)return;delete e.__transition}}function pt(e,t){var n=e.__transition,i,r,o=!0,a;if(n){t=t==null?null:t+"";for(a in n){if((i=n[a]).name!==t){o=!1;continue}r=i.state>jn&&i.state<Kn,i.state=en,i.timer.stop(),i.on.call(r?"interrupt":"cancel",e,e.__data__,i.index,i.group),delete n[a]}o&&delete e.__transition}}function sc(e){return this.each(function(){pt(this,e)})}function lc(e,t){var n,i;return function(){var r=he(this,e),o=r.tween;if(o!==n){i=n=o;for(var a=0,s=i.length;a<s;++a)if(i[a].name===t){i=i.slice(),i.splice(a,1);break}}r.tween=i}}function cc(e,t,n){var i,r;if(typeof n!="function")throw new Error;return function(){var o=he(this,e),a=o.tween;if(a!==i){r=(i=a).slice();for(var s={name:t,value:n},c=0,u=r.length;c<u;++c)if(r[c].name===t){r[c]=s;break}c===u&&r.push(s)}o.tween=r}}function uc(e,t){var n=this._id;if(e+="",arguments.length<2){for(var i=ce(this.node(),n).tween,r=0,o=i.length,a;r<o;++r)if((a=i[r]).name===e)return a.value;return null}return this.each((t==null?lc:cc)(n,e,t))}function Qn(e,t,n){var i=e._id;return e.each(function(){var r=he(this,i);(r.value||(r.value={}))[t]=n.apply(this,arguments)}),function(r){return ce(r,i).value[t]}}function io(e,t){var n;return(typeof t=="number"?be:t instanceof Pe?qn:(n=Pe(t))?(t=n,qn):Hr)(e,t)}function fc(e){return function(){this.removeAttribute(e)}}function dc(e){return function(){this.removeAttributeNS(e.space,e.local)}}function hc(e,t,n){var i,r=n+"",o;return function(){var a=this.getAttribute(e);return a===r?null:a===i?o:o=t(i=a,n)}}function pc(e,t,n){var i,r=n+"",o;return function(){var a=this.getAttributeNS(e.space,e.local);return a===r?null:a===i?o:o=t(i=a,n)}}function gc(e,t,n){var i,r,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttribute(e):(a=this.getAttribute(e),c=s+"",a===c?null:a===i&&c===r?o:(r=c,o=t(i=a,s)))}}function mc(e,t,n){var i,r,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttributeNS(e.space,e.local):(a=this.getAttributeNS(e.space,e.local),c=s+"",a===c?null:a===i&&c===r?o:(r=c,o=t(i=a,s)))}}function _c(e,t){var n=ot(e),i=n==="transform"?Ur:io;return this.attrTween(e,typeof t=="function"?(n.local?mc:gc)(n,i,Qn(this,"attr."+e,t)):t==null?(n.local?dc:fc)(n):(n.local?pc:hc)(n,i,t))}function vc(e,t){return function(n){this.setAttribute(e,t.call(this,n))}}function yc(e,t){return function(n){this.setAttributeNS(e.space,e.local,t.call(this,n))}}function xc(e,t){var n,i;function r(){var o=t.apply(this,arguments);return o!==i&&(n=(i=o)&&yc(e,o)),n}return r._value=t,r}function bc(e,t){var n,i;function r(){var o=t.apply(this,arguments);return o!==i&&(n=(i=o)&&vc(e,o)),n}return r._value=t,r}function wc(e,t){var n="attr."+e;if(arguments.length<2)return(n=this.tween(n))&&n._value;if(t==null)return this.tween(n,null);if(typeof t!="function")throw new Error;var i=ot(e);return this.tween(n,(i.local?xc:bc)(i,t))}function kc(e,t){return function(){Jn(this,e).delay=+t.apply(this,arguments)}}function Cc(e,t){return t=+t,function(){Jn(this,e).delay=t}}function Sc(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?kc:Cc)(t,e)):ce(this.node(),t).delay}function Ec(e,t){return function(){he(this,e).duration=+t.apply(this,arguments)}}function Mc(e,t){return t=+t,function(){he(this,e).duration=t}}function Tc(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?Ec:Mc)(t,e)):ce(this.node(),t).duration}function Ac(e,t){if(typeof t!="function")throw new Error;return function(){he(this,e).ease=t}}function Ic(e){var t=this._id;return arguments.length?this.each(Ac(t,e)):ce(this.node(),t).ease}function $c(e,t){return function(){var n=t.apply(this,arguments);if(typeof n!="function")throw new Error;he(this,e).ease=n}}function Rc(e){if(typeof e!="function")throw new Error;return this.each($c(this._id,e))}function Dc(e){typeof e!="function"&&(e=Sn(e));for(var t=this._groups,n=t.length,i=new Array(n),r=0;r<n;++r)for(var o=t[r],a=o.length,s=i[r]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new ke(i,this._parents,this._name,this._id)}function Nc(e){if(e._id!==this._id)throw new Error;for(var t=this._groups,n=e._groups,i=t.length,r=n.length,o=Math.min(i,r),a=new Array(i),s=0;s<o;++s)for(var c=t[s],u=n[s],h=c.length,p=a[s]=new Array(h),f,l=0;l<h;++l)(f=c[l]||u[l])&&(p[l]=f);for(;s<i;++s)a[s]=t[s];return new ke(a,this._parents,this._name,this._id)}function Pc(e){return(e+"").trim().split(/^|\s+/).every(function(t){var n=t.indexOf(".");return n>=0&&(t=t.slice(0,n)),!t||t==="start"})}function Lc(e,t,n){var i,r,o=Pc(t)?Jn:he;return function(){var a=o(this,e),s=a.on;s!==i&&(r=(i=s).copy()).on(t,n),a.on=r}}function Oc(e,t){var n=this._id;return arguments.length<2?ce(this.node(),n).on.on(e):this.each(Lc(n,e,t))}function zc(e){return function(){var t=this.parentNode;for(var n in this.__transition)if(+n!==e)return;t&&t.removeChild(this)}}function Fc(){return this.on("end.remove",zc(this._id))}function Hc(e){var t=this._name,n=this._id;typeof e!="function"&&(e=Ot(e));for(var i=this._groups,r=i.length,o=new Array(r),a=0;a<r;++a)for(var s=i[a],c=s.length,u=o[a]=new Array(c),h,p,f=0;f<c;++f)(h=s[f])&&(p=e.call(h,h.__data__,f,s))&&("__data__"in h&&(p.__data__=h.__data__),u[f]=p,tn(u[f],t,n,f,u,ce(h,n)));return new ke(o,this._parents,t,n)}function Bc(e){var t=this._name,n=this._id;typeof e!="function"&&(e=Cn(e));for(var i=this._groups,r=i.length,o=[],a=[],s=0;s<r;++s)for(var c=i[s],u=c.length,h,p=0;p<u;++p)if(h=c[p]){for(var f=e.call(h,h.__data__,p,c),l,d=ce(h,n),g=0,m=f.length;g<m;++g)(l=f[g])&&tn(l,t,n,g,f,d);o.push(f),a.push(h)}return new ke(o,a,t,n)}var qc=Ie.prototype.constructor;function Vc(){return new qc(this._groups,this._parents)}function Uc(e,t){var n,i,r;return function(){var o=Ae(this,e),a=(this.style.removeProperty(e),Ae(this,e));return o===a?null:o===n&&a===i?r:r=t(n=o,i=a)}}function ro(e){return function(){this.style.removeProperty(e)}}function Zc(e,t,n){var i,r=n+"",o;return function(){var a=Ae(this,e);return a===r?null:a===i?o:o=t(i=a,n)}}function Gc(e,t,n){var i,r,o;return function(){var a=Ae(this,e),s=n(this),c=s+"";return s==null&&(c=s=(this.style.removeProperty(e),Ae(this,e))),a===c?null:a===i&&c===r?o:(r=c,o=t(i=a,s))}}function Yc(e,t){var n,i,r,o="style."+t,a="end."+o,s;return function(){var c=he(this,e),u=c.on,h=c.value[o]==null?s||(s=ro(t)):void 0;(u!==n||r!==h)&&(i=(n=u).copy()).on(a,r=h),c.on=i}}function Xc(e,t,n){var i=(e+="")=="transform"?Vr:io;return t==null?this.styleTween(e,Uc(e,i)).on("end.style."+e,ro(e)):typeof t=="function"?this.styleTween(e,Gc(e,i,Qn(this,"style."+e,t))).each(Yc(this._id,e)):this.styleTween(e,Zc(e,i,t),n).on("end.style."+e,null)}function Wc(e,t,n){return function(i){this.style.setProperty(e,t.call(this,i),n)}}function jc(e,t,n){var i,r;function o(){var a=t.apply(this,arguments);return a!==r&&(i=(r=a)&&Wc(e,a,n)),i}return o._value=t,o}function Kc(e,t,n){var i="style."+(e+="");if(arguments.length<2)return(i=this.tween(i))&&i._value;if(t==null)return this.tween(i,null);if(typeof t!="function")throw new Error;return this.tween(i,jc(e,t,n??""))}function Jc(e){return function(){this.textContent=e}}function Qc(e){return function(){var t=e(this);this.textContent=t??""}}function eu(e){return this.tween("text",typeof e=="function"?Qc(Qn(this,"text",e)):Jc(e==null?"":e+""))}function tu(e){return function(t){this.textContent=e.call(this,t)}}function nu(e){var t,n;function i(){var r=e.apply(this,arguments);return r!==n&&(t=(n=r)&&tu(r)),t}return i._value=e,i}function iu(e){var t="text";if(arguments.length<1)return(t=this.tween(t))&&t._value;if(e==null)return this.tween(t,null);if(typeof e!="function")throw new Error;return this.tween(t,nu(e))}function ru(){for(var e=this._name,t=this._id,n=oo(),i=this._groups,r=i.length,o=0;o<r;++o)for(var a=i[o],s=a.length,c,u=0;u<s;++u)if(c=a[u]){var h=ce(c,t);tn(c,e,n,u,a,{time:h.time+h.delay+h.duration,delay:0,duration:h.duration,ease:h.ease})}return new ke(i,this._parents,e,n)}function ou(){var e,t,n=this,i=n._id,r=n.size();return new Promise(function(o,a){var s={value:a},c={value:function(){--r===0&&o()}};n.each(function(){var u=he(this,i),h=u.on;h!==e&&(t=(e=h).copy(),t._.cancel.push(s),t._.interrupt.push(s),t._.end.push(c)),u.on=t}),r===0&&o()})}var au=0;function ke(e,t,n,i){this._groups=e,this._parents=t,this._name=n,this._id=i}function su(e){return Ie().transition(e)}function oo(){return++au}var we=Ie.prototype;ke.prototype=su.prototype={constructor:ke,select:Hc,selectAll:Bc,selectChild:we.selectChild,selectChildren:we.selectChildren,filter:Dc,merge:Nc,selection:Vc,transition:ru,call:we.call,nodes:we.nodes,node:we.node,size:we.size,empty:we.empty,each:we.each,on:Oc,attr:_c,attrTween:wc,style:Xc,styleTween:Kc,text:eu,textTween:iu,remove:Fc,tween:uc,delay:Sc,duration:Tc,ease:Ic,easeVarying:Rc,end:ou,[Symbol.iterator]:we[Symbol.iterator]};var lu={time:null,delay:0,duration:250,ease:Qr};function cu(e,t){for(var n;!(n=e.__transition)||!(n=n[t]);)if(!(e=e.parentNode))throw new Error(`transition ${t} not found`);return n}function uu(e){var t,n;e instanceof ke?(t=e._id,e=e._name):(t=oo(),(n=lu).time=Kt(),e=e==null?null:e+"");for(var i=this._groups,r=i.length,o=0;o<r;++o)for(var a=i[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&tn(c,e,t,u,a,n||cu(c,t));return new ke(i,this._parents,e,t)}Ie.prototype.interrupt=sc;Ie.prototype.transition=uu;var gt=Math.PI,ei=2*gt,Oe=1e-6,fu=ei-Oe;function ao(e){this._+=e[0];for(let t=1,n=e.length;t<n;++t)this._+=arguments[t]+e[t]}function du(e){let t=Math.floor(e);if(!(t>=0))throw new Error(`invalid digits: ${e}`);if(t>15)return ao;let n=10**t;return function(i){this._+=i[0];for(let r=1,o=i.length;r<o;++r)this._+=Math.round(arguments[r]*n)/n+i[r]}}function so(e,t,n,i){return e===n&&t===i}function hu(e){let t=Math.floor(e);if(!(t<=15))return so;let n=10**t,i=function(r){return Math.round(r*n)};return function(r,o,a,s){return i(r)===i(a)&&i(o)===i(s)}}var Xe=class{constructor(t){this._x0=this._y0=this._x1=this._y1=null,this._="",this._append=t==null?ao:du(t),this._equal=t==null?so:hu(t)}moveTo(t,n){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}`}closePath(){this._x1!==null&&(this._x1=this._x0,this._y1=this._y0,this._append`Z`)}lineTo(t,n){this._append`L${this._x1=+t},${this._y1=+n}`}quadraticCurveTo(t,n,i,r){this._append`Q${+t},${+n},${this._x1=+i},${this._y1=+r}`}bezierCurveTo(t,n,i,r,o,a){this._append`C${+t},${+n},${+i},${+r},${this._x1=+o},${this._y1=+a}`}arcTo(t,n,i,r,o){if(t=+t,n=+n,i=+i,r=+r,o=+o,o<0)throw new Error(`negative radius: ${o}`);let a=this._x1,s=this._y1,c=i-t,u=r-n,h=a-t,p=s-n,f=h*h+p*p;if(this._x1===null)this._append`M${this._x1=t},${this._y1=n}`;else if(f>Oe)if(!(Math.abs(p*c-u*h)>Oe)||!o)this._append`L${this._x1=t},${this._y1=n}`;else{let l=i-a,d=r-s,g=c*c+u*u,m=l*l+d*d,_=Math.sqrt(g),y=Math.sqrt(f),v=o*Math.tan((gt-Math.acos((g+f-m)/(2*_*y)))/2),b=v/y,D=v/_;Math.abs(b-1)>Oe&&this._append`L${t+b*h},${n+b*p}`,this._append`A${o},${o},0,0,${+(p*l>h*d)},${this._x1=t+D*c},${this._y1=n+D*u}`}}arc(t,n,i,r,o,a){if(t=+t,n=+n,i=+i,a=!!a,i<0)throw new Error(`negative radius: ${i}`);let s=i*Math.cos(r),c=i*Math.sin(r),u=t+s,h=n+c,p=1^a,f=a?r-o:o-r;if(this._x1===null?this._append`M${u},${h}`:(Math.abs(this._x1-u)>Oe||Math.abs(this._y1-h)>Oe)&&this._append`L${u},${h}`,!!i){if(f<0&&(f=f%ei+ei),f>fu)this._append`A${i},${i},0,1,${p},${t-s},${n-c}A${i},${i},0,1,${p},${this._x1=u},${this._y1=h}`;else if(f>Oe){let l=t+i*Math.cos(o),d=n+i*Math.sin(o);if(f>=gt&&this._equal(u,h,l,d)){f/=2;let g=r+f;this._append`A${i},${i},0,${+(f>=gt)},${p},${t+i*Math.cos(g)},${n+i*Math.sin(g)}`}this._append`A${i},${i},0,${+(f>=gt)},${p},${this._x1=l},${this._y1=d}`}}}rect(t,n,i,r){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}h${i=+i}v${+r}h${-i}Z`}toString(){return this._}};function pu(){return new Xe}pu.prototype=Xe.prototype;function gu(e){var t=0,n=e.children,i=n&&n.length;if(!i)t=1;else for(;--i>=0;)t+=n[i].value;e.value=t}function mu(){return this.eachAfter(gu)}function _u(e,t){let n=-1;for(let i of this)e.call(t,i,++n,this);return this}function vu(e,t){for(var n=this,i=[n],r,o,a=-1;n=i.pop();)if(e.call(t,n,++a,this),r=n.children)for(o=r.length-1;o>=0;--o)i.push(r[o]);return this}function yu(e,t){for(var n=this,i=[n],r=[],o,a,s,c=-1;n=i.pop();)if(r.push(n),o=n.children)for(a=0,s=o.length;a<s;++a)i.push(o[a]);for(;n=r.pop();)e.call(t,n,++c,this);return this}function xu(e,t){let n=-1;for(let i of this)if(e.call(t,i,++n,this))return i}function bu(e){return this.eachAfter(function(t){for(var n=+e(t.data)||0,i=t.children,r=i&&i.length;--r>=0;)n+=i[r].value;t.value=n})}function wu(e){return this.eachBefore(function(t){t.children&&t.children.sort(e)})}function ku(e){for(var t=this,n=Cu(t,e),i=[t];t!==n;)t=t.parent,i.push(t);for(var r=i.length;e!==n;)i.splice(r,0,e),e=e.parent;return i}function Cu(e,t){if(e===t)return e;var n=e.ancestors(),i=t.ancestors(),r=null;for(e=n.pop(),t=i.pop();e===t;)r=e,e=n.pop(),t=i.pop();return r}function Su(){for(var e=this,t=[e];e=e.parent;)t.push(e);return t}function Eu(){return Array.from(this)}function Mu(){var e=[];return this.eachBefore(function(t){t.children||e.push(t)}),e}function Tu(){var e=this,t=[];return e.each(function(n){n!==e&&t.push({source:n.parent,target:n})}),t}function*Au(){var e=this,t,n=[e],i,r,o;do for(t=n.reverse(),n=[];e=t.pop();)if(yield e,i=e.children)for(r=0,o=i.length;r<o;++r)n.push(i[r]);while(n.length)}function ze(e,t){e instanceof Map?(e=[void 0,e],t===void 0&&(t=Ru)):t===void 0&&(t=$u);for(var n=new mt(e),i,r=[n],o,a,s,c;i=r.pop();)if((a=t(i.data))&&(c=(a=Array.from(a)).length))for(i.children=a,s=c-1;s>=0;--s)r.push(o=a[s]=new mt(a[s])),o.parent=i,o.depth=i.depth+1;return n.eachBefore(Nu)}function Iu(){return ze(this).eachBefore(Du)}function $u(e){return e.children}function Ru(e){return Array.isArray(e)?e[1]:null}function Du(e){e.data.value!==void 0&&(e.value=e.data.value),e.data=e.data.data}function Nu(e){var t=0;do e.height=t;while((e=e.parent)&&e.height<++t)}function mt(e){this.data=e,this.depth=this.height=0,this.parent=null}mt.prototype=ze.prototype={constructor:mt,count:mu,each:_u,eachAfter:yu,eachBefore:vu,find:xu,sum:bu,sort:wu,path:ku,ancestors:Su,descendants:Eu,leaves:Mu,links:Tu,copy:Iu,[Symbol.iterator]:Au};function lo(e,t,n,i,r){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(i-t)/e.value;++s<c;)a=o[s],a.y0=n,a.y1=r,a.x0=t,a.x1=t+=a.value*u}function Pu(e,t){return e.parent===t.parent?1:2}function ti(e){var t=e.children;return t?t[0]:e.t}function ni(e){var t=e.children;return t?t[t.length-1]:e.t}function Lu(e,t,n){var i=n/(t.i-e.i);t.c-=i,t.s+=n,e.c+=i,t.z+=n,t.m+=n}function Ou(e){for(var t=0,n=0,i=e.children,r=i.length,o;--r>=0;)o=i[r],o.z+=t,o.m+=t,t+=o.s+(n+=o.c)}function zu(e,t,n){return e.a.parent===t.parent?e.a:n}function nn(e,t){this._=e,this.parent=null,this.children=null,this.A=null,this.a=this,this.z=0,this.m=0,this.c=0,this.s=0,this.t=null,this.i=t}nn.prototype=Object.create(mt.prototype);function Fu(e){for(var t=new nn(e,0),n,i=[t],r,o,a,s;n=i.pop();)if(o=n._.children)for(n.children=new Array(s=o.length),a=s-1;a>=0;--a)i.push(r=n.children[a]=new nn(o[a],a)),r.parent=n;return(t.parent=new nn(null,0)).children=[t],t}function co(){var e=Pu,t=1,n=1,i=null;function r(u){var h=Fu(u);if(h.eachAfter(o),h.parent.m=-h.z,h.eachBefore(a),i)u.eachBefore(c);else{var p=u,f=u,l=u;u.eachBefore(function(y){y.x<p.x&&(p=y),y.x>f.x&&(f=y),y.depth>l.depth&&(l=y)});var d=p===f?1:e(p,f)/2,g=d-p.x,m=t/(f.x+d+g),_=n/(l.depth||1);u.eachBefore(function(y){y.x=(y.x+g)*m,y.y=y.depth*_})}return u}function o(u){var h=u.children,p=u.parent.children,f=u.i?p[u.i-1]:null;if(h){Ou(u);var l=(h[0].z+h[h.length-1].z)/2;f?(u.z=f.z+e(u._,f._),u.m=u.z-l):u.z=l}else f&&(u.z=f.z+e(u._,f._));u.parent.A=s(u,f,u.parent.A||p[0])}function a(u){u._.x=u.z+u.parent.m,u.m+=u.parent.m}function s(u,h,p){if(h){for(var f=u,l=u,d=h,g=f.parent.children[0],m=f.m,_=l.m,y=d.m,v=g.m,b;d=ni(d),f=ti(f),d&&f;)g=ti(g),l=ni(l),l.a=u,b=d.z+y-f.z-m+e(d._,f._),b>0&&(Lu(zu(d,u,p),u,b),m+=b,_+=b),y+=d.m,m+=f.m,v+=g.m,_+=l.m;d&&!ni(l)&&(l.t=d,l.m+=y-_),f&&!ti(g)&&(g.t=f,g.m+=m-v,p=u)}return p}function c(u){u.x*=t,u.y=u.depth*n}return r.separation=function(u){return arguments.length?(e=u,r):e},r.size=function(u){return arguments.length?(i=!1,t=+u[0],n=+u[1],r):i?null:[t,n]},r.nodeSize=function(u){return arguments.length?(i=!0,t=+u[0],n=+u[1],r):i?[t,n]:null},r}function uo(e,t,n,i,r){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(r-n)/e.value;++s<c;)a=o[s],a.x0=t,a.x1=i,a.y0=n,a.y1=n+=a.value*u}var fo=(1+Math.sqrt(5))/2;function ho(e,t,n,i,r,o){for(var a=[],s=t.children,c,u,h=0,p=0,f=s.length,l,d,g=t.value,m,_,y,v,b,D,N;h<f;){l=r-n,d=o-i;do m=s[p++].value;while(!m&&p<f);for(_=y=m,D=Math.max(d/l,l/d)/(g*e),N=m*m*D,b=Math.max(y/N,N/_);p<f;++p){if(m+=u=s[p].value,u<_&&(_=u),u>y&&(y=u),N=m*m*D,v=Math.max(y/N,N/_),v>b){m-=u;break}b=v}a.push(c={value:m,dice:l<d,children:s.slice(h,p)}),c.dice?lo(c,n,i,r,g?i+=d*m/g:o):uo(c,n,i,g?n+=l*m/g:r,o),g-=m,h=p}return a}var up=(function e(t){function n(i,r,o,a,s){ho(t,i,r,o,a,s)}return n.ratio=function(i){return e((i=+i)>1?i:1)},n})(fo);var fp=(function e(t){function n(i,r,o,a,s){if((c=i._squarify)&&c.ratio===t)for(var c,u,h,p,f=-1,l,d=c.length,g=i.value;++f<d;){for(u=c[f],h=u.children,p=u.value=0,l=h.length;p<l;++p)u.value+=h[p].value;u.dice?lo(u,r,o,a,g?o+=(s-o)*u.value/g:s):uo(u,r,o,g?r+=(a-r)*u.value/g:a,s),g-=u.value}else i._squarify=c=ho(t,i,r,o,a,s),c.ratio=t}return n.ratio=function(i){return e((i=+i)>1?i:1)},n})(fo);function We(e){return function(){return e}}var Hu=Math.cos;var ri=Math.sin,je=Math.sqrt,po=1e-12,rn=Math.PI,pp=rn/2,yo=2*rn;function Bu(e){let t=3;return e.digits=function(n){if(!arguments.length)return t;if(n==null)t=null;else{let i=Math.floor(n);if(!(i>=0))throw new RangeError(`invalid digits: ${n}`);t=i}return e},()=>new Xe(t)}var gp=Array.prototype.slice;function qu(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function xo(e){this._context=e}xo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:this._context.lineTo(e,t);break}}};function bo(e){return new xo(e)}function Vu(e){return e[0]}function Uu(e){return e[1]}function ai(e,t){var n=We(!0),i=null,r=bo,o=null,a=Bu(s);e=typeof e=="function"?e:e===void 0?Vu:We(e),t=typeof t=="function"?t:t===void 0?Uu:We(t);function s(c){var u,h=(c=qu(c)).length,p,f=!1,l;for(i==null&&(o=r(l=a())),u=0;u<=h;++u)!(u<h&&n(p=c[u],u,c))===f&&((f=!f)?o.lineStart():o.lineEnd()),f&&o.point(+e(p,u,c),+t(p,u,c));if(l)return o=null,l+""||null}return s.x=function(c){return arguments.length?(e=typeof c=="function"?c:We(+c),s):e},s.y=function(c){return arguments.length?(t=typeof c=="function"?c:We(+c),s):t},s.defined=function(c){return arguments.length?(n=typeof c=="function"?c:We(!!c),s):n},s.curve=function(c){return arguments.length?(r=c,i!=null&&(o=r(i)),s):r},s.context=function(c){return arguments.length?(c==null?i=o=null:o=r(i=c),s):i},s}var mp=Zu(bo);function wo(e){this._curve=e}wo.prototype={areaStart:function(){this._curve.areaStart()},areaEnd:function(){this._curve.areaEnd()},lineStart:function(){this._curve.lineStart()},lineEnd:function(){this._curve.lineEnd()},point:function(e,t){this._curve.point(t*Math.sin(e),t*-Math.cos(e))}};function Zu(e){function t(n){return new wo(e(n))}return t._curve=e,t}var _p=je(3);var Gu=je(1/3),vp=Gu*2;var ko=ri(rn/10)/ri(7*rn/10),yp=ri(yo/10)*ko,xp=-Hu(yo/10)*ko;var bp=je(3);var wp=je(3);var kp=je(3)/2,Yu=1/je(12),Cp=(Yu/2+1)*3;function Te(){}function on(e,t,n){e._context.bezierCurveTo((2*e._x0+e._x1)/3,(2*e._y0+e._y1)/3,(e._x0+2*e._x1)/3,(e._y0+2*e._y1)/3,(e._x0+4*e._x1+t)/6,(e._y0+4*e._y1+n)/6)}function sn(e){this._context=e}sn.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){switch(this._point){case 3:on(this,this._x1,this._y1);case 2:this._context.lineTo(this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,this._context.lineTo((5*this._x0+this._x1)/6,(5*this._y0+this._y1)/6);default:on(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Co(e){return new sn(e)}function Xu(e){this._context=e}Xu.prototype={areaStart:Te,areaEnd:Te,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._y0=this._y1=this._y2=this._y3=this._y4=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x2,this._y2),this._context.closePath();break}case 2:{this._context.moveTo((this._x2+2*this._x3)/3,(this._y2+2*this._y3)/3),this._context.lineTo((this._x3+2*this._x2)/3,(this._y3+2*this._y2)/3),this._context.closePath();break}case 3:{this.point(this._x2,this._y2),this.point(this._x3,this._y3),this.point(this._x4,this._y4);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x2=e,this._y2=t;break;case 1:this._point=2,this._x3=e,this._y3=t;break;case 2:this._point=3,this._x4=e,this._y4=t,this._context.moveTo((this._x0+4*this._x1+e)/6,(this._y0+4*this._y1+t)/6);break;default:on(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Wu(e){this._context=e}Wu.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3;var n=(this._x0+4*this._x1+e)/6,i=(this._y0+4*this._y1+t)/6;this._line?this._context.lineTo(n,i):this._context.moveTo(n,i);break;case 3:this._point=4;default:on(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function So(e,t){this._basis=new sn(e),this._beta=t}So.prototype={lineStart:function(){this._x=[],this._y=[],this._basis.lineStart()},lineEnd:function(){var e=this._x,t=this._y,n=e.length-1;if(n>0)for(var i=e[0],r=t[0],o=e[n]-i,a=t[n]-r,s=-1,c;++s<=n;)c=s/n,this._basis.point(this._beta*e[s]+(1-this._beta)*(i+c*o),this._beta*t[s]+(1-this._beta)*(r+c*a));this._x=this._y=null,this._basis.lineEnd()},point:function(e,t){this._x.push(+e),this._y.push(+t)}};var Sp=(function e(t){function n(i){return t===1?new sn(i):new So(i,t)}return n.beta=function(i){return e(+i)},n})(.85);function an(e,t,n){e._context.bezierCurveTo(e._x1+e._k*(e._x2-e._x0),e._y1+e._k*(e._y2-e._y0),e._x2+e._k*(e._x1-t),e._y2+e._k*(e._y1-n),e._x2,e._y2)}function si(e,t){this._context=e,this._k=(1-t)/6}si.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:an(this,this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2,this._x1=e,this._y1=t;break;case 2:this._point=3;default:an(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Ep=(function e(t){function n(i){return new si(i,t)}return n.tension=function(i){return e(+i)},n})(0);function li(e,t){this._context=e,this._k=(1-t)/6}li.prototype={areaStart:Te,areaEnd:Te,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:an(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Mp=(function e(t){function n(i){return new li(i,t)}return n.tension=function(i){return e(+i)},n})(0);function ci(e,t){this._context=e,this._k=(1-t)/6}ci.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:an(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Tp=(function e(t){function n(i){return new ci(i,t)}return n.tension=function(i){return e(+i)},n})(0);function ui(e,t,n){var i=e._x1,r=e._y1,o=e._x2,a=e._y2;if(e._l01_a>po){var s=2*e._l01_2a+3*e._l01_a*e._l12_a+e._l12_2a,c=3*e._l01_a*(e._l01_a+e._l12_a);i=(i*s-e._x0*e._l12_2a+e._x2*e._l01_2a)/c,r=(r*s-e._y0*e._l12_2a+e._y2*e._l01_2a)/c}if(e._l23_a>po){var u=2*e._l23_2a+3*e._l23_a*e._l12_a+e._l12_2a,h=3*e._l23_a*(e._l23_a+e._l12_a);o=(o*u+e._x1*e._l23_2a-t*e._l12_2a)/h,a=(a*u+e._y1*e._l23_2a-n*e._l12_2a)/h}e._context.bezierCurveTo(i,r,o,a,e._x2,e._y2)}function Eo(e,t){this._context=e,this._alpha=t}Eo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:this.point(this._x2,this._y2);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,i=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+i*i,this._alpha))}switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3;default:ui(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Ap=(function e(t){function n(i){return t?new Eo(i,t):new si(i,0)}return n.alpha=function(i){return e(+i)},n})(.5);function Mo(e,t){this._context=e,this._alpha=t}Mo.prototype={areaStart:Te,areaEnd:Te,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,i=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+i*i,this._alpha))}switch(this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:ui(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Ip=(function e(t){function n(i){return t?new Mo(i,t):new li(i,0)}return n.alpha=function(i){return e(+i)},n})(.5);function To(e,t){this._context=e,this._alpha=t}To.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,i=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+i*i,this._alpha))}switch(this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:ui(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var $p=(function e(t){function n(i){return t?new To(i,t):new ci(i,0)}return n.alpha=function(i){return e(+i)},n})(.5);function ju(e){this._context=e}ju.prototype={areaStart:Te,areaEnd:Te,lineStart:function(){this._point=0},lineEnd:function(){this._point&&this._context.closePath()},point:function(e,t){e=+e,t=+t,this._point?this._context.lineTo(e,t):(this._point=1,this._context.moveTo(e,t))}};function go(e){return e<0?-1:1}function mo(e,t,n){var i=e._x1-e._x0,r=t-e._x1,o=(e._y1-e._y0)/(i||r<0&&-0),a=(n-e._y1)/(r||i<0&&-0),s=(o*r+a*i)/(i+r);return(go(o)+go(a))*Math.min(Math.abs(o),Math.abs(a),.5*Math.abs(s))||0}function _o(e,t){var n=e._x1-e._x0;return n?(3*(e._y1-e._y0)/n-t)/2:t}function ii(e,t,n){var i=e._x0,r=e._y0,o=e._x1,a=e._y1,s=(o-i)/3;e._context.bezierCurveTo(i+s,r+s*t,o-s,a-s*n,o,a)}function oi(e){this._context=e}oi.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=this._t0=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x1,this._y1);break;case 3:ii(this,this._t0,_o(this,this._t0));break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){var n=NaN;if(e=+e,t=+t,!(e===this._x1&&t===this._y1)){switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,ii(this,_o(this,n=mo(this,e,t)),n);break;default:ii(this,this._t0,n=mo(this,e,t));break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t,this._t0=n}}};function Ao(e){this._context=new Io(e)}(Ao.prototype=Object.create(oi.prototype)).point=function(e,t){oi.prototype.point.call(this,t,e)};function Io(e){this._context=e}Io.prototype={moveTo:function(e,t){this._context.moveTo(t,e)},closePath:function(){this._context.closePath()},lineTo:function(e,t){this._context.lineTo(t,e)},bezierCurveTo:function(e,t,n,i,r,o){this._context.bezierCurveTo(t,e,i,n,o,r)}};function $o(e){return new Ao(e)}function Ku(e){this._context=e}Ku.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=[],this._y=[]},lineEnd:function(){var e=this._x,t=this._y,n=e.length;if(n)if(this._line?this._context.lineTo(e[0],t[0]):this._context.moveTo(e[0],t[0]),n===2)this._context.lineTo(e[1],t[1]);else for(var i=vo(e),r=vo(t),o=0,a=1;a<n;++o,++a)this._context.bezierCurveTo(i[0][o],r[0][o],i[1][o],r[1][o],e[a],t[a]);(this._line||this._line!==0&&n===1)&&this._context.closePath(),this._line=1-this._line,this._x=this._y=null},point:function(e,t){this._x.push(+e),this._y.push(+t)}};function vo(e){var t,n=e.length-1,i,r=new Array(n),o=new Array(n),a=new Array(n);for(r[0]=0,o[0]=2,a[0]=e[0]+2*e[1],t=1;t<n-1;++t)r[t]=1,o[t]=4,a[t]=4*e[t]+2*e[t+1];for(r[n-1]=2,o[n-1]=7,a[n-1]=8*e[n-1]+e[n],t=1;t<n;++t)i=r[t]/o[t-1],o[t]-=i,a[t]-=i*a[t-1];for(r[n-1]=a[n-1]/o[n-1],t=n-2;t>=0;--t)r[t]=(a[t]-r[t+1])/o[t];for(o[n-1]=(e[n]+r[n-1])/2,t=0;t<n-1;++t)o[t]=2*e[t+1]-r[t+1];return[r,o]}function Ju(e,t){this._context=e,this._t=t}Ju.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=this._y=NaN,this._point=0},lineEnd:function(){0<this._t&&this._t<1&&this._point===2&&this._context.lineTo(this._x,this._y),(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line>=0&&(this._t=1-this._t,this._line=1-this._line)},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:{if(this._t<=0)this._context.lineTo(this._x,t),this._context.lineTo(e,t);else{var n=this._x*(1-this._t)+e*this._t;this._context.lineTo(n,this._y),this._context.lineTo(n,t)}break}}this._x=e,this._y=t}};var ln=e=>()=>e;function Qu(e,{sourceEvent:t,target:n,transform:i,dispatch:r}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},target:{value:n,enumerable:!0,configurable:!0},transform:{value:i,enumerable:!0,configurable:!0},_:{value:r}})}function Ce(e,t,n){this.k=e,this.x=t,this.y=n}Ce.prototype={constructor:Ce,scale:function(e){return e===1?this:new Ce(this.k*e,this.x,this.y)},translate:function(e,t){return e===0&t===0?this:new Ce(this.k,this.x+this.k*e,this.y+this.k*t)},apply:function(e){return[e[0]*this.k+this.x,e[1]*this.k+this.y]},applyX:function(e){return e*this.k+this.x},applyY:function(e){return e*this.k+this.y},invert:function(e){return[(e[0]-this.x)/this.k,(e[1]-this.y)/this.k]},invertX:function(e){return(e-this.x)/this.k},invertY:function(e){return(e-this.y)/this.k},rescaleX:function(e){return e.copy().domain(e.range().map(this.invertX,this).map(e.invert,e))},rescaleY:function(e){return e.copy().domain(e.range().map(this.invertY,this).map(e.invert,e))},toString:function(){return"translate("+this.x+","+this.y+") scale("+this.k+")"}};var vt=new Ce(1,0,0);cn.prototype=Ce.prototype;function cn(e){for(;!e.__zoom;)if(!(e=e.parentNode))return vt;return e.__zoom}function fi(e){e.stopImmediatePropagation()}function _t(e){e.preventDefault(),e.stopImmediatePropagation()}function ef(e){return(!e.ctrlKey||e.type==="wheel")&&!e.button}function tf(){var e=this;return e instanceof SVGElement?(e=e.ownerSVGElement||e,e.hasAttribute("viewBox")?(e=e.viewBox.baseVal,[[e.x,e.y],[e.x+e.width,e.y+e.height]]):[[0,0],[e.width.baseVal.value,e.height.baseVal.value]]):[[0,0],[e.clientWidth,e.clientHeight]]}function Ro(){return this.__zoom||vt}function nf(e){return-e.deltaY*(e.deltaMode===1?.05:e.deltaMode?1:.002)*(e.ctrlKey?10:1)}function rf(){return navigator.maxTouchPoints||"ontouchstart"in this}function of(e,t,n){var i=e.invertX(t[0][0])-n[0][0],r=e.invertX(t[1][0])-n[1][0],o=e.invertY(t[0][1])-n[0][1],a=e.invertY(t[1][1])-n[1][1];return e.translate(r>i?(i+r)/2:Math.min(0,i)||Math.max(0,r),a>o?(o+a)/2:Math.min(0,o)||Math.max(0,a))}function Do(){var e=ef,t=tf,n=of,i=nf,r=rf,o=[0,1/0],a=[[-1/0,-1/0],[1/0,1/0]],s=250,c=Zr,u=rt("start","zoom","end"),h,p,f,l=500,d=150,g=0,m=10;function _(x){x.property("__zoom",Ro).on("wheel.zoom",P,{passive:!1}).on("mousedown.zoom",q).on("dblclick.zoom",F).filter(r).on("touchstart.zoom",L).on("touchmove.zoom",H).on("touchend.zoom touchcancel.zoom",G).style("-webkit-tap-highlight-color","rgba(0,0,0,0)")}_.transform=function(x,A,w,k){var C=x.selection?x.selection():x;C.property("__zoom",Ro),x!==C?D(x,A,w,k):C.interrupt().each(function(){N(this,arguments).event(k).start().zoom(null,typeof A=="function"?A.apply(this,arguments):A).end()})},_.scaleBy=function(x,A,w,k){_.scaleTo(x,function(){var C=this.__zoom.k,S=typeof A=="function"?A.apply(this,arguments):A;return C*S},w,k)},_.scaleTo=function(x,A,w,k){_.transform(x,function(){var C=t.apply(this,arguments),S=this.__zoom,T=w==null?b(C):typeof w=="function"?w.apply(this,arguments):w,$=S.invert(T),I=typeof A=="function"?A.apply(this,arguments):A;return n(v(y(S,I),T,$),C,a)},w,k)},_.translateBy=function(x,A,w,k){_.transform(x,function(){return n(this.__zoom.translate(typeof A=="function"?A.apply(this,arguments):A,typeof w=="function"?w.apply(this,arguments):w),t.apply(this,arguments),a)},null,k)},_.translateTo=function(x,A,w,k,C){_.transform(x,function(){var S=t.apply(this,arguments),T=this.__zoom,$=k==null?b(S):typeof k=="function"?k.apply(this,arguments):k;return n(vt.translate($[0],$[1]).scale(T.k).translate(typeof A=="function"?-A.apply(this,arguments):-A,typeof w=="function"?-w.apply(this,arguments):-w),S,a)},k,C)};function y(x,A){return A=Math.max(o[0],Math.min(o[1],A)),A===x.k?x:new Ce(A,x.x,x.y)}function v(x,A,w){var k=A[0]-w[0]*x.k,C=A[1]-w[1]*x.k;return k===x.x&&C===x.y?x:new Ce(x.k,k,C)}function b(x){return[(+x[0][0]+ +x[1][0])/2,(+x[0][1]+ +x[1][1])/2]}function D(x,A,w,k){x.on("start.zoom",function(){N(this,arguments).event(k).start()}).on("interrupt.zoom end.zoom",function(){N(this,arguments).event(k).end()}).tween("zoom",function(){var C=this,S=arguments,T=N(C,S).event(k),$=t.apply(C,S),I=w==null?b($):typeof w=="function"?w.apply(C,S):w,z=Math.max($[1][0]-$[0][0],$[1][1]-$[0][1]),V=C.__zoom,U=typeof A=="function"?A.apply(C,S):A,j=c(V.invert(I).concat(z/V.k),U.invert(I).concat(z/U.k));return function(J){if(J===1)J=U;else{var te=j(J),Se=z/te[2];J=new Ce(Se,I[0]-te[0]*Se,I[1]-te[1]*Se)}T.zoom(null,J)}})}function N(x,A,w){return!w&&x.__zooming||new R(x,A)}function R(x,A){this.that=x,this.args=A,this.active=0,this.sourceEvent=null,this.extent=t.apply(x,A),this.taps=0}R.prototype={event:function(x){return x&&(this.sourceEvent=x),this},start:function(){return++this.active===1&&(this.that.__zooming=this,this.emit("start")),this},zoom:function(x,A){return this.mouse&&x!=="mouse"&&(this.mouse[1]=A.invert(this.mouse[0])),this.touch0&&x!=="touch"&&(this.touch0[1]=A.invert(this.touch0[0])),this.touch1&&x!=="touch"&&(this.touch1[1]=A.invert(this.touch1[0])),this.that.__zoom=A,this.emit("zoom"),this},end:function(){return--this.active===0&&(delete this.that.__zooming,this.emit("end")),this},emit:function(x){var A=E(this.that).datum();u.call(x,this.that,new Qu(x,{sourceEvent:this.sourceEvent,target:_,transform:this.that.__zoom,dispatch:u}),A)}};function P(x,...A){if(!e.apply(this,arguments))return;var w=N(this,A).event(x),k=this.__zoom,C=Math.max(o[0],Math.min(o[1],k.k*Math.pow(2,i.apply(this,arguments)))),S=ye(x);if(w.wheel)(w.mouse[0][0]!==S[0]||w.mouse[0][1]!==S[1])&&(w.mouse[1]=k.invert(w.mouse[0]=S)),clearTimeout(w.wheel);else{if(k.k===C)return;w.mouse=[S,k.invert(S)],pt(this),w.start()}_t(x),w.wheel=setTimeout(T,d),w.zoom("mouse",n(v(y(k,C),w.mouse[0],w.mouse[1]),w.extent,a));function T(){w.wheel=null,w.end()}}function q(x,...A){if(f||!e.apply(this,arguments))return;var w=x.currentTarget,k=N(this,A,!0).event(x),C=E(x.view).on("mousemove.zoom",I,!0).on("mouseup.zoom",z,!0),S=ye(x,w),T=x.clientX,$=x.clientY;ur(x.view),fi(x),k.mouse=[S,this.__zoom.invert(S)],pt(this),k.start();function I(V){if(_t(V),!k.moved){var U=V.clientX-T,j=V.clientY-$;k.moved=U*U+j*j>g}k.event(V).zoom("mouse",n(v(k.that.__zoom,k.mouse[0]=ye(V,w),k.mouse[1]),k.extent,a))}function z(V){C.on("mousemove.zoom mouseup.zoom",null),fr(V.view,k.moved),_t(V),k.event(V).end()}}function F(x,...A){if(e.apply(this,arguments)){var w=this.__zoom,k=ye(x.changedTouches?x.changedTouches[0]:x,this),C=w.invert(k),S=w.k*(x.shiftKey?.5:2),T=n(v(y(w,S),k,C),t.apply(this,A),a);_t(x),s>0?E(this).transition().duration(s).call(D,T,k,x):E(this).call(_.transform,T,k,x)}}function L(x,...A){if(e.apply(this,arguments)){var w=x.touches,k=w.length,C=N(this,A,x.changedTouches.length===k).event(x),S,T,$,I;for(fi(x),T=0;T<k;++T)$=w[T],I=ye($,this),I=[I,this.__zoom.invert(I),$.identifier],C.touch0?!C.touch1&&C.touch0[2]!==I[2]&&(C.touch1=I,C.taps=0):(C.touch0=I,S=!0,C.taps=1+!!h);h&&(h=clearTimeout(h)),S&&(C.taps<2&&(p=I[0],h=setTimeout(function(){h=null},l)),pt(this),C.start())}}function H(x,...A){if(this.__zooming){var w=N(this,A).event(x),k=x.changedTouches,C=k.length,S,T,$,I;for(_t(x),S=0;S<C;++S)T=k[S],$=ye(T,this),w.touch0&&w.touch0[2]===T.identifier?w.touch0[0]=$:w.touch1&&w.touch1[2]===T.identifier&&(w.touch1[0]=$);if(T=w.that.__zoom,w.touch1){var z=w.touch0[0],V=w.touch0[1],U=w.touch1[0],j=w.touch1[1],J=(J=U[0]-z[0])*J+(J=U[1]-z[1])*J,te=(te=j[0]-V[0])*te+(te=j[1]-V[1])*te;T=y(T,Math.sqrt(J/te)),$=[(z[0]+U[0])/2,(z[1]+U[1])/2],I=[(V[0]+j[0])/2,(V[1]+j[1])/2]}else if(w.touch0)$=w.touch0[0],I=w.touch0[1];else return;w.zoom("touch",n(v(T,$,I),w.extent,a))}}function G(x,...A){if(this.__zooming){var w=N(this,A).event(x),k=x.changedTouches,C=k.length,S,T;for(fi(x),f&&clearTimeout(f),f=setTimeout(function(){f=null},l),S=0;S<C;++S)T=k[S],w.touch0&&w.touch0[2]===T.identifier?delete w.touch0:w.touch1&&w.touch1[2]===T.identifier&&delete w.touch1;if(w.touch1&&!w.touch0&&(w.touch0=w.touch1,delete w.touch1),w.touch0)w.touch0[1]=this.__zoom.invert(w.touch0[0]);else if(w.end(),w.taps===2&&(T=ye(T,this),Math.hypot(p[0]-T[0],p[1]-T[1])<m)){var $=E(this).on("dblclick.zoom");$&&$.apply(this,arguments)}}}return _.wheelDelta=function(x){return arguments.length?(i=typeof x=="function"?x:ln(+x),_):i},_.filter=function(x){return arguments.length?(e=typeof x=="function"?x:ln(!!x),_):e},_.touchable=function(x){return arguments.length?(r=typeof x=="function"?x:ln(!!x),_):r},_.extent=function(x){return arguments.length?(t=typeof x=="function"?x:ln([[+x[0][0],+x[0][1]],[+x[1][0],+x[1][1]]]),_):t},_.scaleExtent=function(x){return arguments.length?(o[0]=+x[0],o[1]=+x[1],_):[o[0],o[1]]},_.translateExtent=function(x){return arguments.length?(a[0][0]=+x[0][0],a[1][0]=+x[1][0],a[0][1]=+x[0][1],a[1][1]=+x[1][1],_):[[a[0][0],a[0][1]],[a[1][0],a[1][1]]]},_.constrain=function(x){return arguments.length?(n=x,_):n},_.duration=function(x){return arguments.length?(s=+x,_):s},_.interpolate=function(x){return arguments.length?(c=x,_):c},_.on=function(){var x=u.on.apply(u,arguments);return x===u?_:x},_.clickDistance=function(x){return arguments.length?(g=(x=+x)*x,_):Math.sqrt(g)},_.tapDistance=function(x){return arguments.length?(m=+x,_):m},_}function af(e,t,n){if(!t.rels.children)return;let i=t.rels.spouses||[];return e.sort((r,o)=>{let a=No(r,t,n),s=No(o,t,n),c=a?i.indexOf(a.id):-1,u=s?i.indexOf(s.id):-1;return t.data.gender==="M"?c-u:u-c})}function sf(e){return e.sort((t,n)=>{let i=t._new_rel_data,r=n._new_rel_data;return i&&!r?1:!i&&r?-1:0})}function No(e,t,n){return n.find(i=>i.id!==t.id&&e.rels.parents.includes(i.id))}function Ke(e,t,n){if(e.exiting=n,t)if(e.depth===0&&!e.spouse)e._x=e.x,e._y=e.y;else if(e.spouse)e._x=e.spouse.x,e._y=e.spouse.y;else if(e.is_ancestry){if(!e.parent)throw new Error("no parent");e._x=e.parent.x,e._y=e.parent.y}else e._x=e.psx,e._y=e.psy;else if(n){let i=e.x>0?1:-1,r=e.y>0?1:-1;e._x=e.x+400*i,e._y=e.y+400*r}}function lf({tree:e,data_stash:t,node_separation:n,sortChildrenFunction:i}){let r=e.find(f=>f.data.main);if(!r)throw new Error("no main");let o=r.data.rels.parents[0],a=r.data.rels.parents[1],s=u(r);if(s.length>0&&!r.parents)throw new Error("no parents");let c=h(r);p(r);function u(f){return t.filter(l=>l.id===f.data.id?!1:!!(o&&l.rels.parents.includes(o)||a&&l.rels.parents.includes(a)))}function h(f){let l=[];for(let d=0;d<s.length;d++){let g={data:s[d],sibling:!0,x:0,y:f.y,depth:f.depth-1,parents:[]},m=f.parents.find(y=>y.data.id===g.data.rels.parents[0]),_=f.parents.find(y=>y.data.id===g.data.rels.parents[1]);m&&g.parents.push(m),_&&g.parents.push(_),e.push(g),l.push(g)}return l}function p(f){var l,d;let g=[f,...c];i&&g.sort((b,D)=>i(b.data,D.data)),g.sort((b,D)=>{let N=f.parents.find(F=>F.data.id===b.data.rels.parents[0]),R=f.parents.find(F=>F.data.id===b.data.rels.parents[1]),P=f.parents.find(F=>F.data.id===D.data.rels.parents[0]),q=f.parents.find(F=>F.data.id===D.data.rels.parents[1]);return!R&&q?-1:R&&!q||!N&&P?1:N&&!P?-1:0});let m=f.x,_=(f.spouses||[]).map(b=>b.x),y=Nt([m,..._]),v=g.findIndex(b=>b.data.id===f.data.id);for(let b=0;b<g.length;b++){if(b===v)continue;let D=g[b];b<v?D.x=((l=y[0])!==null&&l!==void 0?l:0)-n*(v-b):D.x=((d=y[1])!==null&&d!==void 0?d:0)+n*(b-v)}}}function cf({tree:e,data_stash:t,private_cards_config:n}){let i={},r=n.condition;if(!r)return console.error("private_cards_config.condition is not set");e.forEach(a=>{if(a.data._new_rel_data)return;let s=o(a.data.id);s&&(a.is_private=s)});function o(a){let s=[],c=!1;return u(a),i[a]=c,c;function u(h){if(c)return;if(i.hasOwnProperty(h))return c=i[h],c;let p=t.find(l=>l.id===h);if(!p)throw new Error("no d");if(p._new_rel_data)return;if(r(p))return c=!0,!0;let f=p.rels;[...f.parents,...f.spouses||[]].forEach(l=>{l&&(s.includes(l)||(s.push(l),u(l)))})}}}function uf(e,t){let n=t.find(s=>s.id===e);if(!n)throw new Error("no datum");let i=ze(n,s=>a(s)),r=ze(n,s=>o(s));return{ancestry:i.height,progeny:r.height};function o(s){return[...s.rels.children||[]].map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}function a(s){return s.rels.parents.filter(c=>c).map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}}function pe({data:e,rels:t}){return{id:hf(),data:e||{},rels:Object.assign({parents:[],children:[],spouses:[]},t||{})}}function ff({data:e,rel_type:t,rel_datum:n}){let i=r(n,t);return e=Object.assign(e||{},{gender:i}),pe({data:e});function r(o,a){return["daughter","mother"].includes(a)||a==="spouse"&&o.data.gender==="M"?"F":"M"}}function df({data_stash:e,datum:t}){e.push(t)}function hf(){var e=new Date().getTime(),t=performance&&performance.now&&performance.now()*1e3||0;return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(n){var i=Math.random()*16;return e>0?(i=(e+i)%16|0,e=Math.floor(e/16)):(i=(t+i)%16|0,t=Math.floor(t/16)),(n==="x"?i:i&3|8).toString(16)})}function Bo(e,t){let n=e.data.rels;return[...n.parents,...n.spouses||[],...n.children||[]].filter(r=>r).every(r=>t.some(o=>o.data.id===r))}function Je(e,t,n){let i=n*.4,r=Math.max(...e.data.map(a=>a.is_ancestry?a.depth:0)),o=t.depth*i;return(t.depth!==0||t.spouse)&&!t.is_ancestry&&(o+=r*i,t.spouse&&(o+=i),o+=t.depth*i),o}function pf(e){e.forEach(t=>{if(!t.spouse)return;let n=t.spouse;if(t.duplicate&&n.data._tgdp_sp){let i=n.data.main?"main":n.parent.data.id;n.data._tgdp_sp[i]?.hasOwnProperty(t.data.id)&&(t._toggle=n.data._tgdp_sp[i][t.data.id])}})}function gf(e,t,n=!0){let i=[];r(e),f(i);function r(l){if(!l.children)return;let d=l.data,g=(l.data.rels.spouses||[]).map(_=>t.find(y=>y.id===_)),m=p(l);g.forEach(_=>{if(i.some(v=>v.some(b=>h([d,_],[b.p1,b.p2]))))return;let y=u(l,d,_);if(y.length>0){let v=[{d:l,p1:d,p2:_},...y];i.push(v),o(v),a(v)}else{let v=e===l?"main":l.parent.data.id;s(l,v,_),(m[_.id]||[]).forEach(b=>{r(b)})}})}function o(l){if(l.forEach(({d,p1:g,p2:m},_)=>{d.data._tgdp_sp||(d.data._tgdp_sp={});let y=e===d?"main":d.parent.data.id;c(d,y,m),d.data._tgdp_sp[y]||(d.data._tgdp_sp[y]={});let v=1;d.data._tgdp_sp[y].hasOwnProperty(m.id)?v=d.data._tgdp_sp[y][m.id]:d.data._tgdp_sp[y][m.id]=v,l[_].val=v}),n){if(l.every(d=>d.val<0)){let d=l.sort((v,b)=>b.val-v.val)[0],{d:g,p1:m,p2:_}=d,y=e===g?"main":g.parent.data.id;g.data._tgdp_sp[y][_.id]=1}if(l.filter(d=>d.val>0).length>1){let d=l.sort((g,m)=>m.val-g.val)[0];l.forEach(g=>{if(g===d)return;let{d:m,p1:_,p2:y}=g,v=e===m?"main":m.parent.data.id;m.data._tgdp_sp[v][y.id]=-1})}}}function a(l){l.forEach(({d,p1:g,p2:m})=>{let _=e===d?"main":d.parent.data.id;if(d.data._tgdp_sp[_][m.id]<0){let y=p(d);y[m.id]&&(d.children=d.children.filter(v=>!y[m.id].includes(v)),d.children.length===0&&delete d.children)}})}function s(l,d,g){l.data._tgdp_sp&&l.data._tgdp_sp[d]&&l.data._tgdp_sp[d].hasOwnProperty(g.id)&&(l.data.__tgdp_sp||(l.data.__tgdp_sp={}),l.data.__tgdp_sp[d]||(l.data.__tgdp_sp[d]={}),l.data.__tgdp_sp[d][g.id]=l.data._tgdp_sp[d][g.id],delete l.data._tgdp_sp[d][g.id])}function c(l,d,g){l.data.__tgdp_sp&&l.data.__tgdp_sp[d]&&l.data.__tgdp_sp[d].hasOwnProperty(g.id)&&(l.data._tgdp_sp[d][g.id]=l.data.__tgdp_sp[d][g.id],delete l.data.__tgdp_sp[d][g.id])}function u(l,d,g){let m=[];return _(e),m;function _(y){if(y!==l&&y.children){let v=y.data,b=(y.data.rels.spouses||[]).map(N=>t.find(R=>R.id===N)),D=p(y);b.forEach(N=>{h([d,g],[v,N])?m.push({d:y,p1:v,p2:N}):(D[N.id]||[]).forEach(R=>{_(R)})})}}}function h(l,d){return l.every(g=>d.some(m=>g.id===m.id))}function p(l){let d={},g=l;return(l.children||[]).forEach(m=>{let _=m.data.rels,y=_.parents[0]===g.data.id?_.parents[1]:_.parents[0];d[y]||(d[y]=[]),d[y].push(m)}),d}function f(l){let d=0;l.forEach(g=>{d=d+1,g.forEach(m=>{m.d._toggle_id_sp||(m.d._toggle_id_sp={}),m.d._toggle_id_sp[m.p2.id]=d})})}}function mf(e,t=!0){let n=[];i(e),c(n);function i(u){if(u.children){if(n.some(p=>p.includes(u)))return;let h=a(u.children);if(h.length>0){let p=[u,...h];n.push(p),r(p),o(p)}else u.children.forEach(p=>{i(p)})}}function r(u){if(u.forEach(h=>{h.data._tgdp||(h.data._tgdp={});let p=e===h?"main":h.parent.data.id;h.data._tgdp[p]||(h.data._tgdp[p]=-1),h._toggle=h.data._tgdp[p]}),t){if(u.every(h=>h._toggle<0)){let p=u.sort((l,d)=>d._toggle-l._toggle)[0],f=e===p?"main":p.parent.data.id;p.data._tgdp[f]=1}if(u.filter(h=>h._toggle>0).length>1){let h=u.sort((p,f)=>f._toggle-p._toggle)[0];u.forEach(p=>{if(p===h)return;let f=p,l=e===f?"main":f.parent.data.id;f.data._tgdp[l]=-1})}}}function o(u){u.forEach(h=>{let p=e===h?"main":h.parent.data.id;h.data._tgdp[p]<0&&delete h.children})}function a(u){let h=[];return p(e),h;function p(f){f.children&&(s(u,f.children)?h.push(f):f.children.forEach(l=>{p(l)}))}}function s(u,h){return u!==h&&u.every(p=>h.some(f=>p.data.id===f.data.id))}function c(u){let h=0;u.forEach(p=>{h=h+1,p.forEach(f=>{f._toggle_id=h})})}}function Po(e){return e.forEach(n=>{n.rels.parents||(n.rels.parents=[]),n.rels.spouses||(n.rels.spouses=[]),n.rels.children||(n.rels.children=[]),t(n)}),e;function t(n){n.rels.parents||(n.rels.parents=[]),n.rels.father&&n.rels.parents.push(n.rels.father),n.rels.mother&&n.rels.parents.push(n.rels.mother),delete n.rels.father,delete n.rels.mother}}function _f(e,t=!1){return e.forEach(n=>{var i;if(t){let r,o;(i=n.rels.parents)===null||i===void 0||i.forEach(a=>{let s=e.find(c=>c.id===a);if(!s)throw new Error("Parent not found");s.data.gender==="M"&&(r?o=s.id:r=s.id),s.data.gender==="F"&&(o?r=s.id:o=s.id)}),r&&(n.rels.father=r),o&&(n.rels.mother=o),delete n.rels.parents}n.rels.parents&&n.rels.parents.length===0&&delete n.rels.parents,n.rels.spouses&&n.rels.spouses.length===0&&delete n.rels.spouses,n.rels.children&&n.rels.children.length===0&&delete n.rels.children}),e}function vf(e,{main_id:t=null,node_separation:n=250,level_separation:i=150,single_parent_empty_card:r=!0,is_horizontal:o=!1,one_level_rels:a=!1,sortChildrenFunction:s=void 0,sortSpousesFunction:c=void 0,ancestry_depth:u=void 0,progeny_depth:h=void 0,show_siblings_of_main:p=!1,modifyTreeHierarchy:f=void 0,private_cards_config:l=void 0,duplicate_branch_toggle:d=!1,on_toggle_one_close_others:g=!0}){if(!e||!e.length)throw new Error("No data");o&&([n,i]=[i,n]);let m=r?x(e):e;(!t||!m.find(k=>k.id===t))&&(t=m[0].id);let _=m.find(k=>k.id===t);if(!_)throw new Error("Main not found");let y=N(_,"children",!1),v=N(_,"parents",!0);m.forEach(k=>k.main=k===_),R(v,y);let b=P(v,y);H(b),F(b,n),p&&!a&&lf({tree:b,data_stash:m,node_separation:n,sortChildrenFunction:s}),L(b),q(b),b.forEach(k=>k.all_rels_displayed=Bo(k,b)),l&&cf({tree:b,data_stash:m,private_cards_config:l}),yf(b),d&&pf(b);let D=G(b,n,i);return{data:b,data_stash:m,dim:D,main_id:_.id,is_horizontal:o};function N(k,C,S){let T=C==="children"?Se:kt,$=co().nodeSize([n,i]).separation(V),I=ze(k,T);A(I,S),d&&w(I,m,S),f&&f(I,S),$(I);let z=I.descendants();return z.forEach(Z=>{Z.x===void 0&&(Z.x=0),Z.y===void 0&&(Z.y=0)}),z;function V(Z,Y){let ee=1;return S||(U(Z,Y)||(ee+=.25),a||te(Z,Y)&&(ee+=Ct(Z,Y)),U(Z,Y)&&!j(Z,Y)&&(ee+=.125)),ee}function U(Z,Y){return Z.parent==Y.parent}function j(Z,Y){let ee=[...Z.data.rels.parents].sort(),ie=[...Y.data.rels.parents].sort();return ee.length===ie.length&&ee.every((et,M)=>et===ie[M])}function J(Z){return Z.data.rels.spouses&&Z.data.rels.spouses.length>0}function te(Z,Y){return J(Z)||J(Y)}function Se(Z){let Y=[...Z.rels.children||[]].map(ee=>m.find(ie=>ie.id===ee)).filter(ee=>ee!==void 0);return s&&Y.sort(s),sf(Y),c&&c(Z,m),af(Y,Z,m),Y}function kt(Z){let Y=[...Z.rels.parents],ee=m.find(ie=>ie.id===Y[0]);return ee&&ee.data.gender==="F"&&Y.reverse(),Y.filter(ie=>ie).map(ie=>m.find(et=>et.id===ie)).filter(ie=>ie!==void 0)}function Ct(Z,Y){return((Z.data.rels.spouses||[]).length+(Y.data.rels.spouses||[]).length)*.5}}function R(k,C){let S=(k[0].x-C[0].x)/2;k.forEach(T=>T.x-=S),C.forEach(T=>T.x+=S)}function P(k,C){return k.forEach(S=>{S.is_ancestry=!0}),k.forEach(S=>S.depth===1?S.parent=C[0]:null),[...C,...k.slice(1)]}function q(k){k.forEach(C=>{if(C.y*=C.is_ancestry?-1:1,o){let S=C.x;C.x=C.y,C.y=S}})}function F(k,C){for(let S=k.length;S--;){let T=k[S];if(!T.is_ancestry){let $=T.data.rels.spouses||[];if(T._ignore_spouses&&($=$.filter(I=>!T._ignore_spouses.includes(I))),$.length>0){if(a&&T.depth>0)continue;let I=T.data.data.gender==="M"?-1:1;T.x+=$.length/2*C*I,$.forEach((z,V)=>{let U={data:m.find(j=>j.id===z),added:!0,depth:T.depth,spouse:T,x:T.x-C*(V+1)*I,y:T.y,tid:`${T.data.id}-spouse-${V}`};U.sx=V>0?U.x:U.x+C/2*I,U.sy=V>0?U.y:U.y+C/2*I,T.spouses||(T.spouses=[]),T.spouses.push(U),k.push(U)})}}if(T.parents&&T.parents.length===2){let $=T.parents[0],I=T.parents[1],z=$.x-($.x-I.x)/2,V=(U,j)=>z+C/2*(U.x<j.x?1:-1);I.x=V($,I),$.x=V(I,$)}}}function L(k){k.forEach(C=>{if(C.is_ancestry||C.depth===0||C.added||C.sibling)return;let S=C.parent,T=(S?.spouses||[]).find(I=>C.data.rels.parents.includes(I.data.id));if(S&&T){!S.added&&!T.added&&console.error("no added spouse",S,T);let I=S.added?S:T;$(C,I)}else if(S||T){let I=S||T;if(!I)throw new Error("no progeny parent");I.sx=I.x,I.sy=I.y,$(C,I)}function $(I,z){I.psx=o?z.y:z.sx,I.psy=o?z.sx:z.y}})}function H(k){k.forEach(C=>{if(delete C.children,k.forEach(S=>{S.parent===C&&(S.is_ancestry?(C.parents||(C.parents=[]),C.parents.push(S)):(C.children||(C.children=[]),C.children.push(S)))}),C.parents&&C.parents.length===2){let S=C.parents[0],T=C.parents[1];S.coparent=T,T.coparent=S}})}function G(k,C,S){o&&([C,S]=[S,C]);let T=Nt(k,I=>I.x),$=Nt(k,I=>I.y);if(T[0]===void 0||T[1]===void 0||$[0]===void 0||$[1]===void 0)throw new Error("No extent");return{width:T[1]-T[0]+C,height:$[1]-$[0]+S,x_off:-T[0]+C/2,y_off:-$[0]+S/2}}function x(k){let C=[];for(let $=0;$<k.length;$++){let I=k[$];if(I.rels.children&&I.rels.children.length>0){I.rels.spouses||(I.rels.spouses=[]);let z;I.rels.children.forEach(V=>{let U=k.find(j=>j.id===V);if(U.rels.parents.length!==2){if(z||(z=S(I)),z.rels.children||(z.rels.children=[]),z.rels.children.push(U.id),U.rels.parents.length!==1)throw new Error("child has more than 1 parent");U.rels.parents.push(z.id)}})}}return C.forEach($=>k.push($)),k;function S($){return($.rels.spouses||[]).map(z=>k.find(V=>V.id===z)).filter(z=>z!==void 0).find(z=>z.to_add)||T($)}function T($){let I=pe({data:{gender:$.data.gender==="M"?"F":"M"},rels:{spouses:[$.id]}});return I.to_add=!0,C.push(I),$.rels.spouses||($.rels.spouses=[]),$.rels.spouses.push(I.id),I}}function A(k,C){let S=C?u:h;if(a&&(S=1),!S&&S!==0)return k;return T(k,0),k;function T($,I){I===S?$.children&&delete $.children:$.children&&$.children.forEach(z=>{T(z,I+1)})}}function w(k,C,S){S?mf(k,g):gf(k,C,g)}}function yf(e){let t=[];e.forEach(n=>{if(t.includes(n.data.id)){let i=e.filter(r=>r.data.id===n.data.id);i.forEach((r,o)=>{r.tid=`${n.data.id}--x${o+1}`,r.duplicate=i.length,t.push(n.data.id)})}else n.tid=n.data.id,t.push(n.data.id)})}function xf(e){let t,n=Object.assign({transition_time:1e3},e);return n.main_id_history=[],n.data&&(f(n.data),Po(n.data)),{state:n,updateTree:l=>{!n.data||n.data.length===0||(n.tree=r(),!n.main_id&&n.tree&&u(n.tree.main_id),t&&t(l))},updateData:l=>{f(l),Po(l),n.data=l,h()},updateMainId:u,getMainId:()=>n.main_id,getData:()=>n.data,getTree:()=>n.tree,setOnUpdate:l=>t=l,getMainDatum:o,getDatum:a,getTreeMainDatum:s,getTreeDatum:c,getLastAvailableMainDatum:p,methods:{}};function r(){let l={main_id:n.main_id};return n.node_separation!==void 0&&(l.node_separation=n.node_separation),n.level_separation!==void 0&&(l.level_separation=n.level_separation),n.single_parent_empty_card!==void 0&&(l.single_parent_empty_card=n.single_parent_empty_card),n.is_horizontal!==void 0&&(l.is_horizontal=n.is_horizontal),n.one_level_rels!==void 0&&(l.one_level_rels=n.one_level_rels),n.modifyTreeHierarchy!==void 0&&(l.modifyTreeHierarchy=n.modifyTreeHierarchy),n.sortChildrenFunction!==void 0&&(l.sortChildrenFunction=n.sortChildrenFunction),n.sortSpousesFunction!==void 0&&(l.sortSpousesFunction=n.sortSpousesFunction),n.ancestry_depth!==void 0&&(l.ancestry_depth=n.ancestry_depth),n.progeny_depth!==void 0&&(l.progeny_depth=n.progeny_depth),n.show_siblings_of_main!==void 0&&(l.show_siblings_of_main=n.show_siblings_of_main),n.private_cards_config!==void 0&&(l.private_cards_config=n.private_cards_config),n.duplicate_branch_toggle!==void 0&&(l.duplicate_branch_toggle=n.duplicate_branch_toggle),vf(n.data,l)}function o(){let l=n.data.find(d=>d.id===n.main_id);if(!l)throw new Error("Main datum not found");return l}function a(l){let d=n.data.find(g=>g.id===l);if(d)return d}function s(){if(!n.tree)throw new Error("No tree");let l=n.tree.data.find(d=>d.data.id===n.main_id);if(!l)throw new Error("No tree main datum");return l}function c(l){if(!n.tree)throw new Error("No tree");let d=n.tree.data.find(g=>g.data.id===l);if(d)return d}function u(l){l!==n.main_id&&(n.main_id_history=n.main_id_history.filter(d=>d!==l).slice(-10),n.main_id_history.push(l),n.main_id=l)}function h(){n.main_id?!n.data.find(d=>d.id===n.main_id)&&n.data.length>0&&u(n.data[0].id):n.data.length>0&&u(n.data[0].id)}function p(){let l=n.main_id_history.slice(0).reverse().find(g=>a(g));if(!l&&n.data.length>0&&(l=n.data[0].id),!l)throw new Error("No main id");l!==n.main_id&&u(l);let d=a(l);if(!d)throw new Error("Main datum not found");return d}function f(l){if(n.legacy_format===void 0){for(let d of l)if(d.rels.father||d.rels.mother){n.legacy_format=!0;return}n.legacy_format=!1}}}function qo({t:e,svg:t,transition_time:n=2e3}){let i=dn(t),r=i.__zoomObj;E(i).transition().duration(n||0).delay(n?100:0).call(r.transform,vt.scale(e.k).translate(e.x,e.y))}function pi({svg:e,svg_dim:t,tree_dim:n,transition_time:i}){let r=Vo(t,n);qo({t:r,svg:e,transition_time:i})}function Vo(e,t){let n=Math.min(e.width/t.width,e.height/t.height);n>1&&(n=1);let i=t.x_off+(e.width-t.width*n)/n/2,r=t.y_off+(e.height-t.height*n)/n/2;return{k:n,x:i,y:r}}function Uo({datum:e,svg:t,svg_dim:n,scale:i,transition_time:r}){let o=i||1,a=n.width/2-e.x*o,s=n.height/2-e.y,c={k:o,x:a/o,y:s/o};qo({t:c,svg:t,transition_time:r})}function Zo({amount:e,svg:t,transition_time:n=500}){let i=dn(t),r=i.__zoomObj;if(!r)throw new Error("Zoom object not found");E(i).transition().duration(n||0).delay(n?100:0).call(r.scaleBy,e)}function bf(e){let t=dn(e);return cn(t)}function wf(e,t){let n=dn(e),i=cn(n);Zo({amount:t/i.k,svg:e})}function dn(e){let t=e.__zoomObj?e:e.parentNode;if(!t.__zoomObj)throw new Error("Zoom object not found");return t}function Go(e,t={}){if(e.__zoom){console.log("zoom already setup");return}let n=e.querySelector(".view"),i=Do().on("zoom",t.onZoom||r);E(e).call(i),e.__zoomObj=i,t.zoom_polite&&i.filter(o);function r(a){E(n).attr("transform",a.transform)}function o(a){return a.type==="wheel"&&!a.ctrlKey?!1:!(a.touches&&a.touches.length<2)}}function kf(e,t=!1){let n=[];return(e.spouses||e.coparent)&&o(e),i(e),r(e),n;function i(l){if(!l.parents)return;let d=l.parents[0],g=l.parents[1]||d,m={x:a(d,g,"x"),y:a(d,g,"y")};n.push({d:c(l,m),_d:()=>{let _={x:l.x,y:l.y},y={x:l.x,y:l.y};return c(_,y)},curve:!0,id:p(l,d,g),depth:l.depth+1,is_ancestry:!0,source:l,target:[d,g]})}function r(l){!l.children||l.children.length===0||l.children.forEach((d,g)=>{let m=f(d,l)||l,_=m.sx;if(typeof _!="number")throw new Error("sx is not a number");let y=t?{x:l.x,y:_}:{x:_,y:l.y};n.push({d:c(d,y),_d:()=>c(y,{x:s(y,"x"),y:s(y,"y")}),curve:!0,id:p(d,l,m),depth:l.depth+1,is_ancestry:!1,source:[l,m],target:d})})}function o(l){l.spouses?l.spouses.forEach(g=>n.push(d(l,g))):l.coparent&&n.push(d(l,l.coparent));function d(g,m){return{d:[[g.x,g.y],[m.x,m.y]],_d:()=>[g.is_ancestry?[s(g,"x")-1e-4,s(g,"y")]:[g.x,g.y],g.is_ancestry?[s(m,"x"),s(m,"y")]:[g.x-1e-4,g.y]],curve:!1,id:p(g,m),depth:g.depth,spouse:!0,is_ancestry:m.is_ancestry,source:g,target:m}}}function a(l,d,g,m=!1){return m?s(l,g)-(s(l,g)-s(d,g))/2:l[g]-(l[g]-d[g])/2}function s(l,d){let g=l.hasOwnProperty(`_${d}`)?l[`_${d}`]:l[d];if(typeof g!="number")throw new Error(`${d} is not a number`);return g}function c(l,d){return t?h(l,d):u(l,d)}function u(l,d){let g=l.y+(d.y-l.y)/2;return[[l.x,l.y],[l.x,g],[l.x,g],[d.x,g],[d.x,g],[d.x,d.y]]}function h(l,d){let g=l.x+(d.x-l.x)/2;return[[l.x,l.y],[g,l.y],[g,l.y],[g,d.y],[g,d.y],[d.x,d.y]]}function p(...l){return l.map(d=>d.tid).sort().join(", ")}function f(l,d){return(d.spouses||[]).find(m=>l.data.rels.parents.includes(m.data.id))}}function Cf(e,t,n={}){let i=t.data.reduce((f,l)=>(kf(l,t.is_horizontal).forEach(d=>f[d.id]=d),f),{}),r=Object.values(i),o=E(e).select(".links_view").selectAll("path.link").data(r,f=>f.id);if(n.transition_time===void 0)throw new Error("transition_time is undefined");let a=o.exit(),s=o.enter().append("path").attr("class","link"),c=s.merge(o);a.each(p),s.each(u),c.each(h);function u(f){E(this).attr("fill","none").attr("stroke","#fff").attr("stroke-width",1).style("opacity",0).attr("d",di(f,!0))}function h(f){let l=E(this),d=n.initial?Je(t,f,n.transition_time):0;l.transition("path").duration(n.transition_time).delay(d).attr("d",di(f)).style("opacity",1)}function p(f){let l=E(this);l.transition("op").duration(800).style("opacity",0),l.transition("path").duration(n.transition_time).attr("d",di(f,!0)).on("end",()=>l.remove())}}function di(e,t=!1){let n=ai().curve($o),i=ai().curve(Co),r=t?e._d():e.d;return e.curve?i(r):n(r)}function Sf(e,t,n,i={}){let r=E(e).select(".cards_view").selectAll("g.card_cont").data(t.data,f=>f.data.id),o=r.exit(),a=r.enter().append("g").attr("class","card_cont"),s=a.merge(r);o.each(f=>Ke(f,!1,!0)),a.each(f=>Ke(f,!0,!1)),o.each(p),r.each(u),a.each(c),s.each(h);function c(f){E(this).attr("transform",`translate(${f._x}, ${f._y})`).style("opacity",0),n.call(this,f)}function u(f){}function h(f){n.call(this,f);let l=i.initial?Je(t,f,i.transition_time):0;E(this).transition().duration(i.transition_time).delay(l).attr("transform",`translate(${f.x}, ${f.y})`).style("opacity",1)}function p(f){let l=f,d=l?[l._x,l._y]:[0,0],g=E(this);g.transition().duration(i.transition_time).style("opacity",0).attr("transform",`translate(${d[0]}, ${d[1]})`).on("end",()=>g.remove())}}function Ef(e,t,n,i={}){let r=l(e),o=E(r).select(".cards_view").selectAll("div.card_cont").data(t.data,d=>d.tid),a=o.exit(),s=o.enter().append("div").attr("class","card_cont").style("pointer-events","none"),c=s.merge(o);a.each(d=>Ke(d,!1,!0)),s.each(d=>Ke(d,!0,!1)),a.each(f),o.each(h),s.each(u),c.each(p);function u(d){E(this).style("position","absolute").style("top","0").style("left","0").style("transform",`translate(${d._x}px, ${d._y}px)`).style("opacity",0),n.call(this,d)}function h(d){}function p(d){n.call(this,d);let g=i.initial?Je(t,d,i.transition_time):0;E(this).transition().duration(i.transition_time).delay(g).style("transform",`translate(${d.x}px, ${d.y}px)`).style("opacity",1)}function f(d){let g=d,m=g?[g._x,g._y]:[0,0],_=E(this);_.transition().duration(i.transition_time).style("opacity",0).style("transform",`translate(${m[0]}px, ${m[1]}px)`).on("end",()=>_.remove())}function l(d){if(i.cardHtmlDiv)return i.cardHtmlDiv;let g=d.closest("#f3Canvas");if(!g)throw new Error("canvas not found");let m=g.querySelector("#htmlSvg");if(!m)throw new Error("htmlSvg not found");return m}}function Yo(e,t={}){let n=e.getBoundingClientRect(),i=`
    <svg class="main_svg">
      <rect width="${n.width}" height="${n.height}" fill="transparent" />
      <g class="view">
        <g class="links_view"></g>
        <g class="cards_view"></g>
      </g>
      <g style="transform: translate(100%, 100%)">
        <g class="fit_screen_icon cursor-pointer" style="transform: translate(-50px, -50px); display: none">
          <rect width="27" height="27" stroke-dasharray="${27/2}" stroke-dashoffset="${27/4}" 
            style="stroke:#fff;stroke-width:4px;fill:transparent;"/>
          <circle r="5" cx="${27/2}" cy="${27/2}" style="fill:#fff" />          
        </g>
      </g>
    </svg>
  `,r=s(e),o=Ee("div").node();o.innerHTML=i;let a=o.querySelector("svg");return r.appendChild(a),e.appendChild(r),Go(r,t),a;function s(c){let u=c.querySelector("#f3Canvas");return u||(u=Ee("div").attr("id","f3Canvas").attr("style","position: relative; overflow: hidden; width: 100%; height: 100%;").node()),u}}function wi(e){return Yo(e,{onZoom:ki(()=>e.querySelector("svg .view"),()=>e.querySelector("#htmlSvg .cards_view"))}),Xo(e),{svg:e.querySelector("svg.main_svg"),svgView:e.querySelector("svg .view"),htmlSvg:e.querySelector("#htmlSvg"),htmlView:e.querySelector("#htmlSvg .cards_view")}}function Xo(e){let n=E(e).select("#f3Canvas").append("div").attr("id","htmlSvg").attr("style","position: absolute; width: 100%; height: 100%; z-index: 2; top: 0; left: 0");return n.append("div").attr("class","cards_view").style("transform-origin","0 0"),n.node()}function ki(e,t){return function(i){let r=i.transform;E(e()).style("transform",`translate(${r.x}px, ${r.y}px) scale(${r.k}) `),E(t()).style("transform",`translate(${r.x}px, ${r.y}px) scale(${r.k}) `)}}var Mf=Object.freeze({__proto__:null,createHtmlSvg:Xo,default:wi,onZoomSetup:ki});function Tf(e){let t=()=>e.querySelector("svg .view"),n=()=>e.querySelector("#htmlSvg");return Yo(e,{onZoom:ki(t,()=>e.querySelector("#htmlSvg .cards_view"))}),E(n()).append("div").attr("class","cards_view_fake").style("display","none"),Wo(n)}function Wo(e){let t=[];return function(o){let a=i(o,t);return t=[...o,...a],n(jo(e),t),t};function n(r,o){let a=E(r).selectAll("div.card_cont_2fake").data(o,l=>l.data.id),s=a.exit(),c=a.enter().append("div").attr("class","card_cont_2fake").style("display","none").attr("data-id",()=>Math.random()),u=c.merge(a);s.each(f),c.each(h),u.each(p);function h(l){l.unique_id=E(this).attr("data-id")}function p(l){l.unique_id=E(this).attr("data-id")}function f(l){l&&(l.unique_id=E(this).attr("data-id"),E(this).remove())}}function i(r,o){return o.length>0?o.filter(a=>!r.find(s=>s.data.id===a.data.id)):[]}}function jo(e){return E(e()).select("div.cards_view_fake").node()}function Af(e){E(e()).append("div").attr("class","cards_view_fake").style("display","none")}var If=Wo;function $f(e){return e.unique_id}function Rf(e,t,n,i={}){let r=i.cardHtmlDiv?i.cardHtmlDiv:e.closest("#f3Canvas").querySelector("#htmlSvg"),o=E(jo(()=>r)).selectAll("div.card_cont_fake").data(t.data,l=>l.data.id),a=o.exit(),s=o.enter().append("div").attr("class","card_cont_fake").style("display","none"),c=s.merge(o);a.each(l=>Ke(l,!1,!0)),s.each(l=>Ke(l,!0,!1)),a.each(f),o.each(h),s.each(u),c.each(p);function u(l){E(n(l)).style("position","absolute").style("top","0").style("left","0").style("opacity",0).style("transform",`translate(${l._x}px, ${l._y}px)`)}function h(l){}function p(l){let d=E(n(l)),g=i.initial?Je(t,l,i.transition_time):0;d.transition().duration(i.transition_time).delay(g).style("transform",`translate(${l.x}px, ${l.y}px)`).style("opacity",1)}function f(l){let d=l,g=d?[d._x,d._y]:[0,0],m=E(n(l)),_=E(this);m.transition().duration(i.transition_time).style("opacity",0).style("transform",`translate(${g[0]}px, ${g[1]}px)`).on("end",()=>_.remove())}}function Df(e,t,n,i={}){i.initial=i.hasOwnProperty("initial")?i.initial:!E(t.parentNode).select(".card_cont").node(),i.transition_time=i.hasOwnProperty("transition_time")?i.transition_time:1e3,i.cardComponent?Rf(t,e,n,i):i.cardHtml?Ef(t,e,n,i):Sf(t,e,n,i),Cf(t,e,i);let r=i.tree_position||"fit";return i.initial?pi({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:0}):r==="fit"?pi({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:i.transition_time}):r==="main_to_middle"&&Uo({datum:e.data[0],svg:t,svg_dim:t.getBoundingClientRect(),scale:i.scale,transition_time:i.transition_time}),!0}function Ci(e,{d:t}){return e.updateMainId(t.data.id),e.updateTree({}),!0}function Ko(e,t){let n=e.rels,i=[...n.parents,...n.spouses||[],...n.children||[]].filter(r=>!!r);for(let r of i){let o=t.find(a=>a.id===r);if(!Si(o,t,[e.id]))return!1}return!0}function Si(e,t,n=[]){let i=t[0];if(e.id===i.id)return!0;let r=[...n],o=!1;return a(e),o;function a(s){if(o)return;let c=s.rels;[...c.parents,...c.spouses||[],...c.children||[]].filter(h=>!!h).forEach(h=>{if(r.includes(h))return;r.push(h);let p=t.find(f=>f.id===h);p.id===i.id?o=!0:a(p)})}}function Jo(e,t,n){n.forEach((i,r)=>e.data[r]=i),Qo(e,t),e.to_add&&delete e.to_add,e.unknown&&delete e.unknown}function Qo(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let i=n.split("__ref__")[1],r=t.find(a=>a.id===i);if(!r)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;r.data[o]=e.data[n]}})}function gi(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let i=n.split("__ref__")[1],r=t.find(a=>a.id===i);if(!r)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;delete r.data[o]}})}function Nf(e,t){return delete e.to_add,e}function ea(e,t){return Ei(e,t,!1),!1}function Ei(e,t,n=!0){if(Ko(e,t))return i(),n&&hn(t),{success:!0};return r(),{success:!0};function i(){t.forEach(o=>{for(let a in o.rels){if(!o.rels.hasOwnProperty(a))continue;let s=a;Array.isArray(o.rels[s])&&o.rels[s].includes(e.id)&&o.rels[s].splice(o.rels[s].findIndex(c=>c===e.id),1)}}),gi(e,t),t.splice(t.findIndex(o=>o.id===e.id),1),t.length===0&&t.push(pe({data:{gender:"M"}}))}function r(){gi(e,t),e.data={gender:e.data.gender},e.unknown=!0}}function ta(e){return hn(e),e.forEach(t=>{delete t.main,delete t._tgdp,delete t._tgdp_sp,delete t.__tgdp_sp}),e.forEach(t=>{Object.keys(t).forEach(n=>{n[0]==="_"&&console.error("key starts with _",n)})}),e}function hn(e){for(let t=e.length-1;t>=0;t--)e[t].to_add&&ea(e[t],e)}function Pf(){return`
    <g data-icon="user-plus">
      ${ue()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
    </g>
  `}function Lf(){return`
    <g data-icon="user-plus-close">
      ${ue()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
      <line x1="3" y1="3" x2="24" y2="24" stroke="currentColor" stroke-width="2" />
    </g>
  `}function na(){return`
    <g data-icon="plus">
      ${ue()}
      <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
    </g>
  `}function Of(){return`
    <g data-icon="pencil">
      ${ue()}
      <path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z" />
    </g>
  `}function zf(){return`
    <g data-icon="pencil-off">
      ${ue()}
      <path d="M18.66,2C18.4,2 18.16,2.09 17.97,2.28L16.13,4.13L19.88,7.88L21.72,6.03C22.11,5.64 22.11,5 21.72,4.63L19.38,2.28C19.18,2.09 18.91,2 18.66,2M3.28,4L2,5.28L8.5,11.75L4,16.25V20H7.75L12.25,15.5L18.72,22L20,20.72L13.5,14.25L9.75,10.5L3.28,4M15.06,5.19L11.03,9.22L14.78,12.97L18.81,8.94L15.06,5.19Z" />
    </g>
  `}function Ff(){return`
    <g data-icon="history-back">
      ${ue()}
      <path d="M20 13.5C20 17.09 17.09 20 13.5 20H6V18H13.5C16 18 18 16 18 13.5S16 9 13.5 9H7.83L10.91 12.09L9.5 13.5L4 8L9.5 2.5L10.92 3.91L7.83 7H13.5C17.09 7 20 9.91 20 13.5Z" />
    </g>
  `}function Hf(){return`
    <g data-icon="history-forward">
      ${ue()}
      <path d="M10.5 18H18V20H10.5C6.91 20 4 17.09 4 13.5S6.91 7 10.5 7H16.17L13.08 3.91L14.5 2.5L20 8L14.5 13.5L13.09 12.09L16.17 9H10.5C8 9 6 11 6 13.5S8 18 10.5 18Z" />
    </g>
  `}function Bf(){return`
    <g data-icon="person">
      <path d="M256 288c79.5 0 144-64.5 144-144S335.5 0 256 0 112 
        64.5 112 144s64.5 144 144 144zm128 32h-55.1c-22.2 10.2-46.9 16-72.9 16s-50.6-5.8-72.9-16H128C57.3 320 0 377.3 
        0 448v16c0 26.5 21.5 48 48 48h416c26.5 0 48-21.5 48-48v-16c0-70.7-57.3-128-128-128z" />
    </g>
  `}function qf(){return`
    <g transform="translate(31,25)" data-icon="mini-tree">
      <rect x="-31" y="-25" width="72" height="15" fill="rgba(0,0,0,0)"></rect>
      <g>
        <rect x="-31" y="-25" width="72" height="15" fill="rgba(0,0,0,0)"></rect>
        <line y2="-17.5" stroke="#fff" />
        <line x1="-20" x2="20" y1="-17.5" y2="-17.5" stroke="#fff" />
        <rect x="-31" y="-25" width="25" height="15" rx="5" ry="5" class="card-male" />
        <rect x="6" y="-25" width="25" height="15" rx="5" ry="5" class="card-female" />
      </g>
    </g>
  `}function Vf(){return`
    <g data-icon="toggle-on">
      ${ue()}
      <circle class="f3-small-circle" r="4" cx="18" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M17,15A3,3 0 0,1 14,12A3,3 0 0,1 17,9A3,3 0 0,1 20,12A3,3 0 0,1 17,15Z" />
    </g>
  `}function Uf(){return`
    <g data-icon="toggle-off">
      ${ue()}
      <circle class="f3-small-circle" r="4" cx="6" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M7,15A3,3 0 0,1 4,12A3,3 0 0,1 7,9A3,3 0 0,1 10,12A3,3 0 0,1 7,15Z" />
    </g>
  `}function Zf(){return`
    <g data-icon="chevron-down">
      ${ue()}
      <path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z" />
    </g>
  `}function Gf(){return`
    <g data-icon="link-off">
      ${ue()}
      <path d="M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.43 19.12,14.63 17.79,15L19.25,16.44C20.88,15.61 22,13.95 
      22,12A5,5 0 0,0 17,7M16,11H13.81L15.81,13H16V11M2,4.27L5.11,7.38C3.29,8.12 2,9.91 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 
      3.9,13.71 3.9,12C3.9,10.41 5.11,9.1 6.66,8.93L8.73,11H8V13H10.73L13,15.27V17H14.73L18.74,21L20,19.74L3.27,3L2,4.27Z" />
    </g>
  `}function Yf(){return ae(Pf())}function Xf(){return ae(Lf())}function Wf(){return ae(na())}function jf(){return ae(Of())}function Kf(){return ae(zf())}function Jf(){return ae(Ff())}function Qf(){return ae(Hf())}function ia(){return ae(Bf(),"0 0 512 512")}function ra(){return ae(qf(),"0 0 72 25")}function ed(){return ae(Vf())}function td(){return ae(Uf())}function nd(){return ae(Zf())}function id(){return ae(Gf())}function ae(e,t="0 0 24 24"){let n=e.match(/data-icon="([^"]+)"/),i=n?`data-icon="${n[1]}"`:"";return`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${t}" style="fill: currentColor" ${i}>
      ${e}
    </svg>
  `}function ue(){return`
    <circle r="12" cx="12" cy="12" style="fill: rgba(0,0,0,0)" />
  `}function rd(e){return` 
    <form id="familyForm" class="f3-form">
      ${la()}
      <h3 class="f3-form-title">${e.title}</h3>
      ${oa(e)}

      ${aa(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?sa(e):""}
    </form>
  `}function od(e){return` 
    <form id="familyForm" class="f3-form ${e.editable?"":"non-editable"}">
      ${la()}
      <div style="text-align: right; display: 'block'">
        ${e.no_edit?"":ld(e)}
        ${e.no_edit?ud():cd(e)}
      </div>

      ${oa(e)}

      ${aa(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?sa(e):""}

      <hr>
      ${ad(e)}

      ${sd(e)}
    </form>
  `}function ad(e){return`
    <div>
      <button type="button" class="f3-delete-btn" ${e.can_delete?"":"disabled"}>
        Delete
      </button>
    </div>
  `}function sd(e){return`
    <div>
      <button type="button" class="f3-remove-relative-btn${e.removeRelativeActive?" active":""}">
        ${e.removeRelativeActive?"Cancel Remove Relation":"Remove Relation"}
      </button>
    </div>
  `}function ld(e){return`
    <span class="f3-add-relative-btn">
      ${e.addRelativeActive?Xf():Yf()}
    </span>
  `}function cd(e){return`
    <span class="f3-edit-btn">
      ${e.editable?Kf():jf()}
    </span>
  `}function oa(e){return e.editable?`
    <div class="f3-radio-group">
      ${e.gender_field.options.map(t=>`
        <label>
          <input type="radio" name="${e.gender_field.id}" 
            value="${t.value}" 
            ${t.value===e.gender_field.initial_value?"checked":""}
            ${e.gender_field.disabled?"disabled":""}
          >
          ${t.label}
        </label>
      `).join("")}
    </div>
  `:""}function aa(e){if(!e.editable)return n();let t="";return e.fields.forEach(i=>{if(i.type==="text")t+=`
      <div class="f3-form-field">
        <label>${i.label}</label>
        <input type="${i.type}" 
          name="${i.id}" 
          value="${i.initial_value||""}"
          placeholder="${i.label}">
      </div>`;else if(i.type==="textarea")t+=`
      <div class="f3-form-field">
        <label>${i.label}</label>
        <textarea name="${i.id}" 
          placeholder="${i.label}">${i.initial_value||""}</textarea>
      </div>`;else if(i.type==="select"){let r=i;t+=`
      <div class="f3-form-field">
        <label>${r.label}</label>
        <select name="${r.id}" value="${r.initial_value||""}">
          <option value="">${r.placeholder||`Select ${r.label}`}</option>
          ${r.options.map(o=>`<option ${o.value===r.initial_value?"selected":""} value="${o.value}">${o.label}</option>`).join("")}
        </select>
      </div>`}else i.type==="rel_reference"&&(t+=`
      <div class="f3-form-field">
        <label>${i.label} - <i>${i.rel_label}</i></label>
        <input type="text" 
          name="${i.id}" 
          value="${i.initial_value||""}"
          placeholder="${i.label}">
      </div>`)}),t;function n(){let i="";return e.fields.forEach(r=>{var o;if(r.type==="rel_reference"){if(!r.initial_value)return;i+=`
        <div class="f3-info-field">
          <span class="f3-info-field-label">${r.label} - <i>${r.rel_label}</i></span>
          <span class="f3-info-field-value">${r.initial_value||""}</span>
        </div>`}else if(r.type==="select"){let a=r;if(!r.initial_value)return;i+=`
        <div class="f3-info-field">
          <span class="f3-info-field-label">${a.label}</span>
          <span class="f3-info-field-value">${((o=a.options.find(s=>s.value===a.initial_value))===null||o===void 0?void 0:o.label)||""}</span>
        </div>`}else i+=`
        <div class="f3-info-field">
          <span class="f3-info-field-label">${r.label}</span>
          <span class="f3-info-field-value">${r.initial_value||""}</span>
        </div>`}),i}}function sa(e){let t=e.linkExistingRelative.hasOwnProperty("title")?e.linkExistingRelative.title:"Profile already exists?",n=e.linkExistingRelative.hasOwnProperty("select_placeholder")?e.linkExistingRelative.select_placeholder:"Select profile",i=e.linkExistingRelative.options;return`
    <div>
      <hr>
      <div class="f3-link-existing-relative">
        <label>${t}</label>
        <select>
          <option value="">${n}</option>
          ${i.map(r=>`<option value="${r.value}">${r.label}</option>`).join("")}
        </select>
      </div>
    </div>
  `}function la(){return`
    <span class="f3-close-btn">
      \xD7
    </span>
  `}function ud(){return'<div style="height: 24px;"></div>'}function ca(e,t){return fa(e,t)}function ua(e,t){return fa(e,t)}function fa(e,t){let n=o(e),i=document.createElement("div");return r(),i;function r(){let a=n?rd(e):od(e);i.innerHTML=a,fd(i,e,t,r),n?dd(i,e):hd(i,e,r),e.onFormCreation&&e.onFormCreation({cont:i,form_creator:e})}function o(a){return"new_rel"in a}}function fd(e,t,n,i){let r=e.querySelector("form");r.addEventListener("submit",t.onSubmit),r.querySelector(".f3-cancel-btn").addEventListener("click",s),r.querySelector(".f3-close-btn").addEventListener("click",n);function s(){t.editable=!1,t.onCancel&&t.onCancel(),i()}}function dd(e,t){let i=e.querySelector("form").querySelector(".f3-link-existing-relative select");i&&i.addEventListener("change",t.linkExistingRelative.onSelect)}function hd(e,t,n){let i=e.querySelector("form"),r=i.querySelector(".f3-edit-btn");r&&r.addEventListener("click",u);let o=i.querySelector(".f3-delete-btn");o&&t.onDelete&&o.addEventListener("click",t.onDelete);let a=i.querySelector(".f3-add-relative-btn");a&&t.addRelative&&a.addEventListener("click",()=>{t.addRelativeActive?t.addRelativeCancel():t.addRelative(),t.addRelativeActive=!t.addRelativeActive,n()});let s=i.querySelector(".f3-remove-relative-btn");s&&t.removeRelative&&s.addEventListener("click",()=>{t.removeRelativeActive?t.removeRelativeCancel():t.removeRelative(),t.removeRelativeActive=!t.removeRelativeActive,n()});let c=i.querySelector(".f3-link-existing-relative select");c&&c.addEventListener("change",t.linkExistingRelative.onSelect);function u(){t.editable=!t.editable,n()}}function da(e,t,n){let i=[],r=-1;return{changed:o,back:a,forward:s,canForward:c,canBack:u};function o(){r<i.length-1&&(i=i.slice(0,r+1));let p=t();p.main_id=e.getMainId(),i.push(p),r++}function a(){u()&&(r--,h(i[r]))}function s(){c()&&(r++,h(i[r]))}function c(){return r<i.length-1}function u(){return r>0}function h(p){let f=e.getMainId();p=JSON.parse(JSON.stringify(p)),p.find(l=>l.id===f)||e.updateMainId(p.main_id),e.updateData(p),n()}}function ha(e,t){let n=E(e).append("div").attr("class","f3-history-controls");e.insertBefore(n.node(),e.firstChild);let i=n.append("button").attr("class","f3-back-button").on("click",()=>{t.back(),o()}),r=n.append("button").attr("class","f3-forward-button").on("click",()=>{t.forward(),o()});return i.html(Jf()),r.html(Qf()),{back_btn:i.node(),forward_btn:r.node(),updateButtons:o,destroy:a};function o(){i.classed("disabled",!t.canBack()),r.classed("disabled",!t.canForward()),!t.canBack()&&!t.canForward()?n.style("opacity",0).style("pointer-events","none"):n.style("opacity",1).style("pointer-events","auto")}function a(){E(e).select(".f3-history-controls").remove()}}var yt=Object.freeze({__proto__:null,addNewPerson:df,calculateDelay:Je,calculateTreeFit:Vo,cardChangeMain:Ci,cardComponentSetup:Tf,cardToMiddle:Uo,checkIfConnectedToFirstPerson:Si,checkIfRelativesConnectedWithoutPerson:Ko,cleanupDataJson:ta,createFormEdit:ua,createFormNew:ca,createHistory:da,createHistoryControls:ha,createNewPerson:pe,createNewPersonWithGenderFromRel:ff,deletePerson:Ei,getCurrentZoom:bf,htmlContSetup:wi,isAllRelativeDisplayed:Bo,manualZoom:Zo,moveToAddToAdded:Nf,onDeleteSyncRelReference:gi,removeToAdd:ea,removeToAddFromData:hn,setupZoom:Go,submitFormData:Jo,syncRelReference:Qo,treeFit:pi,zoomTo:wf});function pa({d:e,card_dim:t,card_display:n}){return{template:`
    <g class="card-body">
      <rect width="${t.w}" height="${t.h}" class="card-body-rect" />
      ${gd({d:e,card_dim:t,card_display:n}).template}
    </g>
  `}}function pd({d:e,card_dim:t,label:n}){return{template:`
    <g class="card-body">
      <rect class="card-body-rect" width="${t.w}" height="${t.h}" />
      <text transform="translate(${t.img_w+5}, ${t.h/2})">
        <tspan font-size="18" dy="8" pointer-events="none">${n}</tspan>
      </text>
    </g>
  `}}function gd({d:e,card_dim:t,card_display:n}){return{template:`
    <g>
      <g class="card-text" clip-path="url(#card_text_clip)">
        <g transform="translate(${t.text_x}, ${t.text_y})">
          <text>
            ${Array.isArray(n)?n.map(i=>`<tspan x="0" dy="14">${i(e.data)}</tspan>`).join(`
`):n(e.data)}
          </text>
        </g>
      </g>
      <rect width="${t.w-10}" height="${t.h}" style="mask: url(#fade)" class="text-overflow-mask" /> 
    </g>
  `}}function Lo({d:e,card_dim:t,is_new:n}){return{template:`
    <rect width="${t.w}" height="${t.h}" rx="4" ry="4" class="card-outline ${e.data.main&&!n?"card-main-outline":""} ${n?"card-new-outline":""}" />
  `}}function md({d:e,card_dim:t}){return{template:`
    <g class="card_family_tree" style="cursor: pointer">
      <rect x="-31" y="-25" width="72" height="15" fill="rgba(0,0,0,0)"></rect>
      <g transform="translate(${t.w*.8},6)scale(.9)">
        <rect x="-31" y="-25" width="72" height="15" fill="rgba(0,0,0,0)"></rect>
        <line y2="-17.5" stroke="#fff" />
        <line x1="-20" x2="20" y1="-17.5" y2="-17.5" stroke="#fff" />
        <rect x="-31" y="-25" width="25" height="15" rx="5" ry="5" class="card-male" />
        <rect x="6" y="-25" width="25" height="15" rx="5" ry="5" class="card-female" />
      </g>
    </g>
  `}}function _d({d:e,image:t,card_dim:n,maleIcon:i,femaleIcon:r}){return{template:`
    <g style="transform: translate(${n.img_x}px,${n.img_y}px);" class="card_image" clip-path="url(#card_image_clip)">
      ${t?`<image href="${t}" height="${n.img_h}" width="${n.img_w}" preserveAspectRatio="xMidYMin slice" />`:(e.data.data.gender,e.data.data.gender,o())}      
    </g>
  `};function o(){return`
      <g class="genderless-icon">
        <rect height="${n.img_h}" width="${n.img_w}" fill="rgb(59, 85, 96)" />
        <g transform="scale(${n.img_w*.001616})">
         <path transform="translate(50,40)" fill="lightgrey" d="M256 288c79.5 0 144-64.5 144-144S335.5 0 256 0 112 
            64.5 112 144s64.5 144 144 144zm128 32h-55.1c-22.2 10.2-46.9 16-72.9 16s-50.6-5.8-72.9-16H128C57.3 320 0 377.3 
            0 448v16c0 26.5 21.5 48 48 48h416c26.5 0 48-21.5 48-48v-16c0-70.7-57.3-128-128-128z" />
        </g>
      </g>
    `}}function un(e,t,n){let i=document.createElementNS("http://www.w3.org/2000/svg","g");i.innerHTML=e,n?t.insertBefore(i,t.firstChild):t.appendChild(i)}var Oo={miniTree:vd,cardBody:yd,cardImage:xd};function vd(e,t){if(e.data.to_add)return;let n=t.card_dim;if(e.all_rels_displayed)return;let i=Ee("svg:g").html(md({d:e,card_dim:n}).template);return i.on("click",function(r){r.stopPropagation(),t.onMiniTreeClick?t.onMiniTreeClick.call(this,r,e):Ci(t.store,{d:e})}),i.node()}function yd(e,t){let n=t.card_dim,i=Ee("svg:g").html(pa({d:e,card_dim:n,card_display:t.card_display}).template);return i.on("click",function(r){r.stopPropagation(),t.onCardClick?t.onCardClick.call(this,r,e):Ci(t.store,{d:e})}),i.node()}function xd(e,t){if(e.data.to_add)return;let n=t.card_dim;return Ee("svg:g").html(_d({d:e,image:e.data.data.avatar||null,card_dim:n,maleIcon:void 0,femaleIcon:void 0}).template).node()}function zo(e,t,n=!1){e&&(n?t.insertBefore(e,t.firstChild):t.appendChild(e))}function bd(e,t,n,i){if(!t.hasOwnProperty("_toggle"))return;let r=e.querySelector(".card"),o=r.querySelector(".card-inner"),a=e.querySelector(".card").offsetWidth;e.querySelector(".card").offsetHeight;let s,c,u={};if(t.spouse){let p=t.spouse,f=p.data.main?"main":p.parent.data.id;if(s=p.data._tgdp_sp[f][t.data.id]<0,u.top=60,u.left=t.sx-t.x-30+a/2,n&&(u.top=t.sy-t.x+4,u.left=a/2+4,Math.abs(t.sx-t.y)<10&&(u.left=a-4)),c=p._toggle_id_sp?p._toggle_id_sp[t.data.id]:-1,c===-1)return}else{let p=t.data.main?"main":t.parent.data.id;s=t.data._tgdp[p]<0,u.top=-65,u.left=-30+a/2,n&&(u.top=5,u.left=-55),c=t._toggle_id}if(o.style.zIndex=1,E(r).append("div").attr("class","f3-toggle-div").attr("style","cursor: pointer; width: 60px; height: 60px;position: absolute; z-index: -1;").style("top",u.top+"px").style("left",u.left+"px").on("click",p=>{if(p.stopPropagation(),t.spouse){let f=t.spouse,l=f.data.main?"main":f.parent.data.id;f.data._tgdp_sp[l].hasOwnProperty(t.data.id)||console.error("no toggle",t,f);let d=f.data._tgdp_sp[l][t.data.id];d<0?d=new Date().getTime():d=-new Date().getTime(),f.data._tgdp_sp[l][t.data.id]=d}else{let f=t.data.main?"main":t.parent.data.id,l=t.data._tgdp[f];l<0?l=new Date().getTime():l=-new Date().getTime(),t.data._tgdp[f]=l}i()}).append("div").html(s?td():ed()).select("svg").classed("f3-toggle-icon",!0).style("color",s?"#585656":"#61bf52").style("padding","0"),E(r).select(".f3-toggle-icon .f3-small-circle").style("fill","#fff"),E(r).select(".f3-toggle-icon").append("text").attr("transform",s?"translate(10.6, 14.5)":"translate(4.1, 14.5)").attr("fill","#fff").attr("font-size","7px").text("C"+c),s){let p;t.is_ancestry?n?p="translate(5, -30)rotate(-90)":p="translate(0, -10)":n?p="translate(11, -22)rotate(90)":p="translate(-7, -32)rotate(180)",E(r).select(".f3-toggle-div").insert("div").html(ra()).select("svg").attr("style","position: absolute; z-index: -1;top: 0;left: 0;border-radius: 0;").style("width","66px").style("height","112px").attr("transform",p).attr("viewBox","0 0 72 125").select("line").attr("y1",t.is_ancestry?"62":"92")}}function wd(e){let t=e.style==="default"?u:e.style==="imageCircleRect"?c:e.style==="imageCircle"?h:e.style==="imageRect"?p:e.style==="rect"?f:u;return function(v){if(this.innerHTML=`
    <div class="card ${l(v).join(" ")}" data-id="${v.tid}" style="transform: translate(-50%, -50%); pointer-events: auto;">
      ${e.mini_tree?s(v):""}
      ${e.cardInnerHtmlCreator&&!v.data._new_rel_data?e.cardInnerHtmlCreator(v):t(v)}
    </div>
    `,this.querySelector(".card").addEventListener("click",b=>e.onCardClick(b,v)),e.onCardUpdate&&e.onCardUpdate.call(this,v),e.onCardMouseenter&&E(this).select(".card").on("mouseenter",b=>e.onCardMouseenter(b,v)),e.onCardMouseleave&&E(this).select(".card").on("mouseleave",b=>e.onCardMouseleave(b,v)),v.duplicate&&y(this,v),e.duplicate_branch_toggle&&bd(this,v,e.store.state.is_horizontal,e.store.updateTree),location.origin.includes("localhost")&&(v.__node=this.querySelector(".card"),v.__label=v.data.data["first name"],v.data.to_add)){let b=v.spouse||v.coparent||null;b&&E(this).select(".card").attr("data-to-add",b.data.data["first name"])}};function n(v){return`
    <div class="card-inner card-image-circle" ${d()}>
      ${v.data.data[e.cardImageField]?`<img src="${v.data.data[e.cardImageField]}" ${g()}>`:m(v)}
      <div class="card-label">${o(v)}</div>
      ${v.duplicate?_(v):""}
    </div>
    `}function i(v){return`
    <div class="card-inner card-image-rect" ${d()}>
      ${v.data.data[e.cardImageField]?`<img src="${v.data.data[e.cardImageField]}" ${g()}>`:m(v)}
      <div class="card-label">${o(v)}</div>
      ${v.duplicate?_(v):""}
    </div>
    `}function r(v){return`
    <div class="card-inner card-rect" ${d()}>
      ${o(v)}
      ${v.duplicate?_(v):""}
    </div>
    `}function o(v){return v.data._new_rel_data?a(v):v.data.to_add?`<div>${e.empty_card_label||"ADD"}</div>`:v.data.unknown?`<div>${e.unknown_card_label||"UNKNOWN"}</div>`:`
      ${e.card_display.map(b=>`<div>${b(v.data)}</div>`).join("")}
    `}function a(v){let b=[];return b.push(`data-rel-type="${v.data._new_rel_data.rel_type}"`),["son","daughter"].includes(v.data._new_rel_data.rel_type)&&b.push(`data-other-parent-id="${v.data._new_rel_data.other_parent_id}"`),`<div ${b.join(" ")}>${v.data._new_rel_data.label}</div>`}function s(v){return!e.mini_tree||v.data.to_add||v.data._new_rel_data||v.all_rels_displayed?"":`<div class="mini-tree">${ra()}</div>`}function c(v){return v.data.data[e.cardImageField]?h(v):f(v)}function u(v){return i(v)}function h(v){return n(v)}function p(v){return i(v)}function f(v){return r(v)}function l(v){let b=[];return v.data.data.gender==="M"?b.push("card-male"):v.data.data.gender==="F"?b.push("card-female"):b.push("card-genderless"),b.push(`card-depth-${v.is_ancestry?-v.depth:v.depth}`),v.data.main&&b.push("card-main"),v.data._new_rel_data&&b.push("card-new-rel"),v.data.to_add&&b.push("card-to-add"),v.data.unknown&&b.push("card-unknown"),b}function d(){let v='style="';if(e.card_dim.w||e.card_dim.h)v+=`width: ${e.card_dim.w}px; min-height: ${e.card_dim.h}px;`,e.card_dim.height_auto?v+="height: auto;":v+=`height: ${e.card_dim.h}px;`;else return"";return v+='"',v}function g(){let v='style="position: relative;';if(e.card_dim.img_w||e.card_dim.img_h||e.card_dim.img_x||e.card_dim.img_y)v+=`width: ${e.card_dim.img_w}px; height: ${e.card_dim.img_h}px;`,v+=`left: ${e.card_dim.img_x}px; top: ${e.card_dim.img_y}px;`;else return"";return v+='"',v}function m(v){return v.data._new_rel_data?`<div class="person-icon" ${g()}>${Wf()}</div>`:`<div class="person-icon" ${g()}>${e.defaultPersonIcon?e.defaultPersonIcon(v):ia()}</div>`}function _(v){return`<div class="f3-card-duplicate-tag">x${v.duplicate}</div>`}function y(v,b){E(v).on("mouseenter",D=>{E(v.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",N=>N.data.id===b.data.id)}),E(v).on("mouseleave",D=>{E(v.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",!1)})}}function ga(e,t){if(e.querySelector("defs#f3CardDef"))return;e.insertAdjacentHTML("afterbegin",`
      <defs id="f3CardDef">
        <linearGradient id="fadeGrad">
          <stop offset="0.9" stop-color="white" stop-opacity="0"/>
          <stop offset=".91" stop-color="white" stop-opacity=".5"/>
          <stop offset="1" stop-color="white" stop-opacity="1"/>
        </linearGradient>
        <mask id="fade" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fadeGrad)"/></mask>
        <clipPath id="card_clip"><path d="${n({w:t.w,h:t.h},5)}"></clipPath>
        <clipPath id="card_text_clip"><rect width="${t.w-10}" height="${t.h}"></rect></clipPath>
        <clipPath id="card_image_clip"><path d="M0,0 Q 0,0 0,0 H${t.img_w} V${t.img_h} H0 Q 0,${t.img_h} 0,${t.img_h} z"></clipPath>
        <clipPath id="card_image_clip_curved"><path d="${n({w:t.img_w,h:t.img_h},5,["rx","ry"])}"></clipPath>
      </defs>
    `);function n(i,r,o){let{w:a,h:s}=i,c=r,u=o||[],h=g=>u.includes(g),p=h("lx")?"M0,0":`M0,${c} Q 0,0 5,0`,f=h("rx")?`H${a}`:`H${a-c} Q ${a},0 ${a},5`,l=h("ry")?`V${s}`:`V${s-c} Q ${a},${s} ${a-c},${s}`,d=h("ly")?"H0":`H${c} Q 0,${s} 0,${s-c}`;return`${p} ${f} ${l} ${d} z`}}function kd(e,t){e.querySelector("defs#f3CardDef")&&e.querySelector("defs#f3CardDef").remove(),ga(e,t)}function Cd(e){return e=t(e),ga(e.svg,e.card_dim),function(n){let i=n.data.data.gender==="M"?"card-male":n.data.data.gender==="F"?"card-female":"card-genderless",r=e.card_dim,o=Ee("svg:g").attr("class",`card ${i}`).attr("transform",`translate(${[-r.w/2,-r.h/2]})`);o.append("g").attr("class","card-inner").attr("clip-path","url(#card_clip)"),this.innerHTML="",this.appendChild(o.node()),o.on("click",function(a){a.stopPropagation(),e.onCardClick.call(this,a,n)}),n.data._new_rel_data?(un(Lo({d:n,card_dim:r,is_new:n.data.to_add}).template,o.node(),!0),un(pd({d:n,card_dim:r,label:n.data._new_rel_data.label}).template,this.querySelector(".card-inner"),!0),E(this.querySelector(".card-inner")).append("g").attr("class","card-edit-icon").attr("fill","currentColor").attr("transform",`translate(-1,2)scale(${r.img_h/22})`).html(na())):(un(Lo({d:n,card_dim:r,is_new:n.data.to_add}).template,o.node(),!0),un(pa({d:n,card_dim:r,card_display:e.card_display}).template,this.querySelector(".card-inner"),!1),e.img&&zo(Oo.cardImage(n,e),this.querySelector(".card")),e.mini_tree&&zo(Oo.miniTree(n,e),this.querySelector(".card"),!0)),e.onCardUpdate&&e.onCardUpdate.call(this,n)};function t(n){let i={img:!0,mini_tree:!0,link_break:!1,card_dim:{w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5}};n||(n={});for(let r in i)typeof n[r]>"u"&&(n[r]=i[r]);return n}}function Sd(e,t,n){let i=t.find(h=>h.id===e),r={};return o(i.id,"self",0),a(r),n.show_in_law&&s(r,t),c(r),r;function o(h,p,f,l=void 0){if(!h||r[h])return;p&&(r[h]=p);let g=t.find(m=>m.id===h).rels;if(p==="self")g.parents.forEach(m=>o(m,"parent",f-1,h)),(g.spouses||[]).forEach(m=>o(m,"spouse",f)),(g.children||[]).forEach(m=>o(m,"child",f+1));else if(p==="parent")g.parents.forEach(m=>o(m,"grandparent",f-1,h)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"sibling",f+1)});else if(p!=="spouse")if(p==="child")(g.children||[]).forEach(m=>o(m,"grandchild",f+1));else if(p==="sibling")(g.children||[]).forEach(m=>o(m,"nephew",f+1));else if(p==="grandparent")l||console.error(`${p} should have prev_rel_id`),g.parents.forEach(m=>o(m,"great-grandparent",f-1,h)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"uncle",f+1)});else if(p.includes("grandchild"))(g.children||[]).forEach(m=>o(m,fn(p,f+1),f+1));else if(p.includes("great-grandparent"))l||console.error(`${p} should have prev_rel_id`),g.parents.forEach(m=>o(m,fn(p,f-1),f-1,h)),(g.children||[]).forEach(m=>{if(l&&l===m)return;let _=_a(f+1);_===0?o(m,"granduncle",f+1):_>0?o(m,fn("granduncle",f+1),f+1):console.error(`${p} should have great_count > -1`)});else if(p==="nephew")(g.children||[]).forEach(m=>o(m,"grandnephew",f+1));else if(p.includes("grandnephew"))(g.children||[]).forEach(m=>o(m,fn(p,f+1),f+1));else if(p==="uncle")(g.children||[]).forEach(m=>o(m,"1st Cousin",f+1));else if(p==="granduncle")(g.children||[]).forEach(m=>o(m,"1st Cousin 1x removed",f+1));else if(p.includes("great-granduncle")){let m=f+1,_=Math.abs(m);(g.children||[]).forEach(y=>o(y,`1st Cousin ${_}x removed`,m))}else p.slice(4).startsWith("Cousin")?(g.children||[]).forEach(m=>{let _=f+1,y=Math.abs(_),v=+p[0];_===0?o(m,`${hi(v+1)} Cousin`,_):_<0?o(m,`${hi(v+1)} Cousin ${y}x removed`,_):_>0&&o(m,`${hi(v)} Cousin ${y}x removed`,_)}):console.error(`${p} not found`)}function a(h){let p=[];Object.keys(h).forEach(f=>{let l=h[f];if(l.includes("child")||l==="spouse")return;let d=ma(i.id,f,t);if(!d)return console.error(`${t.find(g=>g.id===f).data} not found in main_ancestry`);d.is_half_kin&&p.push(f)}),p.forEach(f=>{h[f]=`Half ${h[f]}`})}function s(h,p){Object.keys(h).forEach(f=>{let l=h[f],d=p.find(g=>g.id===f);if(l==="spouse"){let g=[];d.rels.parents.forEach(m=>(u(m).rels.children||[]).forEach(_=>g.push(_))),g.forEach(m=>{h[m]||(h[m]="sibling-in-law")})}l==="sibling"&&(d.rels.spouses||[]).forEach(g=>{h[g]||(h[g]="sibling-in-law")}),l==="child"&&(d.rels.spouses||[]).forEach(g=>{h[g]||(h[g]="child-in-law")}),l==="uncle"&&(d.rels.spouses||[]).forEach(g=>{h[g]||(h[g]="uncle-in-law")}),l.includes("Cousin")&&(d.rels.spouses||[]).forEach(g=>{h[g]||(h[g]=`${l} in-law`)})})}function c(h){Object.keys(h).forEach(p=>{let f=h[p],d=t.find(g=>g.id===p).data.gender;if(f.includes("parent")){let m=d==="M"?"father":d==="F"?"mother":"parent";h[p]=h[p].replace("parent",m)}else if(f.includes("sibling")){let m=d==="M"?"brother":d==="F"?"sister":"sibling";h[p]=h[p].replace("sibling",m)}else if(f.includes("child")){let m=d==="M"?"son":d==="F"?"daughter":"child";h[p]=h[p].replace("child",m)}else if(f.includes("uncle")){let m=d==="M"?"uncle":d==="F"?"aunt":"aunt/uncle";h[p]=h[p].replace("uncle",m)}else if(f.includes("nephew")){let m=d==="M"?"nephew":d==="F"?"niece":"neice/nephew";h[p]=h[p].replace("nephew",m)}})}function u(h){return t.find(p=>p.id===h)}}function ma(e,t,n){let i=c(e),r,o,a;if(h(t),p(t),s(t),!r)return null;return{found:r,is_ancestor:o,is_half_kin:a};function s(l){if(r)return;if(l===e){o=!0,r=l,a=!1;return}let g=n.find(y=>y.id===l).rels,m=u(g),_=i.find(y=>y[0]&&m[0]&&y[0]===m[0]||y[1]&&m[1]&&y[1]===m[1]);if(_){r=m.filter((y,v)=>y===_[v]),a=f(m,_);return}g.parents.forEach(y=>s(y))}function c(l){let d=[];return g(l),d;function g(m){let y=n.find(v=>v.id===m).rels;d.push(u(y)),y.parents.forEach(v=>g(v))}}function u(l){return l.parents}function h(l){let d=n.find(m=>m.id===l);i.find(m=>m[0]===d.id||m[1]===d.id)&&(o=!0,r=l,a=!1)}function p(l){(n.find(g=>g.id===e).rels.spouses||[]).includes(l)&&(r=[e,l])}function f(l,d){return l.some((g,m)=>g!==d[m])||d.some((g,m)=>g!==l[m])}}function hi(e){let t=["st","nd","rd"];return t[e-1]?e+t[e-1]:e+"th"}function _a(e){return Math.abs(e)-2}function fn(e,t){let n=_a(t);return e.includes("great-")&&(e=e.split("great-")[1]),n===1?`great-${e}`:n>1?`${n}x-great-${e}`:(console.error(`${e} should have great_count > 1`),e)}function Ed(e,t,n,i){var r;let o,a=i[t].toLowerCase();if(a.includes("in-law")){o=t;let R=n.find(P=>P.id===o);a.includes("sister")||a.includes("brother")?t=e:t=(r=R.rels.spouses)===null||r===void 0?void 0:r.find(P=>i[P]&&!i[P].includes("in-law"))}let s=ma(e,t,n);if(!s)return console.error(`${t} not found in main_ancestry`);let c=s.is_ancestor?s.found:s.found[0],u=n.find(R=>R.id===c),h=ze(u,m),p=h.descendants().map(R=>R.data.id),f=_(e,p),l=_(t,p);g(h);let d=h.descendants().map(R=>{let P={id:R.data.id,data:JSON.parse(JSON.stringify(R.data.data)),kinship:i[R.data.id],rels:{parents:[],spouses:[],children:[]}};return R.children&&R.children.length>0&&(P.rels.children=R.children.map(q=>q.data.id)),P});return d.length>0&&!s.is_ancestor&&!s.is_half_kin&&y(d),o&&v(d),d;function g(R){R.children=(R.children||[]).filter(P=>!!(f.includes(P.data.id)||l.includes(P.data.id))),R.children.forEach(P=>g(P)),R.children.length===0&&delete R.children}function m(R){return[...R.rels.children||[]].map(q=>n.find(F=>F.id===q)).filter(q=>q)}function _(R,P){let q=[R];return F(R),q;function F(L){n.find(x=>x.id===L).rels.parents.forEach(x=>{P.includes(x)&&(q.push(x),F(x))})}}function y(R){let P=R[0];if(!s)return console.error(`${t} not found in main_ancestry`);let q=c===s.found[0]?s.found[1]:s.found[0];P.rels.spouses=[q];let F=n.find(H=>H.id===q),L={id:F.id,data:JSON.parse(JSON.stringify(F.data)),kinship:i[F.id],rels:{spouses:[P.id],children:P.rels.children,parents:[]}};R.push(L),(P.rels.children||[]).forEach(H=>{let G=n.find(A=>A.id===H),x=R.find(A=>A.id===H);x.rels.parents=[...G.rels.parents]})}function v(R){a.includes("sister")||a.includes("brother")?D(R):b(R)}function b(R){let P=R.find(H=>H.id===t),q=o;P.rels.spouses=[q];let F=n.find(H=>H.id===q),L={id:F.id,data:JSON.parse(JSON.stringify(F.data)),kinship:i[F.id],rels:{spouses:[P.id],children:[],parents:[]}};R.push(L)}function D(R){var P;let q=R.find(A=>A.id===t),F=N(o);R.push({id:o,data:JSON.parse(JSON.stringify(F.data)),kinship:i[o],rels:{spouses:[],children:[],parents:[]}});let L=[];F.rels.parents.forEach(A=>(N(A).rels.children||[]).forEach(w=>L.push(w)));let H=(P=N(t).rels.spouses)===null||P===void 0?void 0:P.find(A=>L.includes(A));q.rels.spouses=[H];let G=N(H),x={id:G.id,data:JSON.parse(JSON.stringify(G.data)),kinship:i[G.id],rels:{spouses:[q.id],children:[],parents:[]}};R.push(x),F.rels.parents.forEach(A=>{let w=N(A),k=w.data.gender==="M"?"Father-in-law":w.data.gender==="F"?"Mother-in-law":"Parent-in-law",C={id:w.id,data:JSON.parse(JSON.stringify(w.data)),kinship:k,rels:{spouses:[],children:[H,o],parents:[]}},S=F.rels.parents.find(T=>T!==T);S&&C.rels.parents.push(S),R.unshift(C)})}function N(R){return n.find(P=>P.id===R)}}function va(e,t,n){let i=e.id;n.forEach(a=>{a.rels.parents.includes(i)&&(a.rels.parents[a.rels.parents.indexOf(i)]=t),a.rels.spouses&&a.rels.spouses.includes(i)&&(a.rels.spouses=a.rels.spouses.filter(s=>s!==i),a.rels.spouses.includes(t)||a.rels.spouses.push(t)),a.rels.children&&a.rels.children.includes(i)&&(a.rels.children=a.rels.children.filter(s=>s!==i),a.rels.children.includes(t)||a.rels.children.push(t))});let r=n.find(a=>a.id===t),o=n.find(a=>a.id===i);if(!o)throw new Error("New rel not found");if(!r)throw new Error("Link rel not found");if((o.rels.children||[]).forEach(a=>{r.rels.children||(r.rels.children=[]),r.rels.children.includes(a)||r.rels.children.push(a)}),(o.rels.spouses||[]).forEach(a=>{r.rels.spouses||(r.rels.spouses=[]),r.rels.spouses.includes(a)||r.rels.spouses.push(a)}),r.rels.parents.length===0)r.rels.parents=[...o.rels.parents];else{let a=r.rels.parents.find(h=>{var p;return((p=n.find(f=>f.id===h))===null||p===void 0?void 0:p.data.gender)==="M"}),s=r.rels.parents.find(h=>{var p;return((p=n.find(f=>f.id===h))===null||p===void 0?void 0:p.data.gender)==="F"}),c=o.rels.parents.find(h=>{var p;return((p=n.find(f=>f.id===h))===null||p===void 0?void 0:p.data.gender)==="M"}),u=o.rels.parents.find(h=>{var p;return((p=n.find(f=>f.id===h))===null||p===void 0?void 0:p.data.gender)==="F"});c&&(a?(console.error("link rel already has father"),r.rels.parents[r.rels.parents.indexOf(a)]=c):r.rels.parents.push(c)),u&&(s?(console.error("link rel already has mother"),r.rels.parents[r.rels.parents.indexOf(s)]=u):r.rels.parents.push(u))}n.splice(n.findIndex(a=>a.id===i),1)}function Md(e,t){let n=e._new_rel_data?t.find(s=>s.id===e._new_rel_data.rel_id):null,i=o(e,t),r=a(e,t);if(e._new_rel_data&&["son","daughter"].includes(e._new_rel_data.rel_type)){if(!n)throw new Error("Rel datum not found");r.push(...a(n,t))}return t.filter(s=>s.id!==e.id&&s.id!==n?.id&&!s._new_rel_data&&!s.to_add&&!s.unknown).filter(s=>!i.includes(s.id)).filter(s=>!r.includes(s.id)).filter(s=>!(s.rels.spouses||[]).includes(e.id));function o(s,c){let u=[];return h(s),u;function h(p){p.rels.parents.forEach(f=>{if(f){u.push(f);let l=c.find(d=>d.id===f);if(!l)throw new Error("Parent not found");h(l)}})}}function a(s,c){let u=[];return h(s),u;function h(p){(p.rels.children?[...p.rels.children]:[]).forEach(l=>{u.push(l);let d=c.find(g=>g.id===l);if(!d)throw new Error("Child not found");h(d)})}}}function Td({datum:e,store:t,fields:n,postSubmitHandler:i,addRelative:r,removeRelative:o,deletePerson:a,onCancel:s,editFirst:c,link_existing_rel_config:u,onFormCreation:h,no_edit:p,onSubmit:f,onDelete:l,canEdit:d,canDelete:g}){let m=g?g(e):!0;(d?d(e):!0)||(p=!0,m=!1);let y,v={datum_id:e.id,fields:[],onSubmit:P,onCancel:s,onFormCreation:h,no_edit:p,gender_field:b()};if(e._new_rel_data)y=Object.assign(Object.assign({},v),{title:e._new_rel_data.label,new_rel:!0,editable:!0});else{if(!r)throw new Error("addRelative is required");if(!o)throw new Error("removeRelative is required");y=Object.assign(Object.assign({},v),{onDelete:F,addRelative:()=>r.activate(e),addRelativeCancel:()=>r.onCancel(),addRelativeActive:r.is_active,removeRelative:()=>o.activate(e),removeRelativeCancel:()=>o.onCancel(),removeRelativeActive:o.is_active,editable:!1,can_delete:m})}return(e._new_rel_data||e.to_add||e.unknown)&&u&&(y.linkExistingRelative=R(e,t.getData(),u)),p?y.editable=!1:c&&(y.editable=!0),n.forEach(L=>{L.type==="rel_reference"?D(L):L.type==="select"?N(L):y.fields.push({id:L.id,type:L.type,label:L.label,initial_value:e.data[L.id]})}),y;function b(){return{id:"gender",type:"switch",label:"Gender",initial_value:e.data.gender,disabled:!1,options:[{value:"M",label:"Male"},{value:"F",label:"Female"}]}}function D(L){L.getRelLabel||console.error("getRelLabel is not set"),L.rel_type==="spouse"&&(e.rels.spouses||[]).forEach(H=>{let G=t.getDatum(H);if(!G)throw new Error("Spouse not found");let x=`${L.id}__ref__${H}`,A={id:x,type:"rel_reference",label:L.label,rel_id:H,rel_label:L.getRelLabel(G),initial_value:e.data[x],rel_type:L.rel_type};y.fields.push(A)})}function N(L){if(!L.options&&!L.optionCreator)return console.error("optionCreator or options is not set for field",L);let H={id:L.id,type:L.type,label:L.label,initial_value:e.data[L.id],placeholder:L.placeholder,options:L.options||L.optionCreator(e)};y.fields.push(H)}function R(L,H,G){if(!G)throw new Error("link_existing_rel_config is required");return{title:G.title,select_placeholder:G.select_placeholder,options:Md(L,H).map(A=>({value:A.id,label:G.linkRelLabel(A)})).sort((A,w)=>typeof A.label=="string"&&typeof w.label=="string"?A.label.localeCompare(w.label):A.label<w.label?-1:1),onSelect:q}}function P(L){f?f(L,e,H,()=>i({})):(L.preventDefault(),H(),i({}));function H(){let G=new FormData(L.target);Jo(e,t.getData(),G)}}function q(L){let H=L.target.value;i({link_rel_id:H})}function F(){l?l(e,()=>a(),()=>i({delete:!0})):(a(),i({delete:!0}))}}function Ad(e,t){t.forEach(n=>{let i=n._new_rel_data;i&&i.rel_type==="spouse"&&(n.data.gender=n.data.gender==="M"?"F":"M")})}function Id(e){for(let t=e.length-1;t>=0;t--){let n=e[t];n._new_rel_data&&(e.forEach(i=>{i.rels.parents.includes(n.id)&&i.rels.parents.splice(i.rels.parents.indexOf(n.id),1),i.rels.children&&i.rels.children.includes(n.id)&&i.rels.children.splice(i.rels.children.indexOf(n.id),1),i.rels.spouses&&i.rels.spouses.includes(n.id)&&i.rels.spouses.splice(i.rels.spouses.indexOf(n.id),1)}),e.splice(t,1))}}function $d(e,t,n,i){let r={parent:!0,spouse:!0,child:!0};i&&(r=Object.assign(r,i(e))),e.rels.spouses||(e.rels.spouses=[]),e.rels.children||(e.rels.children=[]),r.parent&&o(),r.spouse&&(a(),s()),r.child&&c();function o(){let u=e.rels.parents,h=u.find(d=>{var g;return((g=t.find(m=>m.id===d))===null||g===void 0?void 0:g.data.gender)==="M"}),p=u.find(d=>{var g;return((g=t.find(m=>m.id===d))===null||g===void 0?void 0:g.data.gender)==="F"});if(u.length<2&&!h){let d=pe({data:{gender:"M"},rels:{children:[e.id]}});d._new_rel_data={rel_type:"father",label:n.father,rel_id:e.id},e.rels.parents.push(d.id),t.push(d)}if(u.length<2&&!p){let d=pe({data:{gender:"F"},rels:{children:[e.id]}});d._new_rel_data={rel_type:"mother",label:n.mother,rel_id:e.id},e.rels.parents.push(d.id),t.push(d)}let f=t.find(d=>d.id===e.rels.parents[0]),l=t.find(d=>d.id===e.rels.parents[1]);f.rels.spouses||(f.rels.spouses=[]),l.rels.spouses||(l.rels.spouses=[]),f.rels.spouses.includes(l.id)||f.rels.spouses.push(l.id),l.rels.spouses.includes(f.id)||l.rels.spouses.push(f.id),f.rels.children||(f.rels.children=[]),l.rels.children||(l.rels.children=[]),f.rels.children.includes(e.id)||f.rels.children.push(e.id),l.rels.children.includes(e.id)||l.rels.children.push(e.id)}function a(){if(e.rels.spouses||(e.rels.spouses=[]),e.rels.children){let u;e.rels.children.forEach(h=>{let p=t.find(f=>f.id===h);if(p.rels.parents.length===1){let l=t.find(d=>d.id===p.rels.parents[0]).data.gender==="M"?"F":"M";u||(u=pe({data:{gender:l},rels:{spouses:[e.id]}})),u._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},u.rels.children.push(p.id),e.rels.spouses.push(u.id),p.rels.parents.push(u.id),t.push(u)}})}}function s(){e.rels.spouses||(e.rels.spouses=[]);let u=e.data.gender==="M"?"F":"M",h=pe({data:{gender:u},rels:{spouses:[e.id]}});h._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},e.rels.spouses.push(h.id),t.push(h)}function c(){e.rels.children||(e.rels.children=[]),e.rels.spouses||(e.rels.spouses=[]),e.rels.spouses.forEach(u=>{let h=t.find(l=>l.id===u);h.rels.children||(h.rels.children=[]);let p=pe({data:{gender:"M"},rels:{parents:[e.id,h.id]}});p._new_rel_data={rel_type:"son",label:n.son,other_parent_id:h.id,rel_id:e.id},h.rels.children.push(p.id),e.rels.children.push(p.id),t.push(p);let f=pe({data:{gender:"F"},rels:{parents:[e.id,h.id]}});f._new_rel_data={rel_type:"daughter",label:n.daughter,other_parent_id:h.id,rel_id:e.id},h.rels.children.push(f.id),e.rels.children.push(f.id),t.push(f)})}return t}var Rd=(e,t,n)=>new mi(e,t,n),mi=class{constructor(t,n,i){return this.store=t,this.onActivate=n,this.cancelCallback=i,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this.addRelLabels=this.addRelLabelsDefault(),this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;this.datum=t;let i=this.datum.data.gender;$d(t,this.getStoreData(),this.addRelLabels,this.canAdd),n.updateTree({}),this.onChange=r,this.onCancel=()=>o(this);function r(a,s){a?._new_rel_data?s?.link_rel_id?va(a,s.link_rel_id,n.getData()):delete a._new_rel_data:a.id===t.id?a.data.gender!==i&&(i=a.data.gender,Ad(a,n.getData())):console.error("Something went wrong")}function o(a){a.is_active&&(a.is_active=!1,a.store.state.one_level_rels=!1,a.cleanUp(),a.cancelCallback(a.datum),a.datum=null,a.onChange=null,a.onCancel=null)}}setAddRelLabels(t){if(typeof t!="object"){console.error("add_rel_labels must be an object");return}for(let n in t){let i=n;this.addRelLabels[i]=t[i]}return this}setCanAdd(t){return this.canAdd=t,this}addRelLabelsDefault(){return{father:"Add Father",mother:"Add Mother",spouse:"Add Spouse",son:"Add Son",daughter:"Add Daughter"}}getStoreData(){return this.store.getData()}cleanUp(t){return t||(t=this.store.getData()),Id(t),t}},Dd=(e,t,n,i)=>new _i(e,t,n,i),_i=class{constructor(t,n,i,r){return this.store=t,this.onActivate=n,this.cancelCallback=i,this.modal=r,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;n.updateTree({}),this.datum=t,this.onChange=i.bind(this),this.onCancel=r.bind(this);function i(o,a){let s=f(o),c=t.rels;s==="parent"?u.call(this):s==="spouse"?h.call(this):s==="children"&&p.call(this);function u(){let l=o.data.id,d=n.getDatum(l);if(!d)throw new Error("Parent not found");if(!d.rels.children)throw new Error("Parent has no children");d.rels.children=d.rels.children.filter(g=>g!==t.id),c.parents=c.parents.filter(g=>g!==l),a()}function h(){let l=o.data;d()?g.call(this):m.call(this,!0);function d(){return(l.rels.children||[]).some(y=>{let v=n.getDatum(y);if(!v)throw new Error("Child not found");return!!v.rels.parents.includes(l.id)})}function g(){let _=t.data.gender==="M"?"f3-male-bg":t.data.gender==="F"?"f3-female-bg":null,y=l.data.gender==="M"?"f3-male-bg":l.data.gender==="F"?"f3-female-bg":null,v=Ee("div").html(`
            <p>You are removing a spouse relationship. Since there are shared children, please choose which parent should keep them in the family tree.</p>
            <div class="f3-modal-options">
              <button data-option="assign-to-current" class="f3-btn ${_}">Keep children with current person</button>
              <button data-option="assign-to-spouse" class="f3-btn ${y}">Keep children with spouse</button>
            </div>
          `);v.selectAll('[data-option="assign-to-current"]').on("click",()=>{m(!0),this.modal.close()}),v.selectAll('[data-option="assign-to-spouse"]').on("click",()=>{m(!1),this.modal.close()}),this.modal.activate(v.node())}function m(_){o.data.rels.spouses=o.data.rels.spouses.filter(b=>b!==t.id),c.spouses=c.spouses.filter(b=>b!==o.data.id);let y=_?t:o.data,v=_?o.data:t;(c.children||[]).forEach(b=>{let D=n.getDatum(b);if(!D)throw new Error("Child not found");D.rels.parents.includes(v.id)&&(D.rels.parents=D.rels.parents.filter(N=>N!==v.id))}),v.rels.children&&(v.rels.children=v.rels.children.filter(b=>!(y.rels.children||[]).includes(b))),a()}}function p(){if(!c.children)throw new Error("Children not found");c.children=c.children.filter(l=>l!==o.data.id),o.data.rels.parents=o.data.rels.parents.filter(l=>l!==t.id),a()}function f(l){if(l.is_ancestry){if(t.rels.parents.includes(l.data.id))return"parent"}else if(l.spouse){if(!t.rels.spouses)throw new Error("Spouses not found");if(t.rels.spouses.includes(l.data.id))return"spouse"}else{if(!t.rels.children)throw new Error("Children not found");if(t.rels.children.includes(l.data.id))return"children"}return null}}function r(){if(this.is_active){if(this.is_active=!1,this.store.state.one_level_rels=!1,!this.datum)throw new Error("Datum not found");this.cancelCallback(this.datum),this.datum=null,this.onChange=null,this.onCancel=null}}}};function Nd(e){return new vi(e)}var vi=class{constructor(t){this.cont=t,this.active=!1,this.onClose=null,this.modal_cont=E(this.cont).append("div").attr("class","f3-modal").node(),E(this.modal_cont).style("display","none"),this.create()}create(){let t=E(this.modal_cont);t.html(`
      <div class="f3-modal-content">
        <span class="f3-modal-close">&times;</span>
        <div class="f3-modal-content-inner"></div>
        <div class="f3-modal-content-bottom"></div>
      </div>
    `),t.select(".f3-modal-close").on("click",()=>{this.close()}),t.on("click",n=>{n.target==t.node()&&this.close()})}activate(t,{boolean:n,onAccept:i,onCancel:r}={}){this.reset();let o=E(this.modal_cont).select(".f3-modal-content-inner").node();if(typeof t=="string"?o.innerHTML=t:o.appendChild(t),n){if(!i)throw new Error("onAccept is required");if(!r)throw new Error("onCancel is required");E(this.modal_cont).select(".f3-modal-content-bottom").html(`
        <button class="f3-modal-accept f3-btn">Accept</button>
        <button class="f3-modal-cancel f3-btn">Cancel</button>
      `),E(this.modal_cont).select(".f3-modal-accept").on("click",()=>{i(),this.reset(),this.close()}),E(this.modal_cont).select(".f3-modal-cancel").on("click",()=>{this.close()}),this.onClose=r}this.open()}reset(){this.onClose=null,E(this.modal_cont).select(".f3-modal-content-inner").html(""),E(this.modal_cont).select(".f3-modal-content-bottom").html("")}open(){this.modal_cont.style.display="block",this.active=!0}close(){this.modal_cont.style.display="none",this.active=!1,this.onClose&&this.onClose()}},Pd=(e,t)=>new yi(e,t),yi=class{constructor(t,n){return this.cont=t,this.store=n,this.fields=[{type:"text",label:"first name",id:"first name"},{type:"text",label:"last name",id:"last name"},{type:"text",label:"birthday",id:"birthday"},{type:"text",label:"avatar",id:"avatar"}],this.is_fixed=!0,this.no_edit=!1,this.onChange=null,this.editFirst=!1,this.postSubmit=null,this.onFormCreation=null,this.createFormEdit=null,this.createFormNew=null,this.formCont=this.getFormContDefault(),this.modal=this.setupModal(),this.addRelativeInstance=this.setupAddRelative(),this.removeRelativeInstance=this.setupRemoveRelative(),this.history=this.createHistory(),this}open(t){t.rels||(t=t.data),this.addRelativeInstance.is_active?n(this):this.removeRelativeInstance.is_active?i(this,this.store.getTreeDatum(t.id)):this.cardEditForm(t);function n(r){t._new_rel_data?r.cardEditForm(t):(r.addRelativeInstance.onCancel(),r.cardEditForm(t),r.store.updateMainId(t.id),r.store.updateTree({}))}function i(r,o){if(!o)throw new Error("Tree datum not found");if(!r.removeRelativeInstance.datum)throw new Error("Remove relative datum not found");if(!r.removeRelativeInstance.onCancel)throw new Error("Remove relative onCancel not found");if(!r.removeRelativeInstance.onChange)throw new Error("Remove relative onChange not found");if(t.id===r.removeRelativeInstance.datum.id)r.removeRelativeInstance.onCancel(),r.cardEditForm(t);else{let a=function(){r.removeRelativeInstance.onCancel(),r.updateHistory(),r.store.updateTree({})};r.removeRelativeInstance.onChange(o,a.bind(r))}}}setupAddRelative(){return Rd(this.store,()=>t(this),i=>n(this,i));function t(i){i.removeRelativeInstance.is_active&&i.removeRelativeInstance.onCancel()}function n(i,r){i.store.updateMainId(r.id),i.store.updateTree({}),i.openFormWithId(r.id)}}setupRemoveRelative(){return Dd(this.store,t.bind(this),n.bind(this),this.modal);function t(){this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),i(this.cont,!0)}function n(r){i(this.cont,!1),this.store.updateMainId(r.id),this.store.updateTree({}),this.openFormWithId(r.id)}function i(r,o){E(r).select("#f3Canvas").classed("f3-remove-relative-active",o)}}createHistory(){let t=da(this.store,this._getStoreDataCopy.bind(this),r.bind(this)),n=this.cont.querySelector(".f3-nav-cont");if(!n)throw new Error("Nav cont not found");let i=ha(n,t);return t.changed(),i.updateButtons(),Object.assign(Object.assign({},t),{controls:i});function r(){var o;console.log("historyUpdateTree"),this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),this.removeRelativeInstance.is_active&&this.removeRelativeInstance.onCancel(),this.store.updateTree({initial:!1}),this.history.controls.updateButtons(),this.openFormWithId((o=this.store.getMainDatum())===null||o===void 0?void 0:o.id),this.onChange&&this.onChange()}}openWithoutRelCancel(t){this.cardEditForm(t)}getFormContDefault(){let t=E(this.cont).select("div.f3-form-cont").node();return t||(t=E(this.cont).append("div").classed("f3-form-cont",!0).node()),{el:t,populate(n){t.innerHTML="",t.appendChild(n)},open(){E(t).classed("opened",!0)},close(){E(t).classed("opened",!1).html("")}}}setFormCont(t){return this.formCont=t,this}cardEditForm(t){let n={},i=t?._new_rel_data;i?n.onCancel=()=>this.addRelativeInstance.onCancel():(n.addRelative=this.addRelativeInstance,n.removeRelative=this.removeRelativeInstance,n.deletePerson=()=>{Ei(t,this.store.getData()),this.openFormWithId(this.store.getLastAvailableMainDatum().id),this.store.updateTree({})});let r=Td(Object.assign({store:this.store,datum:t,postSubmitHandler:s=>a(this,s),fields:this.fields,onCancel:()=>{},editFirst:this.editFirst,no_edit:this.no_edit,link_existing_rel_config:this.link_existing_rel_config,onFormCreation:this.onFormCreation,onSubmit:this.onSubmit,onDelete:this.onDelete,canEdit:this.canEdit,canDelete:this.canDelete},n)),o=i?(this.createFormNew||ca)(r,this.closeForm.bind(this)):(this.createFormEdit||ua)(r,this.closeForm.bind(this));this.formCont.populate(o),this.openForm();function a(s,c){if(s.addRelativeInstance.is_active){s.addRelativeInstance.onChange(t,c),s.postSubmit&&s.postSubmit(t,s.store.getData());let u=s.addRelativeInstance.datum;if(!u)throw new Error("Active datum not found");s.store.updateMainId(u.id),s.openWithoutRelCancel(u)}else(t.to_add||t.unknown)&&c?.link_rel_id?(va(t,c.link_rel_id,s.store.getData()),s.store.updateMainId(c.link_rel_id),s.openFormWithId(c.link_rel_id)):c?.delete||(s.postSubmit&&s.postSubmit(t,s.store.getData()),s.openFormWithId(t.id));s.is_fixed||s.closeForm(),s.store.updateTree({}),s.updateHistory()}}openForm(){this.formCont.open()}closeForm(){this.formCont.close(),this.store.updateTree({})}fixed(){return this.is_fixed=!0,this.formCont.el&&E(this.formCont.el).style("position","relative"),this}absolute(){return this.is_fixed=!1,this.formCont.el&&E(this.formCont.el).style("position","absolute"),this}setCardClickOpen(t){return t.setOnCardClick((n,i)=>{this.isAddingRelative()?this.open(i.data):this.isRemovingRelative()?this.open(i.data):(this.open(i.data),t.onCardClickDefault(n,i))}),this}openFormWithId(t){if(t){let n=this.store.getDatum(t);if(!n)throw new Error("Datum not found");this.openWithoutRelCancel(n)}else{let n=this.store.getMainDatum();if(!n)throw new Error("Main datum not found");this.openWithoutRelCancel(n)}}setNoEdit(){return this.no_edit=!0,this}setEdit(){return this.no_edit=!1,this}setFields(t){let n=[];if(!Array.isArray(t))return console.error("fields must be an array"),this;for(let i of t)typeof i=="string"?n.push({type:"text",label:i,id:i}):typeof i=="object"?i.id?n.push(i):console.error("fields must be an array of objects with id property"):console.error("fields must be an array of strings or objects");return this.fields=n,this}setOnChange(t){return this.onChange=t,this}setCanEdit(t){return this.canEdit=t,this}setCanDelete(t){return this.canDelete=t,this}setCanAdd(t){return this.addRelativeInstance.setCanAdd(t),this}addRelative(t){return t||(t=this.store.getMainDatum()),this.addRelativeInstance.activate(t),this}setupModal(){return Nd(this.cont)}setEditFirst(t){return this.editFirst=t,this}isAddingRelative(){return this.addRelativeInstance.is_active}isRemovingRelative(){return this.removeRelativeInstance.is_active}setAddRelLabels(t){return this.addRelativeInstance.setAddRelLabels(t),this}setLinkExistingRelConfig(t){return this.link_existing_rel_config=t,this}setOnFormCreation(t){return this.onFormCreation=t,this}setCreateFormEdit(t){return this.createFormEdit=t,this}setCreateFormNew(t){return this.createFormNew=t,this}_getStoreDataCopy(){let t=JSON.parse(JSON.stringify(this.store.getData()));return this.addRelativeInstance.is_active&&(t=this.addRelativeInstance.cleanUp(t)),t=ta(t),t}getStoreDataCopy(){return this.exportData()}exportData(){let t=this._getStoreDataCopy();return t=_f(t,this.store.state.legacy_format),t}getDataJson(){return JSON.stringify(this.exportData(),null,2)}updateHistory(){this.history&&(this.history.changed(),this.history.controls.updateButtons()),this.onChange&&this.onChange()}setPostSubmit(t){return this.postSubmit=t,this}setOnSubmit(t){return this.onSubmit=t,this}setOnDelete(t){return this.onDelete=t,this}destroy(){return this.history.controls.destroy(),this.history=null,this.formCont.el&&E(this.formCont.el).remove(),this.addRelativeInstance.onCancel&&this.addRelativeInstance.onCancel(),this.store.updateTree({}),this}};function Ld(e,t,n){let i=[];t.data.forEach(f=>{f.coparent&&f.data.data.gender==="F"&&i.push({nodes:[f,f.coparent],id:`${f.data.id}--${f.coparent.data.id}`}),f.spouses&&f.spouses.forEach(l=>i.push({nodes:[l,f],id:`${l.data.id}--${f.data.id}`}))});let r=E(e).select(".links_view").selectAll("g.link-text").data(i,f=>f.id),o=r.exit(),a=r.enter().append("g").attr("class","link-text"),s=a.merge(r),c=(f,l)=>f.spouse&&f.data.data.gender==="F"?f.x-n.node_separation/2:l.spouse&&l.data.data.gender==="M"?l.x+n.node_separation/2:Math.min(f.x,l.x)+n.node_separation/2;o.each(p),a.each(u),s.each(h);function u(f){let[l,d]=f.nodes,g=E(this);g.attr("transform",`translate(${c(l,d)}, ${l.y-3})`).style("opacity",0),g.append("text").style("font-size","12px").style("fill","#fff").style("text-anchor","middle")}function h(f){let[l,d]=f.nodes,g=E(this),m=n.initial?Je(t,l,n.transition_time):0;g.select("text").text(n.linkSpouseText(l,d)),g.transition("text").duration(n.transition_time).delay(m).attr("transform",`translate(${c(l,d)}, ${l.y-3})`),g.transition("text-op").duration(100).delay(m+n.transition_time).style("opacity",1)}function p(f){let l=E(this);l.transition("text").duration(100).style("opacity",0).on("end",()=>l.remove())}}function Od(e,t,n={}){return new xi(e,t,n)}var xi=class{constructor(t,n,i={}){this.cont=t,this.options=[],this.onSelect=n,this.config=i,this.autocomplete_cont=E(this.cont).append("div").attr("class","f3-autocomplete-cont").node(),this.create()}create(){var t;let n=this;E(this.autocomplete_cont).html(`
      <div class="f3-autocomplete">
        <div class="f3-autocomplete-input-cont">
          <input type="text" placeholder="${((t=this.config)===null||t===void 0?void 0:t.placeholder)||"Search"}">
          <span class="f3-autocomplete-toggle">${nd()}</span>
        </div>
        <div class="f3-autocomplete-items" tabindex="0"></div>
      </div>
    `);let i=E(this.autocomplete_cont).select(".f3-autocomplete"),r=i.select("input"),o=i.select(".f3-autocomplete-items");i.on("focusout",()=>{setTimeout(()=>{i.node().contains(document.activeElement)||s()},200)}),r.on("focus",()=>{u(),a()}).on("input",a).on("keydown",h),o.on("wheel",p=>p.stopPropagation()),i.select(".f3-autocomplete-toggle").on("click",p=>{p.stopPropagation();let f=i.classed("active");i.classed("active",!f),f?s():(r.node().focus(),a())});function a(){i.classed("active",!0);let p=r.property("value"),f=n.options.filter(g=>g.label.toLowerCase().includes(p.toLowerCase()));f.forEach(l),f.sort(d),c(f);function l(g){let m=g.label.toLowerCase().indexOf(p.toLowerCase());m!==-1?g.label_html=_():g.label_html=g.label;function _(){return g.label.substring(0,m)+"<strong>"+g.label.substring(m,m+p.length)+"</strong>"+g.label.substring(m+p.length)}}function d(g,m){return g.label<m.label?-1:g.label>m.label?1:0}}function s(){i.classed("active",!1),c([])}function c(p){o.selectAll("div.f3-autocomplete-item").data(p,l=>l?.value).join("div").attr("class","f3-autocomplete-item").on("click",(l,d)=>{n.onSelect(d.value)}).html(l=>l.optionHtml?l.optionHtml(l):f(l));function f(l){return`<div class="${l.class?l.class:""}">${l.label_html}</div>`}}function u(){n.options=n.getOptions()}function h(p){let f=o.selectAll("div.f3-autocomplete-item").nodes(),l=f.findIndex(g=>E(g).classed("f3-selected"));if(p.key==="ArrowDown"){p.preventDefault();let g=l<f.length-1?l+1:0;d(f,g)}else if(p.key==="ArrowUp"){p.preventDefault();let g=l>0?l-1:f.length-1;d(f,g)}else if(p.key==="Enter"&&l!==-1){p.preventDefault();let g=E(f[l]).datum();g&&n.onSelect(g.value)}function d(g,m){g.forEach(_=>E(_).classed("f3-selected",!1)),g[m]&&(E(g[m]).classed("f3-selected",!0),g[m].scrollIntoView({block:"nearest"}))}}}setOptionsGetter(t){return this.getOptions=t,this}setOptionsGetterPerson(t,n){return this.getOptions=()=>{let o=[];return t().forEach(s=>{s.to_add||s.unknown||s._new_rel_data||o.find(c=>c.value===s.id)||o.push({label:n(s),value:s.id,optionHtml:i(s)})}),o},this;function i(o){let a=!Si(o,t());return s=>`
        <div>
          <span style="float: left; width: 10px; height: 10px; margin-right: 10px;" class="f3-${r(o)}-color">${ia()}</span>
          <span>${s.label_html}</span>
          ${a?`<span style="float: right; width: 10px; height: 10px; margin-left: 5px;" title="This profile is not connected to the main profile">${id()}</span>`:""}
        </div>
      `}function r(o){return o.data.gender==="M"?"male":o.data.gender==="F"?"female":"genderless"}}destroy(){this.autocomplete_cont.remove()}};function ya(e){let t=[];return Array.isArray(e)?e.forEach(n=>{typeof n=="function"?t.push(n):typeof n=="string"?t.push(i=>i.data[n]):Array.isArray(n)&&t.push(i=>n.map(r=>i.data[r]).join(" "))}):typeof e=="function"?t.push(e):typeof e=="string"&&t.push(n=>n.data[e]),t}function zd(e,t,n,i){let r=n.is_ancestry,o=t.data(),a=[],s=[];if(r){let p=[],f=n,l=0;for(;f!==i&&l<100;){l++;let g=o.find(m=>m.spouse===!0&&(m.source===f||m.target===f));if(g){let m=o.filter(y=>Array.isArray(y.target)&&y.target.includes(g.source)&&y.target.includes(g.target)),_=h(m,i);if(!_)break;p.push(g),p.push(_),f=_.source}else{let m=o.filter(y=>Array.isArray(y.target)&&y.target.includes(f)),_=h(m,i);if(!_)break;p.push(_),f=_.source}}t.each(function(g){p.includes(g)&&a.push({link:g,node:this})});let d=u(n,p);e.each(function(g){d.includes(g)&&s.push({card:g,node:this})})}else if(n.spouse&&n.spouse.data===i.data){t.each(function(f){f.target===n&&a.push({link:f,node:this})});let p=[i,n];e.each(function(f){p.includes(f)&&s.push({card:f,node:this})})}else if(n.sibling){t.each(function(f){if(!Array.isArray(n.parents))throw new Error("datum.parents is not an array");f.source===n&&a.push({link:f,node:this}),f.source===i&&Array.isArray(f.target)&&f.target.length===2&&a.push({link:f,node:this}),n.parents.includes(f.source)&&!Array.isArray(f.target)&&n.parents.includes(f.target)&&a.push({link:f,node:this})});let p=[i,n,...n.parents||[]];e.each(function(f){p.includes(f)&&s.push({card:f,node:this})})}else{let p=[],f=n,l=0;for(;f!==i&&l<100;){l++;let g=o.find(m=>m.target===f&&Array.isArray(m.source));if(g){let m=o.find(_=>_.spouse===!0&&c([_.source,_.target],g.source));p.push(g),p.push(m),m?f=m.source:f=g.source[0]}else{let m=o.find(_=>_.target===f&&!Array.isArray(_.source));if(!m)break;p.push(m),f=m.source}}t.each(function(g){p.includes(g)&&a.push({link:g,node:this})});let d=u(i,p);e.each(function(g){d.includes(g)&&s.push({card:g,node:this})})}return{cards_node_to_main:s,links_node_to_main:a};function c(p,f){return p.every(l=>f.some(d=>l===d))}function u(p,f){let l=f.filter(m=>m).reduce((m,_)=>(Array.isArray(_.target)?m.push(..._.target):m.push(_.target),Array.isArray(_.source)?m.push(..._.source):m.push(_.source),m),[]),d=[i,n];return g(p),d;function g(m){m.data.rels.children&&m.data.rels.children.forEach(_=>{let y=l.find(v=>v.data.id===_);y&&(d.push(y),g(y))})}}function h(p,f){return p.length===0?null:p.length===1?p[0]:p.find(l=>l.source===f)}}function Fo(e,t){return new Fd(e,t)}var Fd=class{constructor(t,n){return this.cont=t,this.svg=this.cont.querySelector("svg.main_svg"),this.store=n,this.card_display=[i=>`${i.data["first name"]} ${i.data["last name"]}`],this.cardImageField="avatar",this.onCardClick=this.onCardClickDefault,this.style="default",this.mini_tree=!1,this.card_dim={},this}getCard(){return wd({store:this.store,card_display:this.card_display,cardImageField:this.cardImageField,defaultPersonIcon:this.defaultPersonIcon,onCardClick:this.onCardClick,style:this.style,mini_tree:this.mini_tree,onCardUpdate:this.onCardUpdate,card_dim:this.card_dim,empty_card_label:this.store.state.single_parent_empty_card_label||"",unknown_card_label:this.store.state.unknown_card_label||"",cardInnerHtmlCreator:this.cardInnerHtmlCreator,duplicate_branch_toggle:this.store.state.duplicate_branch_toggle,onCardMouseenter:this.onCardMouseenter?this.onCardMouseenter.bind(this):void 0,onCardMouseleave:this.onCardMouseleave?this.onCardMouseleave.bind(this):void 0})}setCardDisplay(t){return this.card_display=ya(t),this}setCardImageField(t){return this.cardImageField=t,this}setDefaultPersonIcon(t){return this.defaultPersonIcon=t,this}setOnCardClick(t){return this.onCardClick=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setStyle(t){return this.style=t,this}setMiniTree(t){return this.mini_tree=t,this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let i=t[n];if(typeof i!="number"&&typeof i!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=i}return this}resetCardDim(){return this.card_dim={},this}setCardInnerHtmlCreator(t){return this.cardInnerHtmlCreator=t,this}setOnHoverPathToMain(){return this.onCardMouseenter=this.onEnterPathToMain.bind(this),this.onCardMouseleave=this.onLeavePathToMain.bind(this),this}unsetOnHoverPathToMain(){return this.onCardMouseenter=void 0,this.onCardMouseleave=void 0,this}onEnterPathToMain(t,n){this.to_transition=n.data.id;let i=this.store.getTreeMainDatum(),r=E(this.cont).select("div.cards_view").selectAll(".card_cont"),o=E(this.cont).select("svg.main_svg .links_view").selectAll(".link"),{cards_node_to_main:a,links_node_to_main:s}=zd(r,o,n,i);return a.forEach(c=>{let u=Math.abs(n.depth-c.card.depth)*200;E(c.node.querySelector("div.card-inner")).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&E(c.node.querySelector("div.card-inner")).classed("f3-path-to-main",!0))}),s.forEach(c=>{let u=Math.abs(n.depth-c.link.depth)*200;E(c.node).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&E(c.node).classed("f3-path-to-main",!0))}),this}onLeavePathToMain(t,n){return this.to_transition=!1,E(this.cont).select("div.cards_view").selectAll("div.card-inner").classed("f3-path-to-main",!1),E(this.cont).select("svg.main_svg .links_view").selectAll(".link").classed("f3-path-to-main",!1),this}};function Ho(e,t){return new Hd(e,t)}var Hd=class{constructor(t,n){return this.cont=t,this.store=n,this.svg=this.cont.querySelector("svg.main_svg"),this.card_dim={w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5},this.card_display=[],this.mini_tree=!0,this.link_break=!1,this.onCardClick=this.onCardClickDefault.bind(this),this}getCard(){return Cd({store:this.store,svg:this.svg,card_dim:this.card_dim,card_display:this.card_display,mini_tree:this.mini_tree,link_break:this.link_break,onCardClick:this.onCardClick,onCardUpdate:this.onCardUpdate})}setCardDisplay(t){return this.card_display=ya(t),this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let i=t[n];if(typeof i!="number"&&typeof i!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=i}return kd(this.svg,this.card_dim),this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setMiniTree(t){return this.mini_tree=t,this}setLinkBreak(t){return this.link_break=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setOnCardClick(t){return this.onCardClick=t,this}};function pn(e,t){return new bi(e,t)}var bi=class{constructor(t,n){this.getCard=null,this.transition_time=2e3,this.linkSpouseText=null,this.personSearch=null,this.is_card_html=!1,this.beforeUpdate=null,this.afterUpdate=null,this.cont=Bd(t);let{svg:i}=wi(this.cont);this.svg=i,qd(this.cont);let r=n&&n.length>0?n[0].id:"";return this.store=this.createStore(n,r),this.setOnUpdate(),this.editTreeInstance=null,this}createStore(t,n){return xf({data:t,main_id:n,node_separation:250,level_separation:150,single_parent_empty_card:!0,is_horizontal:!1})}setOnUpdate(){this.store.setOnUpdate(t=>{this.beforeUpdate&&this.beforeUpdate(t),t=Object.assign({transition_time:this.store.state.transition_time},t||{}),this.is_card_html&&(t=Object.assign({},t||{},{cardHtml:!0})),Df(this.store.getTree(),this.svg,this.getCard(),t||{}),this.linkSpouseText&&Ld(this.svg,this.store.getTree(),Object.assign({},t||{},{linkSpouseText:this.linkSpouseText,node_separation:this.store.state.node_separation})),this.afterUpdate&&this.afterUpdate(t)})}updateTree(t={initial:!1}){return this.store.updateTree(t),this}updateData(t){return this.store.updateData(t),this}setCardYSpacing(t){return typeof t!="number"?(console.error("card_y_spacing must be a number"),this):(this.store.state.level_separation=t,this)}setCardXSpacing(t){return typeof t!="number"?(console.error("card_x_spacing must be a number"),this):(this.store.state.node_separation=t,this)}setOrientationVertical(){return this.store.state.is_horizontal=!1,this}setOrientationHorizontal(){return this.store.state.is_horizontal=!0,this}setShowSiblingsOfMain(t){return this.store.state.show_siblings_of_main=t,this}setModifyTreeHierarchy(t){return this.store.state.modifyTreeHierarchy=t,this}setPrivateCardsConfig(t){return this.store.state.private_cards_config=t,this}setLinkSpouseText(t){return this.linkSpouseText=t,this}setSingleParentEmptyCard(t,{label:n="Unknown"}={}){return this.store.state.single_parent_empty_card=t,this.store.state.single_parent_empty_card_label=n,this.editTreeInstance&&this.editTreeInstance.addRelativeInstance.is_active&&this.editTreeInstance.addRelativeInstance.onCancel(),hn(this.store.getData()||[]),this}setCard(t){if(t===Fo)return this.setCardHtml();if(t===Ho)return this.setCardSvg();throw new Error("Card must be an instance of cardHtml or cardSvg")}setCardHtml(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!0,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="block";let n=Fo(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setCardSvg(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!1,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="none";let n=Ho(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setTransitionTime(t){return this.store.state.transition_time=t,this}setSortChildrenFunction(t){return this.store.state.sortChildrenFunction=t,this}setSortSpousesFunction(t){return this.store.state.sortSpousesFunction=t,this}setAncestryDepth(t){return this.store.state.ancestry_depth=t,this}setProgenyDepth(t){return this.store.state.progeny_depth=t,this}getMaxDepth(t){return uf(t,this.store.getData())}calculateKinships(t,n={}){return Sd(t,this.store.getData(),n)}getKinshipsDataStash(t,n){return Ed(t,n,this.store.getData(),this.calculateKinships(t))}setDuplicateBranchToggle(t){return this.store.state.duplicate_branch_toggle=t,this}editTree(){return this.editTreeInstance=Pd(this.cont,this.store)}updateMain(t){let n;return t.id?n=t.id:n=t.data.id,this.store.updateMainId(n),this.store.updateTree({}),this}updateMainId(t){return this.store.updateMainId(t),this}getMainDatum(){return this.store.getMainDatum()}setBeforeUpdate(t){return this.beforeUpdate=t,this}setAfterUpdate(t){return this.afterUpdate=t,this}setPersonDropdown(t,{cont:n=this.cont.querySelector(".f3-nav-cont"),onSelect:i,placeholder:r="Search"}={}){i||(i=o.bind(this)),this.personSearch=Od(n,i,{placeholder:r}),this.personSearch.setOptionsGetterPerson(this.store.getData,t);function o(a){let s=this.store.getDatum(a);if(!s)throw new Error("Datum not found");this.editTreeInstance&&this.editTreeInstance.open(s),this.updateMainId(a),this.updateTree({initial:!1})}return this}unSetPersonSearch(){return this.personSearch.destroy(),this.personSearch=null,this}};function Bd(e){if(typeof e=="string"&&(e=document.querySelector(e)),!e)throw new Error("cont not found");return e}function qd(e){E(e).append("div").attr("class","f3-nav-cont")}var qp=Object.assign({},Mf,{setupHtmlSvg:Af,setupReactiveTreeData:If,getUniqueId:$f});var xa=`.f3 {
  --female-color: rgb(196, 138, 146);
  --male-color: rgb(120, 159, 172);
  --genderless-color: lightgray;
  --background-color: rgb(33, 33, 33);
  --text-color: #fff;

  font-family: 'Roboto', sans-serif;
}

.f3 * {
  box-sizing: border-box;
}

.f3 .cursor-pointer {
  cursor: pointer;
}
.f3 svg.main_svg {
  width: 100%;
  height: 100%;
}
.f3 svg.main_svg text {
  fill: currentColor;
}
.f3 rect.card-female, .f3 .card-female .card-body-rect, .f3 .card-female .text-overflow-mask {
  fill: var(--female-color);
}
.f3 rect.card-male, .f3 .card-male .card-body-rect, .f3 .card-male .text-overflow-mask {
  fill: var(--male-color);
}
.f3 .card-genderless .card-body-rect, .f3 .card-genderless .text-overflow-mask {
  fill: var(--genderless-color);
}
.f3 .card_add .card-body-rect {
  fill: #3b5560;
  stroke-width: 4px;
  stroke: #fff;
  cursor: pointer;
}
.f3 g.card_add text {
  fill: #fff;
}
.f3 .card-main-outline {
  stroke: currentColor;
  stroke-width: 3px;
}
.f3 .card_family_tree rect {
  transition: 0.3s;
}
.f3 .card_family_tree:hover rect {
  transform: scale(1.1);
}
.f3 .card_add_relative {
  cursor: pointer;
  color: #fff;
  transition: 0.3s;
}
.f3 .card_add_relative circle {
  fill: rgba(0, 0, 0, 0);
}
.f3 .card_add_relative:hover {
  color: black;
}
.f3 .card_edit.pencil_icon {
  color: #fff;
  transition: 0.3s;
}
.f3 .card_edit.pencil_icon:hover {
  color: black;
}
.f3 .card_break_link, .f3 .link_upper, .f3 .link_lower, .f3 .link_particles {
  transform-origin: 50% 50%;
  transition: 1s;
}
.f3 .card_break_link {
  color: #fff;
}
.f3 .card_break_link.closed .link_upper {
  transform: translate(-140.5px, 655.6px);
}
.f3 .card_break_link.closed .link_upper g {
  transform: rotate(-58deg);
}
.f3 .card_break_link.closed .link_particles {
  transform: scale(0);
}
.f3 .input-field input {
  height: 2.5rem !important;
}
.f3 .input-field > label:not(.label-icon).active {
  -webkit-transform: translateY(-8px) scale(0.8);
  transform: translateY(-8px) scale(0.8);
}
.f3.f3-cont {
  width:100%;
  height:900px;
  max-height:70vh;
  background-color: var(--background-color);
  color: var(--text-color);
}
.f3 {
  position: relative;
  display: flex;
}




/* form-info */
.f3-form input[type="text"],
.f3-form textarea,
.f3-form select {
  width: 100%;
  padding: 8px 12px;
  margin: 8px 0;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
  font-size: 14px;
  background: var(--background-color);
  color: currentColor;
}

.f3-form input[type="text"]:focus,
.f3-form textarea:focus,
.f3-form select:focus {
  box-shadow: 0 0 5px rgba(76, 175, 80, 0.2);
}

.f3-form button {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  margin: 10px 0;
  transition: background-color 0.3s ease-in-out, border-color 0.3s ease-in-out, color 0.3s ease-in-out;
}

.f3-form button[type="submit"] {
  background-color: #4CAF50;
  color: white;
}

.f3-cancel-btn {
  background-color: #ccc;
}

.f3-form .f3-delete-btn {
  background-color: transparent;
  border: 1px solid #f44336;
  color: #f44336;
  width: 100%;
  padding: 5px 10px;
}

.f3-delete-btn:hover {
  background-color: #da190b;
  border-color: #da190b;
  color: #fff;
}

.f3-delete-btn:disabled {
  opacity: 0.5;
  background-color: transparent;
  color: #f44336;
  cursor: not-allowed;
}

.f3-form .f3-remove-relative-btn {
  background-color: transparent;
  border: 1px solid currentColor;
  color: currentColor;
  width: 100%;
  padding: 5px 10px;
}

.f3-remove-relative-btn:hover, .f3-remove-relative-btn.active {
  background-color: var(--text-color);
  border-color: var(--text-color);
  color: var(--background-color);
}

.f3-radio-group {
  margin: 15px 0;
}

.f3-radio-group label {
  margin-right: 15px;
  cursor: pointer;
}

.f3-radio-group input[type="radio"] {
  margin-right: 5px;
}

.f3-info-field-label, .f3-form-field label {
  font-weight: bold;
  font-size: 12px;
  display: block;
  opacity: 0.8;
}

.f3-info-field-value {
  font-weight: normal;
  display: block;
  border: none;
  outline: none;
  border-bottom: 1px solid rgba(255,255,255,0.2);
  padding-bottom: 1px;
  margin-bottom: 10px;
  min-height: 18px;
}

.f3-form-buttons {
  text-align: right;
}

.f3-form-title {
  text-align: center;
}

.f3-form.non-editable .f3-form-buttons,
.f3-form.non-editable .f3-delete-btn,
.f3-form.non-editable .f3-remove-relative-btn,
.f3-form.non-editable .f3-link-existing-relative {
  display: none;
}

.f3-close-btn {
  cursor: pointer;
  position: absolute;
  left: 10px;
  top: 8px;
  font-size: 30px;
  color: var(--text-color);
}

.f3-edit-btn {
  position: relative;
  top: -1px;
  width: 24px;
  height: 24px;
  cursor: pointer;
  display: inline-block;
}

.f3-add-relative-btn {
  cursor: pointer;
  width: 27px;
  height: 27px;
  margin-right: 5px;
  display: inline-block;
}

/* card-html */

.f3 div.card {
  cursor: pointer;
  color: var(--text-color);
  position: relative;
  line-height: 1.2;
}

.f3 div.card-image-circle {
  border-radius: 50%;
  padding: 5px;
  width: 90px;
  height: 90px;
}

.f3 div.card-image-circle div.card-label {
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translate(-50%, 50%);
  max-width: 150%;
  min-height: 22px;
  text-align: center;
  background-color: rgba(0, 0, 0, 0.5);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border-radius: 3px;
  padding: 0 5px;
}

.f3 div.card-image-circle img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.f3 div.card-image-circle svg {
  width: 100%;
  height: 100%;
  padding: 5px;
  border-radius: 50%;
  object-fit: cover;
}

.f3 div.card-image-circle img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.f3 div.card-rect {
  padding: 5px;
  border-radius: 3px;
  width: 120px;
  min-height: 70px;
  overflow: hidden;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
}


.f3 div.card-image-rect {
  width: 200px;
  min-height: 70px;
  display: flex;
  align-items: center;
  border-radius: 5px;
}

.f3 div.card-image-rect .person-icon {
  height: 70px;
  width: 70px;
  object-fit: cover;
  flex: 0 0 auto;
  padding: 5px;
  margin-right: 10px;
}

.f3 div.card-image-rect img {
  height: 70px;
  width: 70px;
  object-fit: cover;
  flex: 0 0 auto;
  padding: 5px;
  margin-right: 10px;
  border-radius: 8px;
}

.f3 div.card-image-rect svg {
  object-fit: cover;
  width: 100%;
  height: 100%;
  padding: 5px;
  border-radius: 7px;
}

.f3 div.card-image-rect div.card-label {
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.f3 div.mini-tree {
  text-align: right;
  position: absolute;
  top: -15px;
  right: -2px;
  z-index: -1;
}
.f3 div.mini-tree svg {
  width: 55px;
}

.f3 .f3-card-duplicate-tag {
  position: absolute;
  top: 2px;
  right: 2px;
  color: rgb(255, 251, 220);
  background-color: rgba(255, 251, 220, 0);
  border-radius: 50%;
  padding: 2px;
  transition: color 0.2s ease-in-out, background-color 0.2s ease-in-out;
}

.f3 .f3-card-duplicate-hover div.card-inner {
  transform: translate(0, -2px);
  outline: 4px solid rgb(255, 251, 220);
}

.f3 .f3-card-duplicate-hover .f3-card-duplicate-tag {
  background-color: rgba(255, 251, 220, .8);
  color: #000;
}

.f3 .f3-remove-relative-active .card {
  background-color: var(--background-color);
}

.f3 .f3-remove-relative-active .card-inner {
  transition: border 0.2s ease-in-out, opacity 0.2s ease-in-out, transform 0.2s ease-in-out;
  opacity: .75;
}

.f3 .f3-remove-relative-active .card:hover .card-inner {
  opacity: .25;
}

.f3 .f3-remove-relative-active .card-male.card-depth--1:hover .card-inner {
  transform: translate(-8px, -8px);
}

.f3 .f3-remove-relative-active .card.card-female.card-depth--1:hover .card-inner {
  transform: translate(8px, -8px);
}

.f3 .f3-remove-relative-active .card.card-female.card-depth-0:hover .card-inner {
  transform: translate(8px, 0);
}

.f3 .f3-remove-relative-active .card.card-male.card-depth-0:hover .card-inner {
  transform: translate(-8px, 0);
}

.f3 .f3-remove-relative-active .card.card-depth-1:hover .card-inner {
  transform: translate(0, 8px);
}

.f3 .f3-remove-relative-active .card.card-main .card-inner {
  transform: translate(0, 0)!important;
  opacity: 1!important;
}



.f3 div.card > div {
  transition: transform 0.2s ease-in-out;
  box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.8);
}

.f3 .card-inner {
  outline: 0px solid rgba(255, 255, 255, 1);
  transition: outline 0.5s ease-in-out;
}

.f3 div.card-female .card-inner, .f3 div.card-female .person-icon svg {
  background-color: var(--female-color);
}
.f3 div.card-male .card-inner, .f3 div.card-male .person-icon svg {
  background-color: var(--male-color);
}
.f3 div.card-genderless .card-inner, .f3 div.card-genderless .person-icon svg {
  background-color: var(--genderless-color);
}

.f3 div.card-new-rel .card-inner, .f3 div.card-new-rel .person-icon svg {
  background-color: var(--background-color);
}

.f3 div.card-to-add .card-inner {
  background-color: var(--background-color);
  border: 1px solid;
}

.f3 div.card-to-add .card-inner .card-label {
  margin: 0 auto;
}

.f3 div.card-to-add .person-icon {
  display: none;
}

.f3 div.card-new-rel .card-inner {
  border-width: 1px;
  border-style: dashed;
  outline: 0px !important;
}
.f3 div.card-new-rel.card-female .card-inner, .f3 div.card-to-add.card-female .card-inner {
  border-color: var(--female-color);
  color: var(--female-color);
}
.f3 div.card-new-rel.card-male .card-inner, .f3 div.card-to-add.card-male .card-inner {
  color: var(--male-color);
  border-color: var(--male-color);
}

.f3 div.card-unknown .card-inner {
  background-color: var(--background-color);
  border: 1px solid;
}

.f3 div.card-unknown .card-inner .card-label {
  margin: 0 auto;
}

.f3 div.card-unknown .person-icon {
  display: none;
}

.f3 div.card-new-rel .card-inner {
  border-width: 1px;
  border-style: dashed;
  outline: 0px !important;
}
.f3 div.card-new-rel.card-female .card-inner, .f3 div.card-unknown.card-female .card-inner {
  border-color: var(--female-color);
  color: var(--female-color);
}
.f3 div.card-new-rel.card-male .card-inner, .f3 div.card-unknown.card-male .card-inner {
  color: var(--male-color);
  border-color: var(--male-color);
}

.f3 div.card:hover > div {
  transform: translate(0, -2px);
}
.f3 div.card-main .card-inner, .f3 div.card:hover .card-inner {
  box-shadow: 0 0 20px 0 rgba(0, 0, 0, 0.8);
}

.f3 div.card-main .card-inner {
  outline: 4px solid rgba(220, 220, 220, 1);
}

.f3 div.card-inner.f3-path-to-main {
  outline: 4px solid rgba(255, 255, 255, 1);
}

.f3 .link {
  transition: stroke-width 0.2s ease-in-out;
}

.f3 .link.f3-path-to-main {
  stroke-width: 4px;
}





.f3-form-cont {
  position: relative;
  z-index: 6;
  right: 0;
  top: 0;
  width: 0;
  height: 100%;
  background-color: var(--background-color);
  overflow: auto;
  flex: 0 0 auto;
  box-shadow: 0 0 10px 0 rgba(0, 0, 0, 0.5);
}

.f3-form-cont.opened {
  width: 350px;
}

.f3-form {
  padding: 20px;
}

.f3-form hr {
  border-style: solid; 
  border-width: thin 0 0 0;
  opacity: 0.15;
}

.f3-nav-cont {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  display: flex;
}

.f3-history-controls {
  padding: 8px 5px 7px 9px;
  display: inline-block;
  position: relative;
  z-index: 2;
}

.f3-back-button, .f3-forward-button {
  width: 30px;
  height: 30px;
  transition: opacity 0.3s ease;
  cursor: pointer;
  display: inline-block;
  background-color: transparent;
  border: none;
  margin-right: 10px;
  color: currentColor;
}

.f3-history-controls svg {
  height: 100%;
}

.f3-back-button.disabled, .f3-forward-button.disabled {
  opacity: 0.5;
}

.f3-modal {
  display: none;
  position: absolute;
  z-index: 10;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: rgb(0,0,0);
  background-color: rgba(0,0,0,0.4);
}

.f3-modal-content {
  position: relative;
  background-color: var(--background-color);
  margin: 15% auto;
  padding: 20px;
  border: 1px solid #888;
  border-radius: 5px;
  width: 500px;
  max-width: 90%;
}

.f3-modal-close {
  color: #aaa;
  position: absolute;
  right: 10px;
  top: 7px;
  font-size: 28px;
  font-weight: bold;
}

.f3-modal-close:hover,
.f3-modal-close:focus {
  color: black;
  text-decoration: none;
  cursor: pointer;
} 

.f3-popup {
  position: fixed;
  box-shadow: 0 0 10px 0 rgba(0, 0, 0, 0.8);
}

.f3-popup-content {
  position: relative;
  background-color: var(--background-color);
  border: 1px solid #888;
  border-radius: 5px;
  overflow: hidden;
  width: 100%;
  height: 100%;
}

.f3-popup-nav {
  height: 20px;
}

.f3-popup-content-inner {
  width: 100%;
  height: 100%;
}

.f3-popup-close {
  color: #aaa;
  position: absolute;
  z-index: 4;
  right: 6px;
  top: 1px;
  font-size: 28px;
  font-weight: bold;
  line-height: 1;
}

.f3-popup-close:hover,
.f3-popup-close:focus {
  color: black;
  text-decoration: none;
  cursor: pointer;
} 



.f3-btn {
  position: relative;
  cursor: pointer;
  padding: 5px 10px;

  overflow: hidden;

  border-width: 0;
  outline: none;
  border-radius: 3px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, .6);
  
  background-color: var(--text-color);
  color: var(--background-color);
  
  transition: background-color .3s;
  font-size: 14px;
}

.f3-btn:hover, .f3-btn:focus {
  background-color: var(--background-color);
  color: var(--text-color);
}

.f3-female-bg {
  background-color: var(--female-color);
}

.f3-male-bg {
  background-color: var(--male-color);
}

.f3-genderless-bg {
  background-color: var(--genderless-color);
}

.f3-female-color {
  color: var(--female-color);
}

.f3-male-color {
  color: var(--male-color);
}

.f3-genderless-color {
  color: var(--genderless-color);
}

.f3-autocomplete-cont {
  position: relative;
  display: inline-block;
  z-index: 2;
  font-size: 14px;
  width: 200px;
}

.f3-autocomplete input {
  border: 1px solid rgba(255, 255, 255, 0.2);
  background-color: var(--background-color);
  color: var(--text-color);
  padding: 10px;
  width: 100%;
}
.f3-autocomplete input:focus {
  outline: none;
}

.f3-autocomplete-toggle {
  position: absolute;
  right: 10px;
  top: 10px;
  cursor: pointer;
  color: var(--text-color);
  transition: color 0.3s ease-in-out;
  width: 20px;
}

.f3-autocomplete-items {
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-top: none;
  overflow-y: auto;
  max-height: 0;
  background-color: var(--background-color);
  transition: max-height 0.3s ease-in-out;
}

.f3-autocomplete.active .f3-autocomplete-items {
  max-height: 300px;
}

.f3-autocomplete-item > div {
  padding: 10px;
  cursor: pointer;
  background-color: var(--background-color);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  transition: background-color 0.3s ease-in-out, color 0.3s ease-in-out;
}
.f3-autocomplete-item > div:hover, .f3-autocomplete-item.f3-selected > div {
  background-color: var(--text-color);
  color: var(--background-color);
}

.f3-autocomplete-active {
  background-color: DodgerBlue !important;
  color: #ffffff;
}

.f3-kinship-info {
  padding: 10px 20px;
}

.f3-kinship-info .f3-info-field {
  color:#b3b01e
}

.f3-kinship-info-icon {
  cursor:pointer;
  display:inline-block;
  width:18px;
  height:18px;
  color:#04a4f4;
  position:relative;
  top:4px;
  left:2px;
}

.f3-kinship-info .f3 {
  width:100%;
  height: 100%;
  position:relative;
  background-color:rgb(33,33,33);
  color:#fff;
}

.f3 .f3-kinship-info .card-kinship-self {
  min-height: 0px;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: var(--background-color) !important;
  border: solid 3px;
  color: #437fae;
  font-weight: bold;
}

.f3 .f3-kinship-info .card-kinship-self.f3-real-label {
  width: 150px;
  height: 50px;
  border-radius: 50px;
}

.f3 .f3-kinship-info .card-kinship-rel {
  min-height: 0px;
  width: 150px;
  height: 50px;
  border-radius: 50px;
  background-color: #1d3456 !important;
  font-weight: bold;
}

.f3 .f3-kinship-info .card-kinship-default {
  min-height: 0px;
  width: 150px;
  height: 50px;
  border-radius: 50px;
  background-color: var(--background-color) !important;
  border: solid 1px;
}

.f3-kinship-labels-toggle {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 10;
  font-size: 12px;
}

.f3-kinship-labels-toggle label {
  cursor: pointer;
  color: #fff;
  font-weight: bold;
  text-align: center;
  padding: 2px 5px;
}

.f3-kinship-labels-toggle input[type="checkbox"] {
  cursor: pointer;
  margin-left: 5px;
  margin-right: 5px;
  margin-top: 5px;
  margin-bottom: 5px;
}`;var ba={en:{layoutSection:"Tree layout",cardsSection:"Cards & details",orientation:"Orientation",vertical:"Vertical",horizontal:"Horizontal",cardStyle:"Card style",styleSvg:"Vector",styleCircleRect:"Card + avatar",styleCircle:"Avatar",styleRect:"Compact",ancestryDepth:"Ancestor generations",progenyDepth:"Descendant generations",showSiblings:"Show siblings of root",duplicateToggle:"Duplicate branch toggles",showDates:"Show birth/death years",showAvatars:"Show portraits",showMarriageYears:"Show marriage years",showMiniTree:"Show mini-tree icons",zoomOut:"Zoom out",fitBtn:"Fit",zoomIn:"Zoom in",centerBtn:"Center on root",setRoot:"Show chart for this person",dismissNotice:"Dismiss",noRoot:"Select a person to display the family chart.",empty:"No family members to display.",partialNotice:"Showing a bounded neighborhood from a remote data source.",unknownName:"N.N.",marriagePrefix:"m. ",exportTitle:"Donatso Family Chart"},pl:{layoutSection:"Uk\u0142ad drzewa",cardsSection:"Karty i szczeg\xF3\u0142y",orientation:"Orientacja",vertical:"Pionowo",horizontal:"Poziomo",cardStyle:"Styl kart",styleSvg:"Wektorowe",styleCircleRect:"Karta + zdj\u0119cie",styleCircle:"Zdj\u0119cie",styleRect:"Kompaktowe",ancestryDepth:"Pokolenia przodk\xF3w",progenyDepth:"Pokolenia potomk\xF3w",showSiblings:"Poka\u017C rodze\u0144stwo korzenia",duplicateToggle:"Prze\u0142\u0105czniki duplikat\xF3w",showDates:"Poka\u017C lata \u017Cycia",showAvatars:"Poka\u017C portrety",showMarriageYears:"Poka\u017C lata \u015Blub\xF3w",showMiniTree:"Poka\u017C ikony poddrzewa",zoomOut:"Pomniejsz",fitBtn:"Dopasuj",zoomIn:"Powi\u0119ksz",centerBtn:"Wy\u015Brodkuj na osobie g\u0142\xF3wnej",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",dismissNotice:"Zamknij",noRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 drzewo rodzinne.",empty:"Brak os\xF3b do wy\u015Bwietlenia.",partialNotice:"Wy\u015Bwietlanie ograniczonego otoczenia ze zdalnego \u017Ar\xF3d\u0142a danych.",unknownName:"N.N.",marriagePrefix:"\u015Bl. ",exportTitle:"Drzewo rodzinne Donatso"}};function ne(e){return e.toLowerCase().startsWith("pl")?ba.pl:ba.en}function xt(e,t){return e<t?`${e}|${t}`:`${t}|${e}`}function gn(e,t="en"){let n=e.name.full?.trim();if(n)return n;let i=e.name.given?.trim()??"",r=e.name.surname?.trim()??"",o=[i,r].filter(Boolean).join(" ").trim();return o||ne(t).unknownName}function Ud(e,t,n){let i=new Set,r=[t];for(;r.length>0;){let o=r.pop();if(o===e)return!0;if(i.has(o))continue;i.add(o);let a=n.get(o);if(a)for(let s of a)i.has(s)||r.push(s)}return!1}function mn(e,t={}){let n=t.locale??"en",i=ne(n),r=t.showDates??!0,o=t.showAvatars??!0,a=t.avatarsByPersonId,s=qi(e),c=new Map,u=new Map,h=new Map,p=new Map,f=(d,g)=>{let m=d.get(g);return m||(m=new Set,d.set(g,m)),m};for(let d of e.individuals)f(c,d.id),f(u,d.id),f(h,d.id);for(let d of e.families){let g=d.husb&&s.peopleById.has(d.husb)?d.husb:void 0,m=d.wife&&s.peopleById.has(d.wife)?d.wife:void 0;if(g&&m&&g!==m&&(f(u,g).add(m),f(u,m).add(g),d.marriage?.date)){let y=Mt(d.marriage.date,{locale:n});y&&p.set(xt(g,m),Fe(`${i.marriagePrefix}${y}`))}let _=[g,m].filter(y=>!!y);for(let y of d.children){if(!s.peopleById.has(y))continue;let v=f(c,y);for(let b of _)b!==y&&(v.has(b)||v.size>=2||Ud(y,b,c)||(v.add(b),f(h,b).add(y)))}}return{data:e.individuals.map(d=>{let g=gn(d,n),m=r?Bi(d.birth,d.death,{locale:n}):"",_=o?a?.get(d.id):void 0,y=_&&_.startsWith("blob:")?_:void 0,v=d.sex==="M"||d.sex==="F"?d.sex:"U";return{id:d.id,data:{gender:v,fullName:g,lifespan:m,birthPlace:d.birth?.place?.trim()??"",occupation:d.occupations?.[0]?.trim()??"",...y?{avatar:y}:{}},rels:{parents:[...c.get(d.id)??[]],spouses:[...u.get(d.id)??[]],children:[...h.get(d.id)??[]]}}}),marriageLabels:p}}var _n={orientation:"vertical",cardStyle:"svg",ancestryDepth:4,progenyDepth:3,showSiblings:!0,duplicateToggle:!0,showDates:!0,showAvatars:!0,showMarriageYears:!0,showMiniTree:!0};function Ti(e){let t=ne(e);return{sections:[{id:"layout",title:t.layoutSection,fields:[{key:"orientation",type:"select",label:t.orientation,options:[{value:"vertical",label:t.vertical},{value:"horizontal",label:t.horizontal}],default:"vertical"},{key:"cardStyle",type:"select",label:t.cardStyle,options:[{value:"svg",label:t.styleSvg},{value:"imageCircleRect",label:t.styleCircleRect},{value:"imageCircle",label:t.styleCircle},{value:"rect",label:t.styleRect}],default:"svg"},{key:"ancestryDepth",type:"number",label:t.ancestryDepth,min:1,max:8,step:1,default:4},{key:"progenyDepth",type:"number",label:t.progenyDepth,min:1,max:8,step:1,default:3},{key:"showSiblings",type:"boolean",label:t.showSiblings,default:!0},{key:"duplicateToggle",type:"boolean",label:t.duplicateToggle,default:!0}]},{id:"cards",title:t.cardsSection,fields:[{key:"showDates",type:"boolean",label:t.showDates,default:!0},{key:"showAvatars",type:"boolean",label:t.showAvatars,default:!0},{key:"showMarriageYears",type:"boolean",label:t.showMarriageYears,default:!0},{key:"showMiniTree",type:"boolean",label:t.showMiniTree,default:!0}]}]}}function vn(e){return e.orientation==="horizontal"?"horizontal":"vertical"}function wa(e){let t=String(e.cardStyle??"svg");return t==="imageCircleRect"||t==="imageCircle"||t==="rect"?t:"svg"}function Qe(e,t,n){let i=Number(e[t]??n);return Number.isFinite(i)?Math.max(1,Math.min(8,Math.round(i))):n}var bt=450;function yn(e,t){let{style:n,settings:i,marriageLabels:r,interactive:o,onCardClick:a,isSelectedNonRoot:s}=t,c=vn(i);c==="horizontal"?(e.setOrientationHorizontal(),e.setCardXSpacing(n==="svg"?295:260),e.setCardYSpacing(n==="svg"?125:155)):(e.setOrientationVertical(),e.setCardXSpacing(n==="svg"?295:260),e.setCardYSpacing(n==="svg"?145:170)),e.setAncestryDepth(Qe(i,"ancestryDepth",4)),e.setProgenyDepth(Qe(i,"progenyDepth",3)),e.setShowSiblingsOfMain(!!i.showSiblings),e.setDuplicateBranchToggle(!!i.duplicateToggle),e.setSingleParentEmptyCard(!1),e.setTransitionTime(o?bt:0),typeof e.setBeforeUpdate=="function"&&e.setBeforeUpdate(()=>{let f=e.store?.getTree?.();if(f?.data)for(let l of f.data){let d=l;Number.isFinite(d.x)||(d.x=0),Number.isFinite(d.y)||(d.y=0),Number.isFinite(d.psx)||(d.psx=d.x),Number.isFinite(d.psy)||(d.psy=d.y)}}),i.showMarriageYears&&c==="vertical"?e.setLinkSpouseText((f,l)=>r.get(xt(f.data.id,l.data.id))??""):e.setLinkSpouseText(null);let u=!!i.showDates,h=!!i.showMiniTree,p=(f,l)=>{let d=f.querySelector(".card");if(!d)return;let g=l.data.data,m=g.fullName||l.data.id,_=g.lifespan?`${m} (${g.lifespan})`:m;d.setAttribute("data-id",l.data.id),d.setAttribute("tabindex","0"),d.setAttribute("role","button"),d.setAttribute("aria-label",_),d.classList.toggle("oaks-selected",!!s?.(l.data.id))};if(n==="svg"){let f=e.setCardSvg();f.setCardDim({w:248,h:74,text_x:74,text_y:19,img_w:60,img_h:60,img_x:7,img_y:7}),f.setMiniTree(h);let l=[d=>Fe(d.data.fullName||d.id)];u&&l.push(d=>Fe(d.data.lifespan||"")),l.push(d=>Fe(d.data.birthPlace||d.data.occupation||"")),f.setCardDisplay(l),o&&(a&&f.setOnCardClick(a),f.setOnCardUpdate(function(d){p(this,d)}))}else{let f=e.setCardHtml();f.setStyle(n),f.setMiniTree(h),f.setCardImageField("avatar");let l=[d=>nt(d.data.fullName||d.id)];u&&l.push(d=>nt(d.data.lifespan||"")),f.setCardDisplay(l),o&&(a&&f.setOnCardClick(a),f.setOnHoverPathToMain(),f.setOnCardUpdate(function(d){p(this,d)}))}}var Zd=/^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,Gd=/^(?:rgb|rgba|hsl|hsla)\(\s*[0-9.%\s,/+-]+\)$/i,Yd=/^[a-zA-Z]{1,32}$/,ka={white:[255,255,255],snow:[255,250,250],ivory:[255,255,240],ghostwhite:[248,248,255],whitesmoke:[245,245,245],beige:[245,245,220],lightgray:[211,211,211],lightgrey:[211,211,211],silver:[192,192,192],gray:[128,128,128],grey:[128,128,128],dimgray:[105,105,105],dimgrey:[105,105,105],darkslategray:[47,79,79],darkslategrey:[47,79,79],navy:[0,0,128],midnightblue:[25,25,112],black:[0,0,0]};function Ii(e,t){let n=e?.trim();return n&&(Zd.test(n)||Gd.test(n)||Yd.test(n))?n:t}function Ai(e){let t=Math.max(0,Math.min(255,e))/255;return t<=.03928?t/12.92:((t+.055)/1.055)**2.4}function Xd(e){let t=e.trim().toLowerCase();if(t==="transparent")return null;if(t in ka)return ka[t];if(t.startsWith("#")){let r=t.slice(1);if(r.length===3||r.length===4){let o=Number.parseInt(r[0]+r[0],16),a=Number.parseInt(r[1]+r[1],16),s=Number.parseInt(r[2]+r[2],16);return r.length===4&&Number.parseInt(r[3]+r[3],16)===0?null:[o,a,s]}if(r.length===6||r.length===8){let o=Number.parseInt(r.slice(0,2),16),a=Number.parseInt(r.slice(2,4),16),s=Number.parseInt(r.slice(4,6),16);return r.length===8&&Number.parseInt(r.slice(6,8),16)===0?null:[o,a,s]}return null}let n=t.match(/^rgba?\(\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/);if(n){let r=u=>u.endsWith("%")?Number.parseFloat(u)/100*255:Number.parseFloat(u),o=n[4];if(o!==void 0){let u=o.endsWith("%")?Number.parseFloat(o)/100:Number.parseFloat(o);if(Number.isFinite(u)&&u===0)return null}let a=r(n[1]),s=r(n[2]),c=r(n[3]);if(Number.isFinite(a)&&Number.isFinite(s)&&Number.isFinite(c))return[a,s,c]}let i=t.match(/^hsla?\(\s*([0-9.+-]+)\s*[,\s]\s*([0-9.]+)%\s*[,\s]\s*([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/);if(i){let r=Number.parseFloat(i[3])/100;if(Number.isFinite(r)){let o=Math.round(Math.max(0,Math.min(1,r))*255);return[o,o,o]}}return null}function Wd(e,t){let n=Xd(e);return n?.2126*Ai(n[0])+.7152*Ai(n[1])+.0722*Ai(n[2])<.179:t}function jd(e,t){let n=e==="dark",r=Ii(t,n?"#0f172a":"#f8fafc"),o=t!==void 0?Wd(r,n):n;return`
    svg { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; background: ${r}; color: #ffffff; }
    text { fill: #ffffff; font-size: 13px; }
    g.link-text text { fill: ${o?"#f1f5f9":"#0f172a"} !important; font-size: 11px !important; font-weight: 500; }
    path.link { fill: none; stroke: ${o?"#64748b":"#94a3b8"}; stroke-width: 2px; }
    rect.card-male, .card-male .card-body-rect, .card-male .text-overflow-mask { fill: ${o?"#4a7c9b":"#3b6e8c"}; }
    rect.card-female, .card-female .card-body-rect, .card-female .text-overflow-mask { fill: ${o?"#b46474":"#a85b6d"}; }
    rect.card-genderless, .card-genderless .card-body-rect, .card-genderless .text-overflow-mask { fill: ${o?"#475569":"#64748b"}; }
    .card-outline { fill: none; }
    .card-main-outline { stroke: ${o?"#f8fafc":"#0f172a"}; stroke-width: 3px; }
  `}async function Kd(e){let t=()=>new Promise(n=>{requestAnimationFrame(()=>n())});for(let n=0;n<20;n++){await t();let i=e.querySelectorAll("g.card_cont");if(i.length===0)continue;let r=!0;for(let o of i){let a=o.getAttribute("transform")??"";if(o.style.opacity!=="1"||a.includes("undefined")){r=!1;break}}if(r){await t();return}}}async function Jd(e,t,n){if(!e.currentRootId||e.loadedData.individuals.length===0)throw new Error("Nothing to export");let i=n??e.currentTheme,r=null,o=null;e.mountedCardStyle==="svg"&&(r=e.chartContainer.querySelector("svg.main_svg"));try{if(!r){o=document.createElement("div"),o.className="fc-root fc-chart f3",o.dataset.theme=i,o.style.position="fixed",o.style.left="-99999px",o.style.top="0",o.style.width="1200px",o.style.height="800px",document.body.appendChild(o);let v=mn(e.loadedData,{locale:e.currentLocale,showDates:!!e.currentSettings.showDates,showAvatars:!!e.currentSettings.showAvatars,avatarsByPersonId:e.avatarsByPersonId}),b=pn(o,v.data);yn(b,{style:"svg",settings:e.currentSettings,marriageLabels:v.marriageLabels,interactive:!1});let D=e.loadedData.individuals.some(N=>N.id===e.currentRootId);b.updateMainId(D?e.currentRootId:e.loadedData.individuals[0].id),b.updateTree({initial:!0,tree_position:"fit",transition_time:0}),r=o.querySelector("svg.main_svg"),r&&await Kd(r)}if(!r)throw new Error("SVG canvas is not available");let a=r.querySelector("g.view"),s=a?a.getBBox():{x:0,y:0,width:900,height:600},c=s.width>0&&s.height>0?s:{x:0,y:0,width:900,height:600},u=40,h=Math.floor(c.x-u),p=Math.floor(c.y-u),f=Math.max(200,Math.ceil(c.width+u*2)),l=Math.max(150,Math.ceil(c.height+u*2)),d=r.cloneNode(!0);d.removeAttribute("style");let g=d.querySelector("g.view");g&&(g.removeAttribute("style"),g.removeAttribute("transform"),g.querySelectorAll("g.card_cont, path.link, g.link-text").forEach(v=>{v.style.opacity="1"})),d.setAttribute("viewBox",`${h} ${p} ${f} ${l}`),d.setAttribute("width",String(f)),d.setAttribute("height",String(l));let _=Ii(t,i==="dark"?"#0f172a":"#f8fafc"),y=document.createElementNS("http://www.w3.org/2000/svg","rect");return y.setAttribute("x",String(h)),y.setAttribute("y",String(p)),y.setAttribute("width",String(f)),y.setAttribute("height",String(l)),y.setAttribute("fill",_),d.insertBefore(y,d.firstChild),{svg:d,cleanup:()=>{o?.remove()}}}catch(a){throw o?.remove(),a}}async function Ca(e,t,n){let i=t==="print-html"?"light":e.currentTheme,r=t==="print-html"?"#ffffff":i==="dark"?"#0f172a":"#f8fafc",o=Ii(n?.backgroundColor,r),{svg:a,cleanup:s}=await Jd(e,o,i),c=jd(i,o);try{if(t==="svg")return{mimeType:"image/svg+xml",data:await It(a,{inlineBlobImages:!0,css:c}),filename:"donatso-family-chart.svg"};if(t==="png")return{mimeType:"image/png",data:await Ui(a,{scale:n?.scale??2,backgroundColor:o,inlineBlobImages:!0,css:c}),filename:"donatso-family-chart.png"};if(t==="print-html"){let u=await It(a,{inlineBlobImages:!0,css:c});return{mimeType:"text/html",data:`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${nt(n?.title??ne(e.currentLocale).exportTitle)}</title>
<style>
  @page { margin: 12mm; size: landscape; }
  html, body { margin: 0; padding: 0; background: ${o}; }
  svg { width: 100%; height: auto; max-height: 100vh; display: block; }
</style>
</head>
<body>${u}</body>
</html>`,filename:"donatso-family-chart.html"}}throw new Error(`Unsupported export format: ${t}`)}finally{s()}}var Sa=`:root {
  --fc-bg: var(--oaks-canvas, #f8fafc);
  --fc-fg: var(--oaks-text, #0f172a);
  --fc-link: #94a3b8;
  --fc-male: #3b6e8c;
  --fc-female: #a85b6d;
  --fc-unknown: #64748b;
  --fc-card-text: #ffffff;
  --fc-main-outline: #0f172a;
  --fc-path-outline: #334155;
  --fc-selected-outline: var(--oaks-accent, #2563eb);
  --fc-duplicate-outline: var(--oaks-warn-border, #d97706);
}

[data-theme='dark'] {
  --fc-link: #64748b;
  --fc-male: #4a7c9b;
  --fc-female: #b46474;
  --fc-unknown: #475569;
  --fc-main-outline: #f8fafc;
  --fc-path-outline: #e2e8f0;
  --fc-duplicate-outline: #fbbf24;
}

html,
body,
#app {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--fc-bg);
  color: var(--fc-fg);
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    sans-serif;
}

.fc-root {
  position: relative;
  width: 100%;
  height: 100%;
  background: var(--fc-bg);
  color: var(--fc-fg);
}

.fc-chart.f3 {
  width: 100%;
  height: 100%;
  max-height: none;
  font-family:
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    sans-serif;
  --background-color: var(--fc-bg);
  --text-color: var(--fc-card-text);
  --male-color: var(--fc-male);
  --female-color: var(--fc-female);
  --genderless-color: var(--fc-unknown);
  background-color: var(--fc-bg);
  color: var(--fc-card-text);
}

[hidden] {
  display: none !important;
}

.fc-chart.f3 #f3Canvas {
  cursor: grab;
}

.fc-chart.f3 #f3Canvas:active {
  cursor: grabbing;
}

.fc-chart.f3 .card {
  cursor: pointer;
}

.fc-chart.f3 .card:focus-visible {
  outline: 2px solid var(--oaks-accent);
  outline-offset: 2px;
}

.fc-chart.f3 svg.main_svg {
  width: 100%;
  height: 100%;
  display: block;
}

.fc-chart.f3 svg.main_svg path.link {
  stroke: var(--fc-link);
  stroke-width: 2px;
}

.fc-chart.f3 svg.main_svg .card-text text {
  font-size: 13px;
}

.fc-chart.f3 svg.main_svg g.link-text text {
  fill: var(--fc-fg) !important;
  font-size: 11px !important;
  font-weight: 500;
}

.fc-chart.f3 svg.main_svg .card-outline {
  fill: none;
}

.fc-chart.f3 .card-main-outline {
  stroke: var(--fc-main-outline);
  stroke-width: 3px;
}

.fc-chart.f3 svg.main_svg .card.oaks-selected .card-outline {
  stroke: var(--fc-selected-outline);
  stroke-width: 6px;
}

.fc-chart.f3 .card_cont .card-inner {
  border-radius: 8px;
}

/* Override upstream white-on-white HTML card outlines in light mode */
.fc-chart.f3 div.card-main .card-inner {
  outline: 3px solid var(--fc-main-outline);
  outline-offset: 2px;
}

.fc-chart.f3 div.card-inner.f3-path-to-main {
  outline: 3px solid var(--fc-path-outline);
  outline-offset: 1px;
}

.fc-chart.f3 div.card.oaks-selected .card-inner {
  outline: 3px solid var(--fc-selected-outline);
  outline-offset: 2px;
}

.fc-chart.f3 .f3-card-duplicate-hover div.card-inner {
  outline: 3px solid var(--fc-duplicate-outline);
  outline-offset: 2px;
}

.fc-chart.f3 div.card:focus-visible .card-inner {
  outline: 2px solid var(--oaks-accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px var(--oaks-accent-soft);
}

.fc-chart.f3 .card-label {
  color: var(--fc-card-text);
}

/* OAKS Canvas Chrome overrides */

.oaks-toolbar,
.oaks-selection-pill,
.oaks-notice {
  z-index: 20;
}

.oaks-selection-pill {
  max-width: min(380px, calc(100% - 190px));
}

[data-theme='dark'] .oaks-pill-btn:hover {
  color: #0f172a;
}

@media (max-width: 420px) {
  .oaks-selection-pill {
    bottom: 60px;
    max-width: calc(100% - 28px);
    overflow: hidden;
  }
}
`;function eh(e,t){return n=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n]}function th(e){let t=e;if(t.__zoomObj)return t;let n=e.parentNode;return n?.__zoomObj?n:null}function Ea(e){let t=th(e.svg),n=t?.__zoomObj;if(!t||!n)return;n.interpolate(eh);let i=n.filter();n.filter(function(r){return r.type==="dblclick"&&r.target?.closest(".card")?!1:i.call(this,r)})}function nh(e){try{let t=yt.getCurrentZoom(e);if(t&&Number.isFinite(t.k)&&t.k>0)return t.k}catch{}return 1}function ih(e,t){return{...e,y:e.y*t}}function wt(e,t){let n=e.store.getTreeMainDatum();if(!n)return;let i=nh(e.svg);yt.cardToMiddle({datum:ih(n,i),svg:e.svg,svg_dim:e.svg.getBoundingClientRect(),scale:i,transition_time:t})}function $i(e,t,n){t==="main_to_middle"?(e.updateTree({tree_position:"inherit"}),wt(e,n)):e.updateTree({tree_position:"fit"})}function rh(e){$t("light"),Tt(xa,"oaks-family-chart-upstream-css"),Tt(Sa,"oaks-family-chart-plugin-css");let t=e??document.getElementById("app"),n=document.createElement("div");n.className="fc-root";let i=document.createElement("div");i.className="fc-chart f3";let r=xn(),o=xn(),a="en",s="light",c=Rt(_n),u=null,h=null,p=null,f={individuals:[],families:[]},l=!1,d=!1,g=null,m=null,_=null,y=null,v=new Map,b=new Map,D=null,N=null,R=null,P=null,q=!1;function F(M){let O=i.querySelector("svg.main_svg");O&&(d=!0,yt.manualZoom({amount:M,svg:O,transition_time:180}))}let L=ne(a),H=Zi({labels:{zoomOut:L.zoomOut,zoomFit:L.fitBtn,zoomIn:L.zoomIn},onZoomOut:()=>F(.8),onFit:()=>{d=!1,g?.updateTree({tree_position:"fit"})},onZoomIn:()=>F(1.25)}),G=document.createElement("button");G.type="button",G.className="oaks-toolbar-btn",G.textContent="\u2316",G.addEventListener("click",()=>{d=!1,g&&wt(g,bt)}),H.element.appendChild(G);let x=Gi(),A=Yi(),w=Xi();n.append(i,H.element,x.element,A.element,w.element),t.replaceChildren(n);function k(){let M=ne(a);H.setLabels({zoomOut:M.zoomOut,zoomFit:M.fitBtn,zoomIn:M.zoomIn}),G.title=M.centerBtn,G.setAttribute("aria-label",M.centerBtn),$t(s),C(),S()}function C(){let M=ne(a);if(!l||!u||f.individuals.length===0){A.hide();return}A.show(M.partialNotice,M.dismissNotice)}function S(){let M=ne(a);if(!h||h===u){o.cancel(),x.update(null);return}let O=h,B=f.individuals.find(me=>me.id===O)??b.get(O),ge=B?gn(B,a):O;if(x.update({label:ge,actionLabel:M.setRoot,onAction:()=>z(O)}),!B&&D){let me=D;o.run(async K=>{let se=await me.getPeople({ids:[O],depth:0},{signal:K.signal});if(!K.isCurrent()||h!==O)return;let W=se.data.individuals.find(X=>X.id===O);W&&(b.set(O,W),x.update({label:gn(W,a),actionLabel:ne(a).setRoot,onAction:()=>z(O)}))}).catch(K=>{it(K)})}}function T(M){M?(w.show(M),i.style.visibility="hidden",H.element.hidden=!0,x.update(null)):(w.hide(),i.style.visibility="visible",H.element.hidden=!1)}function $(){i.querySelectorAll(".card.oaks-selected").forEach(M=>{M.classList.remove("oaks-selected")}),!(!h||h===u)&&i.querySelectorAll(".card[data-id]").forEach(M=>{M.getAttribute("data-id")===h&&M.classList.add("oaks-selected")})}function I(M){!M||!D||(h=M,D.selectPerson(M),$(),S())}function z(M){!D||M===u||(h=M,d=!1,D.selectPerson(M),D.setRootPerson(M),D.init.sourceInfo.isEager&&g&&f.individuals.some(O=>O.id===M)&&(u=M,_=M,g.updateMainId(M),$i(g,"main_to_middle",bt)),$(),S())}function V(M,O){I(O.data.id)}async function U(M,O,B){if(!c.showAvatars)return!1;y||(y=Vi(O,{maxWidth:160,maxHeight:160}));let ge=new Set,me=g?.store?.getTree?.()?.data;if(me)for(let X of me)X.data?.id&&ge.add(X.data.id);let K=X=>X===u?0:ge.has(X)?1:2,se=M.individuals.filter(X=>X.primaryMediaId&&!v.has(X.id)).sort((X,_e)=>K(X.id)-K(_e.id)).slice(0,60);if(se.length===0)return!1;let W=!1;return await Promise.all(se.map(async X=>{if(B.aborted||!X.primaryMediaId||!y)return;let _e=await y.get(X.primaryMediaId,{signal:B});_e&&!B.aborted&&(v.set(X.id,_e),W=!0)})),W}function j(M,O,B){if(O==="inherit"){M.updateTree({tree_position:"inherit",...B!==void 0?{transition_time:B}:{}});return}if(B!==void 0){O==="main_to_middle"?(M.updateTree({tree_position:"inherit",transition_time:B}),wt(M,B)):M.updateTree({tree_position:"fit",transition_time:B});return}$i(M,O,bt)}function J(M,O="fit",B={}){let ge=ne(a);if(!u){T(ge.noRoot),C();return}if(f.individuals.length===0){T(ge.empty),C();return}let K=f.individuals.some(X=>X.id===u)?u:f.individuals[0].id;T(null),C();let se=wa(c);if(M==="focus"&&g&&m===se){_!==K&&(_=K,g.updateMainId(K),j(g,O,B.transitionTime)),$(),S();return}let W=mn(f,{locale:a,showDates:!!c.showDates,showAvatars:!!c.showAvatars,avatarsByPersonId:v});if(M==="recreate"||!g||m!==se)i.replaceChildren(),g=pn(i,W.data),Ea(g),m=se,yn(g,{style:se,settings:c,marriageLabels:W.marriageLabels,interactive:!0,onCardClick:V,isSelectedNonRoot:X=>!!(h&&X===h&&X!==u)}),_=K,g.updateMainId(K),g.updateTree({initial:!0,transition_time:0,tree_position:"fit"}),O==="main_to_middle"&&wt(g,0);else{let X=vn(c);c.showMarriageYears&&X==="vertical"?g.setLinkSpouseText((_e,St)=>W.marriageLabels.get(xt(_e.data.id,St.data.id))??""):g.setLinkSpouseText(null),g.updateData(W.data),_=K,g.updateMainId(K),j(g,O,B.transitionTime)}$(),S()}async function te(M,O={}){await r.run(async B=>{let ge=ne(a);if(!u){T(ge.noRoot),A.hide();return}let me=M.init.sourceInfo.isEager,K=O.mode??"data";if(me){if(!p){let W=await M.getAll({signal:B.signal});if(!B.isCurrent())return;p=W.data,l=!!(W.scope?.truncated||!W.complete)}f=p}else{let W=Qe(c,"ancestryDepth",4),X=Qe(c,"progenyDepth",3),[_e,St,Ri]=await Promise.all([M.getAncestors({personId:u,generations:W},{signal:B.signal}),M.getDescendants({personId:u,generations:X},{signal:B.signal}),M.getPeople({ids:[u],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:B.signal})]);if(!B.isCurrent())return;let tt=At(f,_e.data);tt=At(tt,St.data),tt=At(tt,Ri.data),f=tt,l=[_e,St,Ri].some(Di=>!!(Di.scope?.truncated||!Di.complete)),K==="focus"&&(K="data")}let se=O.position??"fit";J(K,se),U(f,M,B.signal).then(W=>{W&&B.isCurrent()&&J("data",d?"inherit":se,{transitionTime:0})}).catch(W=>{it(W)||console.warn("donatso-family-chart-oaks: avatar hydration failed",W)})})}function Se(){d=!0}function kt(M){M.target?.closest(".card")?P={x:M.clientX,y:M.clientY}:(d=!0,P=null)}function Ct(M){if(!P)return;let O=M.clientX-P.x,B=M.clientY-P.y;O*O+B*B>=16&&(d=!0,P=null)}function Z(){P=null}function Y(M){let B=M.target?.closest(".card[data-id]")?.getAttribute("data-id");B&&(M.preventDefault(),M.stopPropagation(),window.getSelection()?.removeAllRanges(),z(B))}function ee(M){let B=M.target?.closest(".card[data-id]")?.getAttribute("data-id");B&&(M.key==="Enter"?(M.preventDefault(),z(B)):(M.key===" "||M.key==="Spacebar")&&(M.preventDefault(),I(B)))}function ie(){q||(i.addEventListener("wheel",Se,{passive:!0}),i.addEventListener("pointerdown",kt),i.addEventListener("pointermove",Ct),i.addEventListener("pointerup",Z),i.addEventListener("pointercancel",Z),i.addEventListener("dblclick",Y,!0),i.addEventListener("keydown",ee),q=!0)}function et(){q&&(i.removeEventListener("wheel",Se),i.removeEventListener("pointerdown",kt),i.removeEventListener("pointermove",Ct),i.removeEventListener("pointerup",Z),i.removeEventListener("pointercancel",Z),i.removeEventListener("dblclick",Y,!0),i.removeEventListener("keydown",ee),q=!1,P=null)}return{async onInit(M,O){return D=O,a=M.locale,s=M.theme,u=M.rootPersonId,h=M.selectedPersonId,c=Rt(_n,M.settings),p=null,f={individuals:[],families:[]},l=!1,_=null,A.resetDismissed(),d=!1,o.cancel(),b.clear(),y?.clear(),y=null,v.clear(),ie(),R!==null&&(cancelAnimationFrame(R),R=null),N?.disconnect(),typeof ResizeObserver<"u"&&(N=new ResizeObserver(()=>{d||!g||!u||(R!==null&&cancelAnimationFrame(R),R=requestAnimationFrame(()=>{R=null,!d&&g&&u&&g.updateTree({tree_position:"fit",transition_time:0})}))}),N.observe(i)),k(),await te(O,{mode:"recreate",position:"fit"}),{settingsSchema:Ti(a),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(M,O){u=M,d=!1,await te(O,{mode:"focus",position:"main_to_middle"})},onSelectedPersonChange(M){h=M,$(),S()},async onSettingsChange(M,O){c=Rt(_n,M),d=!1,await te(O,{mode:"recreate",position:"fit"})},async onLocaleChange(M,O){a=M,k(),O.setSettingsSchema(Ti(M)),J("data",d?"inherit":"main_to_middle",{transitionTime:0})},onThemeChange(M){s=M,$t(M)},async onExport(M,O){return Ca({chartContainer:i,mountedCardStyle:m,currentRootId:u,loadedData:f,currentLocale:a,currentTheme:s,currentSettings:c,avatarsByPersonId:v},M,O)},onDestroy(){r.cancel(),o.cancel(),R!==null&&(cancelAnimationFrame(R),R=null),N?.disconnect(),N=null,et(),y?.clear(),y=null,v.clear(),b.clear(),i.replaceChildren(),p=null,f={individuals:[],families:[]},g=null,m=null,_=null,D=null}}}var oh=!!(globalThis.__vitest_worker__||globalThis.process?.env?.VITEST);!oh&&typeof document<"u"&&document.getElementById("app")&&Pi(rh());})();
/*!
 * donatso-family-chart-oaks — OAKS v1 visualization plugin (Apache-2.0)
 * Copyright 2026 Przemek Więch
 *
 * Bundles family-chart (https://github.com/donatso/family-chart)
 * ISC License — Copyright (c) 2021-2026 Donat Soric (donatso)
 * Bundles D3.js (https://d3js.org) — ISC License, Copyright Mike Bostock
 */
