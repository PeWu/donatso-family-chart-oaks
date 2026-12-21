"use strict";(()=>{var me=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},Tt=new Map;function Vr(e){return Tt.get(e)}function Ur(e,t){let n=null,r=!1,i=0,o=null,a=new Map,s=new Map,c=new Set,u=null,h=null,d=(x,w)=>{!n||r||(w&&w.length>0?n.postMessage(x,w):n.postMessage(x))},f=x=>d(x),l=(x,w,D)=>{if(r||!n)return Promise.reject(new me({code:"CANCELLED",message:"Plugin session is not active"}));if(D?.aborted)return Promise.reject(new me({code:"CANCELLED",message:"Request aborted"}));let R=`p_${++i}`;return new Promise((z,B)=>{let U;if(D){let b=()=>{a.get(R)&&(a.delete(R),f({kind:"notification",method:"cancelRequest",params:{requestId:R}}),B(new me({code:"CANCELLED",message:"Request cancelled"})))};D.addEventListener("abort",b,{once:!0}),U=()=>D.removeEventListener("abort",b)}a.set(R,{resolve:z,reject:B,cleanupAbort:U}),d({kind:"request",requestId:R,method:x,params:w})})},p=x=>({get init(){return o??x},getPeople:(w,D)=>l("getPeople",w,D?.signal),getAncestors:(w,D)=>l("getAncestors",w,D?.signal),getDescendants:(w,D)=>l("getDescendants",w,D?.signal),getAll:w=>l("getAll",{},w?.signal),getMedia:(w,D)=>l("getMedia",w,D?.signal),async getMediaObjectUrl(w,D){let R=await l("getMedia",{mediaId:w,maxWidth:D?.maxWidth,maxHeight:D?.maxHeight},D?.signal),z=new Blob([R.data],{type:R.mimeType||"application/octet-stream"}),B=URL.createObjectURL(z);return c.add(B),Tt.set(B,z),B},revokeMediaObjectUrl(w){if(c.delete(w)){Tt.delete(w);try{URL.revokeObjectURL(w)}catch{}}},openPersonLink:(w,D)=>l("openPersonLink",{personId:w,url:D}),selectPerson:w=>f({kind:"notification",method:"selectPerson",params:{personId:w}}),setRootPerson:w=>f({kind:"notification",method:"requestRootPerson",params:{personId:w}}),setPluginState:w=>f({kind:"notification",method:"updatePluginState",params:{pluginState:w}}),setSettingsSchema:w=>f({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:w}}),reportFatalError:(w,D)=>f({kind:"notification",method:"fatalError",params:{message:w,stack:D}})}),g=null,m=!1,y=[],v=Promise.resolve(),_=async x=>{if(!r)try{switch(x.method){case"setRootPerson":{o&&(o={...o,rootPersonId:x.params.personId}),g&&e.onRootPersonChange&&await e.onRootPersonChange(x.params.personId,g);break}case"setSelectedPerson":{o&&(o={...o,selectedPersonId:x.params.personId}),g&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(x.params.personId,g);break}case"setSettings":{o&&(o={...o,settings:x.params.settings}),g&&e.onSettingsChange&&await e.onSettingsChange(x.params.settings,g);break}case"setLocale":{o&&(o={...o,locale:x.params.locale}),g&&e.onLocaleChange&&await e.onLocaleChange(x.params.locale,g);break}case"setTheme":{o&&(o={...o,theme:x.params.theme}),g&&e.onThemeChange&&await e.onThemeChange(x.params.theme,g);break}}}catch(w){let D=w instanceof Error?w.message:String(w),R=w instanceof Error?w.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:D,stack:R}})}},k=x=>{v=v.then(()=>_(x))},O=async x=>{if(r)return;let w=x.data;if(!(!w||typeof w!="object")){if(w.kind==="response"){let D=a.get(w.requestId);if(!D)return;a.delete(w.requestId),D.cleanupAbort?.();let R=w.payload;R.ok?D.resolve(R.result):D.reject(new me(R.error));return}if(w.kind==="request"&&w.method==="export"){if(!g||!e.onExport){d({kind:"response",requestId:w.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${w.params.format}" is not implemented`}}});return}let D=new AbortController;s.set(w.requestId,D);try{let R=await e.onExport(w.params.format,w.params.options,g,D.signal);if(D.signal.aborted){d({kind:"response",requestId:w.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let z=R.data instanceof ArrayBuffer?[R.data]:[];d({kind:"response",requestId:w.requestId,payload:{ok:!0,result:R}},z)}catch(R){if(D.signal.aborted||R instanceof DOMException&&R.name==="AbortError"){d({kind:"response",requestId:w.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let z=R instanceof Error?R.message:String(R),B=R instanceof me?{code:R.code,message:R.message,...R.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:z};d({kind:"response",requestId:w.requestId,payload:{ok:!1,error:B}})}finally{s.get(w.requestId)===D&&s.delete(w.requestId)}return}if(w.kind==="notification"){if(w.method==="cancelRequest"){let D=s.get(w.params.requestId);D&&(D.abort(),s.delete(w.params.requestId));return}if(w.method==="init"){try{o=w.params,g=p(w.params);let D=await e.onInit(w.params,g);if(r)return;f({kind:"notification",method:"ready",params:D}),m=!0;let R=y.splice(0);for(let z of R)k(z)}catch(D){let R=D instanceof Error?D.message:String(D),z=D instanceof Error?D.stack:void 0;f({kind:"notification",method:"fatalError",params:{message:R,stack:z}})}return}m?k(w):y.push(w)}}},L=x=>{n||r||(n=x,n.onmessage=w=>{O(w)},n.start(),f({kind:"notification",method:"booted"}))};if(t?.port)L(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)L(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(L),u=x=>{if(x.source!==window.parent)return;let w=x.data;!w||w.type!=="oaks:bootstrap"||w.protocolVersion!=="1"||!x.ports?.[0]||(u&&(window.removeEventListener("message",u),u=null),L(x.ports[0]))},window.addEventListener("message",u);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(h=x=>{if(r||!n||x.defaultPrevented)return;let w=x.target;if(w){let U=w.tagName?.toUpperCase();if(U==="INPUT"||U==="TEXTAREA"||U==="SELECT"||w.isContentEditable||w.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let D=x.key==="Escape"&&!x.ctrlKey&&!x.metaKey&&!x.altKey,R=x.key==="/"&&!x.ctrlKey&&!x.metaKey&&!x.altKey,z=(x.key==="k"||x.key==="K")&&(x.metaKey||x.ctrlKey)&&!x.altKey,B=x.altKey&&!x.ctrlKey&&!x.metaKey&&(x.key==="1"||x.key==="2"||x.key==="3"||x.code==="Digit1"||x.code==="Digit2"||x.code==="Digit3");!D&&!R&&!z&&!B||(x.preventDefault(),f({kind:"notification",method:"hostShortcut",params:{key:x.key,...x.code?{code:x.code}:{},...x.ctrlKey?{ctrlKey:!0}:{},...x.metaKey?{metaKey:!0}:{},...x.altKey?{altKey:!0}:{},...x.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",h)),{destroy(){if(!r){if(r=!0,y.length=0,typeof window<"u"&&(u&&(window.removeEventListener("message",u),u=null),h&&(window.removeEventListener("keydown",h),h=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let x=window.__OAKS_PORT_CALLBACKS__.indexOf(L);x!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(x,1)}for(let[,x]of s)x.abort();s.clear();for(let[,x]of a)x.cleanupAbort?.(),x.reject(new me({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let x of c){Tt.delete(x);try{URL.revokeObjectURL(x)}catch{}}if(c.clear(),n){try{n.close()}catch{}n=null}e.onDestroy?.()}}}}var Va={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ua={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Ka=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function st(e){return e.replace(/[&<>"']/g,t=>Va[t]??t)}function $t(e){return e.replace(Ka,"").replace(/[&<>"']/g,t=>Ua[t]??t)}function Dt(e,t){if(t){let r=document.getElementById(t);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=e,r}let n=document.createElement("style");return t&&(n.id=t),n.textContent=e,(document.head??document.documentElement).appendChild(n),n}var Kr={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}},Za={about:"~",before:"<",after:">",calculated:"~",estimated:"~",betweenPrefix:"",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"*",died:"\u2020"};function Wr(e,t=!1){if(t)return Za;let n=e.toLowerCase().split(/[-_]/)[0]??"en";return Kr[n]??Kr.en}function Ga(e,t,n,r){if(!t||t==="exact")return n?`${e}\u2013${n}`:e;switch(t){case"about":return`${r.about}${e}`;case"before":return`${r.before}${e}`;case"after":return`${r.after}${e}`;case"calculated":return`${r.calculated}${e}`;case"estimated":return`${r.estimated}${e}`;case"between":return n?`${r.betweenPrefix}${e}${r.betweenJoin}${n}`:`${r.betweenPrefix}${e}`;case"from_to":return n?`${r.fromPrefix}${e}${r.fromJoin}${n}`:e}}function It(e,t={}){if(!e)return"";if(e.year===void 0)return e.raw?.trim()??"";let n=t.locale??"en",r=t.includeQualifier??!0,i=String(e.year),o=e.end?.year!==void 0?String(e.end.year):"";return r?Ga(i,e.qualifier,o,Wr(n)):o?`${i}\u2013${o}`:i}function Zr(e){if(e)return"date"in e||"place"in e||"type"in e||"description"in e?e.date:e}function Jr(e,t,n={}){let r=It(Zr(e),n),i=It(Zr(t),n);if(r&&i)return`${r}\u2013${i}`;let o=Wr(n.locale??"en");return r?`${o.born}${r}`:i?`${o.died}${i}`:""}function Sn(e,t){let n=new Map;for(let i of e.individuals)n.set(i.id,i);for(let i of t.individuals){let o=n.get(i.id);o?n.set(i.id,{...o,...i,famc:[...new Set([...o.famc,...i.famc])],fams:[...new Set([...o.fams,...i.fams])],mediaIds:[...new Set([...o.mediaIds,...i.mediaIds])]}):n.set(i.id,i)}let r=new Map;for(let i of e.families)r.set(i.id,i);for(let i of t.families){let o=r.get(i.id);o?r.set(i.id,{...o,...i,husb:i.husb??o.husb,wife:i.wife??o.wife,children:[...new Set([...o.children,...i.children])]}):r.set(i.id,i)}return{individuals:[...n.values()],families:[...r.values()]}}function Qr(e){let t=new Map;for(let i of e.individuals)t.set(i.id,i);let n=new Map;for(let i of e.families)n.set(i.id,i);let r=(i,o)=>{let a=new Set,s=[];for(let c of i){if(!c||c===o||a.has(c))continue;a.add(c);let u=t.get(c);u&&s.push(u)}return s};return{peopleById:t,familiesById:n,getPerson:i=>i?t.get(i):void 0,getFamily:i=>i?n.get(i):void 0,getParents(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(c.husb,c.wife)}return r(a,i)},getSpouses(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&(c.husb&&c.husb!==i&&a.push(c.husb),c.wife&&c.wife!==i&&a.push(c.wife))}return r(a,i)},getChildren(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&a.push(...c.children)}return r(a,i)},getSiblings(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(...c.children)}return r(a,i)},hasUnfetchedParents(i){let o=t.get(i);if(!o)return!1;for(let a of o.famc){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0}return!1},hasUnfetchedSpouseFamilies(i){let o=t.get(i);if(!o)return!1;for(let a of o.fams){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0;for(let c of s.children)if(!t.has(c))return!0}return!1}}}function ei(e,t={}){let n=new Map,r=new Map,i=0,o=(a,s)=>{let c=s?.maxWidth??t.maxWidth??"",u=s?.maxHeight??t.maxHeight??"";return`${a}@${c}x${u}`};return{peek(a,s){return n.get(o(a,s))},async get(a,s){let c=o(a,s);if(n.has(c))return n.get(c)??null;let u=r.get(c);if(u)return u;let h=i,d=e.getMediaObjectUrl(a,{maxWidth:s?.maxWidth??t.maxWidth,maxHeight:s?.maxHeight??t.maxHeight,signal:s?.signal}).then(f=>h!==i?(e.revokeMediaObjectUrl(f),null):(n.set(c,f),f)).catch(f=>(h===i&&!Ne(f)&&n.set(c,null),null)).finally(()=>{r.get(c)===d&&r.delete(c)});return r.set(c,d),d},clear(){i+=1;for(let a of n.values())a&&e.revokeMediaObjectUrl(a);n.clear(),r.clear()}}}function Ne(e){return!!(e instanceof me&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function En(){let e=0,t=null,n=()=>{e+=1,t?.abort(),t=null},r=()=>{t?.abort();let i=++e,o=new AbortController;return t=o,{seq:i,signal:o.signal,isCurrent:()=>i===e&&!o.signal.aborted}};return{begin:r,cancel:n,async run(i){let o=r();try{let a=await i(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||Ne(a))return;throw a}}}}function Gr(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?t(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(e)})}function Ya(e){return new Promise((t,n)=>{let r=new Image;r.onload=()=>{let i=r.naturalWidth||r.width,o=r.naturalHeight||r.height;if(i<=0||o<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=i,a.height=o;let s=a.getContext("2d");if(!s){n(new Error("Could not obtain 2D canvas context"));return}s.drawImage(r,0,0);try{t(a.toDataURL("image/png"))}catch(c){n(c instanceof Error?c:new Error(String(c)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=e})}async function ja(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let t=Vr(e);if(t)return Gr(t);if(typeof Image<"u"&&typeof document<"u")return Ya(e);let n=await fetch(e);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Gr(await n.blob())}async function Xa(e){let t=e.cloneNode(!0),n=new Map,r=a=>{let s=n.get(a);return s||(s=ja(a),n.set(a,s)),s},i=Array.from(t.querySelectorAll("image")),o=Array.from(t.querySelectorAll("foreignObject img, img"));return await Promise.all([...i.map(async a=>{let s=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(s.startsWith("blob:"))try{let c=await r(s);a.setAttribute("href",c),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",c)}catch{}}),...o.map(async a=>{let s=a.getAttribute("src")??"";if(s.startsWith("blob:"))try{let c=await r(s);a.setAttribute("src",c)}catch{}})]),t}var Wa={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},Ja={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function Qa(e){let t=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(e??t)==="dark"?Ja:Wa,i=!e&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,o=[];for(let[a,s]of Object.entries(r)){let c=i?.getPropertyValue(a).trim();o.push(`${a}: ${c||s};`)}return`:root, svg {
  ${o.join(`
  `)}
}`}async function Rt(e,t={}){let r=t.inlineBlobImages??!0?await Xa(e):e.cloneNode(!0);for(let o of t.stripSelectors??[])r.querySelectorAll(o).forEach(a=>a.remove());let i=[];if(t.resolveCssVariables&&i.push(Qa(t.theme)),t.css&&i.push(t.css),i.length>0){let o=document.createElementNS("http://www.w3.org/2000/svg","style");o.textContent=i.join(`
`),r.insertBefore(o,r.firstChild)}return t.width!==void 0&&Number.isFinite(t.width)&&t.width>0&&r.setAttribute("width",String(Math.round(t.width))),t.height!==void 0&&Number.isFinite(t.height)&&t.height>0&&r.setAttribute("height",String(Math.round(t.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Yr(e){if(!e)return;let t=e.trim();if(!t||t.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(t);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function es(e){let t=e.viewBox?.baseVal;if(t&&t.width>0&&t.height>0)return{width:t.width,height:t.height};let n=Yr(e.getAttribute("width")),r=Yr(e.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let i=e.getBoundingClientRect();return{width:Math.max(1,Math.round(i.width||800)),height:Math.max(1,Math.round(i.height||600))}}async function ts(e,t={}){let n=es(e),r=t.width??n.width,i=t.height??n.height,o=t.scale??2;if(!Number.isFinite(r)||!Number.isFinite(i)||r<=0||i<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(o)||o<=0)throw new Error("SVG rasterization scale must be a positive finite number");let a=Math.max(1,Math.round(r)),s=Math.max(1,Math.round(i)),c=Math.max(.25,o),u=t.maxCanvasPixels??64e6;a*c*(s*c)>u&&(c=Math.sqrt(u/(a*s)));let d=await Rt(e,{inlineBlobImages:t.inlineBlobImages??!0,css:t.css,resolveCssVariables:t.resolveCssVariables??!0,theme:t.theme,stripSelectors:t.stripSelectors,width:a,height:s}),f=new Blob([d],{type:"image/svg+xml;charset=utf-8"}),l=URL.createObjectURL(f);try{let p=await new Promise((y,v)=>{let _=new Image;_.onload=()=>y(_),_.onerror=()=>v(new Error("Failed to load serialized SVG into Image")),_.src=l}),g=document.createElement("canvas");g.width=Math.max(1,Math.round(a*c)),g.height=Math.max(1,Math.round(s*c));let m=g.getContext("2d");if(!m)throw new Error("Could not obtain 2D canvas context");return t.backgroundColor&&(m.fillStyle=t.backgroundColor,m.fillRect(0,0,g.width,g.height)),m.scale(c,c),m.drawImage(p,0,0,a,s),g}finally{URL.revokeObjectURL(l)}}async function ti(e,t={}){let n=await ts(e,t);return(await new Promise((i,o)=>{n.toBlob(a=>a?i(a):o(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var ns=`:root {
  color-scheme: light;
  --oaks-bg: #ffffff;
  --oaks-canvas: #f8fafc;
  --oaks-surface: rgba(255, 255, 255, 0.94);
  --oaks-surface-solid: #f8fafc;
  --oaks-surface-hover: #f1f5f9;
  --oaks-text: #0f172a;
  --oaks-text-secondary: #334155;
  --oaks-text-muted: #475569;
  --oaks-border: #e2e8f0;
  --oaks-border-strong: #cbd5e1;
  --oaks-accent: #2563eb;
  --oaks-accent-soft: rgba(37, 99, 235, 0.14);
  --oaks-accent-text: #1d4ed8;
  --oaks-shadow: 0 2px 12px rgba(15, 23, 42, 0.1);
  --oaks-warn-bg: #fffbeb;
  --oaks-warn-border: #f59e0b;
  --oaks-warn-text: #92400e;
  --oaks-error-bg: #fef2f2;
  --oaks-error-border: #fca5a5;
  --oaks-error-text: #991b1b;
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
  --oaks-surface-solid: #1e293b;
  --oaks-surface-hover: #334155;
  --oaks-text: #f1f5f9;
  --oaks-text-secondary: #cbd5e1;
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
  --oaks-error-bg: #450a0a;
  --oaks-error-border: #dc2626;
  --oaks-error-text: #fecaca;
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
@media (pointer: coarse) {
  .oaks-toolbar-btn {
    min-width: 44px;
    height: 44px;
  }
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
  flex: 0 1 auto;
  max-width: 100%;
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
@media (max-width: 480px) {
  .oaks-selection-pill {
    bottom: 60px;
    max-width: calc(100% - 28px);
    flex-wrap: wrap;
    overflow: hidden;
  }
  .oaks-pill-btn {
    white-space: normal;
    text-align: center;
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
  user-select: text;
}
.oaks-notice.oaks-notice-warn {
  background: var(--oaks-warn-bg);
  border-color: var(--oaks-warn-border);
  color: var(--oaks-warn-text);
}
.oaks-notice.oaks-notice-error {
  background: var(--oaks-error-bg);
  border-color: var(--oaks-error-border);
  color: var(--oaks-error-text);
}
.oaks-notice.oaks-notice-inline {
  position: static;
  display: flex;
  justify-content: space-between;
  width: 100%;
  max-width: none;
  box-sizing: border-box;
  box-shadow: none;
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
  user-select: text;
}
`;function Nt(e){let t=e==="dark"?"dark":"light";Dt(ns,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function ni(e){let t=document.createElement("div");t.className="oaks-toolbar",t.setAttribute("role","toolbar");let n=document.createElement("button");n.type="button",n.className="oaks-toolbar-btn",n.textContent="\u2212",n.addEventListener("click",e.onZoomOut);let r=document.createElement("button");r.type="button",r.className="oaks-toolbar-btn",r.textContent="\u2922",r.addEventListener("click",e.onFit);let i=document.createElement("button");i.type="button",i.className="oaks-toolbar-btn",i.textContent="+",i.addEventListener("click",e.onZoomIn);let o=null;e.onCenter&&(o=document.createElement("button"),o.type="button",o.className="oaks-toolbar-btn",o.textContent="\u2316",o.addEventListener("click",e.onCenter));let a=s=>{if(t.setAttribute("aria-label",s.toolbar??e.ariaLabel??"Canvas controls"),n.title=s.zoomOut,n.setAttribute("aria-label",s.zoomOut),r.title=s.zoomFit,r.setAttribute("aria-label",s.zoomFit),i.title=s.zoomIn,i.setAttribute("aria-label",s.zoomIn),o){let c=s.center??e.centerLabel??"Center";o.title=c,o.setAttribute("aria-label",c)}};return a(e.labels),o?t.append(n,r,i,o):t.append(n,r,i),{element:t,setLabels:a}}function ri(){let e=document.createElement("div");e.className="oaks-selection-pill",e.hidden=!0;let t=document.createElement("span");t.className="oaks-pill-label";let n=document.createElement("span");n.className="oaks-pill-meta";let r=document.createElement("button");r.type="button",r.className="oaks-pill-btn";let i=null;return r.addEventListener("click",()=>{i?.()}),{element:e,update(o){if(!o){i=null,e.hidden=!0;return}t.textContent=o.label,t.parentNode!==e&&e.insertBefore(t,e.firstChild),o.meta?(n.textContent=o.meta,n.parentNode!==e&&e.insertBefore(n,t.nextSibling)):n.parentNode===e&&n.remove(),o.actionLabel&&o.onAction?(i=o.onAction,r.textContent=o.actionLabel,r.parentNode!==e&&e.append(r)):(i=null,r.parentNode===e&&r.remove()),e.hidden=!1}}}function ii(e){let t=document.createElement("div"),n=e?.variant==="inline"?"oaks-notice oaks-notice-inline":"oaks-notice",r=e?.tone??"info";t.hidden=!0;let i=!1,o=document.createElement("span"),a=document.createElement("button");a.type="button",a.className="oaks-notice-close",a.textContent="\xD7",a.addEventListener("click",()=>{i=!0,t.hidden=!0}),t.append(o,a);let s=c=>{t.className=c==="error"?`${n} oaks-notice-error`:c==="warn"?`${n} oaks-notice-warn`:n,t.setAttribute("role",c==="error"?"alert":"status")};return s(r),{element:t,show(c,u,h){let d=h?.tone??r;if(s(d),i){t.hidden=!0;return}o.textContent=c,a.title=u,a.setAttribute("aria-label",u),t.hidden=!1},hide(){t.hidden=!0},isDismissed(){return i},resetDismissed(){i=!1}}}function oi(){let e=document.createElement("div");return e.className="oaks-empty",e.setAttribute("role","status"),e.setAttribute("aria-live","polite"),e.hidden=!0,{element:e,show(t){e.textContent=t,e.hidden=!1},hide(){e.hidden=!0}}}function Pt(e,t){let n={...e};if(t)for(let[r,i]of Object.entries(t))i!==void 0&&(n[r]=i);return n}function Mn(e,t){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(t&&t.isEager===!1&&e.complete===!1)}function ai(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:Ur(e())}var si=/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,rs=/^(?:rgba?|hsla?)\(\s*[0-9.%deg\s,/+-]+\s*\)$/i,is=/^var\(\s*--[a-zA-Z0-9_-]+(?:\s*,\s*#[0-9a-fA-F]{3,8})?\s*\)$/,os=/^[a-zA-Z]{3,20}$/;function Lt(e,t){if(typeof e!="string")return t;let n=e.trim();return!n||n.length>80?t:si.test(n)||rs.test(n)||is.test(n)||os.test(n)?n:t}var jr={aqua:[0,255,255],beige:[245,245,220],black:[0,0,0],blue:[0,0,255],brown:[165,42,42],coral:[255,127,80],crimson:[220,20,60],cyan:[0,255,255],darkblue:[0,0,139],darkgray:[169,169,169],darkgreen:[0,100,0],darkgrey:[169,169,169],darkred:[139,0,0],dimgray:[105,105,105],dimgrey:[105,105,105],fuchsia:[255,0,255],gold:[255,215,0],gray:[128,128,128],green:[0,128,0],grey:[128,128,128],indigo:[75,0,130],ivory:[255,255,240],lightblue:[173,216,230],lightgray:[211,211,211],lightgreen:[144,238,144],lightgrey:[211,211,211],lightyellow:[255,255,224],lime:[0,255,0],magenta:[255,0,255],maroon:[128,0,0],midnightblue:[25,25,112],navy:[0,0,128],olive:[128,128,0],orange:[255,165,0],pink:[255,192,203],purple:[128,0,128],red:[255,0,0],silver:[192,192,192],snow:[255,250,250],teal:[0,128,128],violet:[238,130,238],white:[255,255,255],whitesmoke:[245,245,245],yellow:[255,255,0]};function Xr(e){if(!e)return 1;let t=e.trim();if(t.endsWith("%")){let r=Number(t.slice(0,-1));return Number.isFinite(r)?Math.min(1,Math.max(0,r/100)):1}let n=Number(t);return Number.isFinite(n)?Math.min(1,Math.max(0,n)):1}function Cn(e){let t=e.trim();if(t.endsWith("%")){let r=Number(t.slice(0,-1));return Number.isFinite(r)?Math.min(255,Math.max(0,r/100*255)):NaN}let n=Number(t);return Number.isFinite(n)?Math.min(255,Math.max(0,n)):NaN}function as(e,t,n){let r=(e%360+360)%360,i=Math.min(1,Math.max(0,t/100)),o=Math.min(1,Math.max(0,n/100)),a=(1-Math.abs(2*o-1))*i,s=a*(1-Math.abs(r/60%2-1)),c=o-a/2,u=0,h=0,d=0;return r<60?[u,h,d]=[a,s,0]:r<120?[u,h,d]=[s,a,0]:r<180?[u,h,d]=[0,a,s]:r<240?[u,h,d]=[0,s,a]:r<300?[u,h,d]=[s,0,a]:[u,h,d]=[a,0,s],[Math.round((u+c)*255),Math.round((h+c)*255),Math.round((d+c)*255)]}function li(e,t=!1){let n=e.trim(),r=n.toLowerCase();if(!r||r==="transparent")return t;let i,o,a,s=1;if(si.test(n)){let u=n.slice(1);u.length===3||u.length===4?(i=parseInt(u[0]+u[0],16),o=parseInt(u[1]+u[1],16),a=parseInt(u[2]+u[2],16),u.length===4&&(s=parseInt(u[3]+u[3],16)/255)):(i=parseInt(u.slice(0,2),16),o=parseInt(u.slice(2,4),16),a=parseInt(u.slice(4,6),16),u.length===8&&(s=parseInt(u.slice(6,8),16)/255))}else if(r in jr)[i,o,a]=jr[r];else{let u=/^rgba?\(\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(n);if(u){if(i=Cn(u[1]),o=Cn(u[2]),a=Cn(u[3]),s=Xr(u[4]),!Number.isFinite(i)||!Number.isFinite(o)||!Number.isFinite(a))return t}else{let h=/^hsla?\(\s*(-?[0-9.]+)(deg|rad|turn)?\s*[,\s]\s*([0-9.]+)%\s*[,\s]\s*([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(n);if(!h)return t;let d=Number(h[1]),f=h[2]?.toLowerCase();f==="rad"?d=d*180/Math.PI:f==="turn"&&(d*=360);let l=Number(h[3]),p=Number(h[4]);if(s=Xr(h[5]),!Number.isFinite(d)||!Number.isFinite(l)||!Number.isFinite(p))return t;[i,o,a]=as(d,l,p)}}return s<.5?t:(.299*i+.587*o+.114*a)/255<.5}function Ot(e,t){return e==null||t==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function ss(e,t){return e==null||t==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function ci(e){let t,n,r;e.length!==2?(t=Ot,n=(s,c)=>Ot(e(s),c),r=(s,c)=>e(s)-c):(t=e===Ot||e===ss?e:ls,n=e,r=e);function i(s,c,u=0,h=s.length){if(u<h){if(t(c,c)!==0)return h;do{let d=u+h>>>1;n(s[d],c)<0?u=d+1:h=d}while(u<h)}return u}function o(s,c,u=0,h=s.length){if(u<h){if(t(c,c)!==0)return h;do{let d=u+h>>>1;n(s[d],c)<=0?u=d+1:h=d}while(u<h)}return u}function a(s,c,u=0,h=s.length){let d=i(s,c,u,h-1);return d>u&&r(s[d-1],c)>-r(s[d],c)?d-1:d}return{left:i,center:a,right:o}}function ls(){return 0}function cs(e){return e===null?NaN:+e}var ui=ci(Ot),Mh=ui.right,Ah=ui.left,Th=ci(cs).center;var Ih=fi(di),$h=fi(us);function fi(e){return function(t,n,r=n){if(!((n=+n)>=0))throw new RangeError("invalid rx");if(!((r=+r)>=0))throw new RangeError("invalid ry");let{data:i,width:o,height:a}=t;if(!((o=Math.floor(o))>=0))throw new RangeError("invalid width");if(!((a=Math.floor(a!==void 0?a:i.length/o))>=0))throw new RangeError("invalid height");if(!o||!a||!n&&!r)return t;let s=n&&e(n),c=r&&e(r),u=i.slice();return s&&c?(Ke(s,u,i,o,a),Ke(s,i,u,o,a),Ke(s,u,i,o,a),Ze(c,i,u,o,a),Ze(c,u,i,o,a),Ze(c,i,u,o,a)):s?(Ke(s,i,u,o,a),Ke(s,u,i,o,a),Ke(s,i,u,o,a)):c&&(Ze(c,i,u,o,a),Ze(c,u,i,o,a),Ze(c,i,u,o,a)),t}}function Ke(e,t,n,r,i){for(let o=0,a=r*i;o<a;)e(t,n,o,o+=r,1)}function Ze(e,t,n,r,i){for(let o=0,a=r*i;o<r;++o)e(t,n,o,o+a,r)}function us(e){let t=di(e);return(n,r,i,o,a)=>{i<<=2,o<<=2,a<<=2,t(n,r,i+0,o+0,a),t(n,r,i+1,o+1,a),t(n,r,i+2,o+2,a),t(n,r,i+3,o+3,a)}}function di(e){let t=Math.floor(e);if(t===e)return fs(e);let n=e-t,r=2*e+1;return(i,o,a,s,c)=>{if(!((s-=c)>=a))return;let u=t*o[a],h=c*t,d=h+c;for(let f=a,l=a+h;f<l;f+=c)u+=o[Math.min(s,f)];for(let f=a,l=s;f<=l;f+=c)u+=o[Math.min(s,f+h)],i[f]=(u+n*(o[Math.max(a,f-d)]+o[Math.min(s,f+d)]))/r,u-=o[Math.max(a,f-h)]}}function fs(e){let t=2*e+1;return(n,r,i,o,a)=>{if(!((o-=a)>=i))return;let s=e*r[i],c=a*e;for(let u=i,h=i+c;u<h;u+=a)s+=r[Math.min(o,u)];for(let u=i,h=o;u<=h;u+=a)s+=r[Math.min(o,u+c)],n[u]=s/t,s-=r[Math.max(i,u-c)]}}function zt(e,t){let n,r;if(t===void 0)for(let i of e)i!=null&&(n===void 0?i>=i&&(n=r=i):(n>i&&(n=i),r<i&&(r=i)));else{let i=-1;for(let o of e)(o=t(o,++i,e))!=null&&(n===void 0?o>=o&&(n=r=o):(n>o&&(n=o),r<o&&(r=o)))}return[n,r]}var ds=Array.prototype,Dh=ds.slice;var Rh=Math.sqrt(50),Nh=Math.sqrt(10),Ph=Math.sqrt(2);var Lh=hs(Math.random);function hs(e){return function(n,r=0,i=n.length){let o=i-(r=+r);for(;o;){let a=e()*o--|0,s=n[o+r];n[o+r]=n[a+r],n[a+r]=s}return n}}var ps={value:()=>{}};function lt(){for(var e=0,t=arguments.length,n={},r;e<t;++e){if(!(r=arguments[e]+"")||r in n||/[\s.]/.test(r))throw new Error("illegal type: "+r);n[r]=[]}return new Ft(n)}function Ft(e){this._=e}function gs(e,t){return e.trim().split(/^|\s+/).map(function(n){var r="",i=n.indexOf(".");if(i>=0&&(r=n.slice(i+1),n=n.slice(0,i)),n&&!t.hasOwnProperty(n))throw new Error("unknown type: "+n);return{type:n,name:r}})}Ft.prototype=lt.prototype={constructor:Ft,on:function(e,t){var n=this._,r=gs(e+"",n),i,o=-1,a=r.length;if(arguments.length<2){for(;++o<a;)if((i=(e=r[o]).type)&&(i=ms(n[i],e.name)))return i;return}if(t!=null&&typeof t!="function")throw new Error("invalid callback: "+t);for(;++o<a;)if(i=(e=r[o]).type)n[i]=hi(n[i],e.name,t);else if(t==null)for(i in n)n[i]=hi(n[i],e.name,null);return this},copy:function(){var e={},t=this._;for(var n in t)e[n]=t[n].slice();return new Ft(e)},call:function(e,t){if((i=arguments.length-2)>0)for(var n=new Array(i),r=0,i,o;r<i;++r)n[r]=arguments[r+2];if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(o=this._[e],r=0,i=o.length;r<i;++r)o[r].value.apply(t,n)},apply:function(e,t,n){if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(var r=this._[e],i=0,o=r.length;i<o;++i)r[i].value.apply(t,n)}};function ms(e,t){for(var n=0,r=e.length,i;n<r;++n)if((i=e[n]).name===t)return i.value}function hi(e,t,n){for(var r=0,i=e.length;r<i;++r)if(e[r].name===t){e[r]=ps,e=e.slice(0,r).concat(e.slice(r+1));break}return n!=null&&e.push({name:t,value:n}),e}var An="http://www.w3.org/1999/xhtml",pi={svg:"http://www.w3.org/2000/svg",xhtml:An,xlink:"http://www.w3.org/1999/xlink",xml:"http://www.w3.org/XML/1998/namespace",xmlns:"http://www.w3.org/2000/xmlns/"};function ct(e){var t=e+="",n=t.indexOf(":");return n>=0&&(t=e.slice(0,n))!=="xmlns"&&(e=e.slice(n+1)),pi.hasOwnProperty(t)?{space:pi[t],local:e}:e}function _s(e){return function(){var t=this.ownerDocument,n=this.namespaceURI;return n===An&&t.documentElement.namespaceURI===An?t.createElement(e):t.createElementNS(n,e)}}function ys(e){return function(){return this.ownerDocument.createElementNS(e.space,e.local)}}function In(e){var t=ct(e);return(t.local?ys:_s)(t)}function vs(){}function Bt(e){return e==null?vs:function(){return this.querySelector(e)}}function bs(e){typeof e!="function"&&(e=Bt(e));for(var t=this._groups,n=t.length,r=new Array(n),i=0;i<n;++i)for(var o=t[i],a=o.length,s=r[i]=new Array(a),c,u,h=0;h<a;++h)(c=o[h])&&(u=e.call(c,c.__data__,h,o))&&("__data__"in c&&(u.__data__=c.__data__),s[h]=u);return new ue(r,this._parents)}function xs(e){return e==null?[]:Array.isArray(e)?e:Array.from(e)}function ws(){return[]}function $n(e){return e==null?ws:function(){return this.querySelectorAll(e)}}function ks(e){return function(){return xs(e.apply(this,arguments))}}function Cs(e){typeof e=="function"?e=ks(e):e=$n(e);for(var t=this._groups,n=t.length,r=[],i=[],o=0;o<n;++o)for(var a=t[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&(r.push(e.call(c,c.__data__,u,a)),i.push(c));return new ue(r,i)}function Dn(e){return function(){return this.matches(e)}}function gi(e){return function(t){return t.matches(e)}}var Ss=Array.prototype.find;function Es(e){return function(){return Ss.call(this.children,e)}}function Ms(){return this.firstElementChild}function As(e){return this.select(e==null?Ms:Es(typeof e=="function"?e:gi(e)))}var Ts=Array.prototype.filter;function Is(){return Array.from(this.children)}function $s(e){return function(){return Ts.call(this.children,e)}}function Ds(e){return this.selectAll(e==null?Is:$s(typeof e=="function"?e:gi(e)))}function Rs(e){typeof e!="function"&&(e=Dn(e));for(var t=this._groups,n=t.length,r=new Array(n),i=0;i<n;++i)for(var o=t[i],a=o.length,s=r[i]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new ue(r,this._parents)}function mi(e){return new Array(e.length)}function Ns(){return new ue(this._enter||this._groups.map(mi),this._parents)}function Ht(e,t){this.ownerDocument=e.ownerDocument,this.namespaceURI=e.namespaceURI,this._next=null,this._parent=e,this.__data__=t}Ht.prototype={constructor:Ht,appendChild:function(e){return this._parent.insertBefore(e,this._next)},insertBefore:function(e,t){return this._parent.insertBefore(e,t)},querySelector:function(e){return this._parent.querySelector(e)},querySelectorAll:function(e){return this._parent.querySelectorAll(e)}};function Ps(e){return function(){return e}}function Ls(e,t,n,r,i,o){for(var a=0,s,c=t.length,u=o.length;a<u;++a)(s=t[a])?(s.__data__=o[a],r[a]=s):n[a]=new Ht(e,o[a]);for(;a<c;++a)(s=t[a])&&(i[a]=s)}function Os(e,t,n,r,i,o,a){var s,c,u=new Map,h=t.length,d=o.length,f=new Array(h),l;for(s=0;s<h;++s)(c=t[s])&&(f[s]=l=a.call(c,c.__data__,s,t)+"",u.has(l)?i[s]=c:u.set(l,c));for(s=0;s<d;++s)l=a.call(e,o[s],s,o)+"",(c=u.get(l))?(r[s]=c,c.__data__=o[s],u.delete(l)):n[s]=new Ht(e,o[s]);for(s=0;s<h;++s)(c=t[s])&&u.get(f[s])===c&&(i[s]=c)}function zs(e){return e.__data__}function Fs(e,t){if(!arguments.length)return Array.from(this,zs);var n=t?Os:Ls,r=this._parents,i=this._groups;typeof e!="function"&&(e=Ps(e));for(var o=i.length,a=new Array(o),s=new Array(o),c=new Array(o),u=0;u<o;++u){var h=r[u],d=i[u],f=d.length,l=Hs(e.call(h,h&&h.__data__,u,r)),p=l.length,g=s[u]=new Array(p),m=a[u]=new Array(p),y=c[u]=new Array(f);n(h,d,g,m,y,l,t);for(var v=0,_=0,k,O;v<p;++v)if(k=g[v]){for(v>=_&&(_=v+1);!(O=m[_])&&++_<p;);k._next=O||null}}return a=new ue(a,r),a._enter=s,a._exit=c,a}function Hs(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function Bs(){return new ue(this._exit||this._groups.map(mi),this._parents)}function qs(e,t,n){var r=this.enter(),i=this,o=this.exit();return typeof e=="function"?(r=e(r),r&&(r=r.selection())):r=r.append(e+""),t!=null&&(i=t(i),i&&(i=i.selection())),n==null?o.remove():n(o),r&&i?r.merge(i).order():i}function Vs(e){for(var t=e.selection?e.selection():e,n=this._groups,r=t._groups,i=n.length,o=r.length,a=Math.min(i,o),s=new Array(i),c=0;c<a;++c)for(var u=n[c],h=r[c],d=u.length,f=s[c]=new Array(d),l,p=0;p<d;++p)(l=u[p]||h[p])&&(f[p]=l);for(;c<i;++c)s[c]=n[c];return new ue(s,this._parents)}function Us(){for(var e=this._groups,t=-1,n=e.length;++t<n;)for(var r=e[t],i=r.length-1,o=r[i],a;--i>=0;)(a=r[i])&&(o&&a.compareDocumentPosition(o)^4&&o.parentNode.insertBefore(a,o),o=a);return this}function Ks(e){e||(e=Zs);function t(d,f){return d&&f?e(d.__data__,f.__data__):!d-!f}for(var n=this._groups,r=n.length,i=new Array(r),o=0;o<r;++o){for(var a=n[o],s=a.length,c=i[o]=new Array(s),u,h=0;h<s;++h)(u=a[h])&&(c[h]=u);c.sort(t)}return new ue(i,this._parents).order()}function Zs(e,t){return e<t?-1:e>t?1:e>=t?0:NaN}function Gs(){var e=arguments[0];return arguments[0]=this,e.apply(null,arguments),this}function Ys(){return Array.from(this)}function js(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var r=e[t],i=0,o=r.length;i<o;++i){var a=r[i];if(a)return a}return null}function Xs(){let e=0;for(let t of this)++e;return e}function Ws(){return!this.node()}function Js(e){for(var t=this._groups,n=0,r=t.length;n<r;++n)for(var i=t[n],o=0,a=i.length,s;o<a;++o)(s=i[o])&&e.call(s,s.__data__,o,i);return this}function Qs(e){return function(){this.removeAttribute(e)}}function el(e){return function(){this.removeAttributeNS(e.space,e.local)}}function tl(e,t){return function(){this.setAttribute(e,t)}}function nl(e,t){return function(){this.setAttributeNS(e.space,e.local,t)}}function rl(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttribute(e):this.setAttribute(e,n)}}function il(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttributeNS(e.space,e.local):this.setAttributeNS(e.space,e.local,n)}}function ol(e,t){var n=ct(e);if(arguments.length<2){var r=this.node();return n.local?r.getAttributeNS(n.space,n.local):r.getAttribute(n)}return this.each((t==null?n.local?el:Qs:typeof t=="function"?n.local?il:rl:n.local?nl:tl)(n,t))}function _i(e){return e.ownerDocument&&e.ownerDocument.defaultView||e.document&&e||e.defaultView}function al(e){return function(){this.style.removeProperty(e)}}function sl(e,t,n){return function(){this.style.setProperty(e,t,n)}}function ll(e,t,n){return function(){var r=t.apply(this,arguments);r==null?this.style.removeProperty(e):this.style.setProperty(e,r,n)}}function cl(e,t,n){return arguments.length>1?this.each((t==null?al:typeof t=="function"?ll:sl)(e,t,n??"")):Pe(this.node(),e)}function Pe(e,t){return e.style.getPropertyValue(t)||_i(e).getComputedStyle(e,null).getPropertyValue(t)}function ul(e){return function(){delete this[e]}}function fl(e,t){return function(){this[e]=t}}function dl(e,t){return function(){var n=t.apply(this,arguments);n==null?delete this[e]:this[e]=n}}function hl(e,t){return arguments.length>1?this.each((t==null?ul:typeof t=="function"?dl:fl)(e,t)):this.node()[e]}function yi(e){return e.trim().split(/^|\s+/)}function Rn(e){return e.classList||new vi(e)}function vi(e){this._node=e,this._names=yi(e.getAttribute("class")||"")}vi.prototype={add:function(e){var t=this._names.indexOf(e);t<0&&(this._names.push(e),this._node.setAttribute("class",this._names.join(" ")))},remove:function(e){var t=this._names.indexOf(e);t>=0&&(this._names.splice(t,1),this._node.setAttribute("class",this._names.join(" ")))},contains:function(e){return this._names.indexOf(e)>=0}};function bi(e,t){for(var n=Rn(e),r=-1,i=t.length;++r<i;)n.add(t[r])}function xi(e,t){for(var n=Rn(e),r=-1,i=t.length;++r<i;)n.remove(t[r])}function pl(e){return function(){bi(this,e)}}function gl(e){return function(){xi(this,e)}}function ml(e,t){return function(){(t.apply(this,arguments)?bi:xi)(this,e)}}function _l(e,t){var n=yi(e+"");if(arguments.length<2){for(var r=Rn(this.node()),i=-1,o=n.length;++i<o;)if(!r.contains(n[i]))return!1;return!0}return this.each((typeof t=="function"?ml:t?pl:gl)(n,t))}function yl(){this.textContent=""}function vl(e){return function(){this.textContent=e}}function bl(e){return function(){var t=e.apply(this,arguments);this.textContent=t??""}}function xl(e){return arguments.length?this.each(e==null?yl:(typeof e=="function"?bl:vl)(e)):this.node().textContent}function wl(){this.innerHTML=""}function kl(e){return function(){this.innerHTML=e}}function Cl(e){return function(){var t=e.apply(this,arguments);this.innerHTML=t??""}}function Sl(e){return arguments.length?this.each(e==null?wl:(typeof e=="function"?Cl:kl)(e)):this.node().innerHTML}function El(){this.nextSibling&&this.parentNode.appendChild(this)}function Ml(){return this.each(El)}function Al(){this.previousSibling&&this.parentNode.insertBefore(this,this.parentNode.firstChild)}function Tl(){return this.each(Al)}function Il(e){var t=typeof e=="function"?e:In(e);return this.select(function(){return this.appendChild(t.apply(this,arguments))})}function $l(){return null}function Dl(e,t){var n=typeof e=="function"?e:In(e),r=t==null?$l:typeof t=="function"?t:Bt(t);return this.select(function(){return this.insertBefore(n.apply(this,arguments),r.apply(this,arguments)||null)})}function Rl(){var e=this.parentNode;e&&e.removeChild(this)}function Nl(){return this.each(Rl)}function Pl(){var e=this.cloneNode(!1),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function Ll(){var e=this.cloneNode(!0),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function Ol(e){return this.select(e?Ll:Pl)}function zl(e){return arguments.length?this.property("__data__",e):this.node().__data__}function Fl(e){return function(t){e.call(this,t,this.__data__)}}function Hl(e){return e.trim().split(/^|\s+/).map(function(t){var n="",r=t.indexOf(".");return r>=0&&(n=t.slice(r+1),t=t.slice(0,r)),{type:t,name:n}})}function Bl(e){return function(){var t=this.__on;if(t){for(var n=0,r=-1,i=t.length,o;n<i;++n)o=t[n],(!e.type||o.type===e.type)&&o.name===e.name?this.removeEventListener(o.type,o.listener,o.options):t[++r]=o;++r?t.length=r:delete this.__on}}}function ql(e,t,n){return function(){var r=this.__on,i,o=Fl(t);if(r){for(var a=0,s=r.length;a<s;++a)if((i=r[a]).type===e.type&&i.name===e.name){this.removeEventListener(i.type,i.listener,i.options),this.addEventListener(i.type,i.listener=o,i.options=n),i.value=t;return}}this.addEventListener(e.type,o,n),i={type:e.type,name:e.name,value:t,listener:o,options:n},r?r.push(i):this.__on=[i]}}function Vl(e,t,n){var r=Hl(e+""),i,o=r.length,a;if(arguments.length<2){var s=this.node().__on;if(s){for(var c=0,u=s.length,h;c<u;++c)for(i=0,h=s[c];i<o;++i)if((a=r[i]).type===h.type&&a.name===h.name)return h.value}return}for(s=t?ql:Bl,i=0;i<o;++i)this.each(s(r[i],t,n));return this}function wi(e,t,n){var r=_i(e),i=r.CustomEvent;typeof i=="function"?i=new i(t,n):(i=r.document.createEvent("Event"),n?(i.initEvent(t,n.bubbles,n.cancelable),i.detail=n.detail):i.initEvent(t,!1,!1)),e.dispatchEvent(i)}function Ul(e,t){return function(){return wi(this,e,t)}}function Kl(e,t){return function(){return wi(this,e,t.apply(this,arguments))}}function Zl(e,t){return this.each((typeof t=="function"?Kl:Ul)(e,t))}function*Gl(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var r=e[t],i=0,o=r.length,a;i<o;++i)(a=r[i])&&(yield a)}var ki=[null];function ue(e,t){this._groups=e,this._parents=t}function Le(){return new ue([[document.documentElement]],ki)}function Yl(){return this}ue.prototype=Le.prototype={constructor:ue,select:bs,selectAll:Cs,selectChild:As,selectChildren:Ds,filter:Rs,data:Fs,enter:Ns,exit:Bs,join:qs,merge:Vs,selection:Yl,order:Us,sort:Ks,call:Gs,nodes:Ys,node:js,size:Xs,empty:Ws,each:Js,attr:ol,style:cl,property:hl,classed:_l,text:xl,html:Sl,raise:Ml,lower:Tl,append:Il,insert:Dl,remove:Nl,clone:Ol,datum:zl,on:Vl,dispatch:Zl,[Symbol.iterator]:Gl};function T(e){return typeof e=="string"?new ue([[document.querySelector(e)]],[document.documentElement]):new ue([[e]],ki)}function Te(e){return T(In(e).call(document.documentElement))}var jl=0;function Xl(){return new Tn}function Tn(){this._="@"+(++jl).toString(36)}Tn.prototype=Xl.prototype={constructor:Tn,get:function(e){for(var t=this._;!(t in e);)if(!(e=e.parentNode))return;return e[t]},set:function(e,t){return e[this._]=t},remove:function(e){return this._ in e&&delete e[this._]},toString:function(){return this._}};function Wl(e){let t;for(;t=e.sourceEvent;)e=t;return e}function we(e,t){if(e=Wl(e),t===void 0&&(t=e.currentTarget),t){var n=t.ownerSVGElement||t;if(n.createSVGPoint){var r=n.createSVGPoint();return r.x=e.clientX,r.y=e.clientY,r=r.matrixTransform(t.getScreenCTM().inverse()),[r.x,r.y]}if(t.getBoundingClientRect){var i=t.getBoundingClientRect();return[e.clientX-i.left-t.clientLeft,e.clientY-i.top-t.clientTop]}}return[e.pageX,e.pageY]}var Nn={capture:!0,passive:!1};function Pn(e){e.preventDefault(),e.stopImmediatePropagation()}function Ci(e){var t=e.document.documentElement,n=T(e).on("dragstart.drag",Pn,Nn);"onselectstart"in t?n.on("selectstart.drag",Pn,Nn):(t.__noselect=t.style.MozUserSelect,t.style.MozUserSelect="none")}function Si(e,t){var n=e.document.documentElement,r=T(e).on("dragstart.drag",null);t&&(r.on("click.drag",Pn,Nn),setTimeout(function(){r.on("click.drag",null)},0)),"onselectstart"in n?r.on("selectstart.drag",null):(n.style.MozUserSelect=n.__noselect,delete n.__noselect)}function Jl(e,{sourceEvent:t,subject:n,target:r,identifier:i,active:o,x:a,y:s,dx:c,dy:u,dispatch:h}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},subject:{value:n,enumerable:!0,configurable:!0},target:{value:r,enumerable:!0,configurable:!0},identifier:{value:i,enumerable:!0,configurable:!0},active:{value:o,enumerable:!0,configurable:!0},x:{value:a,enumerable:!0,configurable:!0},y:{value:s,enumerable:!0,configurable:!0},dx:{value:c,enumerable:!0,configurable:!0},dy:{value:u,enumerable:!0,configurable:!0},_:{value:h}})}Jl.prototype.on=function(){var e=this._.on.apply(this._,arguments);return e===this._?this:e};function Xe(e,t,n){e.prototype=t.prototype=n,n.constructor=e}function dt(e,t){var n=Object.create(e.prototype);for(var r in t)n[r]=t[r];return n}function Ie(){}var He=.7,je=1/He,Ge="\\s*([+-]?\\d+)\\s*",ut="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*",_e="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*",Ql=/^#([0-9a-f]{3,8})$/,ec=new RegExp(`^rgb\\(${Ge},${Ge},${Ge}\\)$`),tc=new RegExp(`^rgb\\(${_e},${_e},${_e}\\)$`),nc=new RegExp(`^rgba\\(${Ge},${Ge},${Ge},${ut}\\)$`),rc=new RegExp(`^rgba\\(${_e},${_e},${_e},${ut}\\)$`),ic=new RegExp(`^hsl\\(${ut},${_e},${_e}\\)$`),oc=new RegExp(`^hsla\\(${ut},${_e},${_e},${ut}\\)$`),Ei={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074};Xe(Ie,Be,{copy(e){return Object.assign(new this.constructor,this,e)},displayable(){return this.rgb().displayable()},hex:Mi,formatHex:Mi,formatHex8:ac,formatHsl:sc,formatRgb:Ai,toString:Ai});function Mi(){return this.rgb().formatHex()}function ac(){return this.rgb().formatHex8()}function sc(){return Oi(this).formatHsl()}function Ai(){return this.rgb().formatRgb()}function Be(e){var t,n;return e=(e+"").trim().toLowerCase(),(t=Ql.exec(e))?(n=t[1].length,t=parseInt(t[1],16),n===6?Ti(t):n===3?new te(t>>8&15|t>>4&240,t>>4&15|t&240,(t&15)<<4|t&15,1):n===8?qt(t>>24&255,t>>16&255,t>>8&255,(t&255)/255):n===4?qt(t>>12&15|t>>8&240,t>>8&15|t>>4&240,t>>4&15|t&240,((t&15)<<4|t&15)/255):null):(t=ec.exec(e))?new te(t[1],t[2],t[3],1):(t=tc.exec(e))?new te(t[1]*255/100,t[2]*255/100,t[3]*255/100,1):(t=nc.exec(e))?qt(t[1],t[2],t[3],t[4]):(t=rc.exec(e))?qt(t[1]*255/100,t[2]*255/100,t[3]*255/100,t[4]):(t=ic.exec(e))?Di(t[1],t[2]/100,t[3]/100,1):(t=oc.exec(e))?Di(t[1],t[2]/100,t[3]/100,t[4]):Ei.hasOwnProperty(e)?Ti(Ei[e]):e==="transparent"?new te(NaN,NaN,NaN,0):null}function Ti(e){return new te(e>>16&255,e>>8&255,e&255,1)}function qt(e,t,n,r){return r<=0&&(e=t=n=NaN),new te(e,t,n,r)}function Bn(e){return e instanceof Ie||(e=Be(e)),e?(e=e.rgb(),new te(e.r,e.g,e.b,e.opacity)):new te}function ht(e,t,n,r){return arguments.length===1?Bn(e):new te(e,t,n,r??1)}function te(e,t,n,r){this.r=+e,this.g=+t,this.b=+n,this.opacity=+r}Xe(te,ht,dt(Ie,{brighter(e){return e=e==null?je:Math.pow(je,e),new te(this.r*e,this.g*e,this.b*e,this.opacity)},darker(e){return e=e==null?He:Math.pow(He,e),new te(this.r*e,this.g*e,this.b*e,this.opacity)},rgb(){return this},clamp(){return new te(ze(this.r),ze(this.g),ze(this.b),Ut(this.opacity))},displayable(){return-.5<=this.r&&this.r<255.5&&-.5<=this.g&&this.g<255.5&&-.5<=this.b&&this.b<255.5&&0<=this.opacity&&this.opacity<=1},hex:Ii,formatHex:Ii,formatHex8:lc,formatRgb:$i,toString:$i}));function Ii(){return`#${Oe(this.r)}${Oe(this.g)}${Oe(this.b)}`}function lc(){return`#${Oe(this.r)}${Oe(this.g)}${Oe(this.b)}${Oe((isNaN(this.opacity)?1:this.opacity)*255)}`}function $i(){let e=Ut(this.opacity);return`${e===1?"rgb(":"rgba("}${ze(this.r)}, ${ze(this.g)}, ${ze(this.b)}${e===1?")":`, ${e})`}`}function Ut(e){return isNaN(e)?1:Math.max(0,Math.min(1,e))}function ze(e){return Math.max(0,Math.min(255,Math.round(e)||0))}function Oe(e){return e=ze(e),(e<16?"0":"")+e.toString(16)}function Di(e,t,n,r){return r<=0?e=t=n=NaN:n<=0||n>=1?e=t=NaN:t<=0&&(e=NaN),new de(e,t,n,r)}function Oi(e){if(e instanceof de)return new de(e.h,e.s,e.l,e.opacity);if(e instanceof Ie||(e=Be(e)),!e)return new de;if(e instanceof de)return e;e=e.rgb();var t=e.r/255,n=e.g/255,r=e.b/255,i=Math.min(t,n,r),o=Math.max(t,n,r),a=NaN,s=o-i,c=(o+i)/2;return s?(t===o?a=(n-r)/s+(n<r)*6:n===o?a=(r-t)/s+2:a=(t-n)/s+4,s/=c<.5?o+i:2-o-i,a*=60):s=c>0&&c<1?0:a,new de(a,s,c,e.opacity)}function Zt(e,t,n,r){return arguments.length===1?Oi(e):new de(e,t,n,r??1)}function de(e,t,n,r){this.h=+e,this.s=+t,this.l=+n,this.opacity=+r}Xe(de,Zt,dt(Ie,{brighter(e){return e=e==null?je:Math.pow(je,e),new de(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?He:Math.pow(He,e),new de(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=this.h%360+(this.h<0)*360,t=isNaN(e)||isNaN(this.s)?0:this.s,n=this.l,r=n+(n<.5?n:1-n)*t,i=2*n-r;return new te(Ln(e>=240?e-240:e+120,i,r),Ln(e,i,r),Ln(e<120?e+240:e-120,i,r),this.opacity)},clamp(){return new de(Ri(this.h),Vt(this.s),Vt(this.l),Ut(this.opacity))},displayable(){return(0<=this.s&&this.s<=1||isNaN(this.s))&&0<=this.l&&this.l<=1&&0<=this.opacity&&this.opacity<=1},formatHsl(){let e=Ut(this.opacity);return`${e===1?"hsl(":"hsla("}${Ri(this.h)}, ${Vt(this.s)*100}%, ${Vt(this.l)*100}%${e===1?")":`, ${e})`}`}}));function Ri(e){return e=(e||0)%360,e<0?e+360:e}function Vt(e){return Math.max(0,Math.min(1,e||0))}function Ln(e,t,n){return(e<60?t+(n-t)*e/60:e<180?n:e<240?t+(n-t)*(240-e)/60:t)*255}var zi=Math.PI/180,Fi=180/Math.PI,Kt=18,Hi=.96422,Bi=1,qi=.82521,Vi=4/29,Ye=6/29,Ui=3*Ye*Ye,cc=Ye*Ye*Ye;function Ki(e){if(e instanceof ye)return new ye(e.l,e.a,e.b,e.opacity);if(e instanceof ke)return Gi(e);e instanceof te||(e=Bn(e));var t=Hn(e.r),n=Hn(e.g),r=Hn(e.b),i=On((.2225045*t+.7168786*n+.0606169*r)/Bi),o,a;return t===n&&n===r?o=a=i:(o=On((.4360747*t+.3850649*n+.1430804*r)/Hi),a=On((.0139322*t+.0971045*n+.7141733*r)/qi)),new ye(116*i-16,500*(o-i),200*(i-a),e.opacity)}function Zi(e,t,n,r){return arguments.length===1?Ki(e):new ye(e,t,n,r??1)}function ye(e,t,n,r){this.l=+e,this.a=+t,this.b=+n,this.opacity=+r}Xe(ye,Zi,dt(Ie,{brighter(e){return new ye(this.l+Kt*(e??1),this.a,this.b,this.opacity)},darker(e){return new ye(this.l-Kt*(e??1),this.a,this.b,this.opacity)},rgb(){var e=(this.l+16)/116,t=isNaN(this.a)?e:e+this.a/500,n=isNaN(this.b)?e:e-this.b/200;return t=Hi*zn(t),e=Bi*zn(e),n=qi*zn(n),new te(Fn(3.1338561*t-1.6168667*e-.4906146*n),Fn(-.9787684*t+1.9161415*e+.033454*n),Fn(.0719453*t-.2289914*e+1.4052427*n),this.opacity)}}));function On(e){return e>cc?Math.pow(e,1/3):e/Ui+Vi}function zn(e){return e>Ye?e*e*e:Ui*(e-Vi)}function Fn(e){return 255*(e<=.0031308?12.92*e:1.055*Math.pow(e,1/2.4)-.055)}function Hn(e){return(e/=255)<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function uc(e){if(e instanceof ke)return new ke(e.h,e.c,e.l,e.opacity);if(e instanceof ye||(e=Ki(e)),e.a===0&&e.b===0)return new ke(NaN,0<e.l&&e.l<100?0:NaN,e.l,e.opacity);var t=Math.atan2(e.b,e.a)*Fi;return new ke(t<0?t+360:t,Math.sqrt(e.a*e.a+e.b*e.b),e.l,e.opacity)}function Gt(e,t,n,r){return arguments.length===1?uc(e):new ke(e,t,n,r??1)}function ke(e,t,n,r){this.h=+e,this.c=+t,this.l=+n,this.opacity=+r}function Gi(e){if(isNaN(e.h))return new ye(e.l,0,0,e.opacity);var t=e.h*zi;return new ye(e.l,Math.cos(t)*e.c,Math.sin(t)*e.c,e.opacity)}Xe(ke,Gt,dt(Ie,{brighter(e){return new ke(this.h,this.c,this.l+Kt*(e??1),this.opacity)},darker(e){return new ke(this.h,this.c,this.l-Kt*(e??1),this.opacity)},rgb(){return Gi(this).rgb()}}));var Yi=-.14861,qn=1.78277,Vn=-.29227,Yt=-.90649,ft=1.97294,Ni=ft*Yt,Pi=ft*qn,Li=qn*Vn-Yt*Yi;function fc(e){if(e instanceof Fe)return new Fe(e.h,e.s,e.l,e.opacity);e instanceof te||(e=Bn(e));var t=e.r/255,n=e.g/255,r=e.b/255,i=(Li*r+Ni*t-Pi*n)/(Li+Ni-Pi),o=r-i,a=(ft*(n-i)-Vn*o)/Yt,s=Math.sqrt(a*a+o*o)/(ft*i*(1-i)),c=s?Math.atan2(a,o)*Fi-120:NaN;return new Fe(c<0?c+360:c,s,i,e.opacity)}function jt(e,t,n,r){return arguments.length===1?fc(e):new Fe(e,t,n,r??1)}function Fe(e,t,n,r){this.h=+e,this.s=+t,this.l=+n,this.opacity=+r}Xe(Fe,jt,dt(Ie,{brighter(e){return e=e==null?je:Math.pow(je,e),new Fe(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?He:Math.pow(He,e),new Fe(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=isNaN(this.h)?0:(this.h+120)*zi,t=+this.l,n=isNaN(this.s)?0:this.s*t*(1-t),r=Math.cos(e),i=Math.sin(e);return new te(255*(t+n*(Yi*r+qn*i)),255*(t+n*(Vn*r+Yt*i)),255*(t+n*(ft*r)),this.opacity)}}));function Wi(e,t,n,r,i){var o=e*e,a=o*e;return((1-3*e+3*o-a)*t+(4-6*o+3*a)*n+(1+3*e+3*o-3*a)*r+a*i)/6}function dc(e){var t=e.length-1;return function(n){var r=n<=0?n=0:n>=1?(n=1,t-1):Math.floor(n*t),i=e[r],o=e[r+1],a=r>0?e[r-1]:2*i-o,s=r<t-1?e[r+2]:2*o-i;return Wi((n-r/t)*t,a,i,o,s)}}function hc(e){var t=e.length;return function(n){var r=Math.floor(((n%=1)<0?++n:n)*t),i=e[(r+t-1)%t],o=e[r%t],a=e[(r+1)%t],s=e[(r+2)%t];return Wi((n-r/t)*t,i,o,a,s)}}var Gn=e=>()=>e;function Ji(e,t){return function(n){return e+n*t}}function pc(e,t,n){return e=Math.pow(e,n),t=Math.pow(t,n)-e,n=1/n,function(r){return Math.pow(e+r*t,n)}}function Yn(e,t){var n=t-e;return n?Ji(e,n>180||n<-180?n-360*Math.round(n/360):n):Gn(isNaN(e)?t:e)}function gc(e){return(e=+e)==1?le:function(t,n){return n-t?pc(t,n,e):Gn(isNaN(t)?n:t)}}function le(e,t){var n=t-e;return n?Ji(e,n):Gn(isNaN(e)?t:e)}var jn=(function e(t){var n=gc(t);function r(i,o){var a=n((i=ht(i)).r,(o=ht(o)).r),s=n(i.g,o.g),c=n(i.b,o.b),u=le(i.opacity,o.opacity);return function(h){return i.r=a(h),i.g=s(h),i.b=c(h),i.opacity=u(h),i+""}}return r.gamma=e,r})(1);function Qi(e){return function(t){var n=t.length,r=new Array(n),i=new Array(n),o=new Array(n),a,s;for(a=0;a<n;++a)s=ht(t[a]),r[a]=s.r||0,i[a]=s.g||0,o[a]=s.b||0;return r=e(r),i=e(i),o=e(o),s.opacity=1,function(c){return s.r=r(c),s.g=i(c),s.b=o(c),s+""}}}var Uh=Qi(dc),Kh=Qi(hc);function Ce(e,t){return e=+e,t=+t,function(n){return e*(1-n)+t*n}}var Kn=/[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,Un=new RegExp(Kn.source,"g");function mc(e){return function(){return e}}function _c(e){return function(t){return e(t)+""}}function eo(e,t){var n=Kn.lastIndex=Un.lastIndex=0,r,i,o,a=-1,s=[],c=[];for(e=e+"",t=t+"";(r=Kn.exec(e))&&(i=Un.exec(t));)(o=i.index)>n&&(o=t.slice(n,o),s[a]?s[a]+=o:s[++a]=o),(r=r[0])===(i=i[0])?s[a]?s[a]+=i:s[++a]=i:(s[++a]=null,c.push({i:a,x:Ce(r,i)})),n=Un.lastIndex;return n<t.length&&(o=t.slice(n),s[a]?s[a]+=o:s[++a]=o),s.length<2?c[0]?_c(c[0].x):mc(t):(t=c.length,function(u){for(var h=0,d;h<t;++h)s[(d=c[h]).i]=d.x(u);return s.join("")})}var ji=180/Math.PI,Zn={translateX:0,translateY:0,rotate:0,skewX:0,scaleX:1,scaleY:1};function to(e,t,n,r,i,o){var a,s,c;return(a=Math.sqrt(e*e+t*t))&&(e/=a,t/=a),(c=e*n+t*r)&&(n-=e*c,r-=t*c),(s=Math.sqrt(n*n+r*r))&&(n/=s,r/=s,c/=s),e*r<t*n&&(e=-e,t=-t,c=-c,a=-a),{translateX:i,translateY:o,rotate:Math.atan2(t,e)*ji,skewX:Math.atan(c)*ji,scaleX:a,scaleY:s}}var Xt;function yc(e){let t=new(typeof DOMMatrix=="function"?DOMMatrix:WebKitCSSMatrix)(e+"");return t.isIdentity?Zn:to(t.a,t.b,t.c,t.d,t.e,t.f)}function vc(e){return e==null||(Xt||(Xt=document.createElementNS("http://www.w3.org/2000/svg","g")),Xt.setAttribute("transform",e),!(e=Xt.transform.baseVal.consolidate()))?Zn:(e=e.matrix,to(e.a,e.b,e.c,e.d,e.e,e.f))}function no(e,t,n,r){function i(u){return u.length?u.pop()+" ":""}function o(u,h,d,f,l,p){if(u!==d||h!==f){var g=l.push("translate(",null,t,null,n);p.push({i:g-4,x:Ce(u,d)},{i:g-2,x:Ce(h,f)})}else(d||f)&&l.push("translate("+d+t+f+n)}function a(u,h,d,f){u!==h?(u-h>180?h+=360:h-u>180&&(u+=360),f.push({i:d.push(i(d)+"rotate(",null,r)-2,x:Ce(u,h)})):h&&d.push(i(d)+"rotate("+h+r)}function s(u,h,d,f){u!==h?f.push({i:d.push(i(d)+"skewX(",null,r)-2,x:Ce(u,h)}):h&&d.push(i(d)+"skewX("+h+r)}function c(u,h,d,f,l,p){if(u!==d||h!==f){var g=l.push(i(l)+"scale(",null,",",null,")");p.push({i:g-4,x:Ce(u,d)},{i:g-2,x:Ce(h,f)})}else(d!==1||f!==1)&&l.push(i(l)+"scale("+d+","+f+")")}return function(u,h){var d=[],f=[];return u=e(u),h=e(h),o(u.translateX,u.translateY,h.translateX,h.translateY,d,f),a(u.rotate,h.rotate,d,f),s(u.skewX,h.skewX,d,f),c(u.scaleX,u.scaleY,h.scaleX,h.scaleY,d,f),u=h=null,function(l){for(var p=-1,g=f.length,m;++p<g;)d[(m=f[p]).i]=m.x(l);return d.join("")}}}var ro=no(yc,"px, ","px)","deg)"),io=no(vc,", ",")",")"),bc=1e-12;function Xi(e){return((e=Math.exp(e))+1/e)/2}function xc(e){return((e=Math.exp(e))-1/e)/2}function wc(e){return((e=Math.exp(2*e))-1)/(e+1)}var oo=(function e(t,n,r){function i(o,a){var s=o[0],c=o[1],u=o[2],h=a[0],d=a[1],f=a[2],l=h-s,p=d-c,g=l*l+p*p,m,y;if(g<bc)y=Math.log(f/u)/t,m=function(x){return[s+x*l,c+x*p,u*Math.exp(t*x*y)]};else{var v=Math.sqrt(g),_=(f*f-u*u+r*g)/(2*u*n*v),k=(f*f-u*u-r*g)/(2*f*n*v),O=Math.log(Math.sqrt(_*_+1)-_),L=Math.log(Math.sqrt(k*k+1)-k);y=(L-O)/t,m=function(x){var w=x*y,D=Xi(O),R=u/(n*v)*(D*wc(t*w+O)-xc(O));return[s+R*l,c+R*p,u*D/Xi(t*w+O)]}}return m.duration=Math.abs(y)*1e3*t/Math.SQRT2,m}return i.rho=function(o){var a=Math.max(.001,+o),s=a*a,c=s*s;return e(a,s,c)},i})(Math.SQRT2,2,4);function ao(e){return function(t,n){var r=e((t=Zt(t)).h,(n=Zt(n)).h),i=le(t.s,n.s),o=le(t.l,n.l),a=le(t.opacity,n.opacity);return function(s){return t.h=r(s),t.s=i(s),t.l=o(s),t.opacity=a(s),t+""}}}var Zh=ao(Yn),Gh=ao(le);function so(e){return function(t,n){var r=e((t=Gt(t)).h,(n=Gt(n)).h),i=le(t.c,n.c),o=le(t.l,n.l),a=le(t.opacity,n.opacity);return function(s){return t.h=r(s),t.c=i(s),t.l=o(s),t.opacity=a(s),t+""}}}var Yh=so(Yn),jh=so(le);function lo(e){return(function t(n){n=+n;function r(i,o){var a=e((i=jt(i)).h,(o=jt(o)).h),s=le(i.s,o.s),c=le(i.l,o.l),u=le(i.opacity,o.opacity);return function(h){return i.h=a(h),i.s=s(h),i.l=c(Math.pow(h,n)),i.opacity=u(h),i+""}}return r.gamma=t,r})(1)}var Xh=lo(Yn),Wh=lo(le);var We=0,gt=0,pt=0,uo=1e3,Wt,mt,Jt=0,qe=0,en=0,_t=typeof performance=="object"&&performance.now?performance:Date,fo=typeof window=="object"&&window.requestAnimationFrame?window.requestAnimationFrame.bind(window):function(e){setTimeout(e,17)};function tn(){return qe||(fo(kc),qe=_t.now()+en)}function kc(){qe=0}function Qt(){this._call=this._time=this._next=null}Qt.prototype=Wn.prototype={constructor:Qt,restart:function(e,t,n){if(typeof e!="function")throw new TypeError("callback is not a function");n=(n==null?tn():+n)+(t==null?0:+t),!this._next&&mt!==this&&(mt?mt._next=this:Wt=this,mt=this),this._call=e,this._time=n,Xn()},stop:function(){this._call&&(this._call=null,this._time=1/0,Xn())}};function Wn(e,t,n){var r=new Qt;return r.restart(e,t,n),r}function Cc(){tn(),++We;for(var e=Wt,t;e;)(t=qe-e._time)>=0&&e._call.call(void 0,t),e=e._next;--We}function co(){qe=(Jt=_t.now())+en,We=gt=0;try{Cc()}finally{We=0,Ec(),qe=0}}function Sc(){var e=_t.now(),t=e-Jt;t>uo&&(en-=t,Jt=e)}function Ec(){for(var e,t=Wt,n,r=1/0;t;)t._call?(r>t._time&&(r=t._time),e=t,t=t._next):(n=t._next,t._next=null,t=e?e._next=n:Wt=n);mt=e,Xn(r)}function Xn(e){if(!We){gt&&(gt=clearTimeout(gt));var t=e-qe;t>24?(e<1/0&&(gt=setTimeout(co,Math.ceil(e-_t.now()-en)+1)),pt&&(pt=clearInterval(pt))):(pt||(Jt=_t.now(),pt=setInterval(Sc,uo)),We=1,fo(co))}}function Jn(e,t,n){var r=new Qt;return t=t==null?0:+t,r.restart(i=>{r.stop(),e(i+t)},t,n),r}function po(e){return((e*=2)<=1?e*e*e:(e-=2)*e*e+2)/2}var Qn=3,ep=(function e(t){t=+t;function n(r){return Math.pow(r,t)}return n.exponent=e,n})(Qn),tp=(function e(t){t=+t;function n(r){return 1-Math.pow(1-r,t)}return n.exponent=e,n})(Qn),np=(function e(t){t=+t;function n(r){return((r*=2)<=1?Math.pow(r,t):2-Math.pow(2-r,t))/2}return n.exponent=e,n})(Qn),Mc=Math.PI,rp=Mc/2;function nn(e){return(Math.pow(2,-10*e)-.0009765625)*1.0009775171065494}var ho=4/11,ip=6/11,op=8/11,ap=3/4,sp=9/11,lp=10/11,cp=15/16,up=21/22,fp=63/64,dp=1/ho/ho;var er=1.70158,hp=(function e(t){t=+t;function n(r){return(r=+r)*r*(t*(r-1)+r)}return n.overshoot=e,n})(er),pp=(function e(t){t=+t;function n(r){return--r*r*((r+1)*t+r)+1}return n.overshoot=e,n})(er),gp=(function e(t){t=+t;function n(r){return((r*=2)<1?r*r*((t+1)*r-t):(r-=2)*r*((t+1)*r+t)+2)/2}return n.overshoot=e,n})(er),Je=2*Math.PI,tr=1,nr=.3,mp=(function e(t,n){var r=Math.asin(1/(t=Math.max(1,t)))*(n/=Je);function i(o){return t*nn(- --o)*Math.sin((r-o)/n)}return i.amplitude=function(o){return e(o,n*Je)},i.period=function(o){return e(t,o)},i})(tr,nr),_p=(function e(t,n){var r=Math.asin(1/(t=Math.max(1,t)))*(n/=Je);function i(o){return 1-t*nn(o=+o)*Math.sin((o+r)/n)}return i.amplitude=function(o){return e(o,n*Je)},i.period=function(o){return e(t,o)},i})(tr,nr),yp=(function e(t,n){var r=Math.asin(1/(t=Math.max(1,t)))*(n/=Je);function i(o){return((o=o*2-1)<0?t*nn(-o)*Math.sin((r-o)/n):2-t*nn(o)*Math.sin((r+o)/n))/2}return i.amplitude=function(o){return e(o,n*Je)},i.period=function(o){return e(t,o)},i})(tr,nr);var Ac=lt("start","end","cancel","interrupt"),Tc=[],_o=0,go=1,rr=2,rn=3,mo=4,ir=5,on=6;function an(e,t,n,r,i,o){var a=e.__transition;if(!a)e.__transition={};else if(n in a)return;Ic(e,n,{name:t,index:r,group:i,on:Ac,tween:Tc,time:o.time,delay:o.delay,duration:o.duration,ease:o.ease,timer:null,state:_o})}function or(e,t){var n=he(e,t);if(n.state>_o)throw new Error("too late; already scheduled");return n}function ve(e,t){var n=he(e,t);if(n.state>rn)throw new Error("too late; already running");return n}function he(e,t){var n=e.__transition;if(!n||!(n=n[t]))throw new Error("transition not found");return n}function Ic(e,t,n){var r=e.__transition,i;r[t]=n,n.timer=Wn(o,0,n.time);function o(u){n.state=go,n.timer.restart(a,n.delay,n.time),n.delay<=u&&a(u-n.delay)}function a(u){var h,d,f,l;if(n.state!==go)return c();for(h in r)if(l=r[h],l.name===n.name){if(l.state===rn)return Jn(a);l.state===mo?(l.state=on,l.timer.stop(),l.on.call("interrupt",e,e.__data__,l.index,l.group),delete r[h]):+h<t&&(l.state=on,l.timer.stop(),l.on.call("cancel",e,e.__data__,l.index,l.group),delete r[h])}if(Jn(function(){n.state===rn&&(n.state=mo,n.timer.restart(s,n.delay,n.time),s(u))}),n.state=rr,n.on.call("start",e,e.__data__,n.index,n.group),n.state===rr){for(n.state=rn,i=new Array(f=n.tween.length),h=0,d=-1;h<f;++h)(l=n.tween[h].value.call(e,e.__data__,n.index,n.group))&&(i[++d]=l);i.length=d+1}}function s(u){for(var h=u<n.duration?n.ease.call(null,u/n.duration):(n.timer.restart(c),n.state=ir,1),d=-1,f=i.length;++d<f;)i[d].call(e,h);n.state===ir&&(n.on.call("end",e,e.__data__,n.index,n.group),c())}function c(){n.state=on,n.timer.stop(),delete r[t];for(var u in r)return;delete e.__transition}}function yt(e,t){var n=e.__transition,r,i,o=!0,a;if(n){t=t==null?null:t+"";for(a in n){if((r=n[a]).name!==t){o=!1;continue}i=r.state>rr&&r.state<ir,r.state=on,r.timer.stop(),r.on.call(i?"interrupt":"cancel",e,e.__data__,r.index,r.group),delete n[a]}o&&delete e.__transition}}function $c(e){return this.each(function(){yt(this,e)})}function Dc(e,t){var n,r;return function(){var i=ve(this,e),o=i.tween;if(o!==n){r=n=o;for(var a=0,s=r.length;a<s;++a)if(r[a].name===t){r=r.slice(),r.splice(a,1);break}}i.tween=r}}function Rc(e,t,n){var r,i;if(typeof n!="function")throw new Error;return function(){var o=ve(this,e),a=o.tween;if(a!==r){i=(r=a).slice();for(var s={name:t,value:n},c=0,u=i.length;c<u;++c)if(i[c].name===t){i[c]=s;break}c===u&&i.push(s)}o.tween=i}}function Nc(e,t){var n=this._id;if(e+="",arguments.length<2){for(var r=he(this.node(),n).tween,i=0,o=r.length,a;i<o;++i)if((a=r[i]).name===e)return a.value;return null}return this.each((t==null?Dc:Rc)(n,e,t))}function ar(e,t,n){var r=e._id;return e.each(function(){var i=ve(this,r);(i.value||(i.value={}))[t]=n.apply(this,arguments)}),function(i){return he(i,r).value[t]}}function yo(e,t){var n;return(typeof t=="number"?Ce:t instanceof Be?jn:(n=Be(t))?(t=n,jn):eo)(e,t)}function Pc(e){return function(){this.removeAttribute(e)}}function Lc(e){return function(){this.removeAttributeNS(e.space,e.local)}}function Oc(e,t,n){var r,i=n+"",o;return function(){var a=this.getAttribute(e);return a===i?null:a===r?o:o=t(r=a,n)}}function zc(e,t,n){var r,i=n+"",o;return function(){var a=this.getAttributeNS(e.space,e.local);return a===i?null:a===r?o:o=t(r=a,n)}}function Fc(e,t,n){var r,i,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttribute(e):(a=this.getAttribute(e),c=s+"",a===c?null:a===r&&c===i?o:(i=c,o=t(r=a,s)))}}function Hc(e,t,n){var r,i,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttributeNS(e.space,e.local):(a=this.getAttributeNS(e.space,e.local),c=s+"",a===c?null:a===r&&c===i?o:(i=c,o=t(r=a,s)))}}function Bc(e,t){var n=ct(e),r=n==="transform"?io:yo;return this.attrTween(e,typeof t=="function"?(n.local?Hc:Fc)(n,r,ar(this,"attr."+e,t)):t==null?(n.local?Lc:Pc)(n):(n.local?zc:Oc)(n,r,t))}function qc(e,t){return function(n){this.setAttribute(e,t.call(this,n))}}function Vc(e,t){return function(n){this.setAttributeNS(e.space,e.local,t.call(this,n))}}function Uc(e,t){var n,r;function i(){var o=t.apply(this,arguments);return o!==r&&(n=(r=o)&&Vc(e,o)),n}return i._value=t,i}function Kc(e,t){var n,r;function i(){var o=t.apply(this,arguments);return o!==r&&(n=(r=o)&&qc(e,o)),n}return i._value=t,i}function Zc(e,t){var n="attr."+e;if(arguments.length<2)return(n=this.tween(n))&&n._value;if(t==null)return this.tween(n,null);if(typeof t!="function")throw new Error;var r=ct(e);return this.tween(n,(r.local?Uc:Kc)(r,t))}function Gc(e,t){return function(){or(this,e).delay=+t.apply(this,arguments)}}function Yc(e,t){return t=+t,function(){or(this,e).delay=t}}function jc(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?Gc:Yc)(t,e)):he(this.node(),t).delay}function Xc(e,t){return function(){ve(this,e).duration=+t.apply(this,arguments)}}function Wc(e,t){return t=+t,function(){ve(this,e).duration=t}}function Jc(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?Xc:Wc)(t,e)):he(this.node(),t).duration}function Qc(e,t){if(typeof t!="function")throw new Error;return function(){ve(this,e).ease=t}}function eu(e){var t=this._id;return arguments.length?this.each(Qc(t,e)):he(this.node(),t).ease}function tu(e,t){return function(){var n=t.apply(this,arguments);if(typeof n!="function")throw new Error;ve(this,e).ease=n}}function nu(e){if(typeof e!="function")throw new Error;return this.each(tu(this._id,e))}function ru(e){typeof e!="function"&&(e=Dn(e));for(var t=this._groups,n=t.length,r=new Array(n),i=0;i<n;++i)for(var o=t[i],a=o.length,s=r[i]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new Ee(r,this._parents,this._name,this._id)}function iu(e){if(e._id!==this._id)throw new Error;for(var t=this._groups,n=e._groups,r=t.length,i=n.length,o=Math.min(r,i),a=new Array(r),s=0;s<o;++s)for(var c=t[s],u=n[s],h=c.length,d=a[s]=new Array(h),f,l=0;l<h;++l)(f=c[l]||u[l])&&(d[l]=f);for(;s<r;++s)a[s]=t[s];return new Ee(a,this._parents,this._name,this._id)}function ou(e){return(e+"").trim().split(/^|\s+/).every(function(t){var n=t.indexOf(".");return n>=0&&(t=t.slice(0,n)),!t||t==="start"})}function au(e,t,n){var r,i,o=ou(t)?or:ve;return function(){var a=o(this,e),s=a.on;s!==r&&(i=(r=s).copy()).on(t,n),a.on=i}}function su(e,t){var n=this._id;return arguments.length<2?he(this.node(),n).on.on(e):this.each(au(n,e,t))}function lu(e){return function(){var t=this.parentNode;for(var n in this.__transition)if(+n!==e)return;t&&t.removeChild(this)}}function cu(){return this.on("end.remove",lu(this._id))}function uu(e){var t=this._name,n=this._id;typeof e!="function"&&(e=Bt(e));for(var r=this._groups,i=r.length,o=new Array(i),a=0;a<i;++a)for(var s=r[a],c=s.length,u=o[a]=new Array(c),h,d,f=0;f<c;++f)(h=s[f])&&(d=e.call(h,h.__data__,f,s))&&("__data__"in h&&(d.__data__=h.__data__),u[f]=d,an(u[f],t,n,f,u,he(h,n)));return new Ee(o,this._parents,t,n)}function fu(e){var t=this._name,n=this._id;typeof e!="function"&&(e=$n(e));for(var r=this._groups,i=r.length,o=[],a=[],s=0;s<i;++s)for(var c=r[s],u=c.length,h,d=0;d<u;++d)if(h=c[d]){for(var f=e.call(h,h.__data__,d,c),l,p=he(h,n),g=0,m=f.length;g<m;++g)(l=f[g])&&an(l,t,n,g,f,p);o.push(f),a.push(h)}return new Ee(o,a,t,n)}var du=Le.prototype.constructor;function hu(){return new du(this._groups,this._parents)}function pu(e,t){var n,r,i;return function(){var o=Pe(this,e),a=(this.style.removeProperty(e),Pe(this,e));return o===a?null:o===n&&a===r?i:i=t(n=o,r=a)}}function vo(e){return function(){this.style.removeProperty(e)}}function gu(e,t,n){var r,i=n+"",o;return function(){var a=Pe(this,e);return a===i?null:a===r?o:o=t(r=a,n)}}function mu(e,t,n){var r,i,o;return function(){var a=Pe(this,e),s=n(this),c=s+"";return s==null&&(c=s=(this.style.removeProperty(e),Pe(this,e))),a===c?null:a===r&&c===i?o:(i=c,o=t(r=a,s))}}function _u(e,t){var n,r,i,o="style."+t,a="end."+o,s;return function(){var c=ve(this,e),u=c.on,h=c.value[o]==null?s||(s=vo(t)):void 0;(u!==n||i!==h)&&(r=(n=u).copy()).on(a,i=h),c.on=r}}function yu(e,t,n){var r=(e+="")=="transform"?ro:yo;return t==null?this.styleTween(e,pu(e,r)).on("end.style."+e,vo(e)):typeof t=="function"?this.styleTween(e,mu(e,r,ar(this,"style."+e,t))).each(_u(this._id,e)):this.styleTween(e,gu(e,r,t),n).on("end.style."+e,null)}function vu(e,t,n){return function(r){this.style.setProperty(e,t.call(this,r),n)}}function bu(e,t,n){var r,i;function o(){var a=t.apply(this,arguments);return a!==i&&(r=(i=a)&&vu(e,a,n)),r}return o._value=t,o}function xu(e,t,n){var r="style."+(e+="");if(arguments.length<2)return(r=this.tween(r))&&r._value;if(t==null)return this.tween(r,null);if(typeof t!="function")throw new Error;return this.tween(r,bu(e,t,n??""))}function wu(e){return function(){this.textContent=e}}function ku(e){return function(){var t=e(this);this.textContent=t??""}}function Cu(e){return this.tween("text",typeof e=="function"?ku(ar(this,"text",e)):wu(e==null?"":e+""))}function Su(e){return function(t){this.textContent=e.call(this,t)}}function Eu(e){var t,n;function r(){var i=e.apply(this,arguments);return i!==n&&(t=(n=i)&&Su(i)),t}return r._value=e,r}function Mu(e){var t="text";if(arguments.length<1)return(t=this.tween(t))&&t._value;if(e==null)return this.tween(t,null);if(typeof e!="function")throw new Error;return this.tween(t,Eu(e))}function Au(){for(var e=this._name,t=this._id,n=bo(),r=this._groups,i=r.length,o=0;o<i;++o)for(var a=r[o],s=a.length,c,u=0;u<s;++u)if(c=a[u]){var h=he(c,t);an(c,e,n,u,a,{time:h.time+h.delay+h.duration,delay:0,duration:h.duration,ease:h.ease})}return new Ee(r,this._parents,e,n)}function Tu(){var e,t,n=this,r=n._id,i=n.size();return new Promise(function(o,a){var s={value:a},c={value:function(){--i===0&&o()}};n.each(function(){var u=ve(this,r),h=u.on;h!==e&&(t=(e=h).copy(),t._.cancel.push(s),t._.interrupt.push(s),t._.end.push(c)),u.on=t}),i===0&&o()})}var Iu=0;function Ee(e,t,n,r){this._groups=e,this._parents=t,this._name=n,this._id=r}function $u(e){return Le().transition(e)}function bo(){return++Iu}var Se=Le.prototype;Ee.prototype=$u.prototype={constructor:Ee,select:uu,selectAll:fu,selectChild:Se.selectChild,selectChildren:Se.selectChildren,filter:ru,merge:iu,selection:hu,transition:Au,call:Se.call,nodes:Se.nodes,node:Se.node,size:Se.size,empty:Se.empty,each:Se.each,on:su,attr:Bc,attrTween:Zc,style:yu,styleTween:xu,text:Cu,textTween:Mu,remove:cu,tween:Nc,delay:jc,duration:Jc,ease:eu,easeVarying:nu,end:Tu,[Symbol.iterator]:Se[Symbol.iterator]};var Du={time:null,delay:0,duration:250,ease:po};function Ru(e,t){for(var n;!(n=e.__transition)||!(n=n[t]);)if(!(e=e.parentNode))throw new Error(`transition ${t} not found`);return n}function Nu(e){var t,n;e instanceof Ee?(t=e._id,e=e._name):(t=bo(),(n=Du).time=tn(),e=e==null?null:e+"");for(var r=this._groups,i=r.length,o=0;o<i;++o)for(var a=r[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&an(c,e,t,u,a,n||Ru(c,t));return new Ee(r,this._parents,e,t)}Le.prototype.interrupt=$c;Le.prototype.transition=Nu;var vt=Math.PI,sr=2*vt,Ve=1e-6,Pu=sr-Ve;function xo(e){this._+=e[0];for(let t=1,n=e.length;t<n;++t)this._+=arguments[t]+e[t]}function Lu(e){let t=Math.floor(e);if(!(t>=0))throw new Error(`invalid digits: ${e}`);if(t>15)return xo;let n=10**t;return function(r){this._+=r[0];for(let i=1,o=r.length;i<o;++i)this._+=Math.round(arguments[i]*n)/n+r[i]}}function wo(e,t,n,r){return e===n&&t===r}function Ou(e){let t=Math.floor(e);if(!(t<=15))return wo;let n=10**t,r=function(i){return Math.round(i*n)};return function(i,o,a,s){return r(i)===r(a)&&r(o)===r(s)}}var Qe=class{constructor(t){this._x0=this._y0=this._x1=this._y1=null,this._="",this._append=t==null?xo:Lu(t),this._equal=t==null?wo:Ou(t)}moveTo(t,n){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}`}closePath(){this._x1!==null&&(this._x1=this._x0,this._y1=this._y0,this._append`Z`)}lineTo(t,n){this._append`L${this._x1=+t},${this._y1=+n}`}quadraticCurveTo(t,n,r,i){this._append`Q${+t},${+n},${this._x1=+r},${this._y1=+i}`}bezierCurveTo(t,n,r,i,o,a){this._append`C${+t},${+n},${+r},${+i},${this._x1=+o},${this._y1=+a}`}arcTo(t,n,r,i,o){if(t=+t,n=+n,r=+r,i=+i,o=+o,o<0)throw new Error(`negative radius: ${o}`);let a=this._x1,s=this._y1,c=r-t,u=i-n,h=a-t,d=s-n,f=h*h+d*d;if(this._x1===null)this._append`M${this._x1=t},${this._y1=n}`;else if(f>Ve)if(!(Math.abs(d*c-u*h)>Ve)||!o)this._append`L${this._x1=t},${this._y1=n}`;else{let l=r-a,p=i-s,g=c*c+u*u,m=l*l+p*p,y=Math.sqrt(g),v=Math.sqrt(f),_=o*Math.tan((vt-Math.acos((g+f-m)/(2*y*v)))/2),k=_/v,O=_/y;Math.abs(k-1)>Ve&&this._append`L${t+k*h},${n+k*d}`,this._append`A${o},${o},0,0,${+(d*l>h*p)},${this._x1=t+O*c},${this._y1=n+O*u}`}}arc(t,n,r,i,o,a){if(t=+t,n=+n,r=+r,a=!!a,r<0)throw new Error(`negative radius: ${r}`);let s=r*Math.cos(i),c=r*Math.sin(i),u=t+s,h=n+c,d=1^a,f=a?i-o:o-i;if(this._x1===null?this._append`M${u},${h}`:(Math.abs(this._x1-u)>Ve||Math.abs(this._y1-h)>Ve)&&this._append`L${u},${h}`,!!r){if(f<0&&(f=f%sr+sr),f>Pu)this._append`A${r},${r},0,1,${d},${t-s},${n-c}A${r},${r},0,1,${d},${this._x1=u},${this._y1=h}`;else if(f>Ve){let l=t+r*Math.cos(o),p=n+r*Math.sin(o);if(f>=vt&&this._equal(u,h,l,p)){f/=2;let g=i+f;this._append`A${r},${r},0,${+(f>=vt)},${d},${t+r*Math.cos(g)},${n+r*Math.sin(g)}`}this._append`A${r},${r},0,${+(f>=vt)},${d},${this._x1=l},${this._y1=p}`}}}rect(t,n,r,i){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}h${r=+r}v${+i}h${-r}Z`}toString(){return this._}};function zu(){return new Qe}zu.prototype=Qe.prototype;function Fu(e){var t=0,n=e.children,r=n&&n.length;if(!r)t=1;else for(;--r>=0;)t+=n[r].value;e.value=t}function Hu(){return this.eachAfter(Fu)}function Bu(e,t){let n=-1;for(let r of this)e.call(t,r,++n,this);return this}function qu(e,t){for(var n=this,r=[n],i,o,a=-1;n=r.pop();)if(e.call(t,n,++a,this),i=n.children)for(o=i.length-1;o>=0;--o)r.push(i[o]);return this}function Vu(e,t){for(var n=this,r=[n],i=[],o,a,s,c=-1;n=r.pop();)if(i.push(n),o=n.children)for(a=0,s=o.length;a<s;++a)r.push(o[a]);for(;n=i.pop();)e.call(t,n,++c,this);return this}function Uu(e,t){let n=-1;for(let r of this)if(e.call(t,r,++n,this))return r}function Ku(e){return this.eachAfter(function(t){for(var n=+e(t.data)||0,r=t.children,i=r&&r.length;--i>=0;)n+=r[i].value;t.value=n})}function Zu(e){return this.eachBefore(function(t){t.children&&t.children.sort(e)})}function Gu(e){for(var t=this,n=Yu(t,e),r=[t];t!==n;)t=t.parent,r.push(t);for(var i=r.length;e!==n;)r.splice(i,0,e),e=e.parent;return r}function Yu(e,t){if(e===t)return e;var n=e.ancestors(),r=t.ancestors(),i=null;for(e=n.pop(),t=r.pop();e===t;)i=e,e=n.pop(),t=r.pop();return i}function ju(){for(var e=this,t=[e];e=e.parent;)t.push(e);return t}function Xu(){return Array.from(this)}function Wu(){var e=[];return this.eachBefore(function(t){t.children||e.push(t)}),e}function Ju(){var e=this,t=[];return e.each(function(n){n!==e&&t.push({source:n.parent,target:n})}),t}function*Qu(){var e=this,t,n=[e],r,i,o;do for(t=n.reverse(),n=[];e=t.pop();)if(yield e,r=e.children)for(i=0,o=r.length;i<o;++i)n.push(r[i]);while(n.length)}function Ue(e,t){e instanceof Map?(e=[void 0,e],t===void 0&&(t=nf)):t===void 0&&(t=tf);for(var n=new bt(e),r,i=[n],o,a,s,c;r=i.pop();)if((a=t(r.data))&&(c=(a=Array.from(a)).length))for(r.children=a,s=c-1;s>=0;--s)i.push(o=a[s]=new bt(a[s])),o.parent=r,o.depth=r.depth+1;return n.eachBefore(of)}function ef(){return Ue(this).eachBefore(rf)}function tf(e){return e.children}function nf(e){return Array.isArray(e)?e[1]:null}function rf(e){e.data.value!==void 0&&(e.value=e.data.value),e.data=e.data.data}function of(e){var t=0;do e.height=t;while((e=e.parent)&&e.height<++t)}function bt(e){this.data=e,this.depth=this.height=0,this.parent=null}bt.prototype=Ue.prototype={constructor:bt,count:Hu,each:Bu,eachAfter:Vu,eachBefore:qu,find:Uu,sum:Ku,sort:Zu,path:Gu,ancestors:ju,descendants:Xu,leaves:Wu,links:Ju,copy:ef,[Symbol.iterator]:Qu};function ko(e,t,n,r,i){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(r-t)/e.value;++s<c;)a=o[s],a.y0=n,a.y1=i,a.x0=t,a.x1=t+=a.value*u}function af(e,t){return e.parent===t.parent?1:2}function lr(e){var t=e.children;return t?t[0]:e.t}function cr(e){var t=e.children;return t?t[t.length-1]:e.t}function sf(e,t,n){var r=n/(t.i-e.i);t.c-=r,t.s+=n,e.c+=r,t.z+=n,t.m+=n}function lf(e){for(var t=0,n=0,r=e.children,i=r.length,o;--i>=0;)o=r[i],o.z+=t,o.m+=t,t+=o.s+(n+=o.c)}function cf(e,t,n){return e.a.parent===t.parent?e.a:n}function sn(e,t){this._=e,this.parent=null,this.children=null,this.A=null,this.a=this,this.z=0,this.m=0,this.c=0,this.s=0,this.t=null,this.i=t}sn.prototype=Object.create(bt.prototype);function uf(e){for(var t=new sn(e,0),n,r=[t],i,o,a,s;n=r.pop();)if(o=n._.children)for(n.children=new Array(s=o.length),a=s-1;a>=0;--a)r.push(i=n.children[a]=new sn(o[a],a)),i.parent=n;return(t.parent=new sn(null,0)).children=[t],t}function Co(){var e=af,t=1,n=1,r=null;function i(u){var h=uf(u);if(h.eachAfter(o),h.parent.m=-h.z,h.eachBefore(a),r)u.eachBefore(c);else{var d=u,f=u,l=u;u.eachBefore(function(v){v.x<d.x&&(d=v),v.x>f.x&&(f=v),v.depth>l.depth&&(l=v)});var p=d===f?1:e(d,f)/2,g=p-d.x,m=t/(f.x+p+g),y=n/(l.depth||1);u.eachBefore(function(v){v.x=(v.x+g)*m,v.y=v.depth*y})}return u}function o(u){var h=u.children,d=u.parent.children,f=u.i?d[u.i-1]:null;if(h){lf(u);var l=(h[0].z+h[h.length-1].z)/2;f?(u.z=f.z+e(u._,f._),u.m=u.z-l):u.z=l}else f&&(u.z=f.z+e(u._,f._));u.parent.A=s(u,f,u.parent.A||d[0])}function a(u){u._.x=u.z+u.parent.m,u.m+=u.parent.m}function s(u,h,d){if(h){for(var f=u,l=u,p=h,g=f.parent.children[0],m=f.m,y=l.m,v=p.m,_=g.m,k;p=cr(p),f=lr(f),p&&f;)g=lr(g),l=cr(l),l.a=u,k=p.z+v-f.z-m+e(p._,f._),k>0&&(sf(cf(p,u,d),u,k),m+=k,y+=k),v+=p.m,m+=f.m,_+=g.m,y+=l.m;p&&!cr(l)&&(l.t=p,l.m+=v-y),f&&!lr(g)&&(g.t=f,g.m+=m-_,d=u)}return d}function c(u){u.x*=t,u.y=u.depth*n}return i.separation=function(u){return arguments.length?(e=u,i):e},i.size=function(u){return arguments.length?(r=!1,t=+u[0],n=+u[1],i):r?null:[t,n]},i.nodeSize=function(u){return arguments.length?(r=!0,t=+u[0],n=+u[1],i):r?[t,n]:null},i}function So(e,t,n,r,i){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(i-n)/e.value;++s<c;)a=o[s],a.x0=t,a.x1=r,a.y0=n,a.y1=n+=a.value*u}var Eo=(1+Math.sqrt(5))/2;function Mo(e,t,n,r,i,o){for(var a=[],s=t.children,c,u,h=0,d=0,f=s.length,l,p,g=t.value,m,y,v,_,k,O,L;h<f;){l=i-n,p=o-r;do m=s[d++].value;while(!m&&d<f);for(y=v=m,O=Math.max(p/l,l/p)/(g*e),L=m*m*O,k=Math.max(v/L,L/y);d<f;++d){if(m+=u=s[d].value,u<y&&(y=u),u>v&&(v=u),L=m*m*O,_=Math.max(v/L,L/y),_>k){m-=u;break}k=_}a.push(c={value:m,dice:l<p,children:s.slice(h,d)}),c.dice?ko(c,n,r,i,g?r+=p*m/g:o):So(c,n,r,g?n+=l*m/g:i,o),g-=m,h=d}return a}var Ap=(function e(t){function n(r,i,o,a,s){Mo(t,r,i,o,a,s)}return n.ratio=function(r){return e((r=+r)>1?r:1)},n})(Eo);var Tp=(function e(t){function n(r,i,o,a,s){if((c=r._squarify)&&c.ratio===t)for(var c,u,h,d,f=-1,l,p=c.length,g=r.value;++f<p;){for(u=c[f],h=u.children,d=u.value=0,l=h.length;d<l;++d)u.value+=h[d].value;u.dice?ko(u,i,o,a,g?o+=(s-o)*u.value/g:s):So(u,i,o,g?i+=(a-i)*u.value/g:a,s),g-=u.value}else r._squarify=c=Mo(t,r,i,o,a,s),c.ratio=t}return n.ratio=function(r){return e((r=+r)>1?r:1)},n})(Eo);function et(e){return function(){return e}}var ff=Math.cos;var fr=Math.sin,tt=Math.sqrt,Ao=1e-12,ln=Math.PI,Dp=ln/2,Ro=2*ln;function df(e){let t=3;return e.digits=function(n){if(!arguments.length)return t;if(n==null)t=null;else{let r=Math.floor(n);if(!(r>=0))throw new RangeError(`invalid digits: ${n}`);t=r}return e},()=>new Qe(t)}var Rp=Array.prototype.slice;function hf(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function No(e){this._context=e}No.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:this._context.lineTo(e,t);break}}};function Po(e){return new No(e)}function pf(e){return e[0]}function gf(e){return e[1]}function hr(e,t){var n=et(!0),r=null,i=Po,o=null,a=df(s);e=typeof e=="function"?e:e===void 0?pf:et(e),t=typeof t=="function"?t:t===void 0?gf:et(t);function s(c){var u,h=(c=hf(c)).length,d,f=!1,l;for(r==null&&(o=i(l=a())),u=0;u<=h;++u)!(u<h&&n(d=c[u],u,c))===f&&((f=!f)?o.lineStart():o.lineEnd()),f&&o.point(+e(d,u,c),+t(d,u,c));if(l)return o=null,l+""||null}return s.x=function(c){return arguments.length?(e=typeof c=="function"?c:et(+c),s):e},s.y=function(c){return arguments.length?(t=typeof c=="function"?c:et(+c),s):t},s.defined=function(c){return arguments.length?(n=typeof c=="function"?c:et(!!c),s):n},s.curve=function(c){return arguments.length?(i=c,r!=null&&(o=i(r)),s):i},s.context=function(c){return arguments.length?(c==null?r=o=null:o=i(r=c),s):r},s}var Np=mf(Po);function Lo(e){this._curve=e}Lo.prototype={areaStart:function(){this._curve.areaStart()},areaEnd:function(){this._curve.areaEnd()},lineStart:function(){this._curve.lineStart()},lineEnd:function(){this._curve.lineEnd()},point:function(e,t){this._curve.point(t*Math.sin(e),t*-Math.cos(e))}};function mf(e){function t(n){return new Lo(e(n))}return t._curve=e,t}var Pp=tt(3);var _f=tt(1/3),Lp=_f*2;var Oo=fr(ln/10)/fr(7*ln/10),Op=fr(Ro/10)*Oo,zp=-ff(Ro/10)*Oo;var Fp=tt(3);var Hp=tt(3);var Bp=tt(3)/2,yf=1/tt(12),qp=(yf/2+1)*3;function $e(){}function cn(e,t,n){e._context.bezierCurveTo((2*e._x0+e._x1)/3,(2*e._y0+e._y1)/3,(e._x0+2*e._x1)/3,(e._y0+2*e._y1)/3,(e._x0+4*e._x1+t)/6,(e._y0+4*e._y1+n)/6)}function fn(e){this._context=e}fn.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){switch(this._point){case 3:cn(this,this._x1,this._y1);case 2:this._context.lineTo(this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,this._context.lineTo((5*this._x0+this._x1)/6,(5*this._y0+this._y1)/6);default:cn(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function zo(e){return new fn(e)}function vf(e){this._context=e}vf.prototype={areaStart:$e,areaEnd:$e,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._y0=this._y1=this._y2=this._y3=this._y4=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x2,this._y2),this._context.closePath();break}case 2:{this._context.moveTo((this._x2+2*this._x3)/3,(this._y2+2*this._y3)/3),this._context.lineTo((this._x3+2*this._x2)/3,(this._y3+2*this._y2)/3),this._context.closePath();break}case 3:{this.point(this._x2,this._y2),this.point(this._x3,this._y3),this.point(this._x4,this._y4);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x2=e,this._y2=t;break;case 1:this._point=2,this._x3=e,this._y3=t;break;case 2:this._point=3,this._x4=e,this._y4=t,this._context.moveTo((this._x0+4*this._x1+e)/6,(this._y0+4*this._y1+t)/6);break;default:cn(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function bf(e){this._context=e}bf.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3;var n=(this._x0+4*this._x1+e)/6,r=(this._y0+4*this._y1+t)/6;this._line?this._context.lineTo(n,r):this._context.moveTo(n,r);break;case 3:this._point=4;default:cn(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Fo(e,t){this._basis=new fn(e),this._beta=t}Fo.prototype={lineStart:function(){this._x=[],this._y=[],this._basis.lineStart()},lineEnd:function(){var e=this._x,t=this._y,n=e.length-1;if(n>0)for(var r=e[0],i=t[0],o=e[n]-r,a=t[n]-i,s=-1,c;++s<=n;)c=s/n,this._basis.point(this._beta*e[s]+(1-this._beta)*(r+c*o),this._beta*t[s]+(1-this._beta)*(i+c*a));this._x=this._y=null,this._basis.lineEnd()},point:function(e,t){this._x.push(+e),this._y.push(+t)}};var Vp=(function e(t){function n(r){return t===1?new fn(r):new Fo(r,t)}return n.beta=function(r){return e(+r)},n})(.85);function un(e,t,n){e._context.bezierCurveTo(e._x1+e._k*(e._x2-e._x0),e._y1+e._k*(e._y2-e._y0),e._x2+e._k*(e._x1-t),e._y2+e._k*(e._y1-n),e._x2,e._y2)}function pr(e,t){this._context=e,this._k=(1-t)/6}pr.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:un(this,this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2,this._x1=e,this._y1=t;break;case 2:this._point=3;default:un(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Up=(function e(t){function n(r){return new pr(r,t)}return n.tension=function(r){return e(+r)},n})(0);function gr(e,t){this._context=e,this._k=(1-t)/6}gr.prototype={areaStart:$e,areaEnd:$e,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:un(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Kp=(function e(t){function n(r){return new gr(r,t)}return n.tension=function(r){return e(+r)},n})(0);function mr(e,t){this._context=e,this._k=(1-t)/6}mr.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:un(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Zp=(function e(t){function n(r){return new mr(r,t)}return n.tension=function(r){return e(+r)},n})(0);function _r(e,t,n){var r=e._x1,i=e._y1,o=e._x2,a=e._y2;if(e._l01_a>Ao){var s=2*e._l01_2a+3*e._l01_a*e._l12_a+e._l12_2a,c=3*e._l01_a*(e._l01_a+e._l12_a);r=(r*s-e._x0*e._l12_2a+e._x2*e._l01_2a)/c,i=(i*s-e._y0*e._l12_2a+e._y2*e._l01_2a)/c}if(e._l23_a>Ao){var u=2*e._l23_2a+3*e._l23_a*e._l12_a+e._l12_2a,h=3*e._l23_a*(e._l23_a+e._l12_a);o=(o*u+e._x1*e._l23_2a-t*e._l12_2a)/h,a=(a*u+e._y1*e._l23_2a-n*e._l12_2a)/h}e._context.bezierCurveTo(r,i,o,a,e._x2,e._y2)}function Ho(e,t){this._context=e,this._alpha=t}Ho.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:this.point(this._x2,this._y2);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+r*r,this._alpha))}switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3;default:_r(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Gp=(function e(t){function n(r){return t?new Ho(r,t):new pr(r,0)}return n.alpha=function(r){return e(+r)},n})(.5);function Bo(e,t){this._context=e,this._alpha=t}Bo.prototype={areaStart:$e,areaEnd:$e,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+r*r,this._alpha))}switch(this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:_r(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Yp=(function e(t){function n(r){return t?new Bo(r,t):new gr(r,0)}return n.alpha=function(r){return e(+r)},n})(.5);function qo(e,t){this._context=e,this._alpha=t}qo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+r*r,this._alpha))}switch(this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:_r(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var jp=(function e(t){function n(r){return t?new qo(r,t):new mr(r,0)}return n.alpha=function(r){return e(+r)},n})(.5);function xf(e){this._context=e}xf.prototype={areaStart:$e,areaEnd:$e,lineStart:function(){this._point=0},lineEnd:function(){this._point&&this._context.closePath()},point:function(e,t){e=+e,t=+t,this._point?this._context.lineTo(e,t):(this._point=1,this._context.moveTo(e,t))}};function To(e){return e<0?-1:1}function Io(e,t,n){var r=e._x1-e._x0,i=t-e._x1,o=(e._y1-e._y0)/(r||i<0&&-0),a=(n-e._y1)/(i||r<0&&-0),s=(o*i+a*r)/(r+i);return(To(o)+To(a))*Math.min(Math.abs(o),Math.abs(a),.5*Math.abs(s))||0}function $o(e,t){var n=e._x1-e._x0;return n?(3*(e._y1-e._y0)/n-t)/2:t}function ur(e,t,n){var r=e._x0,i=e._y0,o=e._x1,a=e._y1,s=(o-r)/3;e._context.bezierCurveTo(r+s,i+s*t,o-s,a-s*n,o,a)}function dr(e){this._context=e}dr.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=this._t0=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x1,this._y1);break;case 3:ur(this,this._t0,$o(this,this._t0));break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){var n=NaN;if(e=+e,t=+t,!(e===this._x1&&t===this._y1)){switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,ur(this,$o(this,n=Io(this,e,t)),n);break;default:ur(this,this._t0,n=Io(this,e,t));break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t,this._t0=n}}};function Vo(e){this._context=new Uo(e)}(Vo.prototype=Object.create(dr.prototype)).point=function(e,t){dr.prototype.point.call(this,t,e)};function Uo(e){this._context=e}Uo.prototype={moveTo:function(e,t){this._context.moveTo(t,e)},closePath:function(){this._context.closePath()},lineTo:function(e,t){this._context.lineTo(t,e)},bezierCurveTo:function(e,t,n,r,i,o){this._context.bezierCurveTo(t,e,r,n,o,i)}};function Ko(e){return new Vo(e)}function wf(e){this._context=e}wf.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=[],this._y=[]},lineEnd:function(){var e=this._x,t=this._y,n=e.length;if(n)if(this._line?this._context.lineTo(e[0],t[0]):this._context.moveTo(e[0],t[0]),n===2)this._context.lineTo(e[1],t[1]);else for(var r=Do(e),i=Do(t),o=0,a=1;a<n;++o,++a)this._context.bezierCurveTo(r[0][o],i[0][o],r[1][o],i[1][o],e[a],t[a]);(this._line||this._line!==0&&n===1)&&this._context.closePath(),this._line=1-this._line,this._x=this._y=null},point:function(e,t){this._x.push(+e),this._y.push(+t)}};function Do(e){var t,n=e.length-1,r,i=new Array(n),o=new Array(n),a=new Array(n);for(i[0]=0,o[0]=2,a[0]=e[0]+2*e[1],t=1;t<n-1;++t)i[t]=1,o[t]=4,a[t]=4*e[t]+2*e[t+1];for(i[n-1]=2,o[n-1]=7,a[n-1]=8*e[n-1]+e[n],t=1;t<n;++t)r=i[t]/o[t-1],o[t]-=r,a[t]-=r*a[t-1];for(i[n-1]=a[n-1]/o[n-1],t=n-2;t>=0;--t)i[t]=(a[t]-i[t+1])/o[t];for(o[n-1]=(e[n]+i[n-1])/2,t=0;t<n-1;++t)o[t]=2*e[t+1]-i[t+1];return[i,o]}function kf(e,t){this._context=e,this._t=t}kf.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=this._y=NaN,this._point=0},lineEnd:function(){0<this._t&&this._t<1&&this._point===2&&this._context.lineTo(this._x,this._y),(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line>=0&&(this._t=1-this._t,this._line=1-this._line)},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:{if(this._t<=0)this._context.lineTo(this._x,t),this._context.lineTo(e,t);else{var n=this._x*(1-this._t)+e*this._t;this._context.lineTo(n,this._y),this._context.lineTo(n,t)}break}}this._x=e,this._y=t}};var dn=e=>()=>e;function Cf(e,{sourceEvent:t,target:n,transform:r,dispatch:i}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},target:{value:n,enumerable:!0,configurable:!0},transform:{value:r,enumerable:!0,configurable:!0},_:{value:i}})}function Me(e,t,n){this.k=e,this.x=t,this.y=n}Me.prototype={constructor:Me,scale:function(e){return e===1?this:new Me(this.k*e,this.x,this.y)},translate:function(e,t){return e===0&t===0?this:new Me(this.k,this.x+this.k*e,this.y+this.k*t)},apply:function(e){return[e[0]*this.k+this.x,e[1]*this.k+this.y]},applyX:function(e){return e*this.k+this.x},applyY:function(e){return e*this.k+this.y},invert:function(e){return[(e[0]-this.x)/this.k,(e[1]-this.y)/this.k]},invertX:function(e){return(e-this.x)/this.k},invertY:function(e){return(e-this.y)/this.k},rescaleX:function(e){return e.copy().domain(e.range().map(this.invertX,this).map(e.invert,e))},rescaleY:function(e){return e.copy().domain(e.range().map(this.invertY,this).map(e.invert,e))},toString:function(){return"translate("+this.x+","+this.y+") scale("+this.k+")"}};var wt=new Me(1,0,0);hn.prototype=Me.prototype;function hn(e){for(;!e.__zoom;)if(!(e=e.parentNode))return wt;return e.__zoom}function yr(e){e.stopImmediatePropagation()}function xt(e){e.preventDefault(),e.stopImmediatePropagation()}function Sf(e){return(!e.ctrlKey||e.type==="wheel")&&!e.button}function Ef(){var e=this;return e instanceof SVGElement?(e=e.ownerSVGElement||e,e.hasAttribute("viewBox")?(e=e.viewBox.baseVal,[[e.x,e.y],[e.x+e.width,e.y+e.height]]):[[0,0],[e.width.baseVal.value,e.height.baseVal.value]]):[[0,0],[e.clientWidth,e.clientHeight]]}function Zo(){return this.__zoom||wt}function Mf(e){return-e.deltaY*(e.deltaMode===1?.05:e.deltaMode?1:.002)*(e.ctrlKey?10:1)}function Af(){return navigator.maxTouchPoints||"ontouchstart"in this}function Tf(e,t,n){var r=e.invertX(t[0][0])-n[0][0],i=e.invertX(t[1][0])-n[1][0],o=e.invertY(t[0][1])-n[0][1],a=e.invertY(t[1][1])-n[1][1];return e.translate(i>r?(r+i)/2:Math.min(0,r)||Math.max(0,i),a>o?(o+a)/2:Math.min(0,o)||Math.max(0,a))}function Go(){var e=Sf,t=Ef,n=Tf,r=Mf,i=Af,o=[0,1/0],a=[[-1/0,-1/0],[1/0,1/0]],s=250,c=oo,u=lt("start","zoom","end"),h,d,f,l=500,p=150,g=0,m=10;function y(b){b.property("__zoom",Zo).on("wheel.zoom",w,{passive:!1}).on("mousedown.zoom",D).on("dblclick.zoom",R).filter(i).on("touchstart.zoom",z).on("touchmove.zoom",B).on("touchend.zoom touchcancel.zoom",U).style("-webkit-tap-highlight-color","rgba(0,0,0,0)")}y.transform=function(b,$,S,C){var M=b.selection?b.selection():b;M.property("__zoom",Zo),b!==M?O(b,$,S,C):M.interrupt().each(function(){L(this,arguments).event(C).start().zoom(null,typeof $=="function"?$.apply(this,arguments):$).end()})},y.scaleBy=function(b,$,S,C){y.scaleTo(b,function(){var M=this.__zoom.k,A=typeof $=="function"?$.apply(this,arguments):$;return M*A},S,C)},y.scaleTo=function(b,$,S,C){y.transform(b,function(){var M=t.apply(this,arguments),A=this.__zoom,I=S==null?k(M):typeof S=="function"?S.apply(this,arguments):S,P=A.invert(I),N=typeof $=="function"?$.apply(this,arguments):$;return n(_(v(A,N),I,P),M,a)},S,C)},y.translateBy=function(b,$,S,C){y.transform(b,function(){return n(this.__zoom.translate(typeof $=="function"?$.apply(this,arguments):$,typeof S=="function"?S.apply(this,arguments):S),t.apply(this,arguments),a)},null,C)},y.translateTo=function(b,$,S,C,M){y.transform(b,function(){var A=t.apply(this,arguments),I=this.__zoom,P=C==null?k(A):typeof C=="function"?C.apply(this,arguments):C;return n(wt.translate(P[0],P[1]).scale(I.k).translate(typeof $=="function"?-$.apply(this,arguments):-$,typeof S=="function"?-S.apply(this,arguments):-S),A,a)},C,M)};function v(b,$){return $=Math.max(o[0],Math.min(o[1],$)),$===b.k?b:new Me($,b.x,b.y)}function _(b,$,S){var C=$[0]-S[0]*b.k,M=$[1]-S[1]*b.k;return C===b.x&&M===b.y?b:new Me(b.k,C,M)}function k(b){return[(+b[0][0]+ +b[1][0])/2,(+b[0][1]+ +b[1][1])/2]}function O(b,$,S,C){b.on("start.zoom",function(){L(this,arguments).event(C).start()}).on("interrupt.zoom end.zoom",function(){L(this,arguments).event(C).end()}).tween("zoom",function(){var M=this,A=arguments,I=L(M,A).event(C),P=t.apply(M,A),N=S==null?k(P):typeof S=="function"?S.apply(M,A):S,q=Math.max(P[1][0]-P[0][0],P[1][1]-P[0][1]),V=M.__zoom,K=typeof $=="function"?$.apply(M,A):$,J=c(V.invert(N).concat(q/V.k),K.invert(N).concat(q/K.k));return function(Q){if(Q===1)Q=K;else{var ee=J(Q),oe=q/ee[2];Q=new Me(oe,N[0]-ee[0]*oe,N[1]-ee[1]*oe)}I.zoom(null,Q)}})}function L(b,$,S){return!S&&b.__zooming||new x(b,$)}function x(b,$){this.that=b,this.args=$,this.active=0,this.sourceEvent=null,this.extent=t.apply(b,$),this.taps=0}x.prototype={event:function(b){return b&&(this.sourceEvent=b),this},start:function(){return++this.active===1&&(this.that.__zooming=this,this.emit("start")),this},zoom:function(b,$){return this.mouse&&b!=="mouse"&&(this.mouse[1]=$.invert(this.mouse[0])),this.touch0&&b!=="touch"&&(this.touch0[1]=$.invert(this.touch0[0])),this.touch1&&b!=="touch"&&(this.touch1[1]=$.invert(this.touch1[0])),this.that.__zoom=$,this.emit("zoom"),this},end:function(){return--this.active===0&&(delete this.that.__zooming,this.emit("end")),this},emit:function(b){var $=T(this.that).datum();u.call(b,this.that,new Cf(b,{sourceEvent:this.sourceEvent,target:y,transform:this.that.__zoom,dispatch:u}),$)}};function w(b,...$){if(!e.apply(this,arguments))return;var S=L(this,$).event(b),C=this.__zoom,M=Math.max(o[0],Math.min(o[1],C.k*Math.pow(2,r.apply(this,arguments)))),A=we(b);if(S.wheel)(S.mouse[0][0]!==A[0]||S.mouse[0][1]!==A[1])&&(S.mouse[1]=C.invert(S.mouse[0]=A)),clearTimeout(S.wheel);else{if(C.k===M)return;S.mouse=[A,C.invert(A)],yt(this),S.start()}xt(b),S.wheel=setTimeout(I,p),S.zoom("mouse",n(_(v(C,M),S.mouse[0],S.mouse[1]),S.extent,a));function I(){S.wheel=null,S.end()}}function D(b,...$){if(f||!e.apply(this,arguments))return;var S=b.currentTarget,C=L(this,$,!0).event(b),M=T(b.view).on("mousemove.zoom",N,!0).on("mouseup.zoom",q,!0),A=we(b,S),I=b.clientX,P=b.clientY;Ci(b.view),yr(b),C.mouse=[A,this.__zoom.invert(A)],yt(this),C.start();function N(V){if(xt(V),!C.moved){var K=V.clientX-I,J=V.clientY-P;C.moved=K*K+J*J>g}C.event(V).zoom("mouse",n(_(C.that.__zoom,C.mouse[0]=we(V,S),C.mouse[1]),C.extent,a))}function q(V){M.on("mousemove.zoom mouseup.zoom",null),Si(V.view,C.moved),xt(V),C.event(V).end()}}function R(b,...$){if(e.apply(this,arguments)){var S=this.__zoom,C=we(b.changedTouches?b.changedTouches[0]:b,this),M=S.invert(C),A=S.k*(b.shiftKey?.5:2),I=n(_(v(S,A),C,M),t.apply(this,$),a);xt(b),s>0?T(this).transition().duration(s).call(O,I,C,b):T(this).call(y.transform,I,C,b)}}function z(b,...$){if(e.apply(this,arguments)){var S=b.touches,C=S.length,M=L(this,$,b.changedTouches.length===C).event(b),A,I,P,N;for(yr(b),I=0;I<C;++I)P=S[I],N=we(P,this),N=[N,this.__zoom.invert(N),P.identifier],M.touch0?!M.touch1&&M.touch0[2]!==N[2]&&(M.touch1=N,M.taps=0):(M.touch0=N,A=!0,M.taps=1+!!h);h&&(h=clearTimeout(h)),A&&(M.taps<2&&(d=N[0],h=setTimeout(function(){h=null},l)),yt(this),M.start())}}function B(b,...$){if(this.__zooming){var S=L(this,$).event(b),C=b.changedTouches,M=C.length,A,I,P,N;for(xt(b),A=0;A<M;++A)I=C[A],P=we(I,this),S.touch0&&S.touch0[2]===I.identifier?S.touch0[0]=P:S.touch1&&S.touch1[2]===I.identifier&&(S.touch1[0]=P);if(I=S.that.__zoom,S.touch1){var q=S.touch0[0],V=S.touch0[1],K=S.touch1[0],J=S.touch1[1],Q=(Q=K[0]-q[0])*Q+(Q=K[1]-q[1])*Q,ee=(ee=J[0]-V[0])*ee+(ee=J[1]-V[1])*ee;I=v(I,Math.sqrt(Q/ee)),P=[(q[0]+K[0])/2,(q[1]+K[1])/2],N=[(V[0]+J[0])/2,(V[1]+J[1])/2]}else if(S.touch0)P=S.touch0[0],N=S.touch0[1];else return;S.zoom("touch",n(_(I,P,N),S.extent,a))}}function U(b,...$){if(this.__zooming){var S=L(this,$).event(b),C=b.changedTouches,M=C.length,A,I;for(yr(b),f&&clearTimeout(f),f=setTimeout(function(){f=null},l),A=0;A<M;++A)I=C[A],S.touch0&&S.touch0[2]===I.identifier?delete S.touch0:S.touch1&&S.touch1[2]===I.identifier&&delete S.touch1;if(S.touch1&&!S.touch0&&(S.touch0=S.touch1,delete S.touch1),S.touch0)S.touch0[1]=this.__zoom.invert(S.touch0[0]);else if(S.end(),S.taps===2&&(I=we(I,this),Math.hypot(d[0]-I[0],d[1]-I[1])<m)){var P=T(this).on("dblclick.zoom");P&&P.apply(this,arguments)}}}return y.wheelDelta=function(b){return arguments.length?(r=typeof b=="function"?b:dn(+b),y):r},y.filter=function(b){return arguments.length?(e=typeof b=="function"?b:dn(!!b),y):e},y.touchable=function(b){return arguments.length?(i=typeof b=="function"?b:dn(!!b),y):i},y.extent=function(b){return arguments.length?(t=typeof b=="function"?b:dn([[+b[0][0],+b[0][1]],[+b[1][0],+b[1][1]]]),y):t},y.scaleExtent=function(b){return arguments.length?(o[0]=+b[0],o[1]=+b[1],y):[o[0],o[1]]},y.translateExtent=function(b){return arguments.length?(a[0][0]=+b[0][0],a[1][0]=+b[1][0],a[0][1]=+b[0][1],a[1][1]=+b[1][1],y):[[a[0][0],a[0][1]],[a[1][0],a[1][1]]]},y.constrain=function(b){return arguments.length?(n=b,y):n},y.duration=function(b){return arguments.length?(s=+b,y):s},y.interpolate=function(b){return arguments.length?(c=b,y):c},y.on=function(){var b=u.on.apply(u,arguments);return b===u?y:b},y.clickDistance=function(b){return arguments.length?(g=(b=+b)*b,y):Math.sqrt(g)},y.tapDistance=function(b){return arguments.length?(m=+b,y):m},y}function If(e,t,n){if(!t.rels.children)return;let r=t.rels.spouses||[];return e.sort((i,o)=>{let a=Yo(i,t,n),s=Yo(o,t,n),c=a?r.indexOf(a.id):-1,u=s?r.indexOf(s.id):-1;return t.data.gender==="M"?c-u:u-c})}function $f(e){return e.sort((t,n)=>{let r=t._new_rel_data,i=n._new_rel_data;return r&&!i?1:!r&&i?-1:0})}function Yo(e,t,n){return n.find(r=>r.id!==t.id&&e.rels.parents.includes(r.id))}function nt(e,t,n){if(e.exiting=n,t)if(e.depth===0&&!e.spouse)e._x=e.x,e._y=e.y;else if(e.spouse)e._x=e.spouse.x,e._y=e.spouse.y;else if(e.is_ancestry){if(!e.parent)throw new Error("no parent");e._x=e.parent.x,e._y=e.parent.y}else e._x=e.psx,e._y=e.psy;else if(n){let r=e.x>0?1:-1,i=e.y>0?1:-1;e._x=e.x+400*r,e._y=e.y+400*i}}function Df({tree:e,data_stash:t,node_separation:n,sortChildrenFunction:r}){let i=e.find(f=>f.data.main);if(!i)throw new Error("no main");let o=i.data.rels.parents[0],a=i.data.rels.parents[1],s=u(i);if(s.length>0&&!i.parents)throw new Error("no parents");let c=h(i);d(i);function u(f){return t.filter(l=>l.id===f.data.id?!1:!!(o&&l.rels.parents.includes(o)||a&&l.rels.parents.includes(a)))}function h(f){let l=[];for(let p=0;p<s.length;p++){let g={data:s[p],sibling:!0,x:0,y:f.y,depth:f.depth-1,parents:[]},m=f.parents.find(v=>v.data.id===g.data.rels.parents[0]),y=f.parents.find(v=>v.data.id===g.data.rels.parents[1]);m&&g.parents.push(m),y&&g.parents.push(y),e.push(g),l.push(g)}return l}function d(f){var l,p;let g=[f,...c];r&&g.sort((k,O)=>r(k.data,O.data)),g.sort((k,O)=>{let L=f.parents.find(R=>R.data.id===k.data.rels.parents[0]),x=f.parents.find(R=>R.data.id===k.data.rels.parents[1]),w=f.parents.find(R=>R.data.id===O.data.rels.parents[0]),D=f.parents.find(R=>R.data.id===O.data.rels.parents[1]);return!x&&D?-1:x&&!D||!L&&w?1:L&&!w?-1:0});let m=f.x,y=(f.spouses||[]).map(k=>k.x),v=zt([m,...y]),_=g.findIndex(k=>k.data.id===f.data.id);for(let k=0;k<g.length;k++){if(k===_)continue;let O=g[k];k<_?O.x=((l=v[0])!==null&&l!==void 0?l:0)-n*(_-k):O.x=((p=v[1])!==null&&p!==void 0?p:0)+n*(k-_)}}}function Rf({tree:e,data_stash:t,private_cards_config:n}){let r={},i=n.condition;if(!i)return console.error("private_cards_config.condition is not set");e.forEach(a=>{if(a.data._new_rel_data)return;let s=o(a.data.id);s&&(a.is_private=s)});function o(a){let s=[],c=!1;return u(a),r[a]=c,c;function u(h){if(c)return;if(r.hasOwnProperty(h))return c=r[h],c;let d=t.find(l=>l.id===h);if(!d)throw new Error("no d");if(d._new_rel_data)return;if(i(d))return c=!0,!0;let f=d.rels;[...f.parents,...f.spouses||[]].forEach(l=>{l&&(s.includes(l)||(s.push(l),u(l)))})}}}function Nf(e,t){let n=t.find(s=>s.id===e);if(!n)throw new Error("no datum");let r=Ue(n,s=>a(s)),i=Ue(n,s=>o(s));return{ancestry:r.height,progeny:i.height};function o(s){return[...s.rels.children||[]].map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}function a(s){return s.rels.parents.filter(c=>c).map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}}function be({data:e,rels:t}){return{id:Of(),data:e||{},rels:Object.assign({parents:[],children:[],spouses:[]},t||{})}}function Pf({data:e,rel_type:t,rel_datum:n}){let r=i(n,t);return e=Object.assign(e||{},{gender:r}),be({data:e});function i(o,a){return["daughter","mother"].includes(a)||a==="spouse"&&o.data.gender==="M"?"F":"M"}}function Lf({data_stash:e,datum:t}){e.push(t)}function Of(){var e=new Date().getTime(),t=performance&&performance.now&&performance.now()*1e3||0;return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(n){var r=Math.random()*16;return e>0?(r=(e+r)%16|0,e=Math.floor(e/16)):(r=(t+r)%16|0,t=Math.floor(t/16)),(n==="x"?r:r&3|8).toString(16)})}function ta(e,t){let n=e.data.rels;return[...n.parents,...n.spouses||[],...n.children||[]].filter(i=>i).every(i=>t.some(o=>o.data.id===i))}function rt(e,t,n){let r=n*.4,i=Math.max(...e.data.map(a=>a.is_ancestry?a.depth:0)),o=t.depth*r;return(t.depth!==0||t.spouse)&&!t.is_ancestry&&(o+=i*r,t.spouse&&(o+=r),o+=t.depth*r),o}function zf(e){e.forEach(t=>{if(!t.spouse)return;let n=t.spouse;if(t.duplicate&&n.data._tgdp_sp){let r=n.data.main?"main":n.parent.data.id;n.data._tgdp_sp[r]?.hasOwnProperty(t.data.id)&&(t._toggle=n.data._tgdp_sp[r][t.data.id])}})}function Ff(e,t,n=!0){let r=[];i(e),f(r);function i(l){if(!l.children)return;let p=l.data,g=(l.data.rels.spouses||[]).map(y=>t.find(v=>v.id===y)),m=d(l);g.forEach(y=>{if(r.some(_=>_.some(k=>h([p,y],[k.p1,k.p2]))))return;let v=u(l,p,y);if(v.length>0){let _=[{d:l,p1:p,p2:y},...v];r.push(_),o(_),a(_)}else{let _=e===l?"main":l.parent.data.id;s(l,_,y),(m[y.id]||[]).forEach(k=>{i(k)})}})}function o(l){if(l.forEach(({d:p,p1:g,p2:m},y)=>{p.data._tgdp_sp||(p.data._tgdp_sp={});let v=e===p?"main":p.parent.data.id;c(p,v,m),p.data._tgdp_sp[v]||(p.data._tgdp_sp[v]={});let _=1;p.data._tgdp_sp[v].hasOwnProperty(m.id)?_=p.data._tgdp_sp[v][m.id]:p.data._tgdp_sp[v][m.id]=_,l[y].val=_}),n){if(l.every(p=>p.val<0)){let p=l.sort((_,k)=>k.val-_.val)[0],{d:g,p1:m,p2:y}=p,v=e===g?"main":g.parent.data.id;g.data._tgdp_sp[v][y.id]=1}if(l.filter(p=>p.val>0).length>1){let p=l.sort((g,m)=>m.val-g.val)[0];l.forEach(g=>{if(g===p)return;let{d:m,p1:y,p2:v}=g,_=e===m?"main":m.parent.data.id;m.data._tgdp_sp[_][v.id]=-1})}}}function a(l){l.forEach(({d:p,p1:g,p2:m})=>{let y=e===p?"main":p.parent.data.id;if(p.data._tgdp_sp[y][m.id]<0){let v=d(p);v[m.id]&&(p.children=p.children.filter(_=>!v[m.id].includes(_)),p.children.length===0&&delete p.children)}})}function s(l,p,g){l.data._tgdp_sp&&l.data._tgdp_sp[p]&&l.data._tgdp_sp[p].hasOwnProperty(g.id)&&(l.data.__tgdp_sp||(l.data.__tgdp_sp={}),l.data.__tgdp_sp[p]||(l.data.__tgdp_sp[p]={}),l.data.__tgdp_sp[p][g.id]=l.data._tgdp_sp[p][g.id],delete l.data._tgdp_sp[p][g.id])}function c(l,p,g){l.data.__tgdp_sp&&l.data.__tgdp_sp[p]&&l.data.__tgdp_sp[p].hasOwnProperty(g.id)&&(l.data._tgdp_sp[p][g.id]=l.data.__tgdp_sp[p][g.id],delete l.data.__tgdp_sp[p][g.id])}function u(l,p,g){let m=[];return y(e),m;function y(v){if(v!==l&&v.children){let _=v.data,k=(v.data.rels.spouses||[]).map(L=>t.find(x=>x.id===L)),O=d(v);k.forEach(L=>{h([p,g],[_,L])?m.push({d:v,p1:_,p2:L}):(O[L.id]||[]).forEach(x=>{y(x)})})}}}function h(l,p){return l.every(g=>p.some(m=>g.id===m.id))}function d(l){let p={},g=l;return(l.children||[]).forEach(m=>{let y=m.data.rels,v=y.parents[0]===g.data.id?y.parents[1]:y.parents[0];p[v]||(p[v]=[]),p[v].push(m)}),p}function f(l){let p=0;l.forEach(g=>{p=p+1,g.forEach(m=>{m.d._toggle_id_sp||(m.d._toggle_id_sp={}),m.d._toggle_id_sp[m.p2.id]=p})})}}function Hf(e,t=!0){let n=[];r(e),c(n);function r(u){if(u.children){if(n.some(d=>d.includes(u)))return;let h=a(u.children);if(h.length>0){let d=[u,...h];n.push(d),i(d),o(d)}else u.children.forEach(d=>{r(d)})}}function i(u){if(u.forEach(h=>{h.data._tgdp||(h.data._tgdp={});let d=e===h?"main":h.parent.data.id;h.data._tgdp[d]||(h.data._tgdp[d]=-1),h._toggle=h.data._tgdp[d]}),t){if(u.every(h=>h._toggle<0)){let d=u.sort((l,p)=>p._toggle-l._toggle)[0],f=e===d?"main":d.parent.data.id;d.data._tgdp[f]=1}if(u.filter(h=>h._toggle>0).length>1){let h=u.sort((d,f)=>f._toggle-d._toggle)[0];u.forEach(d=>{if(d===h)return;let f=d,l=e===f?"main":f.parent.data.id;f.data._tgdp[l]=-1})}}}function o(u){u.forEach(h=>{let d=e===h?"main":h.parent.data.id;h.data._tgdp[d]<0&&delete h.children})}function a(u){let h=[];return d(e),h;function d(f){f.children&&(s(u,f.children)?h.push(f):f.children.forEach(l=>{d(l)}))}}function s(u,h){return u!==h&&u.every(d=>h.some(f=>d.data.id===f.data.id))}function c(u){let h=0;u.forEach(d=>{h=h+1,d.forEach(f=>{f._toggle_id=h})})}}function jo(e){return e.forEach(n=>{n.rels.parents||(n.rels.parents=[]),n.rels.spouses||(n.rels.spouses=[]),n.rels.children||(n.rels.children=[]),t(n)}),e;function t(n){n.rels.parents||(n.rels.parents=[]),n.rels.father&&n.rels.parents.push(n.rels.father),n.rels.mother&&n.rels.parents.push(n.rels.mother),delete n.rels.father,delete n.rels.mother}}function Bf(e,t=!1){return e.forEach(n=>{var r;if(t){let i,o;(r=n.rels.parents)===null||r===void 0||r.forEach(a=>{let s=e.find(c=>c.id===a);if(!s)throw new Error("Parent not found");s.data.gender==="M"&&(i?o=s.id:i=s.id),s.data.gender==="F"&&(o?i=s.id:o=s.id)}),i&&(n.rels.father=i),o&&(n.rels.mother=o),delete n.rels.parents}n.rels.parents&&n.rels.parents.length===0&&delete n.rels.parents,n.rels.spouses&&n.rels.spouses.length===0&&delete n.rels.spouses,n.rels.children&&n.rels.children.length===0&&delete n.rels.children}),e}function qf(e,{main_id:t=null,node_separation:n=250,level_separation:r=150,single_parent_empty_card:i=!0,is_horizontal:o=!1,one_level_rels:a=!1,sortChildrenFunction:s=void 0,sortSpousesFunction:c=void 0,ancestry_depth:u=void 0,progeny_depth:h=void 0,show_siblings_of_main:d=!1,modifyTreeHierarchy:f=void 0,private_cards_config:l=void 0,duplicate_branch_toggle:p=!1,on_toggle_one_close_others:g=!0}){if(!e||!e.length)throw new Error("No data");o&&([n,r]=[r,n]);let m=i?b(e):e;(!t||!m.find(C=>C.id===t))&&(t=m[0].id);let y=m.find(C=>C.id===t);if(!y)throw new Error("Main not found");let v=L(y,"children",!1),_=L(y,"parents",!0);m.forEach(C=>C.main=C===y),x(_,v);let k=w(_,v);B(k),R(k,n),d&&!a&&Df({tree:k,data_stash:m,node_separation:n,sortChildrenFunction:s}),z(k),D(k),k.forEach(C=>C.all_rels_displayed=ta(C,k)),l&&Rf({tree:k,data_stash:m,private_cards_config:l}),Vf(k),p&&zf(k);let O=U(k,n,r);return{data:k,data_stash:m,dim:O,main_id:y.id,is_horizontal:o};function L(C,M,A){let I=M==="children"?oe:De,P=Co().nodeSize([n,r]).separation(V),N=Ue(C,I);$(N,A),p&&S(N,m,A),f&&f(N,A),P(N);let q=N.descendants();return q.forEach(Z=>{Z.x===void 0&&(Z.x=0),Z.y===void 0&&(Z.y=0)}),q;function V(Z,j){let re=1;return A||(K(Z,j)||(re+=.25),a||ee(Z,j)&&(re+=Mt(Z,j)),K(Z,j)&&!J(Z,j)&&(re+=.125)),re}function K(Z,j){return Z.parent==j.parent}function J(Z,j){let re=[...Z.data.rels.parents].sort(),ae=[...j.data.rels.parents].sort();return re.length===ae.length&&re.every((ge,ot)=>ge===ae[ot])}function Q(Z){return Z.data.rels.spouses&&Z.data.rels.spouses.length>0}function ee(Z,j){return Q(Z)||Q(j)}function oe(Z){let j=[...Z.rels.children||[]].map(re=>m.find(ae=>ae.id===re)).filter(re=>re!==void 0);return s&&j.sort(s),$f(j),c&&c(Z,m),If(j,Z,m),j}function De(Z){let j=[...Z.rels.parents],re=m.find(ae=>ae.id===j[0]);return re&&re.data.gender==="F"&&j.reverse(),j.filter(ae=>ae).map(ae=>m.find(ge=>ge.id===ae)).filter(ae=>ae!==void 0)}function Mt(Z,j){return((Z.data.rels.spouses||[]).length+(j.data.rels.spouses||[]).length)*.5}}function x(C,M){let A=(C[0].x-M[0].x)/2;C.forEach(I=>I.x-=A),M.forEach(I=>I.x+=A)}function w(C,M){return C.forEach(A=>{A.is_ancestry=!0}),C.forEach(A=>A.depth===1?A.parent=M[0]:null),[...M,...C.slice(1)]}function D(C){C.forEach(M=>{if(M.y*=M.is_ancestry?-1:1,o){let A=M.x;M.x=M.y,M.y=A}})}function R(C,M){for(let A=C.length;A--;){let I=C[A];if(!I.is_ancestry){let P=I.data.rels.spouses||[];if(I._ignore_spouses&&(P=P.filter(N=>!I._ignore_spouses.includes(N))),P.length>0){if(a&&I.depth>0)continue;let N=I.data.data.gender==="M"?-1:1;I.x+=P.length/2*M*N,P.forEach((q,V)=>{let K={data:m.find(J=>J.id===q),added:!0,depth:I.depth,spouse:I,x:I.x-M*(V+1)*N,y:I.y,tid:`${I.data.id}-spouse-${V}`};K.sx=V>0?K.x:K.x+M/2*N,K.sy=V>0?K.y:K.y+M/2*N,I.spouses||(I.spouses=[]),I.spouses.push(K),C.push(K)})}}if(I.parents&&I.parents.length===2){let P=I.parents[0],N=I.parents[1],q=P.x-(P.x-N.x)/2,V=(K,J)=>q+M/2*(K.x<J.x?1:-1);N.x=V(P,N),P.x=V(N,P)}}}function z(C){C.forEach(M=>{if(M.is_ancestry||M.depth===0||M.added||M.sibling)return;let A=M.parent,I=(A?.spouses||[]).find(N=>M.data.rels.parents.includes(N.data.id));if(A&&I){!A.added&&!I.added&&console.error("no added spouse",A,I);let N=A.added?A:I;P(M,N)}else if(A||I){let N=A||I;if(!N)throw new Error("no progeny parent");N.sx=N.x,N.sy=N.y,P(M,N)}function P(N,q){N.psx=o?q.y:q.sx,N.psy=o?q.sx:q.y}})}function B(C){C.forEach(M=>{if(delete M.children,C.forEach(A=>{A.parent===M&&(A.is_ancestry?(M.parents||(M.parents=[]),M.parents.push(A)):(M.children||(M.children=[]),M.children.push(A)))}),M.parents&&M.parents.length===2){let A=M.parents[0],I=M.parents[1];A.coparent=I,I.coparent=A}})}function U(C,M,A){o&&([M,A]=[A,M]);let I=zt(C,N=>N.x),P=zt(C,N=>N.y);if(I[0]===void 0||I[1]===void 0||P[0]===void 0||P[1]===void 0)throw new Error("No extent");return{width:I[1]-I[0]+M,height:P[1]-P[0]+A,x_off:-I[0]+M/2,y_off:-P[0]+A/2}}function b(C){let M=[];for(let P=0;P<C.length;P++){let N=C[P];if(N.rels.children&&N.rels.children.length>0){N.rels.spouses||(N.rels.spouses=[]);let q;N.rels.children.forEach(V=>{let K=C.find(J=>J.id===V);if(K.rels.parents.length!==2){if(q||(q=A(N)),q.rels.children||(q.rels.children=[]),q.rels.children.push(K.id),K.rels.parents.length!==1)throw new Error("child has more than 1 parent");K.rels.parents.push(q.id)}})}}return M.forEach(P=>C.push(P)),C;function A(P){return(P.rels.spouses||[]).map(q=>C.find(V=>V.id===q)).filter(q=>q!==void 0).find(q=>q.to_add)||I(P)}function I(P){let N=be({data:{gender:P.data.gender==="M"?"F":"M"},rels:{spouses:[P.id]}});return N.to_add=!0,M.push(N),P.rels.spouses||(P.rels.spouses=[]),P.rels.spouses.push(N.id),N}}function $(C,M){let A=M?u:h;if(a&&(A=1),!A&&A!==0)return C;return I(C,0),C;function I(P,N){N===A?P.children&&delete P.children:P.children&&P.children.forEach(q=>{I(q,N+1)})}}function S(C,M,A){A?Hf(C,g):Ff(C,M,g)}}function Vf(e){let t=[];e.forEach(n=>{if(t.includes(n.data.id)){let r=e.filter(i=>i.data.id===n.data.id);r.forEach((i,o)=>{i.tid=`${n.data.id}--x${o+1}`,i.duplicate=r.length,t.push(n.data.id)})}else n.tid=n.data.id,t.push(n.data.id)})}function Uf(e){let t,n=Object.assign({transition_time:1e3},e);return n.main_id_history=[],n.data&&(f(n.data),jo(n.data)),{state:n,updateTree:l=>{!n.data||n.data.length===0||(n.tree=i(),!n.main_id&&n.tree&&u(n.tree.main_id),t&&t(l))},updateData:l=>{f(l),jo(l),n.data=l,h()},updateMainId:u,getMainId:()=>n.main_id,getData:()=>n.data,getTree:()=>n.tree,setOnUpdate:l=>t=l,getMainDatum:o,getDatum:a,getTreeMainDatum:s,getTreeDatum:c,getLastAvailableMainDatum:d,methods:{}};function i(){let l={main_id:n.main_id};return n.node_separation!==void 0&&(l.node_separation=n.node_separation),n.level_separation!==void 0&&(l.level_separation=n.level_separation),n.single_parent_empty_card!==void 0&&(l.single_parent_empty_card=n.single_parent_empty_card),n.is_horizontal!==void 0&&(l.is_horizontal=n.is_horizontal),n.one_level_rels!==void 0&&(l.one_level_rels=n.one_level_rels),n.modifyTreeHierarchy!==void 0&&(l.modifyTreeHierarchy=n.modifyTreeHierarchy),n.sortChildrenFunction!==void 0&&(l.sortChildrenFunction=n.sortChildrenFunction),n.sortSpousesFunction!==void 0&&(l.sortSpousesFunction=n.sortSpousesFunction),n.ancestry_depth!==void 0&&(l.ancestry_depth=n.ancestry_depth),n.progeny_depth!==void 0&&(l.progeny_depth=n.progeny_depth),n.show_siblings_of_main!==void 0&&(l.show_siblings_of_main=n.show_siblings_of_main),n.private_cards_config!==void 0&&(l.private_cards_config=n.private_cards_config),n.duplicate_branch_toggle!==void 0&&(l.duplicate_branch_toggle=n.duplicate_branch_toggle),qf(n.data,l)}function o(){let l=n.data.find(p=>p.id===n.main_id);if(!l)throw new Error("Main datum not found");return l}function a(l){let p=n.data.find(g=>g.id===l);if(p)return p}function s(){if(!n.tree)throw new Error("No tree");let l=n.tree.data.find(p=>p.data.id===n.main_id);if(!l)throw new Error("No tree main datum");return l}function c(l){if(!n.tree)throw new Error("No tree");let p=n.tree.data.find(g=>g.data.id===l);if(p)return p}function u(l){l!==n.main_id&&(n.main_id_history=n.main_id_history.filter(p=>p!==l).slice(-10),n.main_id_history.push(l),n.main_id=l)}function h(){n.main_id?!n.data.find(p=>p.id===n.main_id)&&n.data.length>0&&u(n.data[0].id):n.data.length>0&&u(n.data[0].id)}function d(){let l=n.main_id_history.slice(0).reverse().find(g=>a(g));if(!l&&n.data.length>0&&(l=n.data[0].id),!l)throw new Error("No main id");l!==n.main_id&&u(l);let p=a(l);if(!p)throw new Error("Main datum not found");return p}function f(l){if(n.legacy_format===void 0){for(let p of l)if(p.rels.father||p.rels.mother){n.legacy_format=!0;return}n.legacy_format=!1}}}function na({t:e,svg:t,transition_time:n=2e3}){let r=mn(t),i=r.__zoomObj;T(r).transition().duration(n||0).delay(n?100:0).call(i.transform,wt.scale(e.k).translate(e.x,e.y))}function xr({svg:e,svg_dim:t,tree_dim:n,transition_time:r}){let i=ra(t,n);na({t:i,svg:e,transition_time:r})}function ra(e,t){let n=Math.min(e.width/t.width,e.height/t.height);n>1&&(n=1);let r=t.x_off+(e.width-t.width*n)/n/2,i=t.y_off+(e.height-t.height*n)/n/2;return{k:n,x:r,y:i}}function ia({datum:e,svg:t,svg_dim:n,scale:r,transition_time:i}){let o=r||1,a=n.width/2-e.x*o,s=n.height/2-e.y,c={k:o,x:a/o,y:s/o};na({t:c,svg:t,transition_time:i})}function oa({amount:e,svg:t,transition_time:n=500}){let r=mn(t),i=r.__zoomObj;if(!i)throw new Error("Zoom object not found");T(r).transition().duration(n||0).delay(n?100:0).call(i.scaleBy,e)}function Kf(e){let t=mn(e);return hn(t)}function Zf(e,t){let n=mn(e),r=hn(n);oa({amount:t/r.k,svg:e})}function mn(e){let t=e.__zoomObj?e:e.parentNode;if(!t.__zoomObj)throw new Error("Zoom object not found");return t}function aa(e,t={}){if(e.__zoom){console.log("zoom already setup");return}let n=e.querySelector(".view"),r=Go().on("zoom",t.onZoom||i);T(e).call(r),e.__zoomObj=r,t.zoom_polite&&r.filter(o);function i(a){T(n).attr("transform",a.transform)}function o(a){return a.type==="wheel"&&!a.ctrlKey?!1:!(a.touches&&a.touches.length<2)}}function Gf(e,t=!1){let n=[];return(e.spouses||e.coparent)&&o(e),r(e),i(e),n;function r(l){if(!l.parents)return;let p=l.parents[0],g=l.parents[1]||p,m={x:a(p,g,"x"),y:a(p,g,"y")};n.push({d:c(l,m),_d:()=>{let y={x:l.x,y:l.y},v={x:l.x,y:l.y};return c(y,v)},curve:!0,id:d(l,p,g),depth:l.depth+1,is_ancestry:!0,source:l,target:[p,g]})}function i(l){!l.children||l.children.length===0||l.children.forEach((p,g)=>{let m=f(p,l)||l,y=m.sx;if(typeof y!="number")throw new Error("sx is not a number");let v=t?{x:l.x,y}:{x:y,y:l.y};n.push({d:c(p,v),_d:()=>c(v,{x:s(v,"x"),y:s(v,"y")}),curve:!0,id:d(p,l,m),depth:l.depth+1,is_ancestry:!1,source:[l,m],target:p})})}function o(l){l.spouses?l.spouses.forEach(g=>n.push(p(l,g))):l.coparent&&n.push(p(l,l.coparent));function p(g,m){return{d:[[g.x,g.y],[m.x,m.y]],_d:()=>[g.is_ancestry?[s(g,"x")-1e-4,s(g,"y")]:[g.x,g.y],g.is_ancestry?[s(m,"x"),s(m,"y")]:[g.x-1e-4,g.y]],curve:!1,id:d(g,m),depth:g.depth,spouse:!0,is_ancestry:m.is_ancestry,source:g,target:m}}}function a(l,p,g,m=!1){return m?s(l,g)-(s(l,g)-s(p,g))/2:l[g]-(l[g]-p[g])/2}function s(l,p){let g=l.hasOwnProperty(`_${p}`)?l[`_${p}`]:l[p];if(typeof g!="number")throw new Error(`${p} is not a number`);return g}function c(l,p){return t?h(l,p):u(l,p)}function u(l,p){let g=l.y+(p.y-l.y)/2;return[[l.x,l.y],[l.x,g],[l.x,g],[p.x,g],[p.x,g],[p.x,p.y]]}function h(l,p){let g=l.x+(p.x-l.x)/2;return[[l.x,l.y],[g,l.y],[g,l.y],[g,p.y],[g,p.y],[p.x,p.y]]}function d(...l){return l.map(p=>p.tid).sort().join(", ")}function f(l,p){return(p.spouses||[]).find(m=>l.data.rels.parents.includes(m.data.id))}}function Yf(e,t,n={}){let r=t.data.reduce((f,l)=>(Gf(l,t.is_horizontal).forEach(p=>f[p.id]=p),f),{}),i=Object.values(r),o=T(e).select(".links_view").selectAll("path.link").data(i,f=>f.id);if(n.transition_time===void 0)throw new Error("transition_time is undefined");let a=o.exit(),s=o.enter().append("path").attr("class","link"),c=s.merge(o);a.each(d),s.each(u),c.each(h);function u(f){T(this).attr("fill","none").attr("stroke","#fff").attr("stroke-width",1).style("opacity",0).attr("d",vr(f,!0))}function h(f){let l=T(this),p=n.initial?rt(t,f,n.transition_time):0;l.transition("path").duration(n.transition_time).delay(p).attr("d",vr(f)).style("opacity",1)}function d(f){let l=T(this);l.transition("op").duration(800).style("opacity",0),l.transition("path").duration(n.transition_time).attr("d",vr(f,!0)).on("end",()=>l.remove())}}function vr(e,t=!1){let n=hr().curve(Ko),r=hr().curve(zo),i=t?e._d():e.d;return e.curve?r(i):n(i)}function jf(e,t,n,r={}){let i=T(e).select(".cards_view").selectAll("g.card_cont").data(t.data,f=>f.data.id),o=i.exit(),a=i.enter().append("g").attr("class","card_cont"),s=a.merge(i);o.each(f=>nt(f,!1,!0)),a.each(f=>nt(f,!0,!1)),o.each(d),i.each(u),a.each(c),s.each(h);function c(f){T(this).attr("transform",`translate(${f._x}, ${f._y})`).style("opacity",0),n.call(this,f)}function u(f){}function h(f){n.call(this,f);let l=r.initial?rt(t,f,r.transition_time):0;T(this).transition().duration(r.transition_time).delay(l).attr("transform",`translate(${f.x}, ${f.y})`).style("opacity",1)}function d(f){let l=f,p=l?[l._x,l._y]:[0,0],g=T(this);g.transition().duration(r.transition_time).style("opacity",0).attr("transform",`translate(${p[0]}, ${p[1]})`).on("end",()=>g.remove())}}function Xf(e,t,n,r={}){let i=l(e),o=T(i).select(".cards_view").selectAll("div.card_cont").data(t.data,p=>p.tid),a=o.exit(),s=o.enter().append("div").attr("class","card_cont").style("pointer-events","none"),c=s.merge(o);a.each(p=>nt(p,!1,!0)),s.each(p=>nt(p,!0,!1)),a.each(f),o.each(h),s.each(u),c.each(d);function u(p){T(this).style("position","absolute").style("top","0").style("left","0").style("transform",`translate(${p._x}px, ${p._y}px)`).style("opacity",0),n.call(this,p)}function h(p){}function d(p){n.call(this,p);let g=r.initial?rt(t,p,r.transition_time):0;T(this).transition().duration(r.transition_time).delay(g).style("transform",`translate(${p.x}px, ${p.y}px)`).style("opacity",1)}function f(p){let g=p,m=g?[g._x,g._y]:[0,0],y=T(this);y.transition().duration(r.transition_time).style("opacity",0).style("transform",`translate(${m[0]}px, ${m[1]}px)`).on("end",()=>y.remove())}function l(p){if(r.cardHtmlDiv)return r.cardHtmlDiv;let g=p.closest("#f3Canvas");if(!g)throw new Error("canvas not found");let m=g.querySelector("#htmlSvg");if(!m)throw new Error("htmlSvg not found");return m}}function sa(e,t={}){let n=e.getBoundingClientRect(),r=`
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
  `,i=s(e),o=Te("div").node();o.innerHTML=r;let a=o.querySelector("svg");return i.appendChild(a),e.appendChild(i),aa(i,t),a;function s(c){let u=c.querySelector("#f3Canvas");return u||(u=Te("div").attr("id","f3Canvas").attr("style","position: relative; overflow: hidden; width: 100%; height: 100%;").node()),u}}function Tr(e){return sa(e,{onZoom:Ir(()=>e.querySelector("svg .view"),()=>e.querySelector("#htmlSvg .cards_view"))}),la(e),{svg:e.querySelector("svg.main_svg"),svgView:e.querySelector("svg .view"),htmlSvg:e.querySelector("#htmlSvg"),htmlView:e.querySelector("#htmlSvg .cards_view")}}function la(e){let n=T(e).select("#f3Canvas").append("div").attr("id","htmlSvg").attr("style","position: absolute; width: 100%; height: 100%; z-index: 2; top: 0; left: 0");return n.append("div").attr("class","cards_view").style("transform-origin","0 0"),n.node()}function Ir(e,t){return function(r){let i=r.transform;T(e()).style("transform",`translate(${i.x}px, ${i.y}px) scale(${i.k}) `),T(t()).style("transform",`translate(${i.x}px, ${i.y}px) scale(${i.k}) `)}}var Wf=Object.freeze({__proto__:null,createHtmlSvg:la,default:Tr,onZoomSetup:Ir});function Jf(e){let t=()=>e.querySelector("svg .view"),n=()=>e.querySelector("#htmlSvg");return sa(e,{onZoom:Ir(t,()=>e.querySelector("#htmlSvg .cards_view"))}),T(n()).append("div").attr("class","cards_view_fake").style("display","none"),ca(n)}function ca(e){let t=[];return function(o){let a=r(o,t);return t=[...o,...a],n(ua(e),t),t};function n(i,o){let a=T(i).selectAll("div.card_cont_2fake").data(o,l=>l.data.id),s=a.exit(),c=a.enter().append("div").attr("class","card_cont_2fake").style("display","none").attr("data-id",()=>Math.random()),u=c.merge(a);s.each(f),c.each(h),u.each(d);function h(l){l.unique_id=T(this).attr("data-id")}function d(l){l.unique_id=T(this).attr("data-id")}function f(l){l&&(l.unique_id=T(this).attr("data-id"),T(this).remove())}}function r(i,o){return o.length>0?o.filter(a=>!i.find(s=>s.data.id===a.data.id)):[]}}function ua(e){return T(e()).select("div.cards_view_fake").node()}function Qf(e){T(e()).append("div").attr("class","cards_view_fake").style("display","none")}var ed=ca;function td(e){return e.unique_id}function nd(e,t,n,r={}){let i=r.cardHtmlDiv?r.cardHtmlDiv:e.closest("#f3Canvas").querySelector("#htmlSvg"),o=T(ua(()=>i)).selectAll("div.card_cont_fake").data(t.data,l=>l.data.id),a=o.exit(),s=o.enter().append("div").attr("class","card_cont_fake").style("display","none"),c=s.merge(o);a.each(l=>nt(l,!1,!0)),s.each(l=>nt(l,!0,!1)),a.each(f),o.each(h),s.each(u),c.each(d);function u(l){T(n(l)).style("position","absolute").style("top","0").style("left","0").style("opacity",0).style("transform",`translate(${l._x}px, ${l._y}px)`)}function h(l){}function d(l){let p=T(n(l)),g=r.initial?rt(t,l,r.transition_time):0;p.transition().duration(r.transition_time).delay(g).style("transform",`translate(${l.x}px, ${l.y}px)`).style("opacity",1)}function f(l){let p=l,g=p?[p._x,p._y]:[0,0],m=T(n(l)),y=T(this);m.transition().duration(r.transition_time).style("opacity",0).style("transform",`translate(${g[0]}px, ${g[1]}px)`).on("end",()=>y.remove())}}function rd(e,t,n,r={}){r.initial=r.hasOwnProperty("initial")?r.initial:!T(t.parentNode).select(".card_cont").node(),r.transition_time=r.hasOwnProperty("transition_time")?r.transition_time:1e3,r.cardComponent?nd(t,e,n,r):r.cardHtml?Xf(t,e,n,r):jf(t,e,n,r),Yf(t,e,r);let i=r.tree_position||"fit";return r.initial?xr({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:0}):i==="fit"?xr({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:r.transition_time}):i==="main_to_middle"&&ia({datum:e.data[0],svg:t,svg_dim:t.getBoundingClientRect(),scale:r.scale,transition_time:r.transition_time}),!0}function $r(e,{d:t}){return e.updateMainId(t.data.id),e.updateTree({}),!0}function fa(e,t){let n=e.rels,r=[...n.parents,...n.spouses||[],...n.children||[]].filter(i=>!!i);for(let i of r){let o=t.find(a=>a.id===i);if(!Dr(o,t,[e.id]))return!1}return!0}function Dr(e,t,n=[]){let r=t[0];if(e.id===r.id)return!0;let i=[...n],o=!1;return a(e),o;function a(s){if(o)return;let c=s.rels;[...c.parents,...c.spouses||[],...c.children||[]].filter(h=>!!h).forEach(h=>{if(i.includes(h))return;i.push(h);let d=t.find(f=>f.id===h);d.id===r.id?o=!0:a(d)})}}function da(e,t,n){n.forEach((r,i)=>e.data[i]=r),ha(e,t),e.to_add&&delete e.to_add,e.unknown&&delete e.unknown}function ha(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let r=n.split("__ref__")[1],i=t.find(a=>a.id===r);if(!i)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;i.data[o]=e.data[n]}})}function wr(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let r=n.split("__ref__")[1],i=t.find(a=>a.id===r);if(!i)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;delete i.data[o]}})}function id(e,t){return delete e.to_add,e}function pa(e,t){return Rr(e,t,!1),!1}function Rr(e,t,n=!0){if(fa(e,t))return r(),n&&_n(t),{success:!0};return i(),{success:!0};function r(){t.forEach(o=>{for(let a in o.rels){if(!o.rels.hasOwnProperty(a))continue;let s=a;Array.isArray(o.rels[s])&&o.rels[s].includes(e.id)&&o.rels[s].splice(o.rels[s].findIndex(c=>c===e.id),1)}}),wr(e,t),t.splice(t.findIndex(o=>o.id===e.id),1),t.length===0&&t.push(be({data:{gender:"M"}}))}function i(){wr(e,t),e.data={gender:e.data.gender},e.unknown=!0}}function ga(e){return _n(e),e.forEach(t=>{delete t.main,delete t._tgdp,delete t._tgdp_sp,delete t.__tgdp_sp}),e.forEach(t=>{Object.keys(t).forEach(n=>{n[0]==="_"&&console.error("key starts with _",n)})}),e}function _n(e){for(let t=e.length-1;t>=0;t--)e[t].to_add&&pa(e[t],e)}function od(){return`
    <g data-icon="user-plus">
      ${pe()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
    </g>
  `}function ad(){return`
    <g data-icon="user-plus-close">
      ${pe()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
      <line x1="3" y1="3" x2="24" y2="24" stroke="currentColor" stroke-width="2" />
    </g>
  `}function ma(){return`
    <g data-icon="plus">
      ${pe()}
      <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
    </g>
  `}function sd(){return`
    <g data-icon="pencil">
      ${pe()}
      <path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z" />
    </g>
  `}function ld(){return`
    <g data-icon="pencil-off">
      ${pe()}
      <path d="M18.66,2C18.4,2 18.16,2.09 17.97,2.28L16.13,4.13L19.88,7.88L21.72,6.03C22.11,5.64 22.11,5 21.72,4.63L19.38,2.28C19.18,2.09 18.91,2 18.66,2M3.28,4L2,5.28L8.5,11.75L4,16.25V20H7.75L12.25,15.5L18.72,22L20,20.72L13.5,14.25L9.75,10.5L3.28,4M15.06,5.19L11.03,9.22L14.78,12.97L18.81,8.94L15.06,5.19Z" />
    </g>
  `}function cd(){return`
    <g data-icon="history-back">
      ${pe()}
      <path d="M20 13.5C20 17.09 17.09 20 13.5 20H6V18H13.5C16 18 18 16 18 13.5S16 9 13.5 9H7.83L10.91 12.09L9.5 13.5L4 8L9.5 2.5L10.92 3.91L7.83 7H13.5C17.09 7 20 9.91 20 13.5Z" />
    </g>
  `}function ud(){return`
    <g data-icon="history-forward">
      ${pe()}
      <path d="M10.5 18H18V20H10.5C6.91 20 4 17.09 4 13.5S6.91 7 10.5 7H16.17L13.08 3.91L14.5 2.5L20 8L14.5 13.5L13.09 12.09L16.17 9H10.5C8 9 6 11 6 13.5S8 18 10.5 18Z" />
    </g>
  `}function fd(){return`
    <g data-icon="person">
      <path d="M256 288c79.5 0 144-64.5 144-144S335.5 0 256 0 112 
        64.5 112 144s64.5 144 144 144zm128 32h-55.1c-22.2 10.2-46.9 16-72.9 16s-50.6-5.8-72.9-16H128C57.3 320 0 377.3 
        0 448v16c0 26.5 21.5 48 48 48h416c26.5 0 48-21.5 48-48v-16c0-70.7-57.3-128-128-128z" />
    </g>
  `}function dd(){return`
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
  `}function hd(){return`
    <g data-icon="toggle-on">
      ${pe()}
      <circle class="f3-small-circle" r="4" cx="18" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M17,15A3,3 0 0,1 14,12A3,3 0 0,1 17,9A3,3 0 0,1 20,12A3,3 0 0,1 17,15Z" />
    </g>
  `}function pd(){return`
    <g data-icon="toggle-off">
      ${pe()}
      <circle class="f3-small-circle" r="4" cx="6" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M7,15A3,3 0 0,1 4,12A3,3 0 0,1 7,9A3,3 0 0,1 10,12A3,3 0 0,1 7,15Z" />
    </g>
  `}function gd(){return`
    <g data-icon="chevron-down">
      ${pe()}
      <path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z" />
    </g>
  `}function md(){return`
    <g data-icon="link-off">
      ${pe()}
      <path d="M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.43 19.12,14.63 17.79,15L19.25,16.44C20.88,15.61 22,13.95 
      22,12A5,5 0 0,0 17,7M16,11H13.81L15.81,13H16V11M2,4.27L5.11,7.38C3.29,8.12 2,9.91 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 
      3.9,13.71 3.9,12C3.9,10.41 5.11,9.1 6.66,8.93L8.73,11H8V13H10.73L13,15.27V17H14.73L18.74,21L20,19.74L3.27,3L2,4.27Z" />
    </g>
  `}function _d(){return fe(od())}function yd(){return fe(ad())}function vd(){return fe(ma())}function bd(){return fe(sd())}function xd(){return fe(ld())}function wd(){return fe(cd())}function kd(){return fe(ud())}function _a(){return fe(fd(),"0 0 512 512")}function ya(){return fe(dd(),"0 0 72 25")}function Cd(){return fe(hd())}function Sd(){return fe(pd())}function Ed(){return fe(gd())}function Md(){return fe(md())}function fe(e,t="0 0 24 24"){let n=e.match(/data-icon="([^"]+)"/),r=n?`data-icon="${n[1]}"`:"";return`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${t}" style="fill: currentColor" ${r}>
      ${e}
    </svg>
  `}function pe(){return`
    <circle r="12" cx="12" cy="12" style="fill: rgba(0,0,0,0)" />
  `}function Ad(e){return` 
    <form id="familyForm" class="f3-form">
      ${wa()}
      <h3 class="f3-form-title">${e.title}</h3>
      ${va(e)}

      ${ba(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?xa(e):""}
    </form>
  `}function Td(e){return` 
    <form id="familyForm" class="f3-form ${e.editable?"":"non-editable"}">
      ${wa()}
      <div style="text-align: right; display: 'block'">
        ${e.no_edit?"":Dd(e)}
        ${e.no_edit?Nd():Rd(e)}
      </div>

      ${va(e)}

      ${ba(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?xa(e):""}

      <hr>
      ${Id(e)}

      ${$d(e)}
    </form>
  `}function Id(e){return`
    <div>
      <button type="button" class="f3-delete-btn" ${e.can_delete?"":"disabled"}>
        Delete
      </button>
    </div>
  `}function $d(e){return`
    <div>
      <button type="button" class="f3-remove-relative-btn${e.removeRelativeActive?" active":""}">
        ${e.removeRelativeActive?"Cancel Remove Relation":"Remove Relation"}
      </button>
    </div>
  `}function Dd(e){return`
    <span class="f3-add-relative-btn">
      ${e.addRelativeActive?yd():_d()}
    </span>
  `}function Rd(e){return`
    <span class="f3-edit-btn">
      ${e.editable?xd():bd()}
    </span>
  `}function va(e){return e.editable?`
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
  `:""}function ba(e){if(!e.editable)return n();let t="";return e.fields.forEach(r=>{if(r.type==="text")t+=`
      <div class="f3-form-field">
        <label>${r.label}</label>
        <input type="${r.type}" 
          name="${r.id}" 
          value="${r.initial_value||""}"
          placeholder="${r.label}">
      </div>`;else if(r.type==="textarea")t+=`
      <div class="f3-form-field">
        <label>${r.label}</label>
        <textarea name="${r.id}" 
          placeholder="${r.label}">${r.initial_value||""}</textarea>
      </div>`;else if(r.type==="select"){let i=r;t+=`
      <div class="f3-form-field">
        <label>${i.label}</label>
        <select name="${i.id}" value="${i.initial_value||""}">
          <option value="">${i.placeholder||`Select ${i.label}`}</option>
          ${i.options.map(o=>`<option ${o.value===i.initial_value?"selected":""} value="${o.value}">${o.label}</option>`).join("")}
        </select>
      </div>`}else r.type==="rel_reference"&&(t+=`
      <div class="f3-form-field">
        <label>${r.label} - <i>${r.rel_label}</i></label>
        <input type="text" 
          name="${r.id}" 
          value="${r.initial_value||""}"
          placeholder="${r.label}">
      </div>`)}),t;function n(){let r="";return e.fields.forEach(i=>{var o;if(i.type==="rel_reference"){if(!i.initial_value)return;r+=`
        <div class="f3-info-field">
          <span class="f3-info-field-label">${i.label} - <i>${i.rel_label}</i></span>
          <span class="f3-info-field-value">${i.initial_value||""}</span>
        </div>`}else if(i.type==="select"){let a=i;if(!i.initial_value)return;r+=`
        <div class="f3-info-field">
          <span class="f3-info-field-label">${a.label}</span>
          <span class="f3-info-field-value">${((o=a.options.find(s=>s.value===a.initial_value))===null||o===void 0?void 0:o.label)||""}</span>
        </div>`}else r+=`
        <div class="f3-info-field">
          <span class="f3-info-field-label">${i.label}</span>
          <span class="f3-info-field-value">${i.initial_value||""}</span>
        </div>`}),r}}function xa(e){let t=e.linkExistingRelative.hasOwnProperty("title")?e.linkExistingRelative.title:"Profile already exists?",n=e.linkExistingRelative.hasOwnProperty("select_placeholder")?e.linkExistingRelative.select_placeholder:"Select profile",r=e.linkExistingRelative.options;return`
    <div>
      <hr>
      <div class="f3-link-existing-relative">
        <label>${t}</label>
        <select>
          <option value="">${n}</option>
          ${r.map(i=>`<option value="${i.value}">${i.label}</option>`).join("")}
        </select>
      </div>
    </div>
  `}function wa(){return`
    <span class="f3-close-btn">
      \xD7
    </span>
  `}function Nd(){return'<div style="height: 24px;"></div>'}function ka(e,t){return Sa(e,t)}function Ca(e,t){return Sa(e,t)}function Sa(e,t){let n=o(e),r=document.createElement("div");return i(),r;function i(){let a=n?Ad(e):Td(e);r.innerHTML=a,Pd(r,e,t,i),n?Ld(r,e):Od(r,e,i),e.onFormCreation&&e.onFormCreation({cont:r,form_creator:e})}function o(a){return"new_rel"in a}}function Pd(e,t,n,r){let i=e.querySelector("form");i.addEventListener("submit",t.onSubmit),i.querySelector(".f3-cancel-btn").addEventListener("click",s),i.querySelector(".f3-close-btn").addEventListener("click",n);function s(){t.editable=!1,t.onCancel&&t.onCancel(),r()}}function Ld(e,t){let r=e.querySelector("form").querySelector(".f3-link-existing-relative select");r&&r.addEventListener("change",t.linkExistingRelative.onSelect)}function Od(e,t,n){let r=e.querySelector("form"),i=r.querySelector(".f3-edit-btn");i&&i.addEventListener("click",u);let o=r.querySelector(".f3-delete-btn");o&&t.onDelete&&o.addEventListener("click",t.onDelete);let a=r.querySelector(".f3-add-relative-btn");a&&t.addRelative&&a.addEventListener("click",()=>{t.addRelativeActive?t.addRelativeCancel():t.addRelative(),t.addRelativeActive=!t.addRelativeActive,n()});let s=r.querySelector(".f3-remove-relative-btn");s&&t.removeRelative&&s.addEventListener("click",()=>{t.removeRelativeActive?t.removeRelativeCancel():t.removeRelative(),t.removeRelativeActive=!t.removeRelativeActive,n()});let c=r.querySelector(".f3-link-existing-relative select");c&&c.addEventListener("change",t.linkExistingRelative.onSelect);function u(){t.editable=!t.editable,n()}}function Ea(e,t,n){let r=[],i=-1;return{changed:o,back:a,forward:s,canForward:c,canBack:u};function o(){i<r.length-1&&(r=r.slice(0,i+1));let d=t();d.main_id=e.getMainId(),r.push(d),i++}function a(){u()&&(i--,h(r[i]))}function s(){c()&&(i++,h(r[i]))}function c(){return i<r.length-1}function u(){return i>0}function h(d){let f=e.getMainId();d=JSON.parse(JSON.stringify(d)),d.find(l=>l.id===f)||e.updateMainId(d.main_id),e.updateData(d),n()}}function Ma(e,t){let n=T(e).append("div").attr("class","f3-history-controls");e.insertBefore(n.node(),e.firstChild);let r=n.append("button").attr("class","f3-back-button").on("click",()=>{t.back(),o()}),i=n.append("button").attr("class","f3-forward-button").on("click",()=>{t.forward(),o()});return r.html(wd()),i.html(kd()),{back_btn:r.node(),forward_btn:i.node(),updateButtons:o,destroy:a};function o(){r.classed("disabled",!t.canBack()),i.classed("disabled",!t.canForward()),!t.canBack()&&!t.canForward()?n.style("opacity",0).style("pointer-events","none"):n.style("opacity",1).style("pointer-events","auto")}function a(){T(e).select(".f3-history-controls").remove()}}var kt=Object.freeze({__proto__:null,addNewPerson:Lf,calculateDelay:rt,calculateTreeFit:ra,cardChangeMain:$r,cardComponentSetup:Jf,cardToMiddle:ia,checkIfConnectedToFirstPerson:Dr,checkIfRelativesConnectedWithoutPerson:fa,cleanupDataJson:ga,createFormEdit:Ca,createFormNew:ka,createHistory:Ea,createHistoryControls:Ma,createNewPerson:be,createNewPersonWithGenderFromRel:Pf,deletePerson:Rr,getCurrentZoom:Kf,htmlContSetup:Tr,isAllRelativeDisplayed:ta,manualZoom:oa,moveToAddToAdded:id,onDeleteSyncRelReference:wr,removeToAdd:pa,removeToAddFromData:_n,setupZoom:aa,submitFormData:da,syncRelReference:ha,treeFit:xr,zoomTo:Zf});function Aa({d:e,card_dim:t,card_display:n}){return{template:`
    <g class="card-body">
      <rect width="${t.w}" height="${t.h}" class="card-body-rect" />
      ${Fd({d:e,card_dim:t,card_display:n}).template}
    </g>
  `}}function zd({d:e,card_dim:t,label:n}){return{template:`
    <g class="card-body">
      <rect class="card-body-rect" width="${t.w}" height="${t.h}" />
      <text transform="translate(${t.img_w+5}, ${t.h/2})">
        <tspan font-size="18" dy="8" pointer-events="none">${n}</tspan>
      </text>
    </g>
  `}}function Fd({d:e,card_dim:t,card_display:n}){return{template:`
    <g>
      <g class="card-text" clip-path="url(#card_text_clip)">
        <g transform="translate(${t.text_x}, ${t.text_y})">
          <text>
            ${Array.isArray(n)?n.map(r=>`<tspan x="0" dy="14">${r(e.data)}</tspan>`).join(`
`):n(e.data)}
          </text>
        </g>
      </g>
      <rect width="${t.w-10}" height="${t.h}" style="mask: url(#fade)" class="text-overflow-mask" /> 
    </g>
  `}}function Xo({d:e,card_dim:t,is_new:n}){return{template:`
    <rect width="${t.w}" height="${t.h}" rx="4" ry="4" class="card-outline ${e.data.main&&!n?"card-main-outline":""} ${n?"card-new-outline":""}" />
  `}}function Hd({d:e,card_dim:t}){return{template:`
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
  `}}function Bd({d:e,image:t,card_dim:n,maleIcon:r,femaleIcon:i}){return{template:`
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
    `}}function pn(e,t,n){let r=document.createElementNS("http://www.w3.org/2000/svg","g");r.innerHTML=e,n?t.insertBefore(r,t.firstChild):t.appendChild(r)}var Wo={miniTree:qd,cardBody:Vd,cardImage:Ud};function qd(e,t){if(e.data.to_add)return;let n=t.card_dim;if(e.all_rels_displayed)return;let r=Te("svg:g").html(Hd({d:e,card_dim:n}).template);return r.on("click",function(i){i.stopPropagation(),t.onMiniTreeClick?t.onMiniTreeClick.call(this,i,e):$r(t.store,{d:e})}),r.node()}function Vd(e,t){let n=t.card_dim,r=Te("svg:g").html(Aa({d:e,card_dim:n,card_display:t.card_display}).template);return r.on("click",function(i){i.stopPropagation(),t.onCardClick?t.onCardClick.call(this,i,e):$r(t.store,{d:e})}),r.node()}function Ud(e,t){if(e.data.to_add)return;let n=t.card_dim;return Te("svg:g").html(Bd({d:e,image:e.data.data.avatar||null,card_dim:n,maleIcon:void 0,femaleIcon:void 0}).template).node()}function Jo(e,t,n=!1){e&&(n?t.insertBefore(e,t.firstChild):t.appendChild(e))}function Kd(e,t,n,r){if(!t.hasOwnProperty("_toggle"))return;let i=e.querySelector(".card"),o=i.querySelector(".card-inner"),a=e.querySelector(".card").offsetWidth;e.querySelector(".card").offsetHeight;let s,c,u={};if(t.spouse){let d=t.spouse,f=d.data.main?"main":d.parent.data.id;if(s=d.data._tgdp_sp[f][t.data.id]<0,u.top=60,u.left=t.sx-t.x-30+a/2,n&&(u.top=t.sy-t.x+4,u.left=a/2+4,Math.abs(t.sx-t.y)<10&&(u.left=a-4)),c=d._toggle_id_sp?d._toggle_id_sp[t.data.id]:-1,c===-1)return}else{let d=t.data.main?"main":t.parent.data.id;s=t.data._tgdp[d]<0,u.top=-65,u.left=-30+a/2,n&&(u.top=5,u.left=-55),c=t._toggle_id}if(o.style.zIndex=1,T(i).append("div").attr("class","f3-toggle-div").attr("style","cursor: pointer; width: 60px; height: 60px;position: absolute; z-index: -1;").style("top",u.top+"px").style("left",u.left+"px").on("click",d=>{if(d.stopPropagation(),t.spouse){let f=t.spouse,l=f.data.main?"main":f.parent.data.id;f.data._tgdp_sp[l].hasOwnProperty(t.data.id)||console.error("no toggle",t,f);let p=f.data._tgdp_sp[l][t.data.id];p<0?p=new Date().getTime():p=-new Date().getTime(),f.data._tgdp_sp[l][t.data.id]=p}else{let f=t.data.main?"main":t.parent.data.id,l=t.data._tgdp[f];l<0?l=new Date().getTime():l=-new Date().getTime(),t.data._tgdp[f]=l}r()}).append("div").html(s?Sd():Cd()).select("svg").classed("f3-toggle-icon",!0).style("color",s?"#585656":"#61bf52").style("padding","0"),T(i).select(".f3-toggle-icon .f3-small-circle").style("fill","#fff"),T(i).select(".f3-toggle-icon").append("text").attr("transform",s?"translate(10.6, 14.5)":"translate(4.1, 14.5)").attr("fill","#fff").attr("font-size","7px").text("C"+c),s){let d;t.is_ancestry?n?d="translate(5, -30)rotate(-90)":d="translate(0, -10)":n?d="translate(11, -22)rotate(90)":d="translate(-7, -32)rotate(180)",T(i).select(".f3-toggle-div").insert("div").html(ya()).select("svg").attr("style","position: absolute; z-index: -1;top: 0;left: 0;border-radius: 0;").style("width","66px").style("height","112px").attr("transform",d).attr("viewBox","0 0 72 125").select("line").attr("y1",t.is_ancestry?"62":"92")}}function Zd(e){let t=e.style==="default"?u:e.style==="imageCircleRect"?c:e.style==="imageCircle"?h:e.style==="imageRect"?d:e.style==="rect"?f:u;return function(_){if(this.innerHTML=`
    <div class="card ${l(_).join(" ")}" data-id="${_.tid}" style="transform: translate(-50%, -50%); pointer-events: auto;">
      ${e.mini_tree?s(_):""}
      ${e.cardInnerHtmlCreator&&!_.data._new_rel_data?e.cardInnerHtmlCreator(_):t(_)}
    </div>
    `,this.querySelector(".card").addEventListener("click",k=>e.onCardClick(k,_)),e.onCardUpdate&&e.onCardUpdate.call(this,_),e.onCardMouseenter&&T(this).select(".card").on("mouseenter",k=>e.onCardMouseenter(k,_)),e.onCardMouseleave&&T(this).select(".card").on("mouseleave",k=>e.onCardMouseleave(k,_)),_.duplicate&&v(this,_),e.duplicate_branch_toggle&&Kd(this,_,e.store.state.is_horizontal,e.store.updateTree),location.origin.includes("localhost")&&(_.__node=this.querySelector(".card"),_.__label=_.data.data["first name"],_.data.to_add)){let k=_.spouse||_.coparent||null;k&&T(this).select(".card").attr("data-to-add",k.data.data["first name"])}};function n(_){return`
    <div class="card-inner card-image-circle" ${p()}>
      ${_.data.data[e.cardImageField]?`<img src="${_.data.data[e.cardImageField]}" ${g()}>`:m(_)}
      <div class="card-label">${o(_)}</div>
      ${_.duplicate?y(_):""}
    </div>
    `}function r(_){return`
    <div class="card-inner card-image-rect" ${p()}>
      ${_.data.data[e.cardImageField]?`<img src="${_.data.data[e.cardImageField]}" ${g()}>`:m(_)}
      <div class="card-label">${o(_)}</div>
      ${_.duplicate?y(_):""}
    </div>
    `}function i(_){return`
    <div class="card-inner card-rect" ${p()}>
      ${o(_)}
      ${_.duplicate?y(_):""}
    </div>
    `}function o(_){return _.data._new_rel_data?a(_):_.data.to_add?`<div>${e.empty_card_label||"ADD"}</div>`:_.data.unknown?`<div>${e.unknown_card_label||"UNKNOWN"}</div>`:`
      ${e.card_display.map(k=>`<div>${k(_.data)}</div>`).join("")}
    `}function a(_){let k=[];return k.push(`data-rel-type="${_.data._new_rel_data.rel_type}"`),["son","daughter"].includes(_.data._new_rel_data.rel_type)&&k.push(`data-other-parent-id="${_.data._new_rel_data.other_parent_id}"`),`<div ${k.join(" ")}>${_.data._new_rel_data.label}</div>`}function s(_){return!e.mini_tree||_.data.to_add||_.data._new_rel_data||_.all_rels_displayed?"":`<div class="mini-tree">${ya()}</div>`}function c(_){return _.data.data[e.cardImageField]?h(_):f(_)}function u(_){return r(_)}function h(_){return n(_)}function d(_){return r(_)}function f(_){return i(_)}function l(_){let k=[];return _.data.data.gender==="M"?k.push("card-male"):_.data.data.gender==="F"?k.push("card-female"):k.push("card-genderless"),k.push(`card-depth-${_.is_ancestry?-_.depth:_.depth}`),_.data.main&&k.push("card-main"),_.data._new_rel_data&&k.push("card-new-rel"),_.data.to_add&&k.push("card-to-add"),_.data.unknown&&k.push("card-unknown"),k}function p(){let _='style="';if(e.card_dim.w||e.card_dim.h)_+=`width: ${e.card_dim.w}px; min-height: ${e.card_dim.h}px;`,e.card_dim.height_auto?_+="height: auto;":_+=`height: ${e.card_dim.h}px;`;else return"";return _+='"',_}function g(){let _='style="position: relative;';if(e.card_dim.img_w||e.card_dim.img_h||e.card_dim.img_x||e.card_dim.img_y)_+=`width: ${e.card_dim.img_w}px; height: ${e.card_dim.img_h}px;`,_+=`left: ${e.card_dim.img_x}px; top: ${e.card_dim.img_y}px;`;else return"";return _+='"',_}function m(_){return _.data._new_rel_data?`<div class="person-icon" ${g()}>${vd()}</div>`:`<div class="person-icon" ${g()}>${e.defaultPersonIcon?e.defaultPersonIcon(_):_a()}</div>`}function y(_){return`<div class="f3-card-duplicate-tag">x${_.duplicate}</div>`}function v(_,k){T(_).on("mouseenter",O=>{T(_.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",L=>L.data.id===k.data.id)}),T(_).on("mouseleave",O=>{T(_.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",!1)})}}function Ta(e,t){if(e.querySelector("defs#f3CardDef"))return;e.insertAdjacentHTML("afterbegin",`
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
    `);function n(r,i,o){let{w:a,h:s}=r,c=i,u=o||[],h=g=>u.includes(g),d=h("lx")?"M0,0":`M0,${c} Q 0,0 5,0`,f=h("rx")?`H${a}`:`H${a-c} Q ${a},0 ${a},5`,l=h("ry")?`V${s}`:`V${s-c} Q ${a},${s} ${a-c},${s}`,p=h("ly")?"H0":`H${c} Q 0,${s} 0,${s-c}`;return`${d} ${f} ${l} ${p} z`}}function Gd(e,t){e.querySelector("defs#f3CardDef")&&e.querySelector("defs#f3CardDef").remove(),Ta(e,t)}function Yd(e){return e=t(e),Ta(e.svg,e.card_dim),function(n){let r=n.data.data.gender==="M"?"card-male":n.data.data.gender==="F"?"card-female":"card-genderless",i=e.card_dim,o=Te("svg:g").attr("class",`card ${r}`).attr("transform",`translate(${[-i.w/2,-i.h/2]})`);o.append("g").attr("class","card-inner").attr("clip-path","url(#card_clip)"),this.innerHTML="",this.appendChild(o.node()),o.on("click",function(a){a.stopPropagation(),e.onCardClick.call(this,a,n)}),n.data._new_rel_data?(pn(Xo({d:n,card_dim:i,is_new:n.data.to_add}).template,o.node(),!0),pn(zd({d:n,card_dim:i,label:n.data._new_rel_data.label}).template,this.querySelector(".card-inner"),!0),T(this.querySelector(".card-inner")).append("g").attr("class","card-edit-icon").attr("fill","currentColor").attr("transform",`translate(-1,2)scale(${i.img_h/22})`).html(ma())):(pn(Xo({d:n,card_dim:i,is_new:n.data.to_add}).template,o.node(),!0),pn(Aa({d:n,card_dim:i,card_display:e.card_display}).template,this.querySelector(".card-inner"),!1),e.img&&Jo(Wo.cardImage(n,e),this.querySelector(".card")),e.mini_tree&&Jo(Wo.miniTree(n,e),this.querySelector(".card"),!0)),e.onCardUpdate&&e.onCardUpdate.call(this,n)};function t(n){let r={img:!0,mini_tree:!0,link_break:!1,card_dim:{w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5}};n||(n={});for(let i in r)typeof n[i]>"u"&&(n[i]=r[i]);return n}}function jd(e,t,n){let r=t.find(h=>h.id===e),i={};return o(r.id,"self",0),a(i),n.show_in_law&&s(i,t),c(i),i;function o(h,d,f,l=void 0){if(!h||i[h])return;d&&(i[h]=d);let g=t.find(m=>m.id===h).rels;if(d==="self")g.parents.forEach(m=>o(m,"parent",f-1,h)),(g.spouses||[]).forEach(m=>o(m,"spouse",f)),(g.children||[]).forEach(m=>o(m,"child",f+1));else if(d==="parent")g.parents.forEach(m=>o(m,"grandparent",f-1,h)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"sibling",f+1)});else if(d!=="spouse")if(d==="child")(g.children||[]).forEach(m=>o(m,"grandchild",f+1));else if(d==="sibling")(g.children||[]).forEach(m=>o(m,"nephew",f+1));else if(d==="grandparent")l||console.error(`${d} should have prev_rel_id`),g.parents.forEach(m=>o(m,"great-grandparent",f-1,h)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"uncle",f+1)});else if(d.includes("grandchild"))(g.children||[]).forEach(m=>o(m,gn(d,f+1),f+1));else if(d.includes("great-grandparent"))l||console.error(`${d} should have prev_rel_id`),g.parents.forEach(m=>o(m,gn(d,f-1),f-1,h)),(g.children||[]).forEach(m=>{if(l&&l===m)return;let y=$a(f+1);y===0?o(m,"granduncle",f+1):y>0?o(m,gn("granduncle",f+1),f+1):console.error(`${d} should have great_count > -1`)});else if(d==="nephew")(g.children||[]).forEach(m=>o(m,"grandnephew",f+1));else if(d.includes("grandnephew"))(g.children||[]).forEach(m=>o(m,gn(d,f+1),f+1));else if(d==="uncle")(g.children||[]).forEach(m=>o(m,"1st Cousin",f+1));else if(d==="granduncle")(g.children||[]).forEach(m=>o(m,"1st Cousin 1x removed",f+1));else if(d.includes("great-granduncle")){let m=f+1,y=Math.abs(m);(g.children||[]).forEach(v=>o(v,`1st Cousin ${y}x removed`,m))}else d.slice(4).startsWith("Cousin")?(g.children||[]).forEach(m=>{let y=f+1,v=Math.abs(y),_=+d[0];y===0?o(m,`${br(_+1)} Cousin`,y):y<0?o(m,`${br(_+1)} Cousin ${v}x removed`,y):y>0&&o(m,`${br(_)} Cousin ${v}x removed`,y)}):console.error(`${d} not found`)}function a(h){let d=[];Object.keys(h).forEach(f=>{let l=h[f];if(l.includes("child")||l==="spouse")return;let p=Ia(r.id,f,t);if(!p)return console.error(`${t.find(g=>g.id===f).data} not found in main_ancestry`);p.is_half_kin&&d.push(f)}),d.forEach(f=>{h[f]=`Half ${h[f]}`})}function s(h,d){Object.keys(h).forEach(f=>{let l=h[f],p=d.find(g=>g.id===f);if(l==="spouse"){let g=[];p.rels.parents.forEach(m=>(u(m).rels.children||[]).forEach(y=>g.push(y))),g.forEach(m=>{h[m]||(h[m]="sibling-in-law")})}l==="sibling"&&(p.rels.spouses||[]).forEach(g=>{h[g]||(h[g]="sibling-in-law")}),l==="child"&&(p.rels.spouses||[]).forEach(g=>{h[g]||(h[g]="child-in-law")}),l==="uncle"&&(p.rels.spouses||[]).forEach(g=>{h[g]||(h[g]="uncle-in-law")}),l.includes("Cousin")&&(p.rels.spouses||[]).forEach(g=>{h[g]||(h[g]=`${l} in-law`)})})}function c(h){Object.keys(h).forEach(d=>{let f=h[d],p=t.find(g=>g.id===d).data.gender;if(f.includes("parent")){let m=p==="M"?"father":p==="F"?"mother":"parent";h[d]=h[d].replace("parent",m)}else if(f.includes("sibling")){let m=p==="M"?"brother":p==="F"?"sister":"sibling";h[d]=h[d].replace("sibling",m)}else if(f.includes("child")){let m=p==="M"?"son":p==="F"?"daughter":"child";h[d]=h[d].replace("child",m)}else if(f.includes("uncle")){let m=p==="M"?"uncle":p==="F"?"aunt":"aunt/uncle";h[d]=h[d].replace("uncle",m)}else if(f.includes("nephew")){let m=p==="M"?"nephew":p==="F"?"niece":"neice/nephew";h[d]=h[d].replace("nephew",m)}})}function u(h){return t.find(d=>d.id===h)}}function Ia(e,t,n){let r=c(e),i,o,a;if(h(t),d(t),s(t),!i)return null;return{found:i,is_ancestor:o,is_half_kin:a};function s(l){if(i)return;if(l===e){o=!0,i=l,a=!1;return}let g=n.find(v=>v.id===l).rels,m=u(g),y=r.find(v=>v[0]&&m[0]&&v[0]===m[0]||v[1]&&m[1]&&v[1]===m[1]);if(y){i=m.filter((v,_)=>v===y[_]),a=f(m,y);return}g.parents.forEach(v=>s(v))}function c(l){let p=[];return g(l),p;function g(m){let v=n.find(_=>_.id===m).rels;p.push(u(v)),v.parents.forEach(_=>g(_))}}function u(l){return l.parents}function h(l){let p=n.find(m=>m.id===l);r.find(m=>m[0]===p.id||m[1]===p.id)&&(o=!0,i=l,a=!1)}function d(l){(n.find(g=>g.id===e).rels.spouses||[]).includes(l)&&(i=[e,l])}function f(l,p){return l.some((g,m)=>g!==p[m])||p.some((g,m)=>g!==l[m])}}function br(e){let t=["st","nd","rd"];return t[e-1]?e+t[e-1]:e+"th"}function $a(e){return Math.abs(e)-2}function gn(e,t){let n=$a(t);return e.includes("great-")&&(e=e.split("great-")[1]),n===1?`great-${e}`:n>1?`${n}x-great-${e}`:(console.error(`${e} should have great_count > 1`),e)}function Xd(e,t,n,r){var i;let o,a=r[t].toLowerCase();if(a.includes("in-law")){o=t;let x=n.find(w=>w.id===o);a.includes("sister")||a.includes("brother")?t=e:t=(i=x.rels.spouses)===null||i===void 0?void 0:i.find(w=>r[w]&&!r[w].includes("in-law"))}let s=Ia(e,t,n);if(!s)return console.error(`${t} not found in main_ancestry`);let c=s.is_ancestor?s.found:s.found[0],u=n.find(x=>x.id===c),h=Ue(u,m),d=h.descendants().map(x=>x.data.id),f=y(e,d),l=y(t,d);g(h);let p=h.descendants().map(x=>{let w={id:x.data.id,data:JSON.parse(JSON.stringify(x.data.data)),kinship:r[x.data.id],rels:{parents:[],spouses:[],children:[]}};return x.children&&x.children.length>0&&(w.rels.children=x.children.map(D=>D.data.id)),w});return p.length>0&&!s.is_ancestor&&!s.is_half_kin&&v(p),o&&_(p),p;function g(x){x.children=(x.children||[]).filter(w=>!!(f.includes(w.data.id)||l.includes(w.data.id))),x.children.forEach(w=>g(w)),x.children.length===0&&delete x.children}function m(x){return[...x.rels.children||[]].map(D=>n.find(R=>R.id===D)).filter(D=>D)}function y(x,w){let D=[x];return R(x),D;function R(z){n.find(b=>b.id===z).rels.parents.forEach(b=>{w.includes(b)&&(D.push(b),R(b))})}}function v(x){let w=x[0];if(!s)return console.error(`${t} not found in main_ancestry`);let D=c===s.found[0]?s.found[1]:s.found[0];w.rels.spouses=[D];let R=n.find(B=>B.id===D),z={id:R.id,data:JSON.parse(JSON.stringify(R.data)),kinship:r[R.id],rels:{spouses:[w.id],children:w.rels.children,parents:[]}};x.push(z),(w.rels.children||[]).forEach(B=>{let U=n.find($=>$.id===B),b=x.find($=>$.id===B);b.rels.parents=[...U.rels.parents]})}function _(x){a.includes("sister")||a.includes("brother")?O(x):k(x)}function k(x){let w=x.find(B=>B.id===t),D=o;w.rels.spouses=[D];let R=n.find(B=>B.id===D),z={id:R.id,data:JSON.parse(JSON.stringify(R.data)),kinship:r[R.id],rels:{spouses:[w.id],children:[],parents:[]}};x.push(z)}function O(x){var w;let D=x.find($=>$.id===t),R=L(o);x.push({id:o,data:JSON.parse(JSON.stringify(R.data)),kinship:r[o],rels:{spouses:[],children:[],parents:[]}});let z=[];R.rels.parents.forEach($=>(L($).rels.children||[]).forEach(S=>z.push(S)));let B=(w=L(t).rels.spouses)===null||w===void 0?void 0:w.find($=>z.includes($));D.rels.spouses=[B];let U=L(B),b={id:U.id,data:JSON.parse(JSON.stringify(U.data)),kinship:r[U.id],rels:{spouses:[D.id],children:[],parents:[]}};x.push(b),R.rels.parents.forEach($=>{let S=L($),C=S.data.gender==="M"?"Father-in-law":S.data.gender==="F"?"Mother-in-law":"Parent-in-law",M={id:S.id,data:JSON.parse(JSON.stringify(S.data)),kinship:C,rels:{spouses:[],children:[B,o],parents:[]}},A=R.rels.parents.find(I=>I!==I);A&&M.rels.parents.push(A),x.unshift(M)})}function L(x){return n.find(w=>w.id===x)}}function Da(e,t,n){let r=e.id;n.forEach(a=>{a.rels.parents.includes(r)&&(a.rels.parents[a.rels.parents.indexOf(r)]=t),a.rels.spouses&&a.rels.spouses.includes(r)&&(a.rels.spouses=a.rels.spouses.filter(s=>s!==r),a.rels.spouses.includes(t)||a.rels.spouses.push(t)),a.rels.children&&a.rels.children.includes(r)&&(a.rels.children=a.rels.children.filter(s=>s!==r),a.rels.children.includes(t)||a.rels.children.push(t))});let i=n.find(a=>a.id===t),o=n.find(a=>a.id===r);if(!o)throw new Error("New rel not found");if(!i)throw new Error("Link rel not found");if((o.rels.children||[]).forEach(a=>{i.rels.children||(i.rels.children=[]),i.rels.children.includes(a)||i.rels.children.push(a)}),(o.rels.spouses||[]).forEach(a=>{i.rels.spouses||(i.rels.spouses=[]),i.rels.spouses.includes(a)||i.rels.spouses.push(a)}),i.rels.parents.length===0)i.rels.parents=[...o.rels.parents];else{let a=i.rels.parents.find(h=>{var d;return((d=n.find(f=>f.id===h))===null||d===void 0?void 0:d.data.gender)==="M"}),s=i.rels.parents.find(h=>{var d;return((d=n.find(f=>f.id===h))===null||d===void 0?void 0:d.data.gender)==="F"}),c=o.rels.parents.find(h=>{var d;return((d=n.find(f=>f.id===h))===null||d===void 0?void 0:d.data.gender)==="M"}),u=o.rels.parents.find(h=>{var d;return((d=n.find(f=>f.id===h))===null||d===void 0?void 0:d.data.gender)==="F"});c&&(a?(console.error("link rel already has father"),i.rels.parents[i.rels.parents.indexOf(a)]=c):i.rels.parents.push(c)),u&&(s?(console.error("link rel already has mother"),i.rels.parents[i.rels.parents.indexOf(s)]=u):i.rels.parents.push(u))}n.splice(n.findIndex(a=>a.id===r),1)}function Wd(e,t){let n=e._new_rel_data?t.find(s=>s.id===e._new_rel_data.rel_id):null,r=o(e,t),i=a(e,t);if(e._new_rel_data&&["son","daughter"].includes(e._new_rel_data.rel_type)){if(!n)throw new Error("Rel datum not found");i.push(...a(n,t))}return t.filter(s=>s.id!==e.id&&s.id!==n?.id&&!s._new_rel_data&&!s.to_add&&!s.unknown).filter(s=>!r.includes(s.id)).filter(s=>!i.includes(s.id)).filter(s=>!(s.rels.spouses||[]).includes(e.id));function o(s,c){let u=[];return h(s),u;function h(d){d.rels.parents.forEach(f=>{if(f){u.push(f);let l=c.find(p=>p.id===f);if(!l)throw new Error("Parent not found");h(l)}})}}function a(s,c){let u=[];return h(s),u;function h(d){(d.rels.children?[...d.rels.children]:[]).forEach(l=>{u.push(l);let p=c.find(g=>g.id===l);if(!p)throw new Error("Child not found");h(p)})}}}function Jd({datum:e,store:t,fields:n,postSubmitHandler:r,addRelative:i,removeRelative:o,deletePerson:a,onCancel:s,editFirst:c,link_existing_rel_config:u,onFormCreation:h,no_edit:d,onSubmit:f,onDelete:l,canEdit:p,canDelete:g}){let m=g?g(e):!0;(p?p(e):!0)||(d=!0,m=!1);let v,_={datum_id:e.id,fields:[],onSubmit:w,onCancel:s,onFormCreation:h,no_edit:d,gender_field:k()};if(e._new_rel_data)v=Object.assign(Object.assign({},_),{title:e._new_rel_data.label,new_rel:!0,editable:!0});else{if(!i)throw new Error("addRelative is required");if(!o)throw new Error("removeRelative is required");v=Object.assign(Object.assign({},_),{onDelete:R,addRelative:()=>i.activate(e),addRelativeCancel:()=>i.onCancel(),addRelativeActive:i.is_active,removeRelative:()=>o.activate(e),removeRelativeCancel:()=>o.onCancel(),removeRelativeActive:o.is_active,editable:!1,can_delete:m})}return(e._new_rel_data||e.to_add||e.unknown)&&u&&(v.linkExistingRelative=x(e,t.getData(),u)),d?v.editable=!1:c&&(v.editable=!0),n.forEach(z=>{z.type==="rel_reference"?O(z):z.type==="select"?L(z):v.fields.push({id:z.id,type:z.type,label:z.label,initial_value:e.data[z.id]})}),v;function k(){return{id:"gender",type:"switch",label:"Gender",initial_value:e.data.gender,disabled:!1,options:[{value:"M",label:"Male"},{value:"F",label:"Female"}]}}function O(z){z.getRelLabel||console.error("getRelLabel is not set"),z.rel_type==="spouse"&&(e.rels.spouses||[]).forEach(B=>{let U=t.getDatum(B);if(!U)throw new Error("Spouse not found");let b=`${z.id}__ref__${B}`,$={id:b,type:"rel_reference",label:z.label,rel_id:B,rel_label:z.getRelLabel(U),initial_value:e.data[b],rel_type:z.rel_type};v.fields.push($)})}function L(z){if(!z.options&&!z.optionCreator)return console.error("optionCreator or options is not set for field",z);let B={id:z.id,type:z.type,label:z.label,initial_value:e.data[z.id],placeholder:z.placeholder,options:z.options||z.optionCreator(e)};v.fields.push(B)}function x(z,B,U){if(!U)throw new Error("link_existing_rel_config is required");return{title:U.title,select_placeholder:U.select_placeholder,options:Wd(z,B).map($=>({value:$.id,label:U.linkRelLabel($)})).sort(($,S)=>typeof $.label=="string"&&typeof S.label=="string"?$.label.localeCompare(S.label):$.label<S.label?-1:1),onSelect:D}}function w(z){f?f(z,e,B,()=>r({})):(z.preventDefault(),B(),r({}));function B(){let U=new FormData(z.target);da(e,t.getData(),U)}}function D(z){let B=z.target.value;r({link_rel_id:B})}function R(){l?l(e,()=>a(),()=>r({delete:!0})):(a(),r({delete:!0}))}}function Qd(e,t){t.forEach(n=>{let r=n._new_rel_data;r&&r.rel_type==="spouse"&&(n.data.gender=n.data.gender==="M"?"F":"M")})}function eh(e){for(let t=e.length-1;t>=0;t--){let n=e[t];n._new_rel_data&&(e.forEach(r=>{r.rels.parents.includes(n.id)&&r.rels.parents.splice(r.rels.parents.indexOf(n.id),1),r.rels.children&&r.rels.children.includes(n.id)&&r.rels.children.splice(r.rels.children.indexOf(n.id),1),r.rels.spouses&&r.rels.spouses.includes(n.id)&&r.rels.spouses.splice(r.rels.spouses.indexOf(n.id),1)}),e.splice(t,1))}}function th(e,t,n,r){let i={parent:!0,spouse:!0,child:!0};r&&(i=Object.assign(i,r(e))),e.rels.spouses||(e.rels.spouses=[]),e.rels.children||(e.rels.children=[]),i.parent&&o(),i.spouse&&(a(),s()),i.child&&c();function o(){let u=e.rels.parents,h=u.find(p=>{var g;return((g=t.find(m=>m.id===p))===null||g===void 0?void 0:g.data.gender)==="M"}),d=u.find(p=>{var g;return((g=t.find(m=>m.id===p))===null||g===void 0?void 0:g.data.gender)==="F"});if(u.length<2&&!h){let p=be({data:{gender:"M"},rels:{children:[e.id]}});p._new_rel_data={rel_type:"father",label:n.father,rel_id:e.id},e.rels.parents.push(p.id),t.push(p)}if(u.length<2&&!d){let p=be({data:{gender:"F"},rels:{children:[e.id]}});p._new_rel_data={rel_type:"mother",label:n.mother,rel_id:e.id},e.rels.parents.push(p.id),t.push(p)}let f=t.find(p=>p.id===e.rels.parents[0]),l=t.find(p=>p.id===e.rels.parents[1]);f.rels.spouses||(f.rels.spouses=[]),l.rels.spouses||(l.rels.spouses=[]),f.rels.spouses.includes(l.id)||f.rels.spouses.push(l.id),l.rels.spouses.includes(f.id)||l.rels.spouses.push(f.id),f.rels.children||(f.rels.children=[]),l.rels.children||(l.rels.children=[]),f.rels.children.includes(e.id)||f.rels.children.push(e.id),l.rels.children.includes(e.id)||l.rels.children.push(e.id)}function a(){if(e.rels.spouses||(e.rels.spouses=[]),e.rels.children){let u;e.rels.children.forEach(h=>{let d=t.find(f=>f.id===h);if(d.rels.parents.length===1){let l=t.find(p=>p.id===d.rels.parents[0]).data.gender==="M"?"F":"M";u||(u=be({data:{gender:l},rels:{spouses:[e.id]}})),u._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},u.rels.children.push(d.id),e.rels.spouses.push(u.id),d.rels.parents.push(u.id),t.push(u)}})}}function s(){e.rels.spouses||(e.rels.spouses=[]);let u=e.data.gender==="M"?"F":"M",h=be({data:{gender:u},rels:{spouses:[e.id]}});h._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},e.rels.spouses.push(h.id),t.push(h)}function c(){e.rels.children||(e.rels.children=[]),e.rels.spouses||(e.rels.spouses=[]),e.rels.spouses.forEach(u=>{let h=t.find(l=>l.id===u);h.rels.children||(h.rels.children=[]);let d=be({data:{gender:"M"},rels:{parents:[e.id,h.id]}});d._new_rel_data={rel_type:"son",label:n.son,other_parent_id:h.id,rel_id:e.id},h.rels.children.push(d.id),e.rels.children.push(d.id),t.push(d);let f=be({data:{gender:"F"},rels:{parents:[e.id,h.id]}});f._new_rel_data={rel_type:"daughter",label:n.daughter,other_parent_id:h.id,rel_id:e.id},h.rels.children.push(f.id),e.rels.children.push(f.id),t.push(f)})}return t}var nh=(e,t,n)=>new kr(e,t,n),kr=class{constructor(t,n,r){return this.store=t,this.onActivate=n,this.cancelCallback=r,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this.addRelLabels=this.addRelLabelsDefault(),this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;this.datum=t;let r=this.datum.data.gender;th(t,this.getStoreData(),this.addRelLabels,this.canAdd),n.updateTree({}),this.onChange=i,this.onCancel=()=>o(this);function i(a,s){a?._new_rel_data?s?.link_rel_id?Da(a,s.link_rel_id,n.getData()):delete a._new_rel_data:a.id===t.id?a.data.gender!==r&&(r=a.data.gender,Qd(a,n.getData())):console.error("Something went wrong")}function o(a){a.is_active&&(a.is_active=!1,a.store.state.one_level_rels=!1,a.cleanUp(),a.cancelCallback(a.datum),a.datum=null,a.onChange=null,a.onCancel=null)}}setAddRelLabels(t){if(typeof t!="object"){console.error("add_rel_labels must be an object");return}for(let n in t){let r=n;this.addRelLabels[r]=t[r]}return this}setCanAdd(t){return this.canAdd=t,this}addRelLabelsDefault(){return{father:"Add Father",mother:"Add Mother",spouse:"Add Spouse",son:"Add Son",daughter:"Add Daughter"}}getStoreData(){return this.store.getData()}cleanUp(t){return t||(t=this.store.getData()),eh(t),t}},rh=(e,t,n,r)=>new Cr(e,t,n,r),Cr=class{constructor(t,n,r,i){return this.store=t,this.onActivate=n,this.cancelCallback=r,this.modal=i,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;n.updateTree({}),this.datum=t,this.onChange=r.bind(this),this.onCancel=i.bind(this);function r(o,a){let s=f(o),c=t.rels;s==="parent"?u.call(this):s==="spouse"?h.call(this):s==="children"&&d.call(this);function u(){let l=o.data.id,p=n.getDatum(l);if(!p)throw new Error("Parent not found");if(!p.rels.children)throw new Error("Parent has no children");p.rels.children=p.rels.children.filter(g=>g!==t.id),c.parents=c.parents.filter(g=>g!==l),a()}function h(){let l=o.data;p()?g.call(this):m.call(this,!0);function p(){return(l.rels.children||[]).some(v=>{let _=n.getDatum(v);if(!_)throw new Error("Child not found");return!!_.rels.parents.includes(l.id)})}function g(){let y=t.data.gender==="M"?"f3-male-bg":t.data.gender==="F"?"f3-female-bg":null,v=l.data.gender==="M"?"f3-male-bg":l.data.gender==="F"?"f3-female-bg":null,_=Te("div").html(`
            <p>You are removing a spouse relationship. Since there are shared children, please choose which parent should keep them in the family tree.</p>
            <div class="f3-modal-options">
              <button data-option="assign-to-current" class="f3-btn ${y}">Keep children with current person</button>
              <button data-option="assign-to-spouse" class="f3-btn ${v}">Keep children with spouse</button>
            </div>
          `);_.selectAll('[data-option="assign-to-current"]').on("click",()=>{m(!0),this.modal.close()}),_.selectAll('[data-option="assign-to-spouse"]').on("click",()=>{m(!1),this.modal.close()}),this.modal.activate(_.node())}function m(y){o.data.rels.spouses=o.data.rels.spouses.filter(k=>k!==t.id),c.spouses=c.spouses.filter(k=>k!==o.data.id);let v=y?t:o.data,_=y?o.data:t;(c.children||[]).forEach(k=>{let O=n.getDatum(k);if(!O)throw new Error("Child not found");O.rels.parents.includes(_.id)&&(O.rels.parents=O.rels.parents.filter(L=>L!==_.id))}),_.rels.children&&(_.rels.children=_.rels.children.filter(k=>!(v.rels.children||[]).includes(k))),a()}}function d(){if(!c.children)throw new Error("Children not found");c.children=c.children.filter(l=>l!==o.data.id),o.data.rels.parents=o.data.rels.parents.filter(l=>l!==t.id),a()}function f(l){if(l.is_ancestry){if(t.rels.parents.includes(l.data.id))return"parent"}else if(l.spouse){if(!t.rels.spouses)throw new Error("Spouses not found");if(t.rels.spouses.includes(l.data.id))return"spouse"}else{if(!t.rels.children)throw new Error("Children not found");if(t.rels.children.includes(l.data.id))return"children"}return null}}function i(){if(this.is_active){if(this.is_active=!1,this.store.state.one_level_rels=!1,!this.datum)throw new Error("Datum not found");this.cancelCallback(this.datum),this.datum=null,this.onChange=null,this.onCancel=null}}}};function ih(e){return new Sr(e)}var Sr=class{constructor(t){this.cont=t,this.active=!1,this.onClose=null,this.modal_cont=T(this.cont).append("div").attr("class","f3-modal").node(),T(this.modal_cont).style("display","none"),this.create()}create(){let t=T(this.modal_cont);t.html(`
      <div class="f3-modal-content">
        <span class="f3-modal-close">&times;</span>
        <div class="f3-modal-content-inner"></div>
        <div class="f3-modal-content-bottom"></div>
      </div>
    `),t.select(".f3-modal-close").on("click",()=>{this.close()}),t.on("click",n=>{n.target==t.node()&&this.close()})}activate(t,{boolean:n,onAccept:r,onCancel:i}={}){this.reset();let o=T(this.modal_cont).select(".f3-modal-content-inner").node();if(typeof t=="string"?o.innerHTML=t:o.appendChild(t),n){if(!r)throw new Error("onAccept is required");if(!i)throw new Error("onCancel is required");T(this.modal_cont).select(".f3-modal-content-bottom").html(`
        <button class="f3-modal-accept f3-btn">Accept</button>
        <button class="f3-modal-cancel f3-btn">Cancel</button>
      `),T(this.modal_cont).select(".f3-modal-accept").on("click",()=>{r(),this.reset(),this.close()}),T(this.modal_cont).select(".f3-modal-cancel").on("click",()=>{this.close()}),this.onClose=i}this.open()}reset(){this.onClose=null,T(this.modal_cont).select(".f3-modal-content-inner").html(""),T(this.modal_cont).select(".f3-modal-content-bottom").html("")}open(){this.modal_cont.style.display="block",this.active=!0}close(){this.modal_cont.style.display="none",this.active=!1,this.onClose&&this.onClose()}},oh=(e,t)=>new Er(e,t),Er=class{constructor(t,n){return this.cont=t,this.store=n,this.fields=[{type:"text",label:"first name",id:"first name"},{type:"text",label:"last name",id:"last name"},{type:"text",label:"birthday",id:"birthday"},{type:"text",label:"avatar",id:"avatar"}],this.is_fixed=!0,this.no_edit=!1,this.onChange=null,this.editFirst=!1,this.postSubmit=null,this.onFormCreation=null,this.createFormEdit=null,this.createFormNew=null,this.formCont=this.getFormContDefault(),this.modal=this.setupModal(),this.addRelativeInstance=this.setupAddRelative(),this.removeRelativeInstance=this.setupRemoveRelative(),this.history=this.createHistory(),this}open(t){t.rels||(t=t.data),this.addRelativeInstance.is_active?n(this):this.removeRelativeInstance.is_active?r(this,this.store.getTreeDatum(t.id)):this.cardEditForm(t);function n(i){t._new_rel_data?i.cardEditForm(t):(i.addRelativeInstance.onCancel(),i.cardEditForm(t),i.store.updateMainId(t.id),i.store.updateTree({}))}function r(i,o){if(!o)throw new Error("Tree datum not found");if(!i.removeRelativeInstance.datum)throw new Error("Remove relative datum not found");if(!i.removeRelativeInstance.onCancel)throw new Error("Remove relative onCancel not found");if(!i.removeRelativeInstance.onChange)throw new Error("Remove relative onChange not found");if(t.id===i.removeRelativeInstance.datum.id)i.removeRelativeInstance.onCancel(),i.cardEditForm(t);else{let a=function(){i.removeRelativeInstance.onCancel(),i.updateHistory(),i.store.updateTree({})};i.removeRelativeInstance.onChange(o,a.bind(i))}}}setupAddRelative(){return nh(this.store,()=>t(this),r=>n(this,r));function t(r){r.removeRelativeInstance.is_active&&r.removeRelativeInstance.onCancel()}function n(r,i){r.store.updateMainId(i.id),r.store.updateTree({}),r.openFormWithId(i.id)}}setupRemoveRelative(){return rh(this.store,t.bind(this),n.bind(this),this.modal);function t(){this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),r(this.cont,!0)}function n(i){r(this.cont,!1),this.store.updateMainId(i.id),this.store.updateTree({}),this.openFormWithId(i.id)}function r(i,o){T(i).select("#f3Canvas").classed("f3-remove-relative-active",o)}}createHistory(){let t=Ea(this.store,this._getStoreDataCopy.bind(this),i.bind(this)),n=this.cont.querySelector(".f3-nav-cont");if(!n)throw new Error("Nav cont not found");let r=Ma(n,t);return t.changed(),r.updateButtons(),Object.assign(Object.assign({},t),{controls:r});function i(){var o;console.log("historyUpdateTree"),this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),this.removeRelativeInstance.is_active&&this.removeRelativeInstance.onCancel(),this.store.updateTree({initial:!1}),this.history.controls.updateButtons(),this.openFormWithId((o=this.store.getMainDatum())===null||o===void 0?void 0:o.id),this.onChange&&this.onChange()}}openWithoutRelCancel(t){this.cardEditForm(t)}getFormContDefault(){let t=T(this.cont).select("div.f3-form-cont").node();return t||(t=T(this.cont).append("div").classed("f3-form-cont",!0).node()),{el:t,populate(n){t.innerHTML="",t.appendChild(n)},open(){T(t).classed("opened",!0)},close(){T(t).classed("opened",!1).html("")}}}setFormCont(t){return this.formCont=t,this}cardEditForm(t){let n={},r=t?._new_rel_data;r?n.onCancel=()=>this.addRelativeInstance.onCancel():(n.addRelative=this.addRelativeInstance,n.removeRelative=this.removeRelativeInstance,n.deletePerson=()=>{Rr(t,this.store.getData()),this.openFormWithId(this.store.getLastAvailableMainDatum().id),this.store.updateTree({})});let i=Jd(Object.assign({store:this.store,datum:t,postSubmitHandler:s=>a(this,s),fields:this.fields,onCancel:()=>{},editFirst:this.editFirst,no_edit:this.no_edit,link_existing_rel_config:this.link_existing_rel_config,onFormCreation:this.onFormCreation,onSubmit:this.onSubmit,onDelete:this.onDelete,canEdit:this.canEdit,canDelete:this.canDelete},n)),o=r?(this.createFormNew||ka)(i,this.closeForm.bind(this)):(this.createFormEdit||Ca)(i,this.closeForm.bind(this));this.formCont.populate(o),this.openForm();function a(s,c){if(s.addRelativeInstance.is_active){s.addRelativeInstance.onChange(t,c),s.postSubmit&&s.postSubmit(t,s.store.getData());let u=s.addRelativeInstance.datum;if(!u)throw new Error("Active datum not found");s.store.updateMainId(u.id),s.openWithoutRelCancel(u)}else(t.to_add||t.unknown)&&c?.link_rel_id?(Da(t,c.link_rel_id,s.store.getData()),s.store.updateMainId(c.link_rel_id),s.openFormWithId(c.link_rel_id)):c?.delete||(s.postSubmit&&s.postSubmit(t,s.store.getData()),s.openFormWithId(t.id));s.is_fixed||s.closeForm(),s.store.updateTree({}),s.updateHistory()}}openForm(){this.formCont.open()}closeForm(){this.formCont.close(),this.store.updateTree({})}fixed(){return this.is_fixed=!0,this.formCont.el&&T(this.formCont.el).style("position","relative"),this}absolute(){return this.is_fixed=!1,this.formCont.el&&T(this.formCont.el).style("position","absolute"),this}setCardClickOpen(t){return t.setOnCardClick((n,r)=>{this.isAddingRelative()?this.open(r.data):this.isRemovingRelative()?this.open(r.data):(this.open(r.data),t.onCardClickDefault(n,r))}),this}openFormWithId(t){if(t){let n=this.store.getDatum(t);if(!n)throw new Error("Datum not found");this.openWithoutRelCancel(n)}else{let n=this.store.getMainDatum();if(!n)throw new Error("Main datum not found");this.openWithoutRelCancel(n)}}setNoEdit(){return this.no_edit=!0,this}setEdit(){return this.no_edit=!1,this}setFields(t){let n=[];if(!Array.isArray(t))return console.error("fields must be an array"),this;for(let r of t)typeof r=="string"?n.push({type:"text",label:r,id:r}):typeof r=="object"?r.id?n.push(r):console.error("fields must be an array of objects with id property"):console.error("fields must be an array of strings or objects");return this.fields=n,this}setOnChange(t){return this.onChange=t,this}setCanEdit(t){return this.canEdit=t,this}setCanDelete(t){return this.canDelete=t,this}setCanAdd(t){return this.addRelativeInstance.setCanAdd(t),this}addRelative(t){return t||(t=this.store.getMainDatum()),this.addRelativeInstance.activate(t),this}setupModal(){return ih(this.cont)}setEditFirst(t){return this.editFirst=t,this}isAddingRelative(){return this.addRelativeInstance.is_active}isRemovingRelative(){return this.removeRelativeInstance.is_active}setAddRelLabels(t){return this.addRelativeInstance.setAddRelLabels(t),this}setLinkExistingRelConfig(t){return this.link_existing_rel_config=t,this}setOnFormCreation(t){return this.onFormCreation=t,this}setCreateFormEdit(t){return this.createFormEdit=t,this}setCreateFormNew(t){return this.createFormNew=t,this}_getStoreDataCopy(){let t=JSON.parse(JSON.stringify(this.store.getData()));return this.addRelativeInstance.is_active&&(t=this.addRelativeInstance.cleanUp(t)),t=ga(t),t}getStoreDataCopy(){return this.exportData()}exportData(){let t=this._getStoreDataCopy();return t=Bf(t,this.store.state.legacy_format),t}getDataJson(){return JSON.stringify(this.exportData(),null,2)}updateHistory(){this.history&&(this.history.changed(),this.history.controls.updateButtons()),this.onChange&&this.onChange()}setPostSubmit(t){return this.postSubmit=t,this}setOnSubmit(t){return this.onSubmit=t,this}setOnDelete(t){return this.onDelete=t,this}destroy(){return this.history.controls.destroy(),this.history=null,this.formCont.el&&T(this.formCont.el).remove(),this.addRelativeInstance.onCancel&&this.addRelativeInstance.onCancel(),this.store.updateTree({}),this}};function ah(e,t,n){let r=[];t.data.forEach(f=>{f.coparent&&f.data.data.gender==="F"&&r.push({nodes:[f,f.coparent],id:`${f.data.id}--${f.coparent.data.id}`}),f.spouses&&f.spouses.forEach(l=>r.push({nodes:[l,f],id:`${l.data.id}--${f.data.id}`}))});let i=T(e).select(".links_view").selectAll("g.link-text").data(r,f=>f.id),o=i.exit(),a=i.enter().append("g").attr("class","link-text"),s=a.merge(i),c=(f,l)=>f.spouse&&f.data.data.gender==="F"?f.x-n.node_separation/2:l.spouse&&l.data.data.gender==="M"?l.x+n.node_separation/2:Math.min(f.x,l.x)+n.node_separation/2;o.each(d),a.each(u),s.each(h);function u(f){let[l,p]=f.nodes,g=T(this);g.attr("transform",`translate(${c(l,p)}, ${l.y-3})`).style("opacity",0),g.append("text").style("font-size","12px").style("fill","#fff").style("text-anchor","middle")}function h(f){let[l,p]=f.nodes,g=T(this),m=n.initial?rt(t,l,n.transition_time):0;g.select("text").text(n.linkSpouseText(l,p)),g.transition("text").duration(n.transition_time).delay(m).attr("transform",`translate(${c(l,p)}, ${l.y-3})`),g.transition("text-op").duration(100).delay(m+n.transition_time).style("opacity",1)}function d(f){let l=T(this);l.transition("text").duration(100).style("opacity",0).on("end",()=>l.remove())}}function sh(e,t,n={}){return new Mr(e,t,n)}var Mr=class{constructor(t,n,r={}){this.cont=t,this.options=[],this.onSelect=n,this.config=r,this.autocomplete_cont=T(this.cont).append("div").attr("class","f3-autocomplete-cont").node(),this.create()}create(){var t;let n=this;T(this.autocomplete_cont).html(`
      <div class="f3-autocomplete">
        <div class="f3-autocomplete-input-cont">
          <input type="text" placeholder="${((t=this.config)===null||t===void 0?void 0:t.placeholder)||"Search"}">
          <span class="f3-autocomplete-toggle">${Ed()}</span>
        </div>
        <div class="f3-autocomplete-items" tabindex="0"></div>
      </div>
    `);let r=T(this.autocomplete_cont).select(".f3-autocomplete"),i=r.select("input"),o=r.select(".f3-autocomplete-items");r.on("focusout",()=>{setTimeout(()=>{r.node().contains(document.activeElement)||s()},200)}),i.on("focus",()=>{u(),a()}).on("input",a).on("keydown",h),o.on("wheel",d=>d.stopPropagation()),r.select(".f3-autocomplete-toggle").on("click",d=>{d.stopPropagation();let f=r.classed("active");r.classed("active",!f),f?s():(i.node().focus(),a())});function a(){r.classed("active",!0);let d=i.property("value"),f=n.options.filter(g=>g.label.toLowerCase().includes(d.toLowerCase()));f.forEach(l),f.sort(p),c(f);function l(g){let m=g.label.toLowerCase().indexOf(d.toLowerCase());m!==-1?g.label_html=y():g.label_html=g.label;function y(){return g.label.substring(0,m)+"<strong>"+g.label.substring(m,m+d.length)+"</strong>"+g.label.substring(m+d.length)}}function p(g,m){return g.label<m.label?-1:g.label>m.label?1:0}}function s(){r.classed("active",!1),c([])}function c(d){o.selectAll("div.f3-autocomplete-item").data(d,l=>l?.value).join("div").attr("class","f3-autocomplete-item").on("click",(l,p)=>{n.onSelect(p.value)}).html(l=>l.optionHtml?l.optionHtml(l):f(l));function f(l){return`<div class="${l.class?l.class:""}">${l.label_html}</div>`}}function u(){n.options=n.getOptions()}function h(d){let f=o.selectAll("div.f3-autocomplete-item").nodes(),l=f.findIndex(g=>T(g).classed("f3-selected"));if(d.key==="ArrowDown"){d.preventDefault();let g=l<f.length-1?l+1:0;p(f,g)}else if(d.key==="ArrowUp"){d.preventDefault();let g=l>0?l-1:f.length-1;p(f,g)}else if(d.key==="Enter"&&l!==-1){d.preventDefault();let g=T(f[l]).datum();g&&n.onSelect(g.value)}function p(g,m){g.forEach(y=>T(y).classed("f3-selected",!1)),g[m]&&(T(g[m]).classed("f3-selected",!0),g[m].scrollIntoView({block:"nearest"}))}}}setOptionsGetter(t){return this.getOptions=t,this}setOptionsGetterPerson(t,n){return this.getOptions=()=>{let o=[];return t().forEach(s=>{s.to_add||s.unknown||s._new_rel_data||o.find(c=>c.value===s.id)||o.push({label:n(s),value:s.id,optionHtml:r(s)})}),o},this;function r(o){let a=!Dr(o,t());return s=>`
        <div>
          <span style="float: left; width: 10px; height: 10px; margin-right: 10px;" class="f3-${i(o)}-color">${_a()}</span>
          <span>${s.label_html}</span>
          ${a?`<span style="float: right; width: 10px; height: 10px; margin-left: 5px;" title="This profile is not connected to the main profile">${Md()}</span>`:""}
        </div>
      `}function i(o){return o.data.gender==="M"?"male":o.data.gender==="F"?"female":"genderless"}}destroy(){this.autocomplete_cont.remove()}};function Ra(e){let t=[];return Array.isArray(e)?e.forEach(n=>{typeof n=="function"?t.push(n):typeof n=="string"?t.push(r=>r.data[n]):Array.isArray(n)&&t.push(r=>n.map(i=>r.data[i]).join(" "))}):typeof e=="function"?t.push(e):typeof e=="string"&&t.push(n=>n.data[e]),t}function lh(e,t,n,r){let i=n.is_ancestry,o=t.data(),a=[],s=[];if(i){let d=[],f=n,l=0;for(;f!==r&&l<100;){l++;let g=o.find(m=>m.spouse===!0&&(m.source===f||m.target===f));if(g){let m=o.filter(v=>Array.isArray(v.target)&&v.target.includes(g.source)&&v.target.includes(g.target)),y=h(m,r);if(!y)break;d.push(g),d.push(y),f=y.source}else{let m=o.filter(v=>Array.isArray(v.target)&&v.target.includes(f)),y=h(m,r);if(!y)break;d.push(y),f=y.source}}t.each(function(g){d.includes(g)&&a.push({link:g,node:this})});let p=u(n,d);e.each(function(g){p.includes(g)&&s.push({card:g,node:this})})}else if(n.spouse&&n.spouse.data===r.data){t.each(function(f){f.target===n&&a.push({link:f,node:this})});let d=[r,n];e.each(function(f){d.includes(f)&&s.push({card:f,node:this})})}else if(n.sibling){t.each(function(f){if(!Array.isArray(n.parents))throw new Error("datum.parents is not an array");f.source===n&&a.push({link:f,node:this}),f.source===r&&Array.isArray(f.target)&&f.target.length===2&&a.push({link:f,node:this}),n.parents.includes(f.source)&&!Array.isArray(f.target)&&n.parents.includes(f.target)&&a.push({link:f,node:this})});let d=[r,n,...n.parents||[]];e.each(function(f){d.includes(f)&&s.push({card:f,node:this})})}else{let d=[],f=n,l=0;for(;f!==r&&l<100;){l++;let g=o.find(m=>m.target===f&&Array.isArray(m.source));if(g){let m=o.find(y=>y.spouse===!0&&c([y.source,y.target],g.source));d.push(g),d.push(m),m?f=m.source:f=g.source[0]}else{let m=o.find(y=>y.target===f&&!Array.isArray(y.source));if(!m)break;d.push(m),f=m.source}}t.each(function(g){d.includes(g)&&a.push({link:g,node:this})});let p=u(r,d);e.each(function(g){p.includes(g)&&s.push({card:g,node:this})})}return{cards_node_to_main:s,links_node_to_main:a};function c(d,f){return d.every(l=>f.some(p=>l===p))}function u(d,f){let l=f.filter(m=>m).reduce((m,y)=>(Array.isArray(y.target)?m.push(...y.target):m.push(y.target),Array.isArray(y.source)?m.push(...y.source):m.push(y.source),m),[]),p=[r,n];return g(d),p;function g(m){m.data.rels.children&&m.data.rels.children.forEach(y=>{let v=l.find(_=>_.data.id===y);v&&(p.push(v),g(v))})}}function h(d,f){return d.length===0?null:d.length===1?d[0]:d.find(l=>l.source===f)}}function Qo(e,t){return new ch(e,t)}var ch=class{constructor(t,n){return this.cont=t,this.svg=this.cont.querySelector("svg.main_svg"),this.store=n,this.card_display=[r=>`${r.data["first name"]} ${r.data["last name"]}`],this.cardImageField="avatar",this.onCardClick=this.onCardClickDefault,this.style="default",this.mini_tree=!1,this.card_dim={},this}getCard(){return Zd({store:this.store,card_display:this.card_display,cardImageField:this.cardImageField,defaultPersonIcon:this.defaultPersonIcon,onCardClick:this.onCardClick,style:this.style,mini_tree:this.mini_tree,onCardUpdate:this.onCardUpdate,card_dim:this.card_dim,empty_card_label:this.store.state.single_parent_empty_card_label||"",unknown_card_label:this.store.state.unknown_card_label||"",cardInnerHtmlCreator:this.cardInnerHtmlCreator,duplicate_branch_toggle:this.store.state.duplicate_branch_toggle,onCardMouseenter:this.onCardMouseenter?this.onCardMouseenter.bind(this):void 0,onCardMouseleave:this.onCardMouseleave?this.onCardMouseleave.bind(this):void 0})}setCardDisplay(t){return this.card_display=Ra(t),this}setCardImageField(t){return this.cardImageField=t,this}setDefaultPersonIcon(t){return this.defaultPersonIcon=t,this}setOnCardClick(t){return this.onCardClick=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setStyle(t){return this.style=t,this}setMiniTree(t){return this.mini_tree=t,this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let r=t[n];if(typeof r!="number"&&typeof r!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=r}return this}resetCardDim(){return this.card_dim={},this}setCardInnerHtmlCreator(t){return this.cardInnerHtmlCreator=t,this}setOnHoverPathToMain(){return this.onCardMouseenter=this.onEnterPathToMain.bind(this),this.onCardMouseleave=this.onLeavePathToMain.bind(this),this}unsetOnHoverPathToMain(){return this.onCardMouseenter=void 0,this.onCardMouseleave=void 0,this}onEnterPathToMain(t,n){this.to_transition=n.data.id;let r=this.store.getTreeMainDatum(),i=T(this.cont).select("div.cards_view").selectAll(".card_cont"),o=T(this.cont).select("svg.main_svg .links_view").selectAll(".link"),{cards_node_to_main:a,links_node_to_main:s}=lh(i,o,n,r);return a.forEach(c=>{let u=Math.abs(n.depth-c.card.depth)*200;T(c.node.querySelector("div.card-inner")).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&T(c.node.querySelector("div.card-inner")).classed("f3-path-to-main",!0))}),s.forEach(c=>{let u=Math.abs(n.depth-c.link.depth)*200;T(c.node).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&T(c.node).classed("f3-path-to-main",!0))}),this}onLeavePathToMain(t,n){return this.to_transition=!1,T(this.cont).select("div.cards_view").selectAll("div.card-inner").classed("f3-path-to-main",!1),T(this.cont).select("svg.main_svg .links_view").selectAll(".link").classed("f3-path-to-main",!1),this}};function ea(e,t){return new uh(e,t)}var uh=class{constructor(t,n){return this.cont=t,this.store=n,this.svg=this.cont.querySelector("svg.main_svg"),this.card_dim={w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5},this.card_display=[],this.mini_tree=!0,this.link_break=!1,this.onCardClick=this.onCardClickDefault.bind(this),this}getCard(){return Yd({store:this.store,svg:this.svg,card_dim:this.card_dim,card_display:this.card_display,mini_tree:this.mini_tree,link_break:this.link_break,onCardClick:this.onCardClick,onCardUpdate:this.onCardUpdate})}setCardDisplay(t){return this.card_display=Ra(t),this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let r=t[n];if(typeof r!="number"&&typeof r!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=r}return Gd(this.svg,this.card_dim),this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setMiniTree(t){return this.mini_tree=t,this}setLinkBreak(t){return this.link_break=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setOnCardClick(t){return this.onCardClick=t,this}};function yn(e,t){return new Ar(e,t)}var Ar=class{constructor(t,n){this.getCard=null,this.transition_time=2e3,this.linkSpouseText=null,this.personSearch=null,this.is_card_html=!1,this.beforeUpdate=null,this.afterUpdate=null,this.cont=fh(t);let{svg:r}=Tr(this.cont);this.svg=r,dh(this.cont);let i=n&&n.length>0?n[0].id:"";return this.store=this.createStore(n,i),this.setOnUpdate(),this.editTreeInstance=null,this}createStore(t,n){return Uf({data:t,main_id:n,node_separation:250,level_separation:150,single_parent_empty_card:!0,is_horizontal:!1})}setOnUpdate(){this.store.setOnUpdate(t=>{this.beforeUpdate&&this.beforeUpdate(t),t=Object.assign({transition_time:this.store.state.transition_time},t||{}),this.is_card_html&&(t=Object.assign({},t||{},{cardHtml:!0})),rd(this.store.getTree(),this.svg,this.getCard(),t||{}),this.linkSpouseText&&ah(this.svg,this.store.getTree(),Object.assign({},t||{},{linkSpouseText:this.linkSpouseText,node_separation:this.store.state.node_separation})),this.afterUpdate&&this.afterUpdate(t)})}updateTree(t={initial:!1}){return this.store.updateTree(t),this}updateData(t){return this.store.updateData(t),this}setCardYSpacing(t){return typeof t!="number"?(console.error("card_y_spacing must be a number"),this):(this.store.state.level_separation=t,this)}setCardXSpacing(t){return typeof t!="number"?(console.error("card_x_spacing must be a number"),this):(this.store.state.node_separation=t,this)}setOrientationVertical(){return this.store.state.is_horizontal=!1,this}setOrientationHorizontal(){return this.store.state.is_horizontal=!0,this}setShowSiblingsOfMain(t){return this.store.state.show_siblings_of_main=t,this}setModifyTreeHierarchy(t){return this.store.state.modifyTreeHierarchy=t,this}setPrivateCardsConfig(t){return this.store.state.private_cards_config=t,this}setLinkSpouseText(t){return this.linkSpouseText=t,this}setSingleParentEmptyCard(t,{label:n="Unknown"}={}){return this.store.state.single_parent_empty_card=t,this.store.state.single_parent_empty_card_label=n,this.editTreeInstance&&this.editTreeInstance.addRelativeInstance.is_active&&this.editTreeInstance.addRelativeInstance.onCancel(),_n(this.store.getData()||[]),this}setCard(t){if(t===Qo)return this.setCardHtml();if(t===ea)return this.setCardSvg();throw new Error("Card must be an instance of cardHtml or cardSvg")}setCardHtml(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!0,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="block";let n=Qo(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setCardSvg(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!1,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="none";let n=ea(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setTransitionTime(t){return this.store.state.transition_time=t,this}setSortChildrenFunction(t){return this.store.state.sortChildrenFunction=t,this}setSortSpousesFunction(t){return this.store.state.sortSpousesFunction=t,this}setAncestryDepth(t){return this.store.state.ancestry_depth=t,this}setProgenyDepth(t){return this.store.state.progeny_depth=t,this}getMaxDepth(t){return Nf(t,this.store.getData())}calculateKinships(t,n={}){return jd(t,this.store.getData(),n)}getKinshipsDataStash(t,n){return Xd(t,n,this.store.getData(),this.calculateKinships(t))}setDuplicateBranchToggle(t){return this.store.state.duplicate_branch_toggle=t,this}editTree(){return this.editTreeInstance=oh(this.cont,this.store)}updateMain(t){let n;return t.id?n=t.id:n=t.data.id,this.store.updateMainId(n),this.store.updateTree({}),this}updateMainId(t){return this.store.updateMainId(t),this}getMainDatum(){return this.store.getMainDatum()}setBeforeUpdate(t){return this.beforeUpdate=t,this}setAfterUpdate(t){return this.afterUpdate=t,this}setPersonDropdown(t,{cont:n=this.cont.querySelector(".f3-nav-cont"),onSelect:r,placeholder:i="Search"}={}){r||(r=o.bind(this)),this.personSearch=sh(n,r,{placeholder:i}),this.personSearch.setOptionsGetterPerson(this.store.getData,t);function o(a){let s=this.store.getDatum(a);if(!s)throw new Error("Datum not found");this.editTreeInstance&&this.editTreeInstance.open(s),this.updateMainId(a),this.updateTree({initial:!1})}return this}unSetPersonSearch(){return this.personSearch.destroy(),this.personSearch=null,this}};function fh(e){if(typeof e=="string"&&(e=document.querySelector(e)),!e)throw new Error("cont not found");return e}function dh(e){T(e).append("div").attr("class","f3-nav-cont")}var ag=Object.assign({},Wf,{setupHtmlSvg:Qf,setupReactiveTreeData:ed,getUniqueId:td});var Na=`.f3 {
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
}`;var Pa={en:{layoutSection:"Tree layout",cardsSection:"Cards & details",orientation:"Orientation",vertical:"Vertical",horizontal:"Horizontal",cardStyle:"Card style",styleSvg:"Vector",styleCircleRect:"Card + avatar",styleCircle:"Avatar",styleRect:"Compact",ancestryDepth:"Ancestor generations",progenyDepth:"Descendant generations",showSiblings:"Show siblings of root",duplicateToggle:"Duplicate branch toggles",showDates:"Show birth/death years",showAvatars:"Show portraits",showMarriageYears:"Show marriage years",showMarriageYearsDesc:"Vertical layout only",showMiniTree:"Show mini-tree icons",zoomOut:"Zoom out",fitBtn:"Fit",zoomIn:"Zoom in",centerBtn:"Center on root",setRoot:"Show chart for this person",selectedPersonFallback:"Selected person",dismissNotice:"Dismiss",loading:"Loading family chart\u2026",noRoot:"Select a person to display the family chart.",notFound:"Selected person could not be found in this dataset.",empty:"No family members to display.",loadError:"Failed to load family data. Please try again.",chartLabel:"Family tree chart",partialNotice:"Showing a bounded neighborhood from a remote data source.",unknownName:"N.N.",marriagePrefix:"m. ",exportTitle:"Donatso Family Chart"},pl:{layoutSection:"Uk\u0142ad drzewa",cardsSection:"Karty i szczeg\xF3\u0142y",orientation:"Orientacja",vertical:"Pionowo",horizontal:"Poziomo",cardStyle:"Styl kart",styleSvg:"Wektorowe",styleCircleRect:"Karta + zdj\u0119cie",styleCircle:"Zdj\u0119cie",styleRect:"Kompaktowe",ancestryDepth:"Pokolenia przodk\xF3w",progenyDepth:"Pokolenia potomk\xF3w",showSiblings:"Poka\u017C rodze\u0144stwo osoby g\u0142\xF3wnej",duplicateToggle:"Prze\u0142\u0105czniki duplikat\xF3w",showDates:"Poka\u017C lata \u017Cycia",showAvatars:"Poka\u017C portrety",showMarriageYears:"Poka\u017C lata \u015Blub\xF3w",showMarriageYearsDesc:"Tylko uk\u0142ad pionowy",showMiniTree:"Poka\u017C ikony poddrzewa",zoomOut:"Pomniejsz",fitBtn:"Dopasuj",zoomIn:"Powi\u0119ksz",centerBtn:"Wy\u015Brodkuj na osobie g\u0142\xF3wnej",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",selectedPersonFallback:"Wybrana osoba",dismissNotice:"Zamknij",loading:"Wczytywanie drzewa rodzinnego\u2026",noRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 drzewo rodzinne.",notFound:"Nie znaleziono wybranej osoby w tym zbiorze danych.",empty:"Brak os\xF3b do wy\u015Bwietlenia.",loadError:"Nie uda\u0142o si\u0119 wczyta\u0107 danych rodzinnych. Spr\xF3buj ponownie.",chartLabel:"Wykres drzewa rodzinnego",partialNotice:"Wy\u015Bwietlanie ograniczonego otoczenia ze zdalnego \u017Ar\xF3d\u0142a danych.",unknownName:"N.N.",marriagePrefix:"\u015Bl. ",exportTitle:"Drzewo rodzinne Donatso"}};function ne(e){return e.toLowerCase().startsWith("pl")?Pa.pl:Pa.en}function Ct(e,t){return e<t?`${e}|${t}`:`${t}|${e}`}function vn(e,t="en"){let n=e.name.full?.trim();if(n)return n;let r=e.name.given?.trim()??"",i=e.name.surname?.trim()??"",o=[r,i].filter(Boolean).join(" ").trim();return o||ne(t).unknownName}function ph(e,t,n){let r=new Set,i=[t];for(;i.length>0;){let o=i.pop();if(o===e)return!0;if(r.has(o))continue;r.add(o);let a=n.get(o);if(a)for(let s of a)r.has(s)||i.push(s)}return!1}function bn(e,t={}){let n=t.locale??"en",r=ne(n),i=t.showDates??!0,o=t.showAvatars??!0,a=t.avatarsByPersonId,s=Qr(e),c=new Map,u=new Map,h=new Map,d=new Map,f=new Map,l=new Map,p=(y,v)=>{let _=y.get(v);return _||(_=new Set,y.set(v,_)),_},g=0;for(let y of e.individuals){if(!c.has(y.id)){let _=`p${g++}`;c.set(y.id,_),u.set(_,y.id)}let v=c.get(y.id);p(h,v),p(d,v),p(f,v)}for(let y of e.families){let v=y.husb&&s.peopleById.has(y.husb)?c.get(y.husb):void 0,_=y.wife&&s.peopleById.has(y.wife)?c.get(y.wife):void 0;if(v&&_&&v!==_&&(p(d,v).add(_),p(d,_).add(v),y.marriage?.date)){let O=It(y.marriage.date,{locale:n});O&&l.set(Ct(v,_),`${r.marriagePrefix}${O}`)}let k=[v,_].filter(O=>!!O);for(let O of y.children){if(!s.peopleById.has(O))continue;let L=c.get(O);if(!L)continue;let x=p(h,L);for(let w of k)w!==L&&(x.has(w)||x.size>=2||ph(L,w,h)||(x.add(w),p(f,w).add(L)))}}return{data:e.individuals.map(y=>{let v=c.get(y.id),_=vn(y,n),k=i?Jr(y.birth,y.death,{locale:n}):"",O=o?a?.get(y.id):void 0,L=O&&O.startsWith("blob:")?O:void 0,x=y.sex==="M"||y.sex==="F"?y.sex:"U";return{id:v,data:{gender:x,fullName:_,lifespan:k,birthPlace:y.birth?.place?.trim()??"",occupation:y.occupations?.[0]?.trim()??"",...L?{avatar:L}:{}},rels:{parents:[...h.get(v)??[]],spouses:[...d.get(v)??[]],children:[...f.get(v)??[]]}}}),marriageLabels:l,personToInternalId:c,internalToPersonId:u}}var xn={orientation:"vertical",cardStyle:"svg",ancestryDepth:4,progenyDepth:3,showSiblings:!0,duplicateToggle:!0,showDates:!0,showAvatars:!0,showMarriageYears:!0,showMiniTree:!0};function Pr(e){let t=ne(e);return{sections:[{id:"layout",title:t.layoutSection,fields:[{key:"orientation",type:"select",label:t.orientation,options:[{value:"vertical",label:t.vertical},{value:"horizontal",label:t.horizontal}],default:"vertical"},{key:"cardStyle",type:"select",label:t.cardStyle,options:[{value:"svg",label:t.styleSvg},{value:"imageCircleRect",label:t.styleCircleRect},{value:"imageCircle",label:t.styleCircle},{value:"rect",label:t.styleRect}],default:"svg"},{key:"ancestryDepth",type:"number",label:t.ancestryDepth,min:1,max:8,step:1,default:4},{key:"progenyDepth",type:"number",label:t.progenyDepth,min:1,max:8,step:1,default:3},{key:"showSiblings",type:"boolean",label:t.showSiblings,default:!0},{key:"duplicateToggle",type:"boolean",label:t.duplicateToggle,default:!0}]},{id:"cards",title:t.cardsSection,fields:[{key:"showDates",type:"boolean",label:t.showDates,default:!0},{key:"showAvatars",type:"boolean",label:t.showAvatars,default:!0},{key:"showMarriageYears",type:"boolean",label:t.showMarriageYears,description:t.showMarriageYearsDesc,default:!0},{key:"showMiniTree",type:"boolean",label:t.showMiniTree,default:!0}]}]}}function it(e){return e.orientation==="horizontal"?"horizontal":"vertical"}function wn(e){let t=String(e.cardStyle??"svg");return t==="imageCircleRect"||t==="imageCircle"||t==="rect"?t:"svg"}function xe(e,t,n){let r=Number(e[t]??n);return Number.isFinite(r)?Math.max(1,Math.min(8,Math.round(r))):n}var St=450;function kn(e,t){let{style:n,settings:r,marriageLabels:i,interactive:o,onCardClick:a,isSelectedNonRoot:s}=t,c=it(r);c==="horizontal"?(e.setOrientationHorizontal(),e.setCardXSpacing(n==="svg"?320:280),e.setCardYSpacing(n==="svg"?130:160)):(e.setOrientationVertical(),e.setCardXSpacing(n==="svg"?340:300),e.setCardYSpacing(n==="svg"?155:180)),e.setAncestryDepth(xe(r,"ancestryDepth",4)),e.setProgenyDepth(xe(r,"progenyDepth",3)),e.setShowSiblingsOfMain(!!r.showSiblings),e.setDuplicateBranchToggle(!!r.duplicateToggle),e.setSingleParentEmptyCard(!1),e.setTransitionTime(o?St:0),typeof e.setBeforeUpdate=="function"&&e.setBeforeUpdate(()=>{let y=e.store?.getTree?.();if(y?.data)for(let v of y.data){let _=v;Number.isFinite(_.x)||(_.x=0),Number.isFinite(_.y)||(_.y=0),Number.isFinite(_.psx)||(_.psx=_.x),Number.isFinite(_.psy)||(_.psy=_.y)}}),r.showMarriageYears&&c==="vertical"?e.setLinkSpouseText((y,v)=>i.get(Ct(y.data.id,v.data.id))??""):e.setLinkSpouseText(null);let u=!!r.showDates,h=!!r.showMiniTree,d=264,f=76,l=76,p=d-l-12,g=y=>{let v=y.querySelectorAll(".card-text text tspan");for(let _ of v){if(typeof _.getComputedTextLength!="function")continue;let k=_.textContent??"";if(!k)continue;let O=0;try{O=_.getComputedTextLength()}catch{continue}if(O<=p||O===0)continue;let L=1,x=k.length;for(;L<x;){let w=Math.ceil((L+x)/2);_.textContent=`${k.slice(0,w).trimEnd()}\u2026`,_.getComputedTextLength()<=p?L=w:x=w-1}_.textContent=`${k.slice(0,L).trimEnd()}\u2026`}},m=(y,v)=>{let _=y.querySelector(".card");if(!_)return;let k=v.data.data,O=k.fullName||v.data.id,L=k.lifespan?`${O} (${k.lifespan})`:O,x=!!s?.(v.data.id);_.setAttribute("data-id",v.data.id),_.setAttribute("tabindex","0"),_.setAttribute("role","button"),_.setAttribute("aria-label",L),_.setAttribute("aria-pressed",x?"true":"false"),_.classList.toggle("oaks-selected",x),n==="svg"&&g(_)};if(n==="svg"){let y=e.setCardSvg();y.setCardDim({w:d,h:f,text_x:l,text_y:19,img_w:60,img_h:60,img_x:8,img_y:8}),y.setMiniTree(h);let v=[_=>$t(_.data.fullName||_.id)];u&&v.push(_=>$t(_.data.lifespan||"")),v.push(_=>$t(_.data.birthPlace||_.data.occupation||"")),y.setCardDisplay(v),o&&(a&&y.setOnCardClick(a),y.setOnCardUpdate(function(_){m(this,_)}))}else{let y=e.setCardHtml();y.setStyle(n),y.setMiniTree(h),y.setCardImageField("avatar");let v=[_=>st(_.data.fullName||_.id)];u&&v.push(_=>st(_.data.lifespan||"")),y.setCardDisplay(v),o&&(a&&y.setOnCardClick(a),y.setOnHoverPathToMain(),y.setOnCardUpdate(function(_){m(this,_)}))}}function gh(e,t){let n=e==="dark",i=Lt(t,n?"#0f172a":"#f8fafc"),o=t!==void 0?li(i,n):n;return`
    svg { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; background: ${i}; color: #ffffff; }
    text { fill: #ffffff; font-size: 13px; }
    .card-text text tspan:nth-child(n + 2) { font-size: 11.5px; opacity: 0.92; }
    g.link-text text { fill: ${o?"#f1f5f9":"#0f172a"} !important; font-size: 11px !important; font-weight: 500; }
    path.link { fill: none; stroke: ${o?"#64748b":"#94a3b8"}; stroke-width: 2px; }
    rect.card-male, .card-male .card-body-rect, .card-male .text-overflow-mask { fill: ${o?"#43728f":"#3b6e8c"}; }
    rect.card-female, .card-female .card-body-rect, .card-female .text-overflow-mask { fill: ${o?"#a45666":"#a85b6d"}; }
    rect.card-genderless, .card-genderless .card-body-rect, .card-genderless .text-overflow-mask { fill: ${o?"#475569":"#64748b"}; }
    .card-outline { fill: none; }
    .card-main-outline { stroke: ${o?"#cbd5e1":"#0f172a"}; stroke-width: 2.5px; }
  `}async function mh(e){let t=()=>new Promise(n=>{requestAnimationFrame(()=>n())});for(let n=0;n<20;n++){await t();let r=e.querySelectorAll("g.card_cont");if(r.length===0)continue;let i=!0;for(let o of r){let a=o.getAttribute("transform")??"";if(o.style.opacity!=="1"||a.includes("undefined")){i=!1;break}}if(i){await t();return}}}async function _h(e,t,n){if(!e.currentRootId||e.loadedData.individuals.length===0)throw new Error("Nothing to export");let r=n??e.currentTheme,i=null,o=null;e.mountedCardStyle==="svg"&&(i=e.chartContainer.querySelector("svg.main_svg"));try{if(!i){o=document.createElement("div"),o.className="fc-root fc-chart f3",o.dataset.theme=r,o.style.position="fixed",o.style.left="-99999px",o.style.top="0",o.style.width="1200px",o.style.height="800px",document.body.appendChild(o);let _=bn(e.loadedData,{locale:e.currentLocale,showDates:!!e.currentSettings.showDates,showAvatars:!!e.currentSettings.showAvatars,avatarsByPersonId:e.avatarsByPersonId}),k=yn(o,_.data);kn(k,{style:"svg",settings:e.currentSettings,marriageLabels:_.marriageLabels,interactive:!1});let L=e.loadedData.individuals.some(w=>w.id===e.currentRootId)?e.currentRootId:e.loadedData.individuals[0].id,x=_.personToInternalId.get(L)??_.data[0].id;k.updateMainId(x),k.updateTree({initial:!0,tree_position:"fit",transition_time:0}),i=o.querySelector("svg.main_svg"),i&&await mh(i)}if(!i)throw new Error("SVG canvas is not available");let a=i.querySelector("g.view"),s=a?a.getBBox():{x:0,y:0,width:900,height:600},c=s.width>0&&s.height>0?s:{x:0,y:0,width:900,height:600},u=40,h=Math.floor(c.x-u),d=Math.floor(c.y-u),f=Math.max(200,Math.ceil(c.width+u*2)),l=Math.max(150,Math.ceil(c.height+u*2)),p=i.cloneNode(!0);p.removeAttribute("style"),p.querySelectorAll(".card_family_tree, .mini-tree, .f3-toggle-div").forEach(_=>{_.remove()}),p.querySelectorAll("[tabindex], [role], [aria-label], [aria-pressed], .oaks-selected").forEach(_=>{_.removeAttribute("tabindex"),_.removeAttribute("role"),_.removeAttribute("aria-label"),_.removeAttribute("aria-pressed"),_.classList.remove("oaks-selected")});let g=p.querySelector("g.view");g&&(g.removeAttribute("style"),g.removeAttribute("transform"),g.querySelectorAll("g.card_cont, path.link, g.link-text").forEach(_=>{_.style.opacity="1"})),p.setAttribute("viewBox",`${h} ${d} ${f} ${l}`),p.setAttribute("width",String(f)),p.setAttribute("height",String(l));let y=Lt(t,r==="dark"?"#0f172a":"#f8fafc"),v=document.createElementNS("http://www.w3.org/2000/svg","rect");return v.setAttribute("x",String(h)),v.setAttribute("y",String(d)),v.setAttribute("width",String(f)),v.setAttribute("height",String(l)),v.setAttribute("fill",y),p.insertBefore(v,p.firstChild),{svg:p,cleanup:()=>{o?.remove()}}}catch(a){throw o?.remove(),a}}async function La(e,t,n){if(t!=="svg"&&t!=="png"&&t!=="print-html")throw new Error(`Unsupported export format: ${t}`);if(n?.scale!==void 0&&(typeof n.scale!="number"||!Number.isFinite(n.scale)||n.scale<=0))throw new Error(`Invalid export scale: ${String(n.scale)}`);let r=t==="print-html"?"light":e.currentTheme,i=t==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#f8fafc",o=Lt(n?.backgroundColor,i),{svg:a,cleanup:s}=await _h(e,o,r),c=gh(r,o),u=(e.currentRootId||"donatso").replace(/[^a-zA-Z0-9_-]+/g,"_");try{if(t==="svg")return{mimeType:"image/svg+xml",data:await Rt(a,{inlineBlobImages:!0,css:c}),filename:`${u}-donatso-family-chart.svg`};if(t==="png")return{mimeType:"image/png",data:await ti(a,{scale:n?.scale??2,backgroundColor:o,inlineBlobImages:!0,css:c}),filename:`${u}-donatso-family-chart.png`};if(t==="print-html"){let h=await Rt(a,{inlineBlobImages:!0,css:c}),d=st(n?.title??ne(e.currentLocale).exportTitle);return{mimeType:"text/html",data:`<!doctype html>
<html lang="${e.currentLocale.toLowerCase().startsWith("pl")?"pl":"en"}">
<head>
<meta charset="utf-8" />
<title>${d}</title>
<style>
  @page { margin: 12mm; size: landscape; }
  html, body { margin: 0; padding: 0; background: ${o}; }
  svg { width: 100%; height: auto; max-height: 100vh; display: block; }
</style>
</head>
<body>${h}</body>
</html>`,filename:`${u}-donatso-family-chart.html`}}throw new Error(`Unsupported export format: ${t}`)}finally{s()}}var Oa=`:root {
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
  --fc-male: #43728f;
  --fc-female: #a45666;
  --fc-unknown: #475569;
  --fc-main-outline: #cbd5e1;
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

.fc-chart.f3 .card:focus {
  outline: none;
}

.fc-chart.f3 svg.main_svg .card:focus-visible {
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

.fc-chart.f3 svg.main_svg .card-text text tspan:nth-child(n + 2) {
  font-size: 11.5px;
  opacity: 0.92;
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
  stroke-width: 2.5px;
}

.fc-chart.f3 svg.main_svg .card.oaks-selected .card-outline,
.fc-chart.f3 svg.main_svg .card.oaks-selected:focus .card-outline,
.fc-chart.f3 svg.main_svg .card.oaks-selected:focus-visible .card-outline,
.fc-chart.f3 svg.main_svg .card.oaks-selected .card-body-rect {
  stroke: var(--oaks-accent) !important;
  stroke-width: 3.5px !important;
}

[data-theme='dark'] .fc-chart.f3 svg.main_svg .card.oaks-selected .card-outline,
[data-theme='dark'] .fc-chart.f3 svg.main_svg .card.oaks-selected .card-body-rect {
  filter: drop-shadow(0 0 5px var(--oaks-accent));
}

.fc-chart.f3 .card_cont .card-inner {
  border-radius: 8px;
}

/* Override upstream white-on-white HTML card outlines in light mode */
.fc-chart.f3 div.card-main .card-inner {
  outline: 2.5px solid var(--fc-main-outline);
  outline-offset: 2px;
}

.fc-chart.f3 div.card-inner.f3-path-to-main {
  outline: 3px solid var(--fc-path-outline);
  outline-offset: 1px;
}

.fc-chart.f3 div.card.oaks-selected .card-inner {
  outline: 3.5px solid var(--fc-selected-outline);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px var(--oaks-accent-soft);
}

.fc-chart.f3 .f3-card-duplicate-hover div.card-inner {
  outline: 3px solid var(--fc-duplicate-outline);
  outline-offset: 2px;
}

.fc-chart.f3 div.card:focus-visible {
  outline: none;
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

@media (min-width: 481px) {
  .oaks-selection-pill {
    max-width: min(380px, calc(100% - 190px));
  }
}
`;function vh(e,t){return n=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n]}function bh(e){let t=e;if(t.__zoomObj)return t;let n=e.parentNode;return n?.__zoomObj?n:null}function za(e){let t=bh(e.svg),n=t?.__zoomObj;if(!t||!n)return;n.interpolate(vh);let r=n.filter();n.filter(function(i){return i.type==="dblclick"&&i.target?.closest(".card")?!1:r.call(this,i)})}function xh(e){try{let t=kt.getCurrentZoom(e);if(t&&Number.isFinite(t.k)&&t.k>0)return t.k}catch{}return 1}function wh(e,t){return{...e,y:e.y*t}}function Et(e,t){let n=e.store.getTreeMainDatum();if(!n)return;let r=xh(e.svg);kt.cardToMiddle({datum:wh(n,r),svg:e.svg,svg_dim:e.svg.getBoundingClientRect(),scale:r,transition_time:t})}function Lr(e,t,n){t==="main_to_middle"?(e.updateTree({tree_position:"inherit"}),Et(e,n)):e.updateTree({tree_position:"fit"})}function kh(e){let t=document.createElement("div");t.className="fc-root";let n=document.createElement("div");n.className="fc-chart f3",n.setAttribute("role","region");let r=En(),i=En(),o="en",a="light",s=Pt(xn),c=null,u=null,h=null,d={individuals:[],families:[]},f=!1,l=!1,p=!1,g=!1,m=null,y=null,v=null,_=new Map,k=new Map,O=null,L=new Map,x=new Map,w=null,D=null,R=null,z=null,B=!1,U=!1,b=null,$=!1,S=null,C=null;function M(E){return E?_.get(E)??null:null}function A(E){return E?k.get(E)??null:null}function I(E){let H=n.querySelector("svg.main_svg");H&&(l=!0,kt.manualZoom({amount:E,svg:H,transition_time:180}))}let P=ne(o);n.setAttribute("aria-label",P.chartLabel);let N=ni({labels:{zoomOut:P.zoomOut,zoomFit:P.fitBtn,zoomIn:P.zoomIn,center:P.centerBtn},onZoomOut:()=>I(.8),onFit:()=>{l=!1,m?.updateTree({tree_position:"fit"})},onZoomIn:()=>I(1.25),onCenter:()=>{m&&Et(m,St)}}),q=ri(),V=ii(),K=oi();t.append(n,N.element,q.element,V.element,K.element);function J(){let E=ne(o);n.setAttribute("aria-label",E.chartLabel),N.setLabels({zoomOut:E.zoomOut,zoomFit:E.fitBtn,zoomIn:E.zoomIn,center:E.centerBtn}),Nt(a),Q(),ee()}function Q(){let E=ne(o);if(!f||!c||d.individuals.length===0){V.hide();return}V.show(E.partialNotice,E.dismissNotice)}function ee(){let E=ne(o);if(!u||u===c){i.cancel(),q.update(null);return}let H=u,F=d.individuals.find(ie=>ie.id===H)??x.get(H),X=F?vn(F,o):E.selectedPersonFallback;if(q.update({label:X,actionLabel:E.setRoot,onAction:()=>Z(H)}),!F&&w){let ie=w;i.run(async W=>{let se=await ie.getPeople({ids:[H],depth:0},{signal:W.signal});if(!W.isCurrent()||u!==H)return;let Y=se.data.individuals.find(G=>G.id===H);Y&&(x.set(H,Y),q.update({label:vn(Y,o),actionLabel:ne(o).setRoot,onAction:()=>Z(H)}))}).catch(W=>{Ne(W)})}}function oe(E){E?(K.show(E),n.style.visibility="hidden",N.element.hidden=!0,q.update(null)):(K.hide(),n.style.visibility="visible",N.element.hidden=!1)}function De(){let E=u&&u!==c?M(u):null;n.querySelectorAll(".card[data-id]").forEach(H=>{let F=!!(E&&H.getAttribute("data-id")===E);H.classList.toggle("oaks-selected",F),H.setAttribute("aria-pressed",F?"true":"false")})}function Mt(E){!E||!w||(u=E,w.selectPerson(E),De(),ee())}function Z(E){if(!w||E===c)return;u=E,l=!1,w.selectPerson(E),w.setRootPerson(E);let H=M(E);w.init.sourceInfo.isEager&&m&&H&&d.individuals.some(F=>F.id===E)&&(c=E,v=E,m.updateMainId(H),Lr(m,"main_to_middle",St)),De(),ee()}function j(E,H){if(E.defaultPrevented||U)return;let F=A(H.data.id);F&&Mt(F)}async function re(E,H,F){if(!s.showAvatars)return!1;O||(O=ei(H,{maxWidth:160,maxHeight:160}));let X=new Set,ie=m?.store?.getTree?.()?.data;if(ie)for(let G of ie){let ce=A(G.data?.id);ce&&X.add(ce)}let W=G=>G===c?0:X.has(G)?1:2,se=E.individuals.filter(G=>G.primaryMediaId&&!L.has(G.id)).sort((G,ce)=>W(G.id)-W(ce.id)).slice(0,60);if(se.length===0)return!1;let Y=!1;return await Promise.all(se.map(async G=>{if(F.aborted||!G.primaryMediaId||!O)return;let ce=await O.get(G.primaryMediaId,{signal:F});ce&&!F.aborted&&(L.set(G.id,ce),Y=!0)})),Y}function ae(E,H,F){if(H==="inherit"){E.updateTree({tree_position:"inherit",...F!==void 0?{transition_time:F}:{}});return}if(F!==void 0){H==="main_to_middle"?(E.updateTree({tree_position:"inherit",transition_time:F}),Et(E,F)):E.updateTree({tree_position:"fit",transition_time:F});return}Lr(E,H,St)}function ge(E,H="fit",F={}){let X=ne(o);if(!c){oe(X.noRoot),Q();return}if(d.individuals.length===0){oe(X.empty),Q();return}if(!d.individuals.some(Ae=>Ae.id===c)){oe(X.notFound),Q();return}let W=c;oe(null),Q();let se=wn(s),Y=M(W);if(E==="focus"&&m&&y===se&&Y){v!==W&&(v=W,m.updateMainId(Y),ae(m,H,F.transitionTime)),De(),ee();return}let G=bn(d,{locale:o,showDates:!!s.showDates,showAvatars:!!s.showAvatars,avatarsByPersonId:L});_=G.personToInternalId,k=G.internalToPersonId;let ce=_.get(W)??G.data[0].id;if(E==="recreate"||!m||y!==se)n.replaceChildren(),m=yn(n,G.data),za(m),y=se,kn(m,{style:se,settings:s,marriageLabels:G.marriageLabels,interactive:!0,onCardClick:j,isSelectedNonRoot:Ae=>{let Re=A(Ae);return!!(u&&Re===u&&Re!==c)}}),v=W,m.updateMainId(ce),m.updateTree({initial:!0,transition_time:0,tree_position:"fit"}),H==="main_to_middle"&&Et(m,0);else{let Ae=it(s);s.showMarriageYears&&Ae==="vertical"?m.setLinkSpouseText((Re,at)=>G.marriageLabels.get(Ct(Re.data.id,at.data.id))??""):m.setLinkSpouseText(null),m.updateData(G.data),v=W,m.updateMainId(ce),ae(m,H,F.transitionTime)}De(),ee()}async function ot(E,H={}){await r.run(async F=>{let X=ne(o);if(!c){oe(X.noRoot),V.hide();return}let ie=E.init.sourceInfo.isEager,W=H.mode??"data";p=!0,g=!1,(!m||d.individuals.length===0)&&oe(X.loading);try{if(ie){if(!h){let Y=await E.getAll({signal:F.signal});if(!F.isCurrent())return;h=Y.data,f=Mn(Y,E.init.sourceInfo)}d=h}else{let Y=xe(s,"ancestryDepth",4),G=xe(s,"progenyDepth",3),[ce,Ae,Re]=await Promise.all([E.getAncestors({personId:c,generations:Y},{signal:F.signal}),E.getDescendants({personId:c,generations:G},{signal:F.signal}),E.getPeople({ids:[c],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:F.signal})]);if(!F.isCurrent())return;let at=Sn(ce.data,Ae.data);at=Sn(at,Re.data),d=at,f=[ce,Ae,Re].some(Ba=>Mn(Ba,E.init.sourceInfo)),W==="focus"&&(W="data")}p=!1,g=!1}catch(Y){if(!F.isCurrent()||Ne(Y))return;p=!1,g=!0,console.warn("donatso-family-chart-oaks: failed to load genealogy data",Y),oe(ne(o).loadError),V.hide();return}let se=H.position??"fit";ge(W,se),re(d,E,F.signal).then(Y=>{Y&&F.isCurrent()&&ge("data",l?"inherit":se,{transitionTime:0})}).catch(Y=>{Ne(Y)||console.warn("donatso-family-chart-oaks: avatar hydration failed",Y)})})}function Or(){l=!0}function zr(E){b!==null&&(clearTimeout(b),b=null),U=!1,B=!1,z={x:E.clientX,y:E.clientY},E.target?.closest(".card")||(l=!0)}function Fr(E){if(!z)return;let H=E.clientX-z.x,F=E.clientY-z.y;H*H+F*F>16&&(l=!0,B=!0,z=null)}function At(){z=null,B&&(B=!1,U=!0,b!==null&&clearTimeout(b),b=setTimeout(()=>{b=null,U=!1},0))}function Hr(E){if(U){U=!1,b!==null&&(clearTimeout(b),b=null),E.preventDefault(),E.stopPropagation();return}let F=E.target?.closest(".card_family_tree, .mini-tree");if(!F)return;let X=F.closest(".card[data-id]"),ie=A(X?.getAttribute("data-id"));ie&&(E.preventDefault(),E.stopPropagation(),Z(ie))}function Br(E){let H=E.target;if(H?.closest(".f3-toggle-div"))return;let F=H?.closest(".card[data-id]"),X=A(F?.getAttribute("data-id"));X&&(E.preventDefault(),E.stopPropagation(),window.getSelection()?.removeAllRanges(),Z(X))}function qr(E){let H=E.target?.closest(".card[data-id]"),F=A(H?.getAttribute("data-id"));F&&(E.key==="Enter"?(E.preventDefault(),Z(F)):(E.key===" "||E.key==="Spacebar")&&(E.preventDefault(),Mt(F)))}function Fa(){$||(n.addEventListener("wheel",Or,{passive:!0}),n.addEventListener("pointerdown",zr),n.addEventListener("pointermove",Fr),n.addEventListener("pointerup",At),n.addEventListener("pointercancel",At),n.addEventListener("click",Hr,!0),n.addEventListener("dblclick",Br,!0),n.addEventListener("keydown",qr),$=!0)}function Ha(){$&&(n.removeEventListener("wheel",Or),n.removeEventListener("pointerdown",zr),n.removeEventListener("pointermove",Fr),n.removeEventListener("pointerup",At),n.removeEventListener("pointercancel",At),n.removeEventListener("click",Hr,!0),n.removeEventListener("dblclick",Br,!0),n.removeEventListener("keydown",qr),$=!1,z=null,B=!1,U=!1,b!==null&&(clearTimeout(b),b=null))}return{async onInit(E,H){Nt(E.theme),S=Dt(Na,"oaks-family-chart-upstream-css"),C=Dt(Oa,"oaks-family-chart-plugin-css");let F=e??document.getElementById("app");return F&&t.parentElement!==F&&F.replaceChildren(t),w=H,o=E.locale,a=E.theme,c=E.rootPersonId,u=E.selectedPersonId,s=Pt(xn,E.settings),h=null,d={individuals:[],families:[]},f=!1,p=!1,g=!1,v=null,_.clear(),k.clear(),V.resetDismissed(),l=!1,i.cancel(),x.clear(),O?.clear(),O=null,L.clear(),Fa(),R!==null&&(cancelAnimationFrame(R),R=null),D?.disconnect(),typeof ResizeObserver<"u"&&(D=new ResizeObserver(()=>{let X=n.getBoundingClientRect();X.width<=0||X.height<=0||l||!m||!c||(R!==null&&cancelAnimationFrame(R),R=requestAnimationFrame(()=>{R=null;let ie=n.getBoundingClientRect();ie.width<=0||ie.height<=0||!l&&m&&c&&m.updateTree({tree_position:"fit",transition_time:0})}))}),D.observe(n)),J(),await ot(H,{mode:"recreate",position:"fit"}),{settingsSchema:Pr(o),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(E,H){c=E,l=!1,await ot(H,{mode:"focus",position:"main_to_middle"})},onSelectedPersonChange(E){u=E,De(),ee()},async onSettingsChange(E,H){let F=s;s=Pt(xn,E);let X=xe(s,"ancestryDepth",4)!==xe(F,"ancestryDepth",4)||xe(s,"progenyDepth",3)!==xe(F,"progenyDepth",3);if(!!c&&(!H.init.sourceInfo.isEager&&X||d.individuals.length===0)){l=!1,await ot(H,{mode:"recreate",position:"fit"});return}let W=X||wn(s)!==wn(F)||it(s)!==it(F)||!!s.showSiblings!=!!F.showSiblings,se=W||!!s.duplicateToggle!=!!F.duplicateToggle||!!s.showMiniTree!=!!F.showMiniTree||!!s.showDates!=!!F.showDates;if(W&&(l=!1),se?ge("recreate",W?"fit":l?"inherit":"fit"):ge("data",l?"inherit":"fit",{transitionTime:0}),s.showAvatars&&!F.showAvatars&&w){let Y=r.begin();re(d,w,Y.signal).then(G=>{G&&Y.isCurrent()&&ge("data",l?"inherit":"fit",{transitionTime:0})}).catch(G=>{Ne(G)||console.warn("donatso-family-chart-oaks: avatar hydration failed",G)})}},async onLocaleChange(E,H){if(o=E,J(),H.setSettingsSchema(Pr(E)),g){oe(ne(o).loadError),V.hide();return}if(p){oe(ne(o).loading);return}ge("data","inherit",{transitionTime:0})},onThemeChange(E){a=E,Nt(E)},async onExport(E,H){return La({chartContainer:n,mountedCardStyle:y,currentRootId:c,loadedData:d,currentLocale:o,currentTheme:a,currentSettings:s,avatarsByPersonId:L},E,H)},onDestroy(){r.cancel(),i.cancel(),R!==null&&(cancelAnimationFrame(R),R=null),D?.disconnect(),D=null,Ha(),O?.clear(),O=null,L.clear(),x.clear(),n.replaceChildren(),t.remove(),S?.remove(),S=null,C?.remove(),C=null,h=null,d={individuals:[],families:[]},p=!1,g=!1,m=null,y=null,v=null,_.clear(),k.clear(),w=null}}}typeof document<"u"&&document.getElementById("app")&&ai(()=>kh());})();
/*!
 * donatso-family-chart-oaks — OAKS v1 visualization plugin (Apache-2.0)
 * Copyright 2026 Przemek Więch
 *
 * Bundles family-chart (https://github.com/donatso/family-chart)
 * ISC License — Copyright (c) 2021-2026 Donat Soric (donatso)
 * Bundles D3.js (https://d3js.org) — ISC License, Copyright Mike Bostock
 */
