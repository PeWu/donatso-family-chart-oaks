"use strict";(()=>{var pe=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},It=new Map;function Gr(e){return It.get(e)}function Yr(e,t){let n=null,r=b=>{t?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=b)},i=!1,o=0,a=null,s=new Map,c=new Map,u=new Set,d=null,h=null,f=(b,k)=>{!n||i||(k&&k.length>0?n.postMessage(b,k):n.postMessage(b))},l=b=>f(b),p=(b,k,M)=>{if(i||!n)return Promise.reject(new pe({code:"CANCELLED",message:"Plugin session is not active"}));if(M?.aborted)return Promise.reject(new pe({code:"CANCELLED",message:"Request aborted"}));let D=`p_${++o}`;return new Promise((H,q)=>{let x;if(M){let R=()=>{s.get(D)&&(s.delete(D),l({kind:"notification",method:"cancelRequest",params:{requestId:D}}),q(new pe({code:"CANCELLED",message:"Request cancelled"})))};M.addEventListener("abort",R,{once:!0}),x=()=>M.removeEventListener("abort",R)}s.set(D,{resolve:H,reject:q,cleanupAbort:x}),f({kind:"request",requestId:D,method:b,params:k})})},g=b=>({get init(){return a??b},getPeople:(k,M)=>p("getPeople",k,M?.signal),getAncestors:(k,M)=>p("getAncestors",k,M?.signal),getDescendants:(k,M)=>p("getDescendants",k,M?.signal),getAll:k=>p("getAll",{},k?.signal),getMedia:(k,M)=>p("getMedia",k,M?.signal),async getMediaObjectUrl(k,M){let D=await p("getMedia",{mediaId:k,maxWidth:M?.maxWidth,maxHeight:M?.maxHeight},M?.signal),H=new Blob([D.data],{type:D.mimeType||"application/octet-stream"}),q=URL.createObjectURL(H);return u.add(q),It.set(q,H),q},revokeMediaObjectUrl(k){if(u.delete(k)){It.delete(k);try{URL.revokeObjectURL(k)}catch{}}},openPersonLink:(k,M)=>p("openPersonLink",{personId:k,url:M}),selectPerson:k=>l({kind:"notification",method:"selectPerson",params:{personId:k}}),setRootPerson:k=>l({kind:"notification",method:"requestRootPerson",params:{personId:k}}),setPluginState:k=>l({kind:"notification",method:"updatePluginState",params:{pluginState:k}}),setSettingsSchema:k=>l({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:k}}),reportFatalError:(k,M)=>l({kind:"notification",method:"fatalError",params:{message:k,stack:M}})}),m=null,y=!1,v=[],_=Promise.resolve(),w=async b=>{if(!i)try{switch(b.method){case"setRootPerson":{a&&(a={...a,rootPersonId:b.params.personId}),m&&e.onRootPersonChange&&await e.onRootPersonChange(b.params.personId,m);break}case"setSelectedPerson":{a&&(a={...a,selectedPersonId:b.params.personId}),m&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(b.params.personId,m);break}case"setSettings":{a&&(a={...a,settings:b.params.settings}),m&&e.onSettingsChange&&await e.onSettingsChange(b.params.settings,m);break}case"setLocale":{r(b.params.locale),a&&(a={...a,locale:b.params.locale}),m&&e.onLocaleChange&&await e.onLocaleChange(b.params.locale,m);break}case"setTheme":{a&&(a={...a,theme:b.params.theme}),m&&e.onThemeChange&&await e.onThemeChange(b.params.theme,m);break}}}catch(k){let M=k instanceof Error?k.message:String(k),D=k instanceof Error?k.stack:void 0;l({kind:"notification",method:"fatalError",params:{message:M,stack:D}})}},z=b=>{_=_.then(()=>w(b))},$=async b=>{if(i)return;let k=b.data;if(!(!k||typeof k!="object")){if(k.kind==="response"){let M=s.get(k.requestId);if(!M)return;s.delete(k.requestId),M.cleanupAbort?.();let D=k.payload;D.ok?M.resolve(D.result):M.reject(new pe(D.error));return}if(k.kind==="request"&&k.method==="export"){if(!m||!e.onExport){f({kind:"response",requestId:k.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${k.params.format}" is not implemented`}}});return}let M=new AbortController;c.set(k.requestId,M);try{let D=M.signal;if(await new Promise(x=>{let R=()=>{D.removeEventListener("abort",R),x()};D.addEventListener("abort",R,{once:!0}),_.then(R)}),D.aborted)throw new DOMException("Export cancelled","AbortError");let H=await e.onExport(k.params.format,k.params.options,m,M.signal);if(M.signal.aborted){f({kind:"response",requestId:k.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let q=H.data instanceof ArrayBuffer?[H.data]:[];f({kind:"response",requestId:k.requestId,payload:{ok:!0,result:H}},q)}catch(D){if(M.signal.aborted||D instanceof DOMException&&D.name==="AbortError"){f({kind:"response",requestId:k.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let H=D instanceof Error?D.message:String(D),q=D instanceof pe?{code:D.code,message:D.message,...D.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:H};f({kind:"response",requestId:k.requestId,payload:{ok:!1,error:q}})}finally{c.get(k.requestId)===M&&c.delete(k.requestId)}return}if(k.kind==="notification"){if(k.method==="cancelRequest"){let M=c.get(k.params.requestId);M&&(M.abort(),c.delete(k.params.requestId));return}if(k.method==="init"){try{r(k.params.locale),a=k.params,m=g(k.params);let M=await e.onInit(k.params,m);if(i)return;l({kind:"notification",method:"ready",params:M}),y=!0;let D=v.splice(0);for(let H of D)z(H)}catch(M){let D=M instanceof Error?M.message:String(M),H=M instanceof Error?M.stack:void 0;l({kind:"notification",method:"fatalError",params:{message:D,stack:H}})}return}y?z(k):v.push(k)}}},E=b=>{n||i||(n=b,n.onmessage=k=>{$(k)},n.start(),l({kind:"notification",method:"booted"}))};if(t?.port)E(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)E(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(E),d=b=>{if(b.source!==window.parent)return;let k=b.data;!k||k.type!=="oaks:bootstrap"||k.protocolVersion!=="1"||!b.ports?.[0]||(d&&(window.removeEventListener("message",d),d=null),E(b.ports[0]))},window.addEventListener("message",d);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return typeof window<"u"&&typeof window.addEventListener=="function"&&(h=b=>{if(i||!n||b.defaultPrevented)return;let k=b.target;if(k){let x=k.tagName?.toUpperCase();if(x==="INPUT"||x==="TEXTAREA"||x==="SELECT"||k.isContentEditable||k.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let M=b.key==="Escape"&&!b.ctrlKey&&!b.metaKey&&!b.altKey,D=b.key==="/"&&!b.ctrlKey&&!b.metaKey&&!b.altKey,H=(b.key==="k"||b.key==="K")&&(b.metaKey||b.ctrlKey)&&!b.altKey,q=b.altKey&&!b.ctrlKey&&!b.metaKey&&(b.key==="1"||b.key==="2"||b.key==="3"||b.code==="Digit1"||b.code==="Digit2"||b.code==="Digit3");!M&&!D&&!H&&!q||(b.preventDefault(),l({kind:"notification",method:"hostShortcut",params:{key:b.key,...b.code?{code:b.code}:{},...b.ctrlKey?{ctrlKey:!0}:{},...b.metaKey?{metaKey:!0}:{},...b.altKey?{altKey:!0}:{},...b.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",h)),{destroy(){if(!i){if(i=!0,v.length=0,typeof window<"u"&&(d&&(window.removeEventListener("message",d),d=null),h&&(window.removeEventListener("keydown",h),h=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let b=window.__OAKS_PORT_CALLBACKS__.indexOf(E);b!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(b,1)}for(let[,b]of c)b.abort();c.clear();for(let[,b]of s)b.cleanupAbort?.(),b.reject(new pe({code:"CANCELLED",message:"Plugin destroyed"}));s.clear();for(let b of u){It.delete(b);try{URL.revokeObjectURL(b)}catch{}}if(u.clear(),n){try{n.close()}catch{}n=null}e.onDestroy?.()}}}}var Ya={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Xa={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Wa=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function lt(e){return e.replace(/[&<>"']/g,t=>Ya[t]??t)}function Dt(e){return e.replace(Wa,"").replace(/[&<>"']/g,t=>Xa[t]??t)}function Rt(e,t){if(t){let r=document.getElementById(t);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=e,r}let n=document.createElement("style");return t&&(n.id=t),n.textContent=e,(document.head??document.documentElement).appendChild(n),n}var Xr={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}},Ja={about:"~",before:"<",after:">",calculated:"~",estimated:"~",betweenPrefix:"",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"*",died:"\u2020"};function ni(e,t=!1){if(t)return Ja;let n=e.toLowerCase().split(/[-_]/)[0]??"en";return Xr[n]??Xr.en}function Qa(e,t,n,r){if(!t||t==="exact")return n?`${e}\u2013${n}`:e;switch(t){case"about":return`${r.about}${e}`;case"before":return`${r.before}${e}`;case"after":return`${r.after}${e}`;case"calculated":return`${r.calculated}${e}`;case"estimated":return`${r.estimated}${e}`;case"between":return n?`${r.betweenPrefix}${e}${r.betweenJoin}${n}`:`${r.betweenPrefix}${e}`;case"from_to":return n?`${r.fromPrefix}${e}${r.fromJoin}${n}`:e}}function $t(e,t={}){if(!e)return"";if(e.year===void 0)return e.raw?.trim()??"";let n=t.locale??"en",r=t.includeQualifier??!0,i=String(e.year),o=e.end?.year!==void 0?String(e.end.year):"";return r?Qa(i,e.qualifier,o,ni(n,t.compact)):o?`${i}\u2013${o}`:i}function Wr(e){if(e)return"date"in e||"place"in e||"type"in e||"description"in e?e.date:e}function ri(e,t,n={}){let r=$t(Wr(e),n),i=$t(Wr(t),n);if(r&&i)return`${r}\u2013${i}`;let o=ni(n.locale??"en",n.compact);return r?`${o.born}${r}`:i?`${o.died}${i}`:""}function An(e,t){let n=new Map;for(let i of e.individuals)n.set(i.id,i);for(let i of t.individuals){let o=n.get(i.id);o?n.set(i.id,{...o,...i,famc:[...new Set([...o.famc,...i.famc])],fams:[...new Set([...o.fams,...i.fams])],mediaIds:[...new Set([...o.mediaIds,...i.mediaIds])]}):n.set(i.id,i)}let r=new Map;for(let i of e.families)r.set(i.id,i);for(let i of t.families){let o=r.get(i.id);o?r.set(i.id,{...o,...i,husb:i.husb??o.husb,wife:i.wife??o.wife,children:[...new Set([...o.children,...i.children])]}):r.set(i.id,i)}return{individuals:[...n.values()],families:[...r.values()]}}function ii(e){let t=new Map;for(let i of e.individuals)t.set(i.id,i);let n=new Map;for(let i of e.families)n.set(i.id,i);let r=(i,o)=>{let a=new Set,s=[];for(let c of i){if(!c||c===o||a.has(c))continue;a.add(c);let u=t.get(c);u&&s.push(u)}return s};return{peopleById:t,familiesById:n,getPerson:i=>i?t.get(i):void 0,getFamily:i=>i?n.get(i):void 0,getParents(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(c.husb,c.wife)}return r(a,i)},getSpouses(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&(c.husb&&c.husb!==i&&a.push(c.husb),c.wife&&c.wife!==i&&a.push(c.wife))}return r(a,i)},getChildren(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&a.push(...c.children)}return r(a,i)},getSiblings(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(...c.children)}return r(a,i)},hasUnfetchedParents(i){let o=t.get(i);if(!o)return!1;for(let a of o.famc){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0}return!1},hasUnfetchedSpouseFamilies(i){let o=t.get(i);if(!o)return!1;for(let a of o.fams){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0;for(let c of s.children)if(!t.has(c))return!0}return!1}}}function oi(e,t={}){let n=new Map,r=new Map,i=0,o=(a,s)=>{let c=s?.maxWidth??t.maxWidth??"",u=s?.maxHeight??t.maxHeight??"";return`${a}@${c}x${u}`};return{peek(a,s){return n.get(o(a,s))},async get(a,s){let c=s?.signal;if(c?.aborted)return null;let u=o(a,s);if(n.has(u))return n.get(u)??null;let d=r.get(u),h=d??{controller:new AbortController,subscribers:new Set},{controller:f,subscribers:l}=h,p=new Promise(y=>{let v=w=>{c?.removeEventListener("abort",_),l.delete(v),y(w)},_=()=>{v(null),l.size||(r.delete(u),f.abort())};l.add(v),c?.addEventListener("abort",_,{once:!0})});if(d)return p;r.set(u,h);let g=i;return(async()=>{let y=null;try{let v=await e.getMediaObjectUrl(a,{maxWidth:s?.maxWidth??t.maxWidth,maxHeight:s?.maxHeight??t.maxHeight,signal:f.signal});g!==i||f.signal.aborted?e.revokeMediaObjectUrl(v):(n.set(u,v),y=v)}catch(v){g===i&&!f.signal.aborted&&!Pe(v)&&n.set(u,null)}finally{r.get(u)===h&&r.delete(u);for(let v of l)v(y)}})(),p},clear(){i+=1;for(let a of n.values())a&&e.revokeMediaObjectUrl(a);n.clear();for(let{controller:a,subscribers:s}of r.values()){for(let c of s)c(null);a.abort()}r.clear()}}}function Pe(e){return!!(e instanceof pe&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function Tn(){let e=0,t=null,n=()=>{e+=1,t?.abort(),t=null},r=()=>{t?.abort();let i=++e,o=new AbortController;return t=o,{seq:i,signal:o.signal,isCurrent:()=>i===e&&!o.signal.aborted}};return{begin:r,cancel:n,async run(i){let o=r();try{let a=await i(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||Pe(a))return;throw a}}}}function Jr(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?t(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(e)})}function es(e){return new Promise((t,n)=>{let r=new Image;r.onload=()=>{let i=r.naturalWidth||r.width,o=r.naturalHeight||r.height;if(i<=0||o<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=i,a.height=o;let s=a.getContext("2d");if(!s){n(new Error("Could not obtain 2D canvas context"));return}s.drawImage(r,0,0);try{t(a.toDataURL("image/png"))}catch(c){n(c instanceof Error?c:new Error(String(c)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=e})}async function ts(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let t=Gr(e);if(t)return Jr(t);if(typeof Image<"u"&&typeof document<"u")return es(e);let n=await fetch(e);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Jr(await n.blob())}async function ns(e){let t=e.cloneNode(!0),n=new Map,r=a=>{let s=n.get(a);return s||(s=ts(a),n.set(a,s)),s},i=Array.from(t.querySelectorAll("image")),o=Array.from(t.querySelectorAll("foreignObject img, img"));return await Promise.all([...i.map(async a=>{let s=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(s.startsWith("blob:"))try{let c=await r(s);a.setAttribute("href",c),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",c)}catch{}}),...o.map(async a=>{let s=a.getAttribute("src")??"";if(s.startsWith("blob:"))try{let c=await r(s);a.setAttribute("src",c)}catch{}})]),t}var rs={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},is={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function os(e){let t=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(e??t)==="dark"?is:rs,i=!e&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,o=[];for(let[a,s]of Object.entries(r)){let c=i?.getPropertyValue(a).trim();o.push(`${a}: ${c||s};`)}return`:root, svg {
  ${o.join(`
  `)}
}`}async function Pt(e,t={}){let r=t.inlineBlobImages??!0?await ns(e):e.cloneNode(!0);for(let o of t.stripSelectors??[])r.querySelectorAll(o).forEach(a=>a.remove());let i=[];if(t.resolveCssVariables&&i.push(os(t.theme)),t.css&&i.push(t.css),i.length>0){let o=document.createElementNS("http://www.w3.org/2000/svg","style");o.textContent=i.join(`
`),r.insertBefore(o,r.firstChild)}return t.width!==void 0&&Number.isFinite(t.width)&&t.width>0&&r.setAttribute("width",String(Math.round(t.width))),t.height!==void 0&&Number.isFinite(t.height)&&t.height>0&&r.setAttribute("height",String(Math.round(t.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function Qr(e){if(!e)return;let t=e.trim();if(!t||t.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(t);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function as(e){let t=e.viewBox?.baseVal;if(t&&t.width>0&&t.height>0)return{width:t.width,height:t.height};let n=Qr(e.getAttribute("width")),r=Qr(e.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let i=e.getBoundingClientRect();return{width:Math.max(1,Math.round(i.width||800)),height:Math.max(1,Math.round(i.height||600))}}async function ss(e,t={}){let n=as(e),r=t.width??n.width,i=t.height??n.height,o=t.scale??2;if(!Number.isFinite(r)||!Number.isFinite(i)||r<=0||i<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(o)||o<=0)throw new Error("SVG rasterization scale must be a positive finite number");let a=Math.max(1,Math.round(r)),s=Math.max(1,Math.round(i)),c=Math.max(.25,o),u=t.maxCanvasPixels??64e6;a*c*(s*c)>u&&(c=Math.sqrt(u/(a*s)));let h=await Pt(e,{inlineBlobImages:t.inlineBlobImages??!0,css:t.css,resolveCssVariables:t.resolveCssVariables??!0,theme:t.theme,stripSelectors:t.stripSelectors,width:a,height:s}),f=new Blob([h],{type:"image/svg+xml;charset=utf-8"}),l=URL.createObjectURL(f);try{let p=await new Promise((y,v)=>{let _=new Image;_.onload=()=>y(_),_.onerror=()=>v(new Error("Failed to load serialized SVG into Image")),_.src=l}),g=document.createElement("canvas");g.width=Math.max(1,Math.round(a*c)),g.height=Math.max(1,Math.round(s*c));let m=g.getContext("2d");if(!m)throw new Error("Could not obtain 2D canvas context");return t.backgroundColor&&(m.fillStyle=t.backgroundColor,m.fillRect(0,0,g.width,g.height)),m.scale(c,c),m.drawImage(p,0,0,a,s),g}finally{URL.revokeObjectURL(l)}}async function ai(e,t={}){let n=await ss(e,t);return(await new Promise((i,o)=>{n.toBlob(a=>a?i(a):o(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var ls=`:root {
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
  --oaks-selection: #0f172a;
  --oaks-selection-soft: rgba(15, 23, 42, 0.14);
  --oaks-selection-shadow: drop-shadow(0 0 4px rgba(15, 23, 42, 0.48));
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
  --oaks-selection: #f8fafc;
  --oaks-selection-soft: rgba(248, 250, 252, 0.22);
  --oaks-selection-shadow: drop-shadow(0 0 5px rgba(248, 250, 252, 0.55));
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
:focus:not(:focus-visible) {
  outline: none;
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
  box-sizing: border-box;
  max-width: min(360px, calc(100% - 240px));
  flex-wrap: wrap;
  overflow: hidden;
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
@media (max-width: 600px) {
  .oaks-selection-pill {
    bottom: 76px;
    max-width: calc(100% - 28px);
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
`;function Lt(e){let t=e==="dark"?"dark":"light";Rt(ls,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function si(e){let t=document.createElement("div");t.className="oaks-toolbar",t.setAttribute("role","toolbar");let n=document.createElement("button");n.type="button",n.className="oaks-toolbar-btn",n.textContent="\u2212",n.addEventListener("click",e.onZoomOut);let r=document.createElement("button");r.type="button",r.className="oaks-toolbar-btn",r.textContent="\u2922",r.addEventListener("click",e.onFit);let i=document.createElement("button");i.type="button",i.className="oaks-toolbar-btn",i.textContent="+",i.addEventListener("click",e.onZoomIn);let o=null;e.onCenter&&(o=document.createElement("button"),o.type="button",o.className="oaks-toolbar-btn",o.textContent="\u2316",o.addEventListener("click",e.onCenter));let a=s=>{if(t.setAttribute("aria-label",s.toolbar??e.ariaLabel??"Canvas controls"),n.title=s.zoomOut,n.setAttribute("aria-label",s.zoomOut),r.title=s.zoomFit,r.setAttribute("aria-label",s.zoomFit),i.title=s.zoomIn,i.setAttribute("aria-label",s.zoomIn),o){let c=s.center??e.centerLabel??"Center";o.title=c,o.setAttribute("aria-label",c)}};return a(e.labels),o?t.append(n,r,i,o):t.append(n,r,i),{element:t,setLabels:a}}function li(){let e=document.createElement("div");e.className="oaks-selection-pill",e.hidden=!0;let t=document.createElement("span");t.className="oaks-pill-label";let n=document.createElement("span");n.className="oaks-pill-meta";let r=document.createElement("button");r.type="button",r.className="oaks-pill-btn";let i=null;return r.addEventListener("click",()=>{i?.()}),{element:e,update(o){if(!o){i=null,e.hidden=!0;return}t.textContent=o.label,t.parentNode!==e&&e.insertBefore(t,e.firstChild),o.meta?(n.textContent=o.meta,n.parentNode!==e&&e.insertBefore(n,t.nextSibling)):n.parentNode===e&&n.remove(),o.actionLabel&&o.onAction?(i=o.onAction,r.textContent=o.actionLabel,r.parentNode!==e&&e.append(r)):(i=null,r.parentNode===e&&r.remove()),e.hidden=!1}}}function ci(e){let t=document.createElement("div"),n=e?.variant==="inline"?"oaks-notice oaks-notice-inline":"oaks-notice",r=e?.tone??"info";t.hidden=!0;let i=!1,o=document.createElement("span"),a=document.createElement("button");a.type="button",a.className="oaks-notice-close",a.textContent="\xD7",a.addEventListener("click",()=>{i=!0,t.hidden=!0}),t.append(o,a);let s=c=>{t.className=c==="error"?`${n} oaks-notice-error`:c==="warn"?`${n} oaks-notice-warn`:n,t.setAttribute("role",c==="error"?"alert":"status")};return s(r),{element:t,show(c,u,d){let h=d?.tone??r;if(s(h),i){t.hidden=!0;return}o.textContent=c,a.title=u,a.setAttribute("aria-label",u),t.hidden=!1},hide(){t.hidden=!0},isDismissed(){return i},resetDismissed(){i=!1}}}function ui(){let e=document.createElement("div");return e.className="oaks-empty",e.setAttribute("role","status"),e.setAttribute("aria-live","polite"),e.hidden=!0,{element:e,show(t){e.textContent=t,e.hidden=!1},hide(){e.hidden=!0}}}function Nt(e,t){let n={...e};if(t)for(let[r,i]of Object.entries(t))i!==void 0&&(n[r]=i);return n}function In(e,t){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(t&&t.isEager===!1&&e.complete===!1)}function fi(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:Yr(e())}var di=/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,cs=/^(?:rgba?|hsla?)\(\s*[0-9.%deg\s,/+-]+\s*\)$/i,us=/^var\(\s*--[a-zA-Z0-9_-]+(?:\s*,\s*#[0-9a-fA-F]{3,8})?\s*\)$/,fs=/^[a-zA-Z]{3,20}$/;function Ot(e,t){if(typeof e!="string")return t;let n=e.trim();return!n||n.length>80?t:di.test(n)||cs.test(n)||us.test(n)||fs.test(n)?n:t}var ei={aqua:[0,255,255],beige:[245,245,220],black:[0,0,0],blue:[0,0,255],brown:[165,42,42],coral:[255,127,80],crimson:[220,20,60],cyan:[0,255,255],darkblue:[0,0,139],darkgray:[169,169,169],darkgreen:[0,100,0],darkgrey:[169,169,169],darkred:[139,0,0],dimgray:[105,105,105],dimgrey:[105,105,105],fuchsia:[255,0,255],gold:[255,215,0],gray:[128,128,128],green:[0,128,0],grey:[128,128,128],indigo:[75,0,130],ivory:[255,255,240],lightblue:[173,216,230],lightgray:[211,211,211],lightgreen:[144,238,144],lightgrey:[211,211,211],lightyellow:[255,255,224],lime:[0,255,0],magenta:[255,0,255],maroon:[128,0,0],midnightblue:[25,25,112],navy:[0,0,128],olive:[128,128,0],orange:[255,165,0],pink:[255,192,203],purple:[128,0,128],red:[255,0,0],silver:[192,192,192],snow:[255,250,250],teal:[0,128,128],violet:[238,130,238],white:[255,255,255],whitesmoke:[245,245,245],yellow:[255,255,0]};function ti(e){if(!e)return 1;let t=e.trim();if(t.endsWith("%")){let r=Number(t.slice(0,-1));return Number.isFinite(r)?Math.min(1,Math.max(0,r/100)):1}let n=Number(t);return Number.isFinite(n)?Math.min(1,Math.max(0,n)):1}function Mn(e){let t=e.trim();if(t.endsWith("%")){let r=Number(t.slice(0,-1));return Number.isFinite(r)?Math.min(255,Math.max(0,r/100*255)):NaN}let n=Number(t);return Number.isFinite(n)?Math.min(255,Math.max(0,n)):NaN}function ds(e,t,n){let r=(e%360+360)%360,i=Math.min(1,Math.max(0,t/100)),o=Math.min(1,Math.max(0,n/100)),a=(1-Math.abs(2*o-1))*i,s=a*(1-Math.abs(r/60%2-1)),c=o-a/2,u=0,d=0,h=0;return r<60?[u,d,h]=[a,s,0]:r<120?[u,d,h]=[s,a,0]:r<180?[u,d,h]=[0,a,s]:r<240?[u,d,h]=[0,s,a]:r<300?[u,d,h]=[s,0,a]:[u,d,h]=[a,0,s],[Math.round((u+c)*255),Math.round((d+c)*255),Math.round((h+c)*255)]}function hi(e,t=!1){let n=e.trim(),r=n.toLowerCase();if(!r||r==="transparent")return t;let i,o,a,s=1;if(di.test(n)){let u=n.slice(1);u.length===3||u.length===4?(i=parseInt(u[0]+u[0],16),o=parseInt(u[1]+u[1],16),a=parseInt(u[2]+u[2],16),u.length===4&&(s=parseInt(u[3]+u[3],16)/255)):(i=parseInt(u.slice(0,2),16),o=parseInt(u.slice(2,4),16),a=parseInt(u.slice(4,6),16),u.length===8&&(s=parseInt(u.slice(6,8),16)/255))}else if(r in ei)[i,o,a]=ei[r];else{let u=/^rgba?\(\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(n);if(u){if(i=Mn(u[1]),o=Mn(u[2]),a=Mn(u[3]),s=ti(u[4]),!Number.isFinite(i)||!Number.isFinite(o)||!Number.isFinite(a))return t}else{let d=/^hsla?\(\s*(-?[0-9.]+)(deg|rad|turn)?\s*[,\s]\s*([0-9.]+)%\s*[,\s]\s*([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(n);if(!d)return t;let h=Number(d[1]),f=d[2]?.toLowerCase();f==="rad"?h=h*180/Math.PI:f==="turn"&&(h*=360);let l=Number(d[3]),p=Number(d[4]);if(s=ti(d[5]),!Number.isFinite(h)||!Number.isFinite(l)||!Number.isFinite(p))return t;[i,o,a]=ds(h,l,p)}}return s<.5?t:(.299*i+.587*o+.114*a)/255<.5}function zt(e,t){return e==null||t==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function hs(e,t){return e==null||t==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function pi(e){let t,n,r;e.length!==2?(t=zt,n=(s,c)=>zt(e(s),c),r=(s,c)=>e(s)-c):(t=e===zt||e===hs?e:ps,n=e,r=e);function i(s,c,u=0,d=s.length){if(u<d){if(t(c,c)!==0)return d;do{let h=u+d>>>1;n(s[h],c)<0?u=h+1:d=h}while(u<d)}return u}function o(s,c,u=0,d=s.length){if(u<d){if(t(c,c)!==0)return d;do{let h=u+d>>>1;n(s[h],c)<=0?u=h+1:d=h}while(u<d)}return u}function a(s,c,u=0,d=s.length){let h=i(s,c,u,d-1);return h>u&&r(s[h-1],c)>-r(s[h],c)?h-1:h}return{left:i,center:a,right:o}}function ps(){return 0}function gs(e){return e===null?NaN:+e}var gi=pi(zt),Rh=gi.right,Ph=gi.left,Lh=pi(gs).center;var Nh=mi(_i),Oh=mi(ms);function mi(e){return function(t,n,r=n){if(!((n=+n)>=0))throw new RangeError("invalid rx");if(!((r=+r)>=0))throw new RangeError("invalid ry");let{data:i,width:o,height:a}=t;if(!((o=Math.floor(o))>=0))throw new RangeError("invalid width");if(!((a=Math.floor(a!==void 0?a:i.length/o))>=0))throw new RangeError("invalid height");if(!o||!a||!n&&!r)return t;let s=n&&e(n),c=r&&e(r),u=i.slice();return s&&c?(je(s,u,i,o,a),je(s,i,u,o,a),je(s,u,i,o,a),Ze(c,i,u,o,a),Ze(c,u,i,o,a),Ze(c,i,u,o,a)):s?(je(s,i,u,o,a),je(s,u,i,o,a),je(s,i,u,o,a)):c&&(Ze(c,i,u,o,a),Ze(c,u,i,o,a),Ze(c,i,u,o,a)),t}}function je(e,t,n,r,i){for(let o=0,a=r*i;o<a;)e(t,n,o,o+=r,1)}function Ze(e,t,n,r,i){for(let o=0,a=r*i;o<r;++o)e(t,n,o,o+a,r)}function ms(e){let t=_i(e);return(n,r,i,o,a)=>{i<<=2,o<<=2,a<<=2,t(n,r,i+0,o+0,a),t(n,r,i+1,o+1,a),t(n,r,i+2,o+2,a),t(n,r,i+3,o+3,a)}}function _i(e){let t=Math.floor(e);if(t===e)return _s(e);let n=e-t,r=2*e+1;return(i,o,a,s,c)=>{if(!((s-=c)>=a))return;let u=t*o[a],d=c*t,h=d+c;for(let f=a,l=a+d;f<l;f+=c)u+=o[Math.min(s,f)];for(let f=a,l=s;f<=l;f+=c)u+=o[Math.min(s,f+d)],i[f]=(u+n*(o[Math.max(a,f-h)]+o[Math.min(s,f+h)]))/r,u-=o[Math.max(a,f-d)]}}function _s(e){let t=2*e+1;return(n,r,i,o,a)=>{if(!((o-=a)>=i))return;let s=e*r[i],c=a*e;for(let u=i,d=i+c;u<d;u+=a)s+=r[Math.min(o,u)];for(let u=i,d=o;u<=d;u+=a)s+=r[Math.min(o,u+c)],n[u]=s/t,s-=r[Math.max(i,u-c)]}}function Ft(e,t){let n,r;if(t===void 0)for(let i of e)i!=null&&(n===void 0?i>=i&&(n=r=i):(n>i&&(n=i),r<i&&(r=i)));else{let i=-1;for(let o of e)(o=t(o,++i,e))!=null&&(n===void 0?o>=o&&(n=r=o):(n>o&&(n=o),r<o&&(r=o)))}return[n,r]}var ys=Array.prototype,zh=ys.slice;var Fh=Math.sqrt(50),Hh=Math.sqrt(10),Bh=Math.sqrt(2);var qh=vs(Math.random);function vs(e){return function(n,r=0,i=n.length){let o=i-(r=+r);for(;o;){let a=e()*o--|0,s=n[o+r];n[o+r]=n[a+r],n[a+r]=s}return n}}var bs={value:()=>{}};function ct(){for(var e=0,t=arguments.length,n={},r;e<t;++e){if(!(r=arguments[e]+"")||r in n||/[\s.]/.test(r))throw new Error("illegal type: "+r);n[r]=[]}return new Ht(n)}function Ht(e){this._=e}function xs(e,t){return e.trim().split(/^|\s+/).map(function(n){var r="",i=n.indexOf(".");if(i>=0&&(r=n.slice(i+1),n=n.slice(0,i)),n&&!t.hasOwnProperty(n))throw new Error("unknown type: "+n);return{type:n,name:r}})}Ht.prototype=ct.prototype={constructor:Ht,on:function(e,t){var n=this._,r=xs(e+"",n),i,o=-1,a=r.length;if(arguments.length<2){for(;++o<a;)if((i=(e=r[o]).type)&&(i=ws(n[i],e.name)))return i;return}if(t!=null&&typeof t!="function")throw new Error("invalid callback: "+t);for(;++o<a;)if(i=(e=r[o]).type)n[i]=yi(n[i],e.name,t);else if(t==null)for(i in n)n[i]=yi(n[i],e.name,null);return this},copy:function(){var e={},t=this._;for(var n in t)e[n]=t[n].slice();return new Ht(e)},call:function(e,t){if((i=arguments.length-2)>0)for(var n=new Array(i),r=0,i,o;r<i;++r)n[r]=arguments[r+2];if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(o=this._[e],r=0,i=o.length;r<i;++r)o[r].value.apply(t,n)},apply:function(e,t,n){if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(var r=this._[e],i=0,o=r.length;i<o;++i)r[i].value.apply(t,n)}};function ws(e,t){for(var n=0,r=e.length,i;n<r;++n)if((i=e[n]).name===t)return i.value}function yi(e,t,n){for(var r=0,i=e.length;r<i;++r)if(e[r].name===t){e[r]=bs,e=e.slice(0,r).concat(e.slice(r+1));break}return n!=null&&e.push({name:t,value:n}),e}var $n="http://www.w3.org/1999/xhtml",vi={svg:"http://www.w3.org/2000/svg",xhtml:$n,xlink:"http://www.w3.org/1999/xlink",xml:"http://www.w3.org/XML/1998/namespace",xmlns:"http://www.w3.org/2000/xmlns/"};function ut(e){var t=e+="",n=t.indexOf(":");return n>=0&&(t=e.slice(0,n))!=="xmlns"&&(e=e.slice(n+1)),vi.hasOwnProperty(t)?{space:vi[t],local:e}:e}function ks(e){return function(){var t=this.ownerDocument,n=this.namespaceURI;return n===$n&&t.documentElement.namespaceURI===$n?t.createElement(e):t.createElementNS(n,e)}}function Cs(e){return function(){return this.ownerDocument.createElementNS(e.space,e.local)}}function Rn(e){var t=ut(e);return(t.local?Cs:ks)(t)}function Ss(){}function qt(e){return e==null?Ss:function(){return this.querySelector(e)}}function Es(e){typeof e!="function"&&(e=qt(e));for(var t=this._groups,n=t.length,r=new Array(n),i=0;i<n;++i)for(var o=t[i],a=o.length,s=r[i]=new Array(a),c,u,d=0;d<a;++d)(c=o[d])&&(u=e.call(c,c.__data__,d,o))&&("__data__"in c&&(u.__data__=c.__data__),s[d]=u);return new ce(r,this._parents)}function Ms(e){return e==null?[]:Array.isArray(e)?e:Array.from(e)}function As(){return[]}function Pn(e){return e==null?As:function(){return this.querySelectorAll(e)}}function Ts(e){return function(){return Ms(e.apply(this,arguments))}}function Is(e){typeof e=="function"?e=Ts(e):e=Pn(e);for(var t=this._groups,n=t.length,r=[],i=[],o=0;o<n;++o)for(var a=t[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&(r.push(e.call(c,c.__data__,u,a)),i.push(c));return new ce(r,i)}function Ln(e){return function(){return this.matches(e)}}function bi(e){return function(t){return t.matches(e)}}var $s=Array.prototype.find;function Ds(e){return function(){return $s.call(this.children,e)}}function Rs(){return this.firstElementChild}function Ps(e){return this.select(e==null?Rs:Ds(typeof e=="function"?e:bi(e)))}var Ls=Array.prototype.filter;function Ns(){return Array.from(this.children)}function Os(e){return function(){return Ls.call(this.children,e)}}function zs(e){return this.selectAll(e==null?Ns:Os(typeof e=="function"?e:bi(e)))}function Fs(e){typeof e!="function"&&(e=Ln(e));for(var t=this._groups,n=t.length,r=new Array(n),i=0;i<n;++i)for(var o=t[i],a=o.length,s=r[i]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new ce(r,this._parents)}function xi(e){return new Array(e.length)}function Hs(){return new ce(this._enter||this._groups.map(xi),this._parents)}function Bt(e,t){this.ownerDocument=e.ownerDocument,this.namespaceURI=e.namespaceURI,this._next=null,this._parent=e,this.__data__=t}Bt.prototype={constructor:Bt,appendChild:function(e){return this._parent.insertBefore(e,this._next)},insertBefore:function(e,t){return this._parent.insertBefore(e,t)},querySelector:function(e){return this._parent.querySelector(e)},querySelectorAll:function(e){return this._parent.querySelectorAll(e)}};function Bs(e){return function(){return e}}function qs(e,t,n,r,i,o){for(var a=0,s,c=t.length,u=o.length;a<u;++a)(s=t[a])?(s.__data__=o[a],r[a]=s):n[a]=new Bt(e,o[a]);for(;a<c;++a)(s=t[a])&&(i[a]=s)}function Vs(e,t,n,r,i,o,a){var s,c,u=new Map,d=t.length,h=o.length,f=new Array(d),l;for(s=0;s<d;++s)(c=t[s])&&(f[s]=l=a.call(c,c.__data__,s,t)+"",u.has(l)?i[s]=c:u.set(l,c));for(s=0;s<h;++s)l=a.call(e,o[s],s,o)+"",(c=u.get(l))?(r[s]=c,c.__data__=o[s],u.delete(l)):n[s]=new Bt(e,o[s]);for(s=0;s<d;++s)(c=t[s])&&u.get(f[s])===c&&(i[s]=c)}function Us(e){return e.__data__}function Ks(e,t){if(!arguments.length)return Array.from(this,Us);var n=t?Vs:qs,r=this._parents,i=this._groups;typeof e!="function"&&(e=Bs(e));for(var o=i.length,a=new Array(o),s=new Array(o),c=new Array(o),u=0;u<o;++u){var d=r[u],h=i[u],f=h.length,l=js(e.call(d,d&&d.__data__,u,r)),p=l.length,g=s[u]=new Array(p),m=a[u]=new Array(p),y=c[u]=new Array(f);n(d,h,g,m,y,l,t);for(var v=0,_=0,w,z;v<p;++v)if(w=g[v]){for(v>=_&&(_=v+1);!(z=m[_])&&++_<p;);w._next=z||null}}return a=new ce(a,r),a._enter=s,a._exit=c,a}function js(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function Zs(){return new ce(this._exit||this._groups.map(xi),this._parents)}function Gs(e,t,n){var r=this.enter(),i=this,o=this.exit();return typeof e=="function"?(r=e(r),r&&(r=r.selection())):r=r.append(e+""),t!=null&&(i=t(i),i&&(i=i.selection())),n==null?o.remove():n(o),r&&i?r.merge(i).order():i}function Ys(e){for(var t=e.selection?e.selection():e,n=this._groups,r=t._groups,i=n.length,o=r.length,a=Math.min(i,o),s=new Array(i),c=0;c<a;++c)for(var u=n[c],d=r[c],h=u.length,f=s[c]=new Array(h),l,p=0;p<h;++p)(l=u[p]||d[p])&&(f[p]=l);for(;c<i;++c)s[c]=n[c];return new ce(s,this._parents)}function Xs(){for(var e=this._groups,t=-1,n=e.length;++t<n;)for(var r=e[t],i=r.length-1,o=r[i],a;--i>=0;)(a=r[i])&&(o&&a.compareDocumentPosition(o)^4&&o.parentNode.insertBefore(a,o),o=a);return this}function Ws(e){e||(e=Js);function t(h,f){return h&&f?e(h.__data__,f.__data__):!h-!f}for(var n=this._groups,r=n.length,i=new Array(r),o=0;o<r;++o){for(var a=n[o],s=a.length,c=i[o]=new Array(s),u,d=0;d<s;++d)(u=a[d])&&(c[d]=u);c.sort(t)}return new ce(i,this._parents).order()}function Js(e,t){return e<t?-1:e>t?1:e>=t?0:NaN}function Qs(){var e=arguments[0];return arguments[0]=this,e.apply(null,arguments),this}function el(){return Array.from(this)}function tl(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var r=e[t],i=0,o=r.length;i<o;++i){var a=r[i];if(a)return a}return null}function nl(){let e=0;for(let t of this)++e;return e}function rl(){return!this.node()}function il(e){for(var t=this._groups,n=0,r=t.length;n<r;++n)for(var i=t[n],o=0,a=i.length,s;o<a;++o)(s=i[o])&&e.call(s,s.__data__,o,i);return this}function ol(e){return function(){this.removeAttribute(e)}}function al(e){return function(){this.removeAttributeNS(e.space,e.local)}}function sl(e,t){return function(){this.setAttribute(e,t)}}function ll(e,t){return function(){this.setAttributeNS(e.space,e.local,t)}}function cl(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttribute(e):this.setAttribute(e,n)}}function ul(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttributeNS(e.space,e.local):this.setAttributeNS(e.space,e.local,n)}}function fl(e,t){var n=ut(e);if(arguments.length<2){var r=this.node();return n.local?r.getAttributeNS(n.space,n.local):r.getAttribute(n)}return this.each((t==null?n.local?al:ol:typeof t=="function"?n.local?ul:cl:n.local?ll:sl)(n,t))}function wi(e){return e.ownerDocument&&e.ownerDocument.defaultView||e.document&&e||e.defaultView}function dl(e){return function(){this.style.removeProperty(e)}}function hl(e,t,n){return function(){this.style.setProperty(e,t,n)}}function pl(e,t,n){return function(){var r=t.apply(this,arguments);r==null?this.style.removeProperty(e):this.style.setProperty(e,r,n)}}function gl(e,t,n){return arguments.length>1?this.each((t==null?dl:typeof t=="function"?pl:hl)(e,t,n??"")):Le(this.node(),e)}function Le(e,t){return e.style.getPropertyValue(t)||wi(e).getComputedStyle(e,null).getPropertyValue(t)}function ml(e){return function(){delete this[e]}}function _l(e,t){return function(){this[e]=t}}function yl(e,t){return function(){var n=t.apply(this,arguments);n==null?delete this[e]:this[e]=n}}function vl(e,t){return arguments.length>1?this.each((t==null?ml:typeof t=="function"?yl:_l)(e,t)):this.node()[e]}function ki(e){return e.trim().split(/^|\s+/)}function Nn(e){return e.classList||new Ci(e)}function Ci(e){this._node=e,this._names=ki(e.getAttribute("class")||"")}Ci.prototype={add:function(e){var t=this._names.indexOf(e);t<0&&(this._names.push(e),this._node.setAttribute("class",this._names.join(" ")))},remove:function(e){var t=this._names.indexOf(e);t>=0&&(this._names.splice(t,1),this._node.setAttribute("class",this._names.join(" ")))},contains:function(e){return this._names.indexOf(e)>=0}};function Si(e,t){for(var n=Nn(e),r=-1,i=t.length;++r<i;)n.add(t[r])}function Ei(e,t){for(var n=Nn(e),r=-1,i=t.length;++r<i;)n.remove(t[r])}function bl(e){return function(){Si(this,e)}}function xl(e){return function(){Ei(this,e)}}function wl(e,t){return function(){(t.apply(this,arguments)?Si:Ei)(this,e)}}function kl(e,t){var n=ki(e+"");if(arguments.length<2){for(var r=Nn(this.node()),i=-1,o=n.length;++i<o;)if(!r.contains(n[i]))return!1;return!0}return this.each((typeof t=="function"?wl:t?bl:xl)(n,t))}function Cl(){this.textContent=""}function Sl(e){return function(){this.textContent=e}}function El(e){return function(){var t=e.apply(this,arguments);this.textContent=t??""}}function Ml(e){return arguments.length?this.each(e==null?Cl:(typeof e=="function"?El:Sl)(e)):this.node().textContent}function Al(){this.innerHTML=""}function Tl(e){return function(){this.innerHTML=e}}function Il(e){return function(){var t=e.apply(this,arguments);this.innerHTML=t??""}}function $l(e){return arguments.length?this.each(e==null?Al:(typeof e=="function"?Il:Tl)(e)):this.node().innerHTML}function Dl(){this.nextSibling&&this.parentNode.appendChild(this)}function Rl(){return this.each(Dl)}function Pl(){this.previousSibling&&this.parentNode.insertBefore(this,this.parentNode.firstChild)}function Ll(){return this.each(Pl)}function Nl(e){var t=typeof e=="function"?e:Rn(e);return this.select(function(){return this.appendChild(t.apply(this,arguments))})}function Ol(){return null}function zl(e,t){var n=typeof e=="function"?e:Rn(e),r=t==null?Ol:typeof t=="function"?t:qt(t);return this.select(function(){return this.insertBefore(n.apply(this,arguments),r.apply(this,arguments)||null)})}function Fl(){var e=this.parentNode;e&&e.removeChild(this)}function Hl(){return this.each(Fl)}function Bl(){var e=this.cloneNode(!1),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function ql(){var e=this.cloneNode(!0),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function Vl(e){return this.select(e?ql:Bl)}function Ul(e){return arguments.length?this.property("__data__",e):this.node().__data__}function Kl(e){return function(t){e.call(this,t,this.__data__)}}function jl(e){return e.trim().split(/^|\s+/).map(function(t){var n="",r=t.indexOf(".");return r>=0&&(n=t.slice(r+1),t=t.slice(0,r)),{type:t,name:n}})}function Zl(e){return function(){var t=this.__on;if(t){for(var n=0,r=-1,i=t.length,o;n<i;++n)o=t[n],(!e.type||o.type===e.type)&&o.name===e.name?this.removeEventListener(o.type,o.listener,o.options):t[++r]=o;++r?t.length=r:delete this.__on}}}function Gl(e,t,n){return function(){var r=this.__on,i,o=Kl(t);if(r){for(var a=0,s=r.length;a<s;++a)if((i=r[a]).type===e.type&&i.name===e.name){this.removeEventListener(i.type,i.listener,i.options),this.addEventListener(i.type,i.listener=o,i.options=n),i.value=t;return}}this.addEventListener(e.type,o,n),i={type:e.type,name:e.name,value:t,listener:o,options:n},r?r.push(i):this.__on=[i]}}function Yl(e,t,n){var r=jl(e+""),i,o=r.length,a;if(arguments.length<2){var s=this.node().__on;if(s){for(var c=0,u=s.length,d;c<u;++c)for(i=0,d=s[c];i<o;++i)if((a=r[i]).type===d.type&&a.name===d.name)return d.value}return}for(s=t?Gl:Zl,i=0;i<o;++i)this.each(s(r[i],t,n));return this}function Mi(e,t,n){var r=wi(e),i=r.CustomEvent;typeof i=="function"?i=new i(t,n):(i=r.document.createEvent("Event"),n?(i.initEvent(t,n.bubbles,n.cancelable),i.detail=n.detail):i.initEvent(t,!1,!1)),e.dispatchEvent(i)}function Xl(e,t){return function(){return Mi(this,e,t)}}function Wl(e,t){return function(){return Mi(this,e,t.apply(this,arguments))}}function Jl(e,t){return this.each((typeof t=="function"?Wl:Xl)(e,t))}function*Ql(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var r=e[t],i=0,o=r.length,a;i<o;++i)(a=r[i])&&(yield a)}var Ai=[null];function ce(e,t){this._groups=e,this._parents=t}function Ne(){return new ce([[document.documentElement]],Ai)}function ec(){return this}ce.prototype=Ne.prototype={constructor:ce,select:Es,selectAll:Is,selectChild:Ps,selectChildren:zs,filter:Fs,data:Ks,enter:Hs,exit:Zs,join:Gs,merge:Ys,selection:ec,order:Xs,sort:Ws,call:Qs,nodes:el,node:tl,size:nl,empty:rl,each:il,attr:fl,style:gl,property:vl,classed:kl,text:Ml,html:$l,raise:Rl,lower:Ll,append:Nl,insert:zl,remove:Hl,clone:Vl,datum:Ul,on:Yl,dispatch:Jl,[Symbol.iterator]:Ql};function I(e){return typeof e=="string"?new ce([[document.querySelector(e)]],[document.documentElement]):new ce([[e]],Ai)}function $e(e){return I(Rn(e).call(document.documentElement))}var tc=0;function nc(){return new Dn}function Dn(){this._="@"+(++tc).toString(36)}Dn.prototype=nc.prototype={constructor:Dn,get:function(e){for(var t=this._;!(t in e);)if(!(e=e.parentNode))return;return e[t]},set:function(e,t){return e[this._]=t},remove:function(e){return this._ in e&&delete e[this._]},toString:function(){return this._}};function rc(e){let t;for(;t=e.sourceEvent;)e=t;return e}function xe(e,t){if(e=rc(e),t===void 0&&(t=e.currentTarget),t){var n=t.ownerSVGElement||t;if(n.createSVGPoint){var r=n.createSVGPoint();return r.x=e.clientX,r.y=e.clientY,r=r.matrixTransform(t.getScreenCTM().inverse()),[r.x,r.y]}if(t.getBoundingClientRect){var i=t.getBoundingClientRect();return[e.clientX-i.left-t.clientLeft,e.clientY-i.top-t.clientTop]}}return[e.pageX,e.pageY]}var On={capture:!0,passive:!1};function zn(e){e.preventDefault(),e.stopImmediatePropagation()}function Ti(e){var t=e.document.documentElement,n=I(e).on("dragstart.drag",zn,On);"onselectstart"in t?n.on("selectstart.drag",zn,On):(t.__noselect=t.style.MozUserSelect,t.style.MozUserSelect="none")}function Ii(e,t){var n=e.document.documentElement,r=I(e).on("dragstart.drag",null);t&&(r.on("click.drag",zn,On),setTimeout(function(){r.on("click.drag",null)},0)),"onselectstart"in n?r.on("selectstart.drag",null):(n.style.MozUserSelect=n.__noselect,delete n.__noselect)}function ic(e,{sourceEvent:t,subject:n,target:r,identifier:i,active:o,x:a,y:s,dx:c,dy:u,dispatch:d}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},subject:{value:n,enumerable:!0,configurable:!0},target:{value:r,enumerable:!0,configurable:!0},identifier:{value:i,enumerable:!0,configurable:!0},active:{value:o,enumerable:!0,configurable:!0},x:{value:a,enumerable:!0,configurable:!0},y:{value:s,enumerable:!0,configurable:!0},dx:{value:c,enumerable:!0,configurable:!0},dy:{value:u,enumerable:!0,configurable:!0},_:{value:d}})}ic.prototype.on=function(){var e=this._.on.apply(this._,arguments);return e===this._?this:e};function We(e,t,n){e.prototype=t.prototype=n,n.constructor=e}function ht(e,t){var n=Object.create(e.prototype);for(var r in t)n[r]=t[r];return n}function De(){}var He=.7,Xe=1/He,Ge="\\s*([+-]?\\d+)\\s*",ft="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*",ge="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*",oc=/^#([0-9a-f]{3,8})$/,ac=new RegExp(`^rgb\\(${Ge},${Ge},${Ge}\\)$`),sc=new RegExp(`^rgb\\(${ge},${ge},${ge}\\)$`),lc=new RegExp(`^rgba\\(${Ge},${Ge},${Ge},${ft}\\)$`),cc=new RegExp(`^rgba\\(${ge},${ge},${ge},${ft}\\)$`),uc=new RegExp(`^hsl\\(${ft},${ge},${ge}\\)$`),fc=new RegExp(`^hsla\\(${ft},${ge},${ge},${ft}\\)$`),$i={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074};We(De,Be,{copy(e){return Object.assign(new this.constructor,this,e)},displayable(){return this.rgb().displayable()},hex:Di,formatHex:Di,formatHex8:dc,formatHsl:hc,formatRgb:Ri,toString:Ri});function Di(){return this.rgb().formatHex()}function dc(){return this.rgb().formatHex8()}function hc(){return qi(this).formatHsl()}function Ri(){return this.rgb().formatRgb()}function Be(e){var t,n;return e=(e+"").trim().toLowerCase(),(t=oc.exec(e))?(n=t[1].length,t=parseInt(t[1],16),n===6?Pi(t):n===3?new ne(t>>8&15|t>>4&240,t>>4&15|t&240,(t&15)<<4|t&15,1):n===8?Vt(t>>24&255,t>>16&255,t>>8&255,(t&255)/255):n===4?Vt(t>>12&15|t>>8&240,t>>8&15|t>>4&240,t>>4&15|t&240,((t&15)<<4|t&15)/255):null):(t=ac.exec(e))?new ne(t[1],t[2],t[3],1):(t=sc.exec(e))?new ne(t[1]*255/100,t[2]*255/100,t[3]*255/100,1):(t=lc.exec(e))?Vt(t[1],t[2],t[3],t[4]):(t=cc.exec(e))?Vt(t[1]*255/100,t[2]*255/100,t[3]*255/100,t[4]):(t=uc.exec(e))?Oi(t[1],t[2]/100,t[3]/100,1):(t=fc.exec(e))?Oi(t[1],t[2]/100,t[3]/100,t[4]):$i.hasOwnProperty(e)?Pi($i[e]):e==="transparent"?new ne(NaN,NaN,NaN,0):null}function Pi(e){return new ne(e>>16&255,e>>8&255,e&255,1)}function Vt(e,t,n,r){return r<=0&&(e=t=n=NaN),new ne(e,t,n,r)}function Un(e){return e instanceof De||(e=Be(e)),e?(e=e.rgb(),new ne(e.r,e.g,e.b,e.opacity)):new ne}function pt(e,t,n,r){return arguments.length===1?Un(e):new ne(e,t,n,r??1)}function ne(e,t,n,r){this.r=+e,this.g=+t,this.b=+n,this.opacity=+r}We(ne,pt,ht(De,{brighter(e){return e=e==null?Xe:Math.pow(Xe,e),new ne(this.r*e,this.g*e,this.b*e,this.opacity)},darker(e){return e=e==null?He:Math.pow(He,e),new ne(this.r*e,this.g*e,this.b*e,this.opacity)},rgb(){return this},clamp(){return new ne(ze(this.r),ze(this.g),ze(this.b),Kt(this.opacity))},displayable(){return-.5<=this.r&&this.r<255.5&&-.5<=this.g&&this.g<255.5&&-.5<=this.b&&this.b<255.5&&0<=this.opacity&&this.opacity<=1},hex:Li,formatHex:Li,formatHex8:pc,formatRgb:Ni,toString:Ni}));function Li(){return`#${Oe(this.r)}${Oe(this.g)}${Oe(this.b)}`}function pc(){return`#${Oe(this.r)}${Oe(this.g)}${Oe(this.b)}${Oe((isNaN(this.opacity)?1:this.opacity)*255)}`}function Ni(){let e=Kt(this.opacity);return`${e===1?"rgb(":"rgba("}${ze(this.r)}, ${ze(this.g)}, ${ze(this.b)}${e===1?")":`, ${e})`}`}function Kt(e){return isNaN(e)?1:Math.max(0,Math.min(1,e))}function ze(e){return Math.max(0,Math.min(255,Math.round(e)||0))}function Oe(e){return e=ze(e),(e<16?"0":"")+e.toString(16)}function Oi(e,t,n,r){return r<=0?e=t=n=NaN:n<=0||n>=1?e=t=NaN:t<=0&&(e=NaN),new fe(e,t,n,r)}function qi(e){if(e instanceof fe)return new fe(e.h,e.s,e.l,e.opacity);if(e instanceof De||(e=Be(e)),!e)return new fe;if(e instanceof fe)return e;e=e.rgb();var t=e.r/255,n=e.g/255,r=e.b/255,i=Math.min(t,n,r),o=Math.max(t,n,r),a=NaN,s=o-i,c=(o+i)/2;return s?(t===o?a=(n-r)/s+(n<r)*6:n===o?a=(r-t)/s+2:a=(t-n)/s+4,s/=c<.5?o+i:2-o-i,a*=60):s=c>0&&c<1?0:a,new fe(a,s,c,e.opacity)}function Zt(e,t,n,r){return arguments.length===1?qi(e):new fe(e,t,n,r??1)}function fe(e,t,n,r){this.h=+e,this.s=+t,this.l=+n,this.opacity=+r}We(fe,Zt,ht(De,{brighter(e){return e=e==null?Xe:Math.pow(Xe,e),new fe(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?He:Math.pow(He,e),new fe(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=this.h%360+(this.h<0)*360,t=isNaN(e)||isNaN(this.s)?0:this.s,n=this.l,r=n+(n<.5?n:1-n)*t,i=2*n-r;return new ne(Fn(e>=240?e-240:e+120,i,r),Fn(e,i,r),Fn(e<120?e+240:e-120,i,r),this.opacity)},clamp(){return new fe(zi(this.h),Ut(this.s),Ut(this.l),Kt(this.opacity))},displayable(){return(0<=this.s&&this.s<=1||isNaN(this.s))&&0<=this.l&&this.l<=1&&0<=this.opacity&&this.opacity<=1},formatHsl(){let e=Kt(this.opacity);return`${e===1?"hsl(":"hsla("}${zi(this.h)}, ${Ut(this.s)*100}%, ${Ut(this.l)*100}%${e===1?")":`, ${e})`}`}}));function zi(e){return e=(e||0)%360,e<0?e+360:e}function Ut(e){return Math.max(0,Math.min(1,e||0))}function Fn(e,t,n){return(e<60?t+(n-t)*e/60:e<180?n:e<240?t+(n-t)*(240-e)/60:t)*255}var Vi=Math.PI/180,Ui=180/Math.PI,jt=18,Ki=.96422,ji=1,Zi=.82521,Gi=4/29,Ye=6/29,Yi=3*Ye*Ye,gc=Ye*Ye*Ye;function Xi(e){if(e instanceof me)return new me(e.l,e.a,e.b,e.opacity);if(e instanceof we)return Ji(e);e instanceof ne||(e=Un(e));var t=Vn(e.r),n=Vn(e.g),r=Vn(e.b),i=Hn((.2225045*t+.7168786*n+.0606169*r)/ji),o,a;return t===n&&n===r?o=a=i:(o=Hn((.4360747*t+.3850649*n+.1430804*r)/Ki),a=Hn((.0139322*t+.0971045*n+.7141733*r)/Zi)),new me(116*i-16,500*(o-i),200*(i-a),e.opacity)}function Wi(e,t,n,r){return arguments.length===1?Xi(e):new me(e,t,n,r??1)}function me(e,t,n,r){this.l=+e,this.a=+t,this.b=+n,this.opacity=+r}We(me,Wi,ht(De,{brighter(e){return new me(this.l+jt*(e??1),this.a,this.b,this.opacity)},darker(e){return new me(this.l-jt*(e??1),this.a,this.b,this.opacity)},rgb(){var e=(this.l+16)/116,t=isNaN(this.a)?e:e+this.a/500,n=isNaN(this.b)?e:e-this.b/200;return t=Ki*Bn(t),e=ji*Bn(e),n=Zi*Bn(n),new ne(qn(3.1338561*t-1.6168667*e-.4906146*n),qn(-.9787684*t+1.9161415*e+.033454*n),qn(.0719453*t-.2289914*e+1.4052427*n),this.opacity)}}));function Hn(e){return e>gc?Math.pow(e,1/3):e/Yi+Gi}function Bn(e){return e>Ye?e*e*e:Yi*(e-Gi)}function qn(e){return 255*(e<=.0031308?12.92*e:1.055*Math.pow(e,1/2.4)-.055)}function Vn(e){return(e/=255)<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function mc(e){if(e instanceof we)return new we(e.h,e.c,e.l,e.opacity);if(e instanceof me||(e=Xi(e)),e.a===0&&e.b===0)return new we(NaN,0<e.l&&e.l<100?0:NaN,e.l,e.opacity);var t=Math.atan2(e.b,e.a)*Ui;return new we(t<0?t+360:t,Math.sqrt(e.a*e.a+e.b*e.b),e.l,e.opacity)}function Gt(e,t,n,r){return arguments.length===1?mc(e):new we(e,t,n,r??1)}function we(e,t,n,r){this.h=+e,this.c=+t,this.l=+n,this.opacity=+r}function Ji(e){if(isNaN(e.h))return new me(e.l,0,0,e.opacity);var t=e.h*Vi;return new me(e.l,Math.cos(t)*e.c,Math.sin(t)*e.c,e.opacity)}We(we,Gt,ht(De,{brighter(e){return new we(this.h,this.c,this.l+jt*(e??1),this.opacity)},darker(e){return new we(this.h,this.c,this.l-jt*(e??1),this.opacity)},rgb(){return Ji(this).rgb()}}));var Qi=-.14861,Kn=1.78277,jn=-.29227,Yt=-.90649,dt=1.97294,Fi=dt*Yt,Hi=dt*Kn,Bi=Kn*jn-Yt*Qi;function _c(e){if(e instanceof Fe)return new Fe(e.h,e.s,e.l,e.opacity);e instanceof ne||(e=Un(e));var t=e.r/255,n=e.g/255,r=e.b/255,i=(Bi*r+Fi*t-Hi*n)/(Bi+Fi-Hi),o=r-i,a=(dt*(n-i)-jn*o)/Yt,s=Math.sqrt(a*a+o*o)/(dt*i*(1-i)),c=s?Math.atan2(a,o)*Ui-120:NaN;return new Fe(c<0?c+360:c,s,i,e.opacity)}function Xt(e,t,n,r){return arguments.length===1?_c(e):new Fe(e,t,n,r??1)}function Fe(e,t,n,r){this.h=+e,this.s=+t,this.l=+n,this.opacity=+r}We(Fe,Xt,ht(De,{brighter(e){return e=e==null?Xe:Math.pow(Xe,e),new Fe(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?He:Math.pow(He,e),new Fe(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=isNaN(this.h)?0:(this.h+120)*Vi,t=+this.l,n=isNaN(this.s)?0:this.s*t*(1-t),r=Math.cos(e),i=Math.sin(e);return new ne(255*(t+n*(Qi*r+Kn*i)),255*(t+n*(jn*r+Yt*i)),255*(t+n*(dt*r)),this.opacity)}}));function no(e,t,n,r,i){var o=e*e,a=o*e;return((1-3*e+3*o-a)*t+(4-6*o+3*a)*n+(1+3*e+3*o-3*a)*r+a*i)/6}function yc(e){var t=e.length-1;return function(n){var r=n<=0?n=0:n>=1?(n=1,t-1):Math.floor(n*t),i=e[r],o=e[r+1],a=r>0?e[r-1]:2*i-o,s=r<t-1?e[r+2]:2*o-i;return no((n-r/t)*t,a,i,o,s)}}function vc(e){var t=e.length;return function(n){var r=Math.floor(((n%=1)<0?++n:n)*t),i=e[(r+t-1)%t],o=e[r%t],a=e[(r+1)%t],s=e[(r+2)%t];return no((n-r/t)*t,i,o,a,s)}}var Xn=e=>()=>e;function ro(e,t){return function(n){return e+n*t}}function bc(e,t,n){return e=Math.pow(e,n),t=Math.pow(t,n)-e,n=1/n,function(r){return Math.pow(e+r*t,n)}}function Wn(e,t){var n=t-e;return n?ro(e,n>180||n<-180?n-360*Math.round(n/360):n):Xn(isNaN(e)?t:e)}function xc(e){return(e=+e)==1?se:function(t,n){return n-t?bc(t,n,e):Xn(isNaN(t)?n:t)}}function se(e,t){var n=t-e;return n?ro(e,n):Xn(isNaN(e)?t:e)}var Jn=(function e(t){var n=xc(t);function r(i,o){var a=n((i=pt(i)).r,(o=pt(o)).r),s=n(i.g,o.g),c=n(i.b,o.b),u=se(i.opacity,o.opacity);return function(d){return i.r=a(d),i.g=s(d),i.b=c(d),i.opacity=u(d),i+""}}return r.gamma=e,r})(1);function io(e){return function(t){var n=t.length,r=new Array(n),i=new Array(n),o=new Array(n),a,s;for(a=0;a<n;++a)s=pt(t[a]),r[a]=s.r||0,i[a]=s.g||0,o[a]=s.b||0;return r=e(r),i=e(i),o=e(o),s.opacity=1,function(c){return s.r=r(c),s.g=i(c),s.b=o(c),s+""}}}var Xh=io(yc),Wh=io(vc);function ke(e,t){return e=+e,t=+t,function(n){return e*(1-n)+t*n}}var Gn=/[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,Zn=new RegExp(Gn.source,"g");function wc(e){return function(){return e}}function kc(e){return function(t){return e(t)+""}}function oo(e,t){var n=Gn.lastIndex=Zn.lastIndex=0,r,i,o,a=-1,s=[],c=[];for(e=e+"",t=t+"";(r=Gn.exec(e))&&(i=Zn.exec(t));)(o=i.index)>n&&(o=t.slice(n,o),s[a]?s[a]+=o:s[++a]=o),(r=r[0])===(i=i[0])?s[a]?s[a]+=i:s[++a]=i:(s[++a]=null,c.push({i:a,x:ke(r,i)})),n=Zn.lastIndex;return n<t.length&&(o=t.slice(n),s[a]?s[a]+=o:s[++a]=o),s.length<2?c[0]?kc(c[0].x):wc(t):(t=c.length,function(u){for(var d=0,h;d<t;++d)s[(h=c[d]).i]=h.x(u);return s.join("")})}var eo=180/Math.PI,Yn={translateX:0,translateY:0,rotate:0,skewX:0,scaleX:1,scaleY:1};function ao(e,t,n,r,i,o){var a,s,c;return(a=Math.sqrt(e*e+t*t))&&(e/=a,t/=a),(c=e*n+t*r)&&(n-=e*c,r-=t*c),(s=Math.sqrt(n*n+r*r))&&(n/=s,r/=s,c/=s),e*r<t*n&&(e=-e,t=-t,c=-c,a=-a),{translateX:i,translateY:o,rotate:Math.atan2(t,e)*eo,skewX:Math.atan(c)*eo,scaleX:a,scaleY:s}}var Wt;function Cc(e){let t=new(typeof DOMMatrix=="function"?DOMMatrix:WebKitCSSMatrix)(e+"");return t.isIdentity?Yn:ao(t.a,t.b,t.c,t.d,t.e,t.f)}function Sc(e){return e==null||(Wt||(Wt=document.createElementNS("http://www.w3.org/2000/svg","g")),Wt.setAttribute("transform",e),!(e=Wt.transform.baseVal.consolidate()))?Yn:(e=e.matrix,ao(e.a,e.b,e.c,e.d,e.e,e.f))}function so(e,t,n,r){function i(u){return u.length?u.pop()+" ":""}function o(u,d,h,f,l,p){if(u!==h||d!==f){var g=l.push("translate(",null,t,null,n);p.push({i:g-4,x:ke(u,h)},{i:g-2,x:ke(d,f)})}else(h||f)&&l.push("translate("+h+t+f+n)}function a(u,d,h,f){u!==d?(u-d>180?d+=360:d-u>180&&(u+=360),f.push({i:h.push(i(h)+"rotate(",null,r)-2,x:ke(u,d)})):d&&h.push(i(h)+"rotate("+d+r)}function s(u,d,h,f){u!==d?f.push({i:h.push(i(h)+"skewX(",null,r)-2,x:ke(u,d)}):d&&h.push(i(h)+"skewX("+d+r)}function c(u,d,h,f,l,p){if(u!==h||d!==f){var g=l.push(i(l)+"scale(",null,",",null,")");p.push({i:g-4,x:ke(u,h)},{i:g-2,x:ke(d,f)})}else(h!==1||f!==1)&&l.push(i(l)+"scale("+h+","+f+")")}return function(u,d){var h=[],f=[];return u=e(u),d=e(d),o(u.translateX,u.translateY,d.translateX,d.translateY,h,f),a(u.rotate,d.rotate,h,f),s(u.skewX,d.skewX,h,f),c(u.scaleX,u.scaleY,d.scaleX,d.scaleY,h,f),u=d=null,function(l){for(var p=-1,g=f.length,m;++p<g;)h[(m=f[p]).i]=m.x(l);return h.join("")}}}var lo=so(Cc,"px, ","px)","deg)"),co=so(Sc,", ",")",")"),Ec=1e-12;function to(e){return((e=Math.exp(e))+1/e)/2}function Mc(e){return((e=Math.exp(e))-1/e)/2}function Ac(e){return((e=Math.exp(2*e))-1)/(e+1)}var uo=(function e(t,n,r){function i(o,a){var s=o[0],c=o[1],u=o[2],d=a[0],h=a[1],f=a[2],l=d-s,p=h-c,g=l*l+p*p,m,y;if(g<Ec)y=Math.log(f/u)/t,m=function(E){return[s+E*l,c+E*p,u*Math.exp(t*E*y)]};else{var v=Math.sqrt(g),_=(f*f-u*u+r*g)/(2*u*n*v),w=(f*f-u*u-r*g)/(2*f*n*v),z=Math.log(Math.sqrt(_*_+1)-_),$=Math.log(Math.sqrt(w*w+1)-w);y=($-z)/t,m=function(E){var b=E*y,k=to(z),M=u/(n*v)*(k*Ac(t*b+z)-Mc(z));return[s+M*l,c+M*p,u*k/to(t*b+z)]}}return m.duration=Math.abs(y)*1e3*t/Math.SQRT2,m}return i.rho=function(o){var a=Math.max(.001,+o),s=a*a,c=s*s;return e(a,s,c)},i})(Math.SQRT2,2,4);function fo(e){return function(t,n){var r=e((t=Zt(t)).h,(n=Zt(n)).h),i=se(t.s,n.s),o=se(t.l,n.l),a=se(t.opacity,n.opacity);return function(s){return t.h=r(s),t.s=i(s),t.l=o(s),t.opacity=a(s),t+""}}}var Jh=fo(Wn),Qh=fo(se);function ho(e){return function(t,n){var r=e((t=Gt(t)).h,(n=Gt(n)).h),i=se(t.c,n.c),o=se(t.l,n.l),a=se(t.opacity,n.opacity);return function(s){return t.h=r(s),t.c=i(s),t.l=o(s),t.opacity=a(s),t+""}}}var ep=ho(Wn),tp=ho(se);function po(e){return(function t(n){n=+n;function r(i,o){var a=e((i=Xt(i)).h,(o=Xt(o)).h),s=se(i.s,o.s),c=se(i.l,o.l),u=se(i.opacity,o.opacity);return function(d){return i.h=a(d),i.s=s(d),i.l=c(Math.pow(d,n)),i.opacity=u(d),i+""}}return r.gamma=t,r})(1)}var np=po(Wn),rp=po(se);var Je=0,mt=0,gt=0,mo=1e3,Jt,_t,Qt=0,qe=0,tn=0,yt=typeof performance=="object"&&performance.now?performance:Date,_o=typeof window=="object"&&window.requestAnimationFrame?window.requestAnimationFrame.bind(window):function(e){setTimeout(e,17)};function nn(){return qe||(_o(Tc),qe=yt.now()+tn)}function Tc(){qe=0}function en(){this._call=this._time=this._next=null}en.prototype=er.prototype={constructor:en,restart:function(e,t,n){if(typeof e!="function")throw new TypeError("callback is not a function");n=(n==null?nn():+n)+(t==null?0:+t),!this._next&&_t!==this&&(_t?_t._next=this:Jt=this,_t=this),this._call=e,this._time=n,Qn()},stop:function(){this._call&&(this._call=null,this._time=1/0,Qn())}};function er(e,t,n){var r=new en;return r.restart(e,t,n),r}function Ic(){nn(),++Je;for(var e=Jt,t;e;)(t=qe-e._time)>=0&&e._call.call(void 0,t),e=e._next;--Je}function go(){qe=(Qt=yt.now())+tn,Je=mt=0;try{Ic()}finally{Je=0,Dc(),qe=0}}function $c(){var e=yt.now(),t=e-Qt;t>mo&&(tn-=t,Qt=e)}function Dc(){for(var e,t=Jt,n,r=1/0;t;)t._call?(r>t._time&&(r=t._time),e=t,t=t._next):(n=t._next,t._next=null,t=e?e._next=n:Jt=n);_t=e,Qn(r)}function Qn(e){if(!Je){mt&&(mt=clearTimeout(mt));var t=e-qe;t>24?(e<1/0&&(mt=setTimeout(go,Math.ceil(e-yt.now()-tn)+1)),gt&&(gt=clearInterval(gt))):(gt||(Qt=yt.now(),gt=setInterval($c,mo)),Je=1,_o(go))}}function tr(e,t,n){var r=new en;return t=t==null?0:+t,r.restart(i=>{r.stop(),e(i+t)},t,n),r}function vo(e){return((e*=2)<=1?e*e*e:(e-=2)*e*e+2)/2}var nr=3,ap=(function e(t){t=+t;function n(r){return Math.pow(r,t)}return n.exponent=e,n})(nr),sp=(function e(t){t=+t;function n(r){return 1-Math.pow(1-r,t)}return n.exponent=e,n})(nr),lp=(function e(t){t=+t;function n(r){return((r*=2)<=1?Math.pow(r,t):2-Math.pow(2-r,t))/2}return n.exponent=e,n})(nr),Rc=Math.PI,cp=Rc/2;function rn(e){return(Math.pow(2,-10*e)-.0009765625)*1.0009775171065494}var yo=4/11,up=6/11,fp=8/11,dp=3/4,hp=9/11,pp=10/11,gp=15/16,mp=21/22,_p=63/64,yp=1/yo/yo;var rr=1.70158,vp=(function e(t){t=+t;function n(r){return(r=+r)*r*(t*(r-1)+r)}return n.overshoot=e,n})(rr),bp=(function e(t){t=+t;function n(r){return--r*r*((r+1)*t+r)+1}return n.overshoot=e,n})(rr),xp=(function e(t){t=+t;function n(r){return((r*=2)<1?r*r*((t+1)*r-t):(r-=2)*r*((t+1)*r+t)+2)/2}return n.overshoot=e,n})(rr),Qe=2*Math.PI,ir=1,or=.3,wp=(function e(t,n){var r=Math.asin(1/(t=Math.max(1,t)))*(n/=Qe);function i(o){return t*rn(- --o)*Math.sin((r-o)/n)}return i.amplitude=function(o){return e(o,n*Qe)},i.period=function(o){return e(t,o)},i})(ir,or),kp=(function e(t,n){var r=Math.asin(1/(t=Math.max(1,t)))*(n/=Qe);function i(o){return 1-t*rn(o=+o)*Math.sin((o+r)/n)}return i.amplitude=function(o){return e(o,n*Qe)},i.period=function(o){return e(t,o)},i})(ir,or),Cp=(function e(t,n){var r=Math.asin(1/(t=Math.max(1,t)))*(n/=Qe);function i(o){return((o=o*2-1)<0?t*rn(-o)*Math.sin((r-o)/n):2-t*rn(o)*Math.sin((r+o)/n))/2}return i.amplitude=function(o){return e(o,n*Qe)},i.period=function(o){return e(t,o)},i})(ir,or);var Pc=ct("start","end","cancel","interrupt"),Lc=[],wo=0,bo=1,ar=2,on=3,xo=4,sr=5,an=6;function sn(e,t,n,r,i,o){var a=e.__transition;if(!a)e.__transition={};else if(n in a)return;Nc(e,n,{name:t,index:r,group:i,on:Pc,tween:Lc,time:o.time,delay:o.delay,duration:o.duration,ease:o.ease,timer:null,state:wo})}function lr(e,t){var n=de(e,t);if(n.state>wo)throw new Error("too late; already scheduled");return n}function _e(e,t){var n=de(e,t);if(n.state>on)throw new Error("too late; already running");return n}function de(e,t){var n=e.__transition;if(!n||!(n=n[t]))throw new Error("transition not found");return n}function Nc(e,t,n){var r=e.__transition,i;r[t]=n,n.timer=er(o,0,n.time);function o(u){n.state=bo,n.timer.restart(a,n.delay,n.time),n.delay<=u&&a(u-n.delay)}function a(u){var d,h,f,l;if(n.state!==bo)return c();for(d in r)if(l=r[d],l.name===n.name){if(l.state===on)return tr(a);l.state===xo?(l.state=an,l.timer.stop(),l.on.call("interrupt",e,e.__data__,l.index,l.group),delete r[d]):+d<t&&(l.state=an,l.timer.stop(),l.on.call("cancel",e,e.__data__,l.index,l.group),delete r[d])}if(tr(function(){n.state===on&&(n.state=xo,n.timer.restart(s,n.delay,n.time),s(u))}),n.state=ar,n.on.call("start",e,e.__data__,n.index,n.group),n.state===ar){for(n.state=on,i=new Array(f=n.tween.length),d=0,h=-1;d<f;++d)(l=n.tween[d].value.call(e,e.__data__,n.index,n.group))&&(i[++h]=l);i.length=h+1}}function s(u){for(var d=u<n.duration?n.ease.call(null,u/n.duration):(n.timer.restart(c),n.state=sr,1),h=-1,f=i.length;++h<f;)i[h].call(e,d);n.state===sr&&(n.on.call("end",e,e.__data__,n.index,n.group),c())}function c(){n.state=an,n.timer.stop(),delete r[t];for(var u in r)return;delete e.__transition}}function vt(e,t){var n=e.__transition,r,i,o=!0,a;if(n){t=t==null?null:t+"";for(a in n){if((r=n[a]).name!==t){o=!1;continue}i=r.state>ar&&r.state<sr,r.state=an,r.timer.stop(),r.on.call(i?"interrupt":"cancel",e,e.__data__,r.index,r.group),delete n[a]}o&&delete e.__transition}}function Oc(e){return this.each(function(){vt(this,e)})}function zc(e,t){var n,r;return function(){var i=_e(this,e),o=i.tween;if(o!==n){r=n=o;for(var a=0,s=r.length;a<s;++a)if(r[a].name===t){r=r.slice(),r.splice(a,1);break}}i.tween=r}}function Fc(e,t,n){var r,i;if(typeof n!="function")throw new Error;return function(){var o=_e(this,e),a=o.tween;if(a!==r){i=(r=a).slice();for(var s={name:t,value:n},c=0,u=i.length;c<u;++c)if(i[c].name===t){i[c]=s;break}c===u&&i.push(s)}o.tween=i}}function Hc(e,t){var n=this._id;if(e+="",arguments.length<2){for(var r=de(this.node(),n).tween,i=0,o=r.length,a;i<o;++i)if((a=r[i]).name===e)return a.value;return null}return this.each((t==null?zc:Fc)(n,e,t))}function cr(e,t,n){var r=e._id;return e.each(function(){var i=_e(this,r);(i.value||(i.value={}))[t]=n.apply(this,arguments)}),function(i){return de(i,r).value[t]}}function ko(e,t){var n;return(typeof t=="number"?ke:t instanceof Be?Jn:(n=Be(t))?(t=n,Jn):oo)(e,t)}function Bc(e){return function(){this.removeAttribute(e)}}function qc(e){return function(){this.removeAttributeNS(e.space,e.local)}}function Vc(e,t,n){var r,i=n+"",o;return function(){var a=this.getAttribute(e);return a===i?null:a===r?o:o=t(r=a,n)}}function Uc(e,t,n){var r,i=n+"",o;return function(){var a=this.getAttributeNS(e.space,e.local);return a===i?null:a===r?o:o=t(r=a,n)}}function Kc(e,t,n){var r,i,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttribute(e):(a=this.getAttribute(e),c=s+"",a===c?null:a===r&&c===i?o:(i=c,o=t(r=a,s)))}}function jc(e,t,n){var r,i,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttributeNS(e.space,e.local):(a=this.getAttributeNS(e.space,e.local),c=s+"",a===c?null:a===r&&c===i?o:(i=c,o=t(r=a,s)))}}function Zc(e,t){var n=ut(e),r=n==="transform"?co:ko;return this.attrTween(e,typeof t=="function"?(n.local?jc:Kc)(n,r,cr(this,"attr."+e,t)):t==null?(n.local?qc:Bc)(n):(n.local?Uc:Vc)(n,r,t))}function Gc(e,t){return function(n){this.setAttribute(e,t.call(this,n))}}function Yc(e,t){return function(n){this.setAttributeNS(e.space,e.local,t.call(this,n))}}function Xc(e,t){var n,r;function i(){var o=t.apply(this,arguments);return o!==r&&(n=(r=o)&&Yc(e,o)),n}return i._value=t,i}function Wc(e,t){var n,r;function i(){var o=t.apply(this,arguments);return o!==r&&(n=(r=o)&&Gc(e,o)),n}return i._value=t,i}function Jc(e,t){var n="attr."+e;if(arguments.length<2)return(n=this.tween(n))&&n._value;if(t==null)return this.tween(n,null);if(typeof t!="function")throw new Error;var r=ut(e);return this.tween(n,(r.local?Xc:Wc)(r,t))}function Qc(e,t){return function(){lr(this,e).delay=+t.apply(this,arguments)}}function eu(e,t){return t=+t,function(){lr(this,e).delay=t}}function tu(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?Qc:eu)(t,e)):de(this.node(),t).delay}function nu(e,t){return function(){_e(this,e).duration=+t.apply(this,arguments)}}function ru(e,t){return t=+t,function(){_e(this,e).duration=t}}function iu(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?nu:ru)(t,e)):de(this.node(),t).duration}function ou(e,t){if(typeof t!="function")throw new Error;return function(){_e(this,e).ease=t}}function au(e){var t=this._id;return arguments.length?this.each(ou(t,e)):de(this.node(),t).ease}function su(e,t){return function(){var n=t.apply(this,arguments);if(typeof n!="function")throw new Error;_e(this,e).ease=n}}function lu(e){if(typeof e!="function")throw new Error;return this.each(su(this._id,e))}function cu(e){typeof e!="function"&&(e=Ln(e));for(var t=this._groups,n=t.length,r=new Array(n),i=0;i<n;++i)for(var o=t[i],a=o.length,s=r[i]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new Se(r,this._parents,this._name,this._id)}function uu(e){if(e._id!==this._id)throw new Error;for(var t=this._groups,n=e._groups,r=t.length,i=n.length,o=Math.min(r,i),a=new Array(r),s=0;s<o;++s)for(var c=t[s],u=n[s],d=c.length,h=a[s]=new Array(d),f,l=0;l<d;++l)(f=c[l]||u[l])&&(h[l]=f);for(;s<r;++s)a[s]=t[s];return new Se(a,this._parents,this._name,this._id)}function fu(e){return(e+"").trim().split(/^|\s+/).every(function(t){var n=t.indexOf(".");return n>=0&&(t=t.slice(0,n)),!t||t==="start"})}function du(e,t,n){var r,i,o=fu(t)?lr:_e;return function(){var a=o(this,e),s=a.on;s!==r&&(i=(r=s).copy()).on(t,n),a.on=i}}function hu(e,t){var n=this._id;return arguments.length<2?de(this.node(),n).on.on(e):this.each(du(n,e,t))}function pu(e){return function(){var t=this.parentNode;for(var n in this.__transition)if(+n!==e)return;t&&t.removeChild(this)}}function gu(){return this.on("end.remove",pu(this._id))}function mu(e){var t=this._name,n=this._id;typeof e!="function"&&(e=qt(e));for(var r=this._groups,i=r.length,o=new Array(i),a=0;a<i;++a)for(var s=r[a],c=s.length,u=o[a]=new Array(c),d,h,f=0;f<c;++f)(d=s[f])&&(h=e.call(d,d.__data__,f,s))&&("__data__"in d&&(h.__data__=d.__data__),u[f]=h,sn(u[f],t,n,f,u,de(d,n)));return new Se(o,this._parents,t,n)}function _u(e){var t=this._name,n=this._id;typeof e!="function"&&(e=Pn(e));for(var r=this._groups,i=r.length,o=[],a=[],s=0;s<i;++s)for(var c=r[s],u=c.length,d,h=0;h<u;++h)if(d=c[h]){for(var f=e.call(d,d.__data__,h,c),l,p=de(d,n),g=0,m=f.length;g<m;++g)(l=f[g])&&sn(l,t,n,g,f,p);o.push(f),a.push(d)}return new Se(o,a,t,n)}var yu=Ne.prototype.constructor;function vu(){return new yu(this._groups,this._parents)}function bu(e,t){var n,r,i;return function(){var o=Le(this,e),a=(this.style.removeProperty(e),Le(this,e));return o===a?null:o===n&&a===r?i:i=t(n=o,r=a)}}function Co(e){return function(){this.style.removeProperty(e)}}function xu(e,t,n){var r,i=n+"",o;return function(){var a=Le(this,e);return a===i?null:a===r?o:o=t(r=a,n)}}function wu(e,t,n){var r,i,o;return function(){var a=Le(this,e),s=n(this),c=s+"";return s==null&&(c=s=(this.style.removeProperty(e),Le(this,e))),a===c?null:a===r&&c===i?o:(i=c,o=t(r=a,s))}}function ku(e,t){var n,r,i,o="style."+t,a="end."+o,s;return function(){var c=_e(this,e),u=c.on,d=c.value[o]==null?s||(s=Co(t)):void 0;(u!==n||i!==d)&&(r=(n=u).copy()).on(a,i=d),c.on=r}}function Cu(e,t,n){var r=(e+="")=="transform"?lo:ko;return t==null?this.styleTween(e,bu(e,r)).on("end.style."+e,Co(e)):typeof t=="function"?this.styleTween(e,wu(e,r,cr(this,"style."+e,t))).each(ku(this._id,e)):this.styleTween(e,xu(e,r,t),n).on("end.style."+e,null)}function Su(e,t,n){return function(r){this.style.setProperty(e,t.call(this,r),n)}}function Eu(e,t,n){var r,i;function o(){var a=t.apply(this,arguments);return a!==i&&(r=(i=a)&&Su(e,a,n)),r}return o._value=t,o}function Mu(e,t,n){var r="style."+(e+="");if(arguments.length<2)return(r=this.tween(r))&&r._value;if(t==null)return this.tween(r,null);if(typeof t!="function")throw new Error;return this.tween(r,Eu(e,t,n??""))}function Au(e){return function(){this.textContent=e}}function Tu(e){return function(){var t=e(this);this.textContent=t??""}}function Iu(e){return this.tween("text",typeof e=="function"?Tu(cr(this,"text",e)):Au(e==null?"":e+""))}function $u(e){return function(t){this.textContent=e.call(this,t)}}function Du(e){var t,n;function r(){var i=e.apply(this,arguments);return i!==n&&(t=(n=i)&&$u(i)),t}return r._value=e,r}function Ru(e){var t="text";if(arguments.length<1)return(t=this.tween(t))&&t._value;if(e==null)return this.tween(t,null);if(typeof e!="function")throw new Error;return this.tween(t,Du(e))}function Pu(){for(var e=this._name,t=this._id,n=So(),r=this._groups,i=r.length,o=0;o<i;++o)for(var a=r[o],s=a.length,c,u=0;u<s;++u)if(c=a[u]){var d=de(c,t);sn(c,e,n,u,a,{time:d.time+d.delay+d.duration,delay:0,duration:d.duration,ease:d.ease})}return new Se(r,this._parents,e,n)}function Lu(){var e,t,n=this,r=n._id,i=n.size();return new Promise(function(o,a){var s={value:a},c={value:function(){--i===0&&o()}};n.each(function(){var u=_e(this,r),d=u.on;d!==e&&(t=(e=d).copy(),t._.cancel.push(s),t._.interrupt.push(s),t._.end.push(c)),u.on=t}),i===0&&o()})}var Nu=0;function Se(e,t,n,r){this._groups=e,this._parents=t,this._name=n,this._id=r}function Ou(e){return Ne().transition(e)}function So(){return++Nu}var Ce=Ne.prototype;Se.prototype=Ou.prototype={constructor:Se,select:mu,selectAll:_u,selectChild:Ce.selectChild,selectChildren:Ce.selectChildren,filter:cu,merge:uu,selection:vu,transition:Pu,call:Ce.call,nodes:Ce.nodes,node:Ce.node,size:Ce.size,empty:Ce.empty,each:Ce.each,on:hu,attr:Zc,attrTween:Jc,style:Cu,styleTween:Mu,text:Iu,textTween:Ru,remove:gu,tween:Hc,delay:tu,duration:iu,ease:au,easeVarying:lu,end:Lu,[Symbol.iterator]:Ce[Symbol.iterator]};var zu={time:null,delay:0,duration:250,ease:vo};function Fu(e,t){for(var n;!(n=e.__transition)||!(n=n[t]);)if(!(e=e.parentNode))throw new Error(`transition ${t} not found`);return n}function Hu(e){var t,n;e instanceof Se?(t=e._id,e=e._name):(t=So(),(n=zu).time=nn(),e=e==null?null:e+"");for(var r=this._groups,i=r.length,o=0;o<i;++o)for(var a=r[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&sn(c,e,t,u,a,n||Fu(c,t));return new Se(r,this._parents,e,t)}Ne.prototype.interrupt=Oc;Ne.prototype.transition=Hu;var bt=Math.PI,ur=2*bt,Ve=1e-6,Bu=ur-Ve;function Eo(e){this._+=e[0];for(let t=1,n=e.length;t<n;++t)this._+=arguments[t]+e[t]}function qu(e){let t=Math.floor(e);if(!(t>=0))throw new Error(`invalid digits: ${e}`);if(t>15)return Eo;let n=10**t;return function(r){this._+=r[0];for(let i=1,o=r.length;i<o;++i)this._+=Math.round(arguments[i]*n)/n+r[i]}}function Mo(e,t,n,r){return e===n&&t===r}function Vu(e){let t=Math.floor(e);if(!(t<=15))return Mo;let n=10**t,r=function(i){return Math.round(i*n)};return function(i,o,a,s){return r(i)===r(a)&&r(o)===r(s)}}var et=class{constructor(t){this._x0=this._y0=this._x1=this._y1=null,this._="",this._append=t==null?Eo:qu(t),this._equal=t==null?Mo:Vu(t)}moveTo(t,n){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}`}closePath(){this._x1!==null&&(this._x1=this._x0,this._y1=this._y0,this._append`Z`)}lineTo(t,n){this._append`L${this._x1=+t},${this._y1=+n}`}quadraticCurveTo(t,n,r,i){this._append`Q${+t},${+n},${this._x1=+r},${this._y1=+i}`}bezierCurveTo(t,n,r,i,o,a){this._append`C${+t},${+n},${+r},${+i},${this._x1=+o},${this._y1=+a}`}arcTo(t,n,r,i,o){if(t=+t,n=+n,r=+r,i=+i,o=+o,o<0)throw new Error(`negative radius: ${o}`);let a=this._x1,s=this._y1,c=r-t,u=i-n,d=a-t,h=s-n,f=d*d+h*h;if(this._x1===null)this._append`M${this._x1=t},${this._y1=n}`;else if(f>Ve)if(!(Math.abs(h*c-u*d)>Ve)||!o)this._append`L${this._x1=t},${this._y1=n}`;else{let l=r-a,p=i-s,g=c*c+u*u,m=l*l+p*p,y=Math.sqrt(g),v=Math.sqrt(f),_=o*Math.tan((bt-Math.acos((g+f-m)/(2*y*v)))/2),w=_/v,z=_/y;Math.abs(w-1)>Ve&&this._append`L${t+w*d},${n+w*h}`,this._append`A${o},${o},0,0,${+(h*l>d*p)},${this._x1=t+z*c},${this._y1=n+z*u}`}}arc(t,n,r,i,o,a){if(t=+t,n=+n,r=+r,a=!!a,r<0)throw new Error(`negative radius: ${r}`);let s=r*Math.cos(i),c=r*Math.sin(i),u=t+s,d=n+c,h=1^a,f=a?i-o:o-i;if(this._x1===null?this._append`M${u},${d}`:(Math.abs(this._x1-u)>Ve||Math.abs(this._y1-d)>Ve)&&this._append`L${u},${d}`,!!r){if(f<0&&(f=f%ur+ur),f>Bu)this._append`A${r},${r},0,1,${h},${t-s},${n-c}A${r},${r},0,1,${h},${this._x1=u},${this._y1=d}`;else if(f>Ve){let l=t+r*Math.cos(o),p=n+r*Math.sin(o);if(f>=bt&&this._equal(u,d,l,p)){f/=2;let g=i+f;this._append`A${r},${r},0,${+(f>=bt)},${h},${t+r*Math.cos(g)},${n+r*Math.sin(g)}`}this._append`A${r},${r},0,${+(f>=bt)},${h},${this._x1=l},${this._y1=p}`}}}rect(t,n,r,i){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}h${r=+r}v${+i}h${-r}Z`}toString(){return this._}};function Uu(){return new et}Uu.prototype=et.prototype;function Ku(e){var t=0,n=e.children,r=n&&n.length;if(!r)t=1;else for(;--r>=0;)t+=n[r].value;e.value=t}function ju(){return this.eachAfter(Ku)}function Zu(e,t){let n=-1;for(let r of this)e.call(t,r,++n,this);return this}function Gu(e,t){for(var n=this,r=[n],i,o,a=-1;n=r.pop();)if(e.call(t,n,++a,this),i=n.children)for(o=i.length-1;o>=0;--o)r.push(i[o]);return this}function Yu(e,t){for(var n=this,r=[n],i=[],o,a,s,c=-1;n=r.pop();)if(i.push(n),o=n.children)for(a=0,s=o.length;a<s;++a)r.push(o[a]);for(;n=i.pop();)e.call(t,n,++c,this);return this}function Xu(e,t){let n=-1;for(let r of this)if(e.call(t,r,++n,this))return r}function Wu(e){return this.eachAfter(function(t){for(var n=+e(t.data)||0,r=t.children,i=r&&r.length;--i>=0;)n+=r[i].value;t.value=n})}function Ju(e){return this.eachBefore(function(t){t.children&&t.children.sort(e)})}function Qu(e){for(var t=this,n=ef(t,e),r=[t];t!==n;)t=t.parent,r.push(t);for(var i=r.length;e!==n;)r.splice(i,0,e),e=e.parent;return r}function ef(e,t){if(e===t)return e;var n=e.ancestors(),r=t.ancestors(),i=null;for(e=n.pop(),t=r.pop();e===t;)i=e,e=n.pop(),t=r.pop();return i}function tf(){for(var e=this,t=[e];e=e.parent;)t.push(e);return t}function nf(){return Array.from(this)}function rf(){var e=[];return this.eachBefore(function(t){t.children||e.push(t)}),e}function of(){var e=this,t=[];return e.each(function(n){n!==e&&t.push({source:n.parent,target:n})}),t}function*af(){var e=this,t,n=[e],r,i,o;do for(t=n.reverse(),n=[];e=t.pop();)if(yield e,r=e.children)for(i=0,o=r.length;i<o;++i)n.push(r[i]);while(n.length)}function Ue(e,t){e instanceof Map?(e=[void 0,e],t===void 0&&(t=cf)):t===void 0&&(t=lf);for(var n=new xt(e),r,i=[n],o,a,s,c;r=i.pop();)if((a=t(r.data))&&(c=(a=Array.from(a)).length))for(r.children=a,s=c-1;s>=0;--s)i.push(o=a[s]=new xt(a[s])),o.parent=r,o.depth=r.depth+1;return n.eachBefore(ff)}function sf(){return Ue(this).eachBefore(uf)}function lf(e){return e.children}function cf(e){return Array.isArray(e)?e[1]:null}function uf(e){e.data.value!==void 0&&(e.value=e.data.value),e.data=e.data.data}function ff(e){var t=0;do e.height=t;while((e=e.parent)&&e.height<++t)}function xt(e){this.data=e,this.depth=this.height=0,this.parent=null}xt.prototype=Ue.prototype={constructor:xt,count:ju,each:Zu,eachAfter:Yu,eachBefore:Gu,find:Xu,sum:Wu,sort:Ju,path:Qu,ancestors:tf,descendants:nf,leaves:rf,links:of,copy:sf,[Symbol.iterator]:af};function Ao(e,t,n,r,i){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(r-t)/e.value;++s<c;)a=o[s],a.y0=n,a.y1=i,a.x0=t,a.x1=t+=a.value*u}function df(e,t){return e.parent===t.parent?1:2}function fr(e){var t=e.children;return t?t[0]:e.t}function dr(e){var t=e.children;return t?t[t.length-1]:e.t}function hf(e,t,n){var r=n/(t.i-e.i);t.c-=r,t.s+=n,e.c+=r,t.z+=n,t.m+=n}function pf(e){for(var t=0,n=0,r=e.children,i=r.length,o;--i>=0;)o=r[i],o.z+=t,o.m+=t,t+=o.s+(n+=o.c)}function gf(e,t,n){return e.a.parent===t.parent?e.a:n}function ln(e,t){this._=e,this.parent=null,this.children=null,this.A=null,this.a=this,this.z=0,this.m=0,this.c=0,this.s=0,this.t=null,this.i=t}ln.prototype=Object.create(xt.prototype);function mf(e){for(var t=new ln(e,0),n,r=[t],i,o,a,s;n=r.pop();)if(o=n._.children)for(n.children=new Array(s=o.length),a=s-1;a>=0;--a)r.push(i=n.children[a]=new ln(o[a],a)),i.parent=n;return(t.parent=new ln(null,0)).children=[t],t}function To(){var e=df,t=1,n=1,r=null;function i(u){var d=mf(u);if(d.eachAfter(o),d.parent.m=-d.z,d.eachBefore(a),r)u.eachBefore(c);else{var h=u,f=u,l=u;u.eachBefore(function(v){v.x<h.x&&(h=v),v.x>f.x&&(f=v),v.depth>l.depth&&(l=v)});var p=h===f?1:e(h,f)/2,g=p-h.x,m=t/(f.x+p+g),y=n/(l.depth||1);u.eachBefore(function(v){v.x=(v.x+g)*m,v.y=v.depth*y})}return u}function o(u){var d=u.children,h=u.parent.children,f=u.i?h[u.i-1]:null;if(d){pf(u);var l=(d[0].z+d[d.length-1].z)/2;f?(u.z=f.z+e(u._,f._),u.m=u.z-l):u.z=l}else f&&(u.z=f.z+e(u._,f._));u.parent.A=s(u,f,u.parent.A||h[0])}function a(u){u._.x=u.z+u.parent.m,u.m+=u.parent.m}function s(u,d,h){if(d){for(var f=u,l=u,p=d,g=f.parent.children[0],m=f.m,y=l.m,v=p.m,_=g.m,w;p=dr(p),f=fr(f),p&&f;)g=fr(g),l=dr(l),l.a=u,w=p.z+v-f.z-m+e(p._,f._),w>0&&(hf(gf(p,u,h),u,w),m+=w,y+=w),v+=p.m,m+=f.m,_+=g.m,y+=l.m;p&&!dr(l)&&(l.t=p,l.m+=v-y),f&&!fr(g)&&(g.t=f,g.m+=m-_,h=u)}return h}function c(u){u.x*=t,u.y=u.depth*n}return i.separation=function(u){return arguments.length?(e=u,i):e},i.size=function(u){return arguments.length?(r=!1,t=+u[0],n=+u[1],i):r?null:[t,n]},i.nodeSize=function(u){return arguments.length?(r=!0,t=+u[0],n=+u[1],i):r?[t,n]:null},i}function Io(e,t,n,r,i){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(i-n)/e.value;++s<c;)a=o[s],a.x0=t,a.x1=r,a.y0=n,a.y1=n+=a.value*u}var $o=(1+Math.sqrt(5))/2;function Do(e,t,n,r,i,o){for(var a=[],s=t.children,c,u,d=0,h=0,f=s.length,l,p,g=t.value,m,y,v,_,w,z,$;d<f;){l=i-n,p=o-r;do m=s[h++].value;while(!m&&h<f);for(y=v=m,z=Math.max(p/l,l/p)/(g*e),$=m*m*z,w=Math.max(v/$,$/y);h<f;++h){if(m+=u=s[h].value,u<y&&(y=u),u>v&&(v=u),$=m*m*z,_=Math.max(v/$,$/y),_>w){m-=u;break}w=_}a.push(c={value:m,dice:l<p,children:s.slice(d,h)}),c.dice?Ao(c,n,r,i,g?r+=p*m/g:o):Io(c,n,r,g?n+=l*m/g:i,o),g-=m,d=h}return a}var Pp=(function e(t){function n(r,i,o,a,s){Do(t,r,i,o,a,s)}return n.ratio=function(r){return e((r=+r)>1?r:1)},n})($o);var Lp=(function e(t){function n(r,i,o,a,s){if((c=r._squarify)&&c.ratio===t)for(var c,u,d,h,f=-1,l,p=c.length,g=r.value;++f<p;){for(u=c[f],d=u.children,h=u.value=0,l=d.length;h<l;++h)u.value+=d[h].value;u.dice?Ao(u,i,o,a,g?o+=(s-o)*u.value/g:s):Io(u,i,o,g?i+=(a-i)*u.value/g:a,s),g-=u.value}else r._squarify=c=Do(t,r,i,o,a,s),c.ratio=t}return n.ratio=function(r){return e((r=+r)>1?r:1)},n})($o);function tt(e){return function(){return e}}var _f=Math.cos;var pr=Math.sin,nt=Math.sqrt,Ro=1e-12,cn=Math.PI,zp=cn/2,zo=2*cn;function yf(e){let t=3;return e.digits=function(n){if(!arguments.length)return t;if(n==null)t=null;else{let r=Math.floor(n);if(!(r>=0))throw new RangeError(`invalid digits: ${n}`);t=r}return e},()=>new et(t)}var Fp=Array.prototype.slice;function vf(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function Fo(e){this._context=e}Fo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:this._context.lineTo(e,t);break}}};function Ho(e){return new Fo(e)}function bf(e){return e[0]}function xf(e){return e[1]}function mr(e,t){var n=tt(!0),r=null,i=Ho,o=null,a=yf(s);e=typeof e=="function"?e:e===void 0?bf:tt(e),t=typeof t=="function"?t:t===void 0?xf:tt(t);function s(c){var u,d=(c=vf(c)).length,h,f=!1,l;for(r==null&&(o=i(l=a())),u=0;u<=d;++u)!(u<d&&n(h=c[u],u,c))===f&&((f=!f)?o.lineStart():o.lineEnd()),f&&o.point(+e(h,u,c),+t(h,u,c));if(l)return o=null,l+""||null}return s.x=function(c){return arguments.length?(e=typeof c=="function"?c:tt(+c),s):e},s.y=function(c){return arguments.length?(t=typeof c=="function"?c:tt(+c),s):t},s.defined=function(c){return arguments.length?(n=typeof c=="function"?c:tt(!!c),s):n},s.curve=function(c){return arguments.length?(i=c,r!=null&&(o=i(r)),s):i},s.context=function(c){return arguments.length?(c==null?r=o=null:o=i(r=c),s):r},s}var Hp=wf(Ho);function Bo(e){this._curve=e}Bo.prototype={areaStart:function(){this._curve.areaStart()},areaEnd:function(){this._curve.areaEnd()},lineStart:function(){this._curve.lineStart()},lineEnd:function(){this._curve.lineEnd()},point:function(e,t){this._curve.point(t*Math.sin(e),t*-Math.cos(e))}};function wf(e){function t(n){return new Bo(e(n))}return t._curve=e,t}var Bp=nt(3);var kf=nt(1/3),qp=kf*2;var qo=pr(cn/10)/pr(7*cn/10),Vp=pr(zo/10)*qo,Up=-_f(zo/10)*qo;var Kp=nt(3);var jp=nt(3);var Zp=nt(3)/2,Cf=1/nt(12),Gp=(Cf/2+1)*3;function Re(){}function un(e,t,n){e._context.bezierCurveTo((2*e._x0+e._x1)/3,(2*e._y0+e._y1)/3,(e._x0+2*e._x1)/3,(e._y0+2*e._y1)/3,(e._x0+4*e._x1+t)/6,(e._y0+4*e._y1+n)/6)}function dn(e){this._context=e}dn.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){switch(this._point){case 3:un(this,this._x1,this._y1);case 2:this._context.lineTo(this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,this._context.lineTo((5*this._x0+this._x1)/6,(5*this._y0+this._y1)/6);default:un(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Vo(e){return new dn(e)}function Sf(e){this._context=e}Sf.prototype={areaStart:Re,areaEnd:Re,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._y0=this._y1=this._y2=this._y3=this._y4=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x2,this._y2),this._context.closePath();break}case 2:{this._context.moveTo((this._x2+2*this._x3)/3,(this._y2+2*this._y3)/3),this._context.lineTo((this._x3+2*this._x2)/3,(this._y3+2*this._y2)/3),this._context.closePath();break}case 3:{this.point(this._x2,this._y2),this.point(this._x3,this._y3),this.point(this._x4,this._y4);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x2=e,this._y2=t;break;case 1:this._point=2,this._x3=e,this._y3=t;break;case 2:this._point=3,this._x4=e,this._y4=t,this._context.moveTo((this._x0+4*this._x1+e)/6,(this._y0+4*this._y1+t)/6);break;default:un(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Ef(e){this._context=e}Ef.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3;var n=(this._x0+4*this._x1+e)/6,r=(this._y0+4*this._y1+t)/6;this._line?this._context.lineTo(n,r):this._context.moveTo(n,r);break;case 3:this._point=4;default:un(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Uo(e,t){this._basis=new dn(e),this._beta=t}Uo.prototype={lineStart:function(){this._x=[],this._y=[],this._basis.lineStart()},lineEnd:function(){var e=this._x,t=this._y,n=e.length-1;if(n>0)for(var r=e[0],i=t[0],o=e[n]-r,a=t[n]-i,s=-1,c;++s<=n;)c=s/n,this._basis.point(this._beta*e[s]+(1-this._beta)*(r+c*o),this._beta*t[s]+(1-this._beta)*(i+c*a));this._x=this._y=null,this._basis.lineEnd()},point:function(e,t){this._x.push(+e),this._y.push(+t)}};var Yp=(function e(t){function n(r){return t===1?new dn(r):new Uo(r,t)}return n.beta=function(r){return e(+r)},n})(.85);function fn(e,t,n){e._context.bezierCurveTo(e._x1+e._k*(e._x2-e._x0),e._y1+e._k*(e._y2-e._y0),e._x2+e._k*(e._x1-t),e._y2+e._k*(e._y1-n),e._x2,e._y2)}function _r(e,t){this._context=e,this._k=(1-t)/6}_r.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:fn(this,this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2,this._x1=e,this._y1=t;break;case 2:this._point=3;default:fn(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Xp=(function e(t){function n(r){return new _r(r,t)}return n.tension=function(r){return e(+r)},n})(0);function yr(e,t){this._context=e,this._k=(1-t)/6}yr.prototype={areaStart:Re,areaEnd:Re,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:fn(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Wp=(function e(t){function n(r){return new yr(r,t)}return n.tension=function(r){return e(+r)},n})(0);function vr(e,t){this._context=e,this._k=(1-t)/6}vr.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:fn(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Jp=(function e(t){function n(r){return new vr(r,t)}return n.tension=function(r){return e(+r)},n})(0);function br(e,t,n){var r=e._x1,i=e._y1,o=e._x2,a=e._y2;if(e._l01_a>Ro){var s=2*e._l01_2a+3*e._l01_a*e._l12_a+e._l12_2a,c=3*e._l01_a*(e._l01_a+e._l12_a);r=(r*s-e._x0*e._l12_2a+e._x2*e._l01_2a)/c,i=(i*s-e._y0*e._l12_2a+e._y2*e._l01_2a)/c}if(e._l23_a>Ro){var u=2*e._l23_2a+3*e._l23_a*e._l12_a+e._l12_2a,d=3*e._l23_a*(e._l23_a+e._l12_a);o=(o*u+e._x1*e._l23_2a-t*e._l12_2a)/d,a=(a*u+e._y1*e._l23_2a-n*e._l12_2a)/d}e._context.bezierCurveTo(r,i,o,a,e._x2,e._y2)}function Ko(e,t){this._context=e,this._alpha=t}Ko.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:this.point(this._x2,this._y2);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+r*r,this._alpha))}switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3;default:br(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Qp=(function e(t){function n(r){return t?new Ko(r,t):new _r(r,0)}return n.alpha=function(r){return e(+r)},n})(.5);function jo(e,t){this._context=e,this._alpha=t}jo.prototype={areaStart:Re,areaEnd:Re,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+r*r,this._alpha))}switch(this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:br(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var eg=(function e(t){function n(r){return t?new jo(r,t):new yr(r,0)}return n.alpha=function(r){return e(+r)},n})(.5);function Zo(e,t){this._context=e,this._alpha=t}Zo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+r*r,this._alpha))}switch(this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:br(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var tg=(function e(t){function n(r){return t?new Zo(r,t):new vr(r,0)}return n.alpha=function(r){return e(+r)},n})(.5);function Mf(e){this._context=e}Mf.prototype={areaStart:Re,areaEnd:Re,lineStart:function(){this._point=0},lineEnd:function(){this._point&&this._context.closePath()},point:function(e,t){e=+e,t=+t,this._point?this._context.lineTo(e,t):(this._point=1,this._context.moveTo(e,t))}};function Po(e){return e<0?-1:1}function Lo(e,t,n){var r=e._x1-e._x0,i=t-e._x1,o=(e._y1-e._y0)/(r||i<0&&-0),a=(n-e._y1)/(i||r<0&&-0),s=(o*i+a*r)/(r+i);return(Po(o)+Po(a))*Math.min(Math.abs(o),Math.abs(a),.5*Math.abs(s))||0}function No(e,t){var n=e._x1-e._x0;return n?(3*(e._y1-e._y0)/n-t)/2:t}function hr(e,t,n){var r=e._x0,i=e._y0,o=e._x1,a=e._y1,s=(o-r)/3;e._context.bezierCurveTo(r+s,i+s*t,o-s,a-s*n,o,a)}function gr(e){this._context=e}gr.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=this._t0=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x1,this._y1);break;case 3:hr(this,this._t0,No(this,this._t0));break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){var n=NaN;if(e=+e,t=+t,!(e===this._x1&&t===this._y1)){switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,hr(this,No(this,n=Lo(this,e,t)),n);break;default:hr(this,this._t0,n=Lo(this,e,t));break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t,this._t0=n}}};function Go(e){this._context=new Yo(e)}(Go.prototype=Object.create(gr.prototype)).point=function(e,t){gr.prototype.point.call(this,t,e)};function Yo(e){this._context=e}Yo.prototype={moveTo:function(e,t){this._context.moveTo(t,e)},closePath:function(){this._context.closePath()},lineTo:function(e,t){this._context.lineTo(t,e)},bezierCurveTo:function(e,t,n,r,i,o){this._context.bezierCurveTo(t,e,r,n,o,i)}};function Xo(e){return new Go(e)}function Af(e){this._context=e}Af.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=[],this._y=[]},lineEnd:function(){var e=this._x,t=this._y,n=e.length;if(n)if(this._line?this._context.lineTo(e[0],t[0]):this._context.moveTo(e[0],t[0]),n===2)this._context.lineTo(e[1],t[1]);else for(var r=Oo(e),i=Oo(t),o=0,a=1;a<n;++o,++a)this._context.bezierCurveTo(r[0][o],i[0][o],r[1][o],i[1][o],e[a],t[a]);(this._line||this._line!==0&&n===1)&&this._context.closePath(),this._line=1-this._line,this._x=this._y=null},point:function(e,t){this._x.push(+e),this._y.push(+t)}};function Oo(e){var t,n=e.length-1,r,i=new Array(n),o=new Array(n),a=new Array(n);for(i[0]=0,o[0]=2,a[0]=e[0]+2*e[1],t=1;t<n-1;++t)i[t]=1,o[t]=4,a[t]=4*e[t]+2*e[t+1];for(i[n-1]=2,o[n-1]=7,a[n-1]=8*e[n-1]+e[n],t=1;t<n;++t)r=i[t]/o[t-1],o[t]-=r,a[t]-=r*a[t-1];for(i[n-1]=a[n-1]/o[n-1],t=n-2;t>=0;--t)i[t]=(a[t]-i[t+1])/o[t];for(o[n-1]=(e[n]+i[n-1])/2,t=0;t<n-1;++t)o[t]=2*e[t+1]-i[t+1];return[i,o]}function Tf(e,t){this._context=e,this._t=t}Tf.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=this._y=NaN,this._point=0},lineEnd:function(){0<this._t&&this._t<1&&this._point===2&&this._context.lineTo(this._x,this._y),(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line>=0&&(this._t=1-this._t,this._line=1-this._line)},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:{if(this._t<=0)this._context.lineTo(this._x,t),this._context.lineTo(e,t);else{var n=this._x*(1-this._t)+e*this._t;this._context.lineTo(n,this._y),this._context.lineTo(n,t)}break}}this._x=e,this._y=t}};var hn=e=>()=>e;function If(e,{sourceEvent:t,target:n,transform:r,dispatch:i}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},target:{value:n,enumerable:!0,configurable:!0},transform:{value:r,enumerable:!0,configurable:!0},_:{value:i}})}function Ee(e,t,n){this.k=e,this.x=t,this.y=n}Ee.prototype={constructor:Ee,scale:function(e){return e===1?this:new Ee(this.k*e,this.x,this.y)},translate:function(e,t){return e===0&t===0?this:new Ee(this.k,this.x+this.k*e,this.y+this.k*t)},apply:function(e){return[e[0]*this.k+this.x,e[1]*this.k+this.y]},applyX:function(e){return e*this.k+this.x},applyY:function(e){return e*this.k+this.y},invert:function(e){return[(e[0]-this.x)/this.k,(e[1]-this.y)/this.k]},invertX:function(e){return(e-this.x)/this.k},invertY:function(e){return(e-this.y)/this.k},rescaleX:function(e){return e.copy().domain(e.range().map(this.invertX,this).map(e.invert,e))},rescaleY:function(e){return e.copy().domain(e.range().map(this.invertY,this).map(e.invert,e))},toString:function(){return"translate("+this.x+","+this.y+") scale("+this.k+")"}};var kt=new Ee(1,0,0);pn.prototype=Ee.prototype;function pn(e){for(;!e.__zoom;)if(!(e=e.parentNode))return kt;return e.__zoom}function xr(e){e.stopImmediatePropagation()}function wt(e){e.preventDefault(),e.stopImmediatePropagation()}function $f(e){return(!e.ctrlKey||e.type==="wheel")&&!e.button}function Df(){var e=this;return e instanceof SVGElement?(e=e.ownerSVGElement||e,e.hasAttribute("viewBox")?(e=e.viewBox.baseVal,[[e.x,e.y],[e.x+e.width,e.y+e.height]]):[[0,0],[e.width.baseVal.value,e.height.baseVal.value]]):[[0,0],[e.clientWidth,e.clientHeight]]}function Wo(){return this.__zoom||kt}function Rf(e){return-e.deltaY*(e.deltaMode===1?.05:e.deltaMode?1:.002)*(e.ctrlKey?10:1)}function Pf(){return navigator.maxTouchPoints||"ontouchstart"in this}function Lf(e,t,n){var r=e.invertX(t[0][0])-n[0][0],i=e.invertX(t[1][0])-n[1][0],o=e.invertY(t[0][1])-n[0][1],a=e.invertY(t[1][1])-n[1][1];return e.translate(i>r?(r+i)/2:Math.min(0,r)||Math.max(0,i),a>o?(o+a)/2:Math.min(0,o)||Math.max(0,a))}function Jo(){var e=$f,t=Df,n=Lf,r=Rf,i=Pf,o=[0,1/0],a=[[-1/0,-1/0],[1/0,1/0]],s=250,c=uo,u=ct("start","zoom","end"),d,h,f,l=500,p=150,g=0,m=10;function y(x){x.property("__zoom",Wo).on("wheel.zoom",b,{passive:!1}).on("mousedown.zoom",k).on("dblclick.zoom",M).filter(i).on("touchstart.zoom",D).on("touchmove.zoom",H).on("touchend.zoom touchcancel.zoom",q).style("-webkit-tap-highlight-color","rgba(0,0,0,0)")}y.transform=function(x,R,C,A){var T=x.selection?x.selection():x;T.property("__zoom",Wo),x!==T?z(x,R,C,A):T.interrupt().each(function(){$(this,arguments).event(A).start().zoom(null,typeof R=="function"?R.apply(this,arguments):R).end()})},y.scaleBy=function(x,R,C,A){y.scaleTo(x,function(){var T=this.__zoom.k,P=typeof R=="function"?R.apply(this,arguments):R;return T*P},C,A)},y.scaleTo=function(x,R,C,A){y.transform(x,function(){var T=t.apply(this,arguments),P=this.__zoom,L=C==null?w(T):typeof C=="function"?C.apply(this,arguments):C,O=P.invert(L),N=typeof R=="function"?R.apply(this,arguments):R;return n(_(v(P,N),L,O),T,a)},C,A)},y.translateBy=function(x,R,C,A){y.transform(x,function(){return n(this.__zoom.translate(typeof R=="function"?R.apply(this,arguments):R,typeof C=="function"?C.apply(this,arguments):C),t.apply(this,arguments),a)},null,A)},y.translateTo=function(x,R,C,A,T){y.transform(x,function(){var P=t.apply(this,arguments),L=this.__zoom,O=A==null?w(P):typeof A=="function"?A.apply(this,arguments):A;return n(kt.translate(O[0],O[1]).scale(L.k).translate(typeof R=="function"?-R.apply(this,arguments):-R,typeof C=="function"?-C.apply(this,arguments):-C),P,a)},A,T)};function v(x,R){return R=Math.max(o[0],Math.min(o[1],R)),R===x.k?x:new Ee(R,x.x,x.y)}function _(x,R,C){var A=R[0]-C[0]*x.k,T=R[1]-C[1]*x.k;return A===x.x&&T===x.y?x:new Ee(x.k,A,T)}function w(x){return[(+x[0][0]+ +x[1][0])/2,(+x[0][1]+ +x[1][1])/2]}function z(x,R,C,A){x.on("start.zoom",function(){$(this,arguments).event(A).start()}).on("interrupt.zoom end.zoom",function(){$(this,arguments).event(A).end()}).tween("zoom",function(){var T=this,P=arguments,L=$(T,P).event(A),O=t.apply(T,P),N=C==null?w(O):typeof C=="function"?C.apply(T,P):C,V=Math.max(O[1][0]-O[0][0],O[1][1]-O[0][1]),K=T.__zoom,j=typeof R=="function"?R.apply(T,P):R,X=c(K.invert(N).concat(V/K.k),j.invert(N).concat(V/j.k));return function(W){if(W===1)W=j;else{var ie=X(W),Me=V/ie[2];W=new Ee(Me,N[0]-ie[0]*Me,N[1]-ie[1]*Me)}L.zoom(null,W)}})}function $(x,R,C){return!C&&x.__zooming||new E(x,R)}function E(x,R){this.that=x,this.args=R,this.active=0,this.sourceEvent=null,this.extent=t.apply(x,R),this.taps=0}E.prototype={event:function(x){return x&&(this.sourceEvent=x),this},start:function(){return++this.active===1&&(this.that.__zooming=this,this.emit("start")),this},zoom:function(x,R){return this.mouse&&x!=="mouse"&&(this.mouse[1]=R.invert(this.mouse[0])),this.touch0&&x!=="touch"&&(this.touch0[1]=R.invert(this.touch0[0])),this.touch1&&x!=="touch"&&(this.touch1[1]=R.invert(this.touch1[0])),this.that.__zoom=R,this.emit("zoom"),this},end:function(){return--this.active===0&&(delete this.that.__zooming,this.emit("end")),this},emit:function(x){var R=I(this.that).datum();u.call(x,this.that,new If(x,{sourceEvent:this.sourceEvent,target:y,transform:this.that.__zoom,dispatch:u}),R)}};function b(x,...R){if(!e.apply(this,arguments))return;var C=$(this,R).event(x),A=this.__zoom,T=Math.max(o[0],Math.min(o[1],A.k*Math.pow(2,r.apply(this,arguments)))),P=xe(x);if(C.wheel)(C.mouse[0][0]!==P[0]||C.mouse[0][1]!==P[1])&&(C.mouse[1]=A.invert(C.mouse[0]=P)),clearTimeout(C.wheel);else{if(A.k===T)return;C.mouse=[P,A.invert(P)],vt(this),C.start()}wt(x),C.wheel=setTimeout(L,p),C.zoom("mouse",n(_(v(A,T),C.mouse[0],C.mouse[1]),C.extent,a));function L(){C.wheel=null,C.end()}}function k(x,...R){if(f||!e.apply(this,arguments))return;var C=x.currentTarget,A=$(this,R,!0).event(x),T=I(x.view).on("mousemove.zoom",N,!0).on("mouseup.zoom",V,!0),P=xe(x,C),L=x.clientX,O=x.clientY;Ti(x.view),xr(x),A.mouse=[P,this.__zoom.invert(P)],vt(this),A.start();function N(K){if(wt(K),!A.moved){var j=K.clientX-L,X=K.clientY-O;A.moved=j*j+X*X>g}A.event(K).zoom("mouse",n(_(A.that.__zoom,A.mouse[0]=xe(K,C),A.mouse[1]),A.extent,a))}function V(K){T.on("mousemove.zoom mouseup.zoom",null),Ii(K.view,A.moved),wt(K),A.event(K).end()}}function M(x,...R){if(e.apply(this,arguments)){var C=this.__zoom,A=xe(x.changedTouches?x.changedTouches[0]:x,this),T=C.invert(A),P=C.k*(x.shiftKey?.5:2),L=n(_(v(C,P),A,T),t.apply(this,R),a);wt(x),s>0?I(this).transition().duration(s).call(z,L,A,x):I(this).call(y.transform,L,A,x)}}function D(x,...R){if(e.apply(this,arguments)){var C=x.touches,A=C.length,T=$(this,R,x.changedTouches.length===A).event(x),P,L,O,N;for(xr(x),L=0;L<A;++L)O=C[L],N=xe(O,this),N=[N,this.__zoom.invert(N),O.identifier],T.touch0?!T.touch1&&T.touch0[2]!==N[2]&&(T.touch1=N,T.taps=0):(T.touch0=N,P=!0,T.taps=1+!!d);d&&(d=clearTimeout(d)),P&&(T.taps<2&&(h=N[0],d=setTimeout(function(){d=null},l)),vt(this),T.start())}}function H(x,...R){if(this.__zooming){var C=$(this,R).event(x),A=x.changedTouches,T=A.length,P,L,O,N;for(wt(x),P=0;P<T;++P)L=A[P],O=xe(L,this),C.touch0&&C.touch0[2]===L.identifier?C.touch0[0]=O:C.touch1&&C.touch1[2]===L.identifier&&(C.touch1[0]=O);if(L=C.that.__zoom,C.touch1){var V=C.touch0[0],K=C.touch0[1],j=C.touch1[0],X=C.touch1[1],W=(W=j[0]-V[0])*W+(W=j[1]-V[1])*W,ie=(ie=X[0]-K[0])*ie+(ie=X[1]-K[1])*ie;L=v(L,Math.sqrt(W/ie)),O=[(V[0]+j[0])/2,(V[1]+j[1])/2],N=[(K[0]+X[0])/2,(K[1]+X[1])/2]}else if(C.touch0)O=C.touch0[0],N=C.touch0[1];else return;C.zoom("touch",n(_(L,O,N),C.extent,a))}}function q(x,...R){if(this.__zooming){var C=$(this,R).event(x),A=x.changedTouches,T=A.length,P,L;for(xr(x),f&&clearTimeout(f),f=setTimeout(function(){f=null},l),P=0;P<T;++P)L=A[P],C.touch0&&C.touch0[2]===L.identifier?delete C.touch0:C.touch1&&C.touch1[2]===L.identifier&&delete C.touch1;if(C.touch1&&!C.touch0&&(C.touch0=C.touch1,delete C.touch1),C.touch0)C.touch0[1]=this.__zoom.invert(C.touch0[0]);else if(C.end(),C.taps===2&&(L=xe(L,this),Math.hypot(h[0]-L[0],h[1]-L[1])<m)){var O=I(this).on("dblclick.zoom");O&&O.apply(this,arguments)}}}return y.wheelDelta=function(x){return arguments.length?(r=typeof x=="function"?x:hn(+x),y):r},y.filter=function(x){return arguments.length?(e=typeof x=="function"?x:hn(!!x),y):e},y.touchable=function(x){return arguments.length?(i=typeof x=="function"?x:hn(!!x),y):i},y.extent=function(x){return arguments.length?(t=typeof x=="function"?x:hn([[+x[0][0],+x[0][1]],[+x[1][0],+x[1][1]]]),y):t},y.scaleExtent=function(x){return arguments.length?(o[0]=+x[0],o[1]=+x[1],y):[o[0],o[1]]},y.translateExtent=function(x){return arguments.length?(a[0][0]=+x[0][0],a[1][0]=+x[1][0],a[0][1]=+x[0][1],a[1][1]=+x[1][1],y):[[a[0][0],a[0][1]],[a[1][0],a[1][1]]]},y.constrain=function(x){return arguments.length?(n=x,y):n},y.duration=function(x){return arguments.length?(s=+x,y):s},y.interpolate=function(x){return arguments.length?(c=x,y):c},y.on=function(){var x=u.on.apply(u,arguments);return x===u?y:x},y.clickDistance=function(x){return arguments.length?(g=(x=+x)*x,y):Math.sqrt(g)},y.tapDistance=function(x){return arguments.length?(m=+x,y):m},y}function Nf(e,t,n){if(!t.rels.children)return;let r=t.rels.spouses||[];return e.sort((i,o)=>{let a=Qo(i,t,n),s=Qo(o,t,n),c=a?r.indexOf(a.id):-1,u=s?r.indexOf(s.id):-1;return t.data.gender==="M"?c-u:u-c})}function Of(e){return e.sort((t,n)=>{let r=t._new_rel_data,i=n._new_rel_data;return r&&!i?1:!r&&i?-1:0})}function Qo(e,t,n){return n.find(r=>r.id!==t.id&&e.rels.parents.includes(r.id))}function rt(e,t,n){if(e.exiting=n,t)if(e.depth===0&&!e.spouse)e._x=e.x,e._y=e.y;else if(e.spouse)e._x=e.spouse.x,e._y=e.spouse.y;else if(e.is_ancestry){if(!e.parent)throw new Error("no parent");e._x=e.parent.x,e._y=e.parent.y}else e._x=e.psx,e._y=e.psy;else if(n){let r=e.x>0?1:-1,i=e.y>0?1:-1;e._x=e.x+400*r,e._y=e.y+400*i}}function zf({tree:e,data_stash:t,node_separation:n,sortChildrenFunction:r}){let i=e.find(f=>f.data.main);if(!i)throw new Error("no main");let o=i.data.rels.parents[0],a=i.data.rels.parents[1],s=u(i);if(s.length>0&&!i.parents)throw new Error("no parents");let c=d(i);h(i);function u(f){return t.filter(l=>l.id===f.data.id?!1:!!(o&&l.rels.parents.includes(o)||a&&l.rels.parents.includes(a)))}function d(f){let l=[];for(let p=0;p<s.length;p++){let g={data:s[p],sibling:!0,x:0,y:f.y,depth:f.depth-1,parents:[]},m=f.parents.find(v=>v.data.id===g.data.rels.parents[0]),y=f.parents.find(v=>v.data.id===g.data.rels.parents[1]);m&&g.parents.push(m),y&&g.parents.push(y),e.push(g),l.push(g)}return l}function h(f){var l,p;let g=[f,...c];r&&g.sort((w,z)=>r(w.data,z.data)),g.sort((w,z)=>{let $=f.parents.find(M=>M.data.id===w.data.rels.parents[0]),E=f.parents.find(M=>M.data.id===w.data.rels.parents[1]),b=f.parents.find(M=>M.data.id===z.data.rels.parents[0]),k=f.parents.find(M=>M.data.id===z.data.rels.parents[1]);return!E&&k?-1:E&&!k||!$&&b?1:$&&!b?-1:0});let m=f.x,y=(f.spouses||[]).map(w=>w.x),v=Ft([m,...y]),_=g.findIndex(w=>w.data.id===f.data.id);for(let w=0;w<g.length;w++){if(w===_)continue;let z=g[w];w<_?z.x=((l=v[0])!==null&&l!==void 0?l:0)-n*(_-w):z.x=((p=v[1])!==null&&p!==void 0?p:0)+n*(w-_)}}}function Ff({tree:e,data_stash:t,private_cards_config:n}){let r={},i=n.condition;if(!i)return console.error("private_cards_config.condition is not set");e.forEach(a=>{if(a.data._new_rel_data)return;let s=o(a.data.id);s&&(a.is_private=s)});function o(a){let s=[],c=!1;return u(a),r[a]=c,c;function u(d){if(c)return;if(r.hasOwnProperty(d))return c=r[d],c;let h=t.find(l=>l.id===d);if(!h)throw new Error("no d");if(h._new_rel_data)return;if(i(h))return c=!0,!0;let f=h.rels;[...f.parents,...f.spouses||[]].forEach(l=>{l&&(s.includes(l)||(s.push(l),u(l)))})}}}function Hf(e,t){let n=t.find(s=>s.id===e);if(!n)throw new Error("no datum");let r=Ue(n,s=>a(s)),i=Ue(n,s=>o(s));return{ancestry:r.height,progeny:i.height};function o(s){return[...s.rels.children||[]].map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}function a(s){return s.rels.parents.filter(c=>c).map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}}function ye({data:e,rels:t}){return{id:Vf(),data:e||{},rels:Object.assign({parents:[],children:[],spouses:[]},t||{})}}function Bf({data:e,rel_type:t,rel_datum:n}){let r=i(n,t);return e=Object.assign(e||{},{gender:r}),ye({data:e});function i(o,a){return["daughter","mother"].includes(a)||a==="spouse"&&o.data.gender==="M"?"F":"M"}}function qf({data_stash:e,datum:t}){e.push(t)}function Vf(){var e=new Date().getTime(),t=performance&&performance.now&&performance.now()*1e3||0;return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(n){var r=Math.random()*16;return e>0?(r=(e+r)%16|0,e=Math.floor(e/16)):(r=(t+r)%16|0,t=Math.floor(t/16)),(n==="x"?r:r&3|8).toString(16)})}function aa(e,t){let n=e.data.rels;return[...n.parents,...n.spouses||[],...n.children||[]].filter(i=>i).every(i=>t.some(o=>o.data.id===i))}function it(e,t,n){let r=n*.4,i=Math.max(...e.data.map(a=>a.is_ancestry?a.depth:0)),o=t.depth*r;return(t.depth!==0||t.spouse)&&!t.is_ancestry&&(o+=i*r,t.spouse&&(o+=r),o+=t.depth*r),o}function Uf(e){e.forEach(t=>{if(!t.spouse)return;let n=t.spouse;if(t.duplicate&&n.data._tgdp_sp){let r=n.data.main?"main":n.parent.data.id;n.data._tgdp_sp[r]?.hasOwnProperty(t.data.id)&&(t._toggle=n.data._tgdp_sp[r][t.data.id])}})}function Kf(e,t,n=!0){let r=[];i(e),f(r);function i(l){if(!l.children)return;let p=l.data,g=(l.data.rels.spouses||[]).map(y=>t.find(v=>v.id===y)),m=h(l);g.forEach(y=>{if(r.some(_=>_.some(w=>d([p,y],[w.p1,w.p2]))))return;let v=u(l,p,y);if(v.length>0){let _=[{d:l,p1:p,p2:y},...v];r.push(_),o(_),a(_)}else{let _=e===l?"main":l.parent.data.id;s(l,_,y),(m[y.id]||[]).forEach(w=>{i(w)})}})}function o(l){if(l.forEach(({d:p,p1:g,p2:m},y)=>{p.data._tgdp_sp||(p.data._tgdp_sp={});let v=e===p?"main":p.parent.data.id;c(p,v,m),p.data._tgdp_sp[v]||(p.data._tgdp_sp[v]={});let _=1;p.data._tgdp_sp[v].hasOwnProperty(m.id)?_=p.data._tgdp_sp[v][m.id]:p.data._tgdp_sp[v][m.id]=_,l[y].val=_}),n){if(l.every(p=>p.val<0)){let p=l.sort((_,w)=>w.val-_.val)[0],{d:g,p1:m,p2:y}=p,v=e===g?"main":g.parent.data.id;g.data._tgdp_sp[v][y.id]=1}if(l.filter(p=>p.val>0).length>1){let p=l.sort((g,m)=>m.val-g.val)[0];l.forEach(g=>{if(g===p)return;let{d:m,p1:y,p2:v}=g,_=e===m?"main":m.parent.data.id;m.data._tgdp_sp[_][v.id]=-1})}}}function a(l){l.forEach(({d:p,p1:g,p2:m})=>{let y=e===p?"main":p.parent.data.id;if(p.data._tgdp_sp[y][m.id]<0){let v=h(p);v[m.id]&&(p.children=p.children.filter(_=>!v[m.id].includes(_)),p.children.length===0&&delete p.children)}})}function s(l,p,g){l.data._tgdp_sp&&l.data._tgdp_sp[p]&&l.data._tgdp_sp[p].hasOwnProperty(g.id)&&(l.data.__tgdp_sp||(l.data.__tgdp_sp={}),l.data.__tgdp_sp[p]||(l.data.__tgdp_sp[p]={}),l.data.__tgdp_sp[p][g.id]=l.data._tgdp_sp[p][g.id],delete l.data._tgdp_sp[p][g.id])}function c(l,p,g){l.data.__tgdp_sp&&l.data.__tgdp_sp[p]&&l.data.__tgdp_sp[p].hasOwnProperty(g.id)&&(l.data._tgdp_sp[p][g.id]=l.data.__tgdp_sp[p][g.id],delete l.data.__tgdp_sp[p][g.id])}function u(l,p,g){let m=[];return y(e),m;function y(v){if(v!==l&&v.children){let _=v.data,w=(v.data.rels.spouses||[]).map($=>t.find(E=>E.id===$)),z=h(v);w.forEach($=>{d([p,g],[_,$])?m.push({d:v,p1:_,p2:$}):(z[$.id]||[]).forEach(E=>{y(E)})})}}}function d(l,p){return l.every(g=>p.some(m=>g.id===m.id))}function h(l){let p={},g=l;return(l.children||[]).forEach(m=>{let y=m.data.rels,v=y.parents[0]===g.data.id?y.parents[1]:y.parents[0];p[v]||(p[v]=[]),p[v].push(m)}),p}function f(l){let p=0;l.forEach(g=>{p=p+1,g.forEach(m=>{m.d._toggle_id_sp||(m.d._toggle_id_sp={}),m.d._toggle_id_sp[m.p2.id]=p})})}}function jf(e,t=!0){let n=[];r(e),c(n);function r(u){if(u.children){if(n.some(h=>h.includes(u)))return;let d=a(u.children);if(d.length>0){let h=[u,...d];n.push(h),i(h),o(h)}else u.children.forEach(h=>{r(h)})}}function i(u){if(u.forEach(d=>{d.data._tgdp||(d.data._tgdp={});let h=e===d?"main":d.parent.data.id;d.data._tgdp[h]||(d.data._tgdp[h]=-1),d._toggle=d.data._tgdp[h]}),t){if(u.every(d=>d._toggle<0)){let h=u.sort((l,p)=>p._toggle-l._toggle)[0],f=e===h?"main":h.parent.data.id;h.data._tgdp[f]=1}if(u.filter(d=>d._toggle>0).length>1){let d=u.sort((h,f)=>f._toggle-h._toggle)[0];u.forEach(h=>{if(h===d)return;let f=h,l=e===f?"main":f.parent.data.id;f.data._tgdp[l]=-1})}}}function o(u){u.forEach(d=>{let h=e===d?"main":d.parent.data.id;d.data._tgdp[h]<0&&delete d.children})}function a(u){let d=[];return h(e),d;function h(f){f.children&&(s(u,f.children)?d.push(f):f.children.forEach(l=>{h(l)}))}}function s(u,d){return u!==d&&u.every(h=>d.some(f=>h.data.id===f.data.id))}function c(u){let d=0;u.forEach(h=>{d=d+1,h.forEach(f=>{f._toggle_id=d})})}}function ea(e){return e.forEach(n=>{n.rels.parents||(n.rels.parents=[]),n.rels.spouses||(n.rels.spouses=[]),n.rels.children||(n.rels.children=[]),t(n)}),e;function t(n){n.rels.parents||(n.rels.parents=[]),n.rels.father&&n.rels.parents.push(n.rels.father),n.rels.mother&&n.rels.parents.push(n.rels.mother),delete n.rels.father,delete n.rels.mother}}function Zf(e,t=!1){return e.forEach(n=>{var r;if(t){let i,o;(r=n.rels.parents)===null||r===void 0||r.forEach(a=>{let s=e.find(c=>c.id===a);if(!s)throw new Error("Parent not found");s.data.gender==="M"&&(i?o=s.id:i=s.id),s.data.gender==="F"&&(o?i=s.id:o=s.id)}),i&&(n.rels.father=i),o&&(n.rels.mother=o),delete n.rels.parents}n.rels.parents&&n.rels.parents.length===0&&delete n.rels.parents,n.rels.spouses&&n.rels.spouses.length===0&&delete n.rels.spouses,n.rels.children&&n.rels.children.length===0&&delete n.rels.children}),e}function Gf(e,{main_id:t=null,node_separation:n=250,level_separation:r=150,single_parent_empty_card:i=!0,is_horizontal:o=!1,one_level_rels:a=!1,sortChildrenFunction:s=void 0,sortSpousesFunction:c=void 0,ancestry_depth:u=void 0,progeny_depth:d=void 0,show_siblings_of_main:h=!1,modifyTreeHierarchy:f=void 0,private_cards_config:l=void 0,duplicate_branch_toggle:p=!1,on_toggle_one_close_others:g=!0}){if(!e||!e.length)throw new Error("No data");o&&([n,r]=[r,n]);let m=i?x(e):e;(!t||!m.find(A=>A.id===t))&&(t=m[0].id);let y=m.find(A=>A.id===t);if(!y)throw new Error("Main not found");let v=$(y,"children",!1),_=$(y,"parents",!0);m.forEach(A=>A.main=A===y),E(_,v);let w=b(_,v);H(w),M(w,n),h&&!a&&zf({tree:w,data_stash:m,node_separation:n,sortChildrenFunction:s}),D(w),k(w),w.forEach(A=>A.all_rels_displayed=aa(A,w)),l&&Ff({tree:w,data_stash:m,private_cards_config:l}),Yf(w),p&&Uf(w);let z=q(w,n,r);return{data:w,data_stash:m,dim:z,main_id:y.id,is_horizontal:o};function $(A,T,P){let L=T==="children"?Me:Ae,O=To().nodeSize([n,r]).separation(K),N=Ue(A,L);R(N,P),p&&C(N,m,P),f&&f(N,P),O(N);let V=N.descendants();return V.forEach(U=>{U.x===void 0&&(U.x=0),U.y===void 0&&(U.y=0)}),V;function K(U,G){let Q=1;return P||(j(U,G)||(Q+=.25),a||ie(U,G)&&(Q+=Te(U,G)),j(U,G)&&!X(U,G)&&(Q+=.125)),Q}function j(U,G){return U.parent==G.parent}function X(U,G){let Q=[...U.data.rels.parents].sort(),oe=[...G.data.rels.parents].sort();return Q.length===oe.length&&Q.every((be,Sn)=>be===oe[Sn])}function W(U){return U.data.rels.spouses&&U.data.rels.spouses.length>0}function ie(U,G){return W(U)||W(G)}function Me(U){let G=[...U.rels.children||[]].map(Q=>m.find(oe=>oe.id===Q)).filter(Q=>Q!==void 0);return s&&G.sort(s),Of(G),c&&c(U,m),Nf(G,U,m),G}function Ae(U){let G=[...U.rels.parents],Q=m.find(oe=>oe.id===G[0]);return Q&&Q.data.gender==="F"&&G.reverse(),G.filter(oe=>oe).map(oe=>m.find(be=>be.id===oe)).filter(oe=>oe!==void 0)}function Te(U,G){return((U.data.rels.spouses||[]).length+(G.data.rels.spouses||[]).length)*.5}}function E(A,T){let P=(A[0].x-T[0].x)/2;A.forEach(L=>L.x-=P),T.forEach(L=>L.x+=P)}function b(A,T){return A.forEach(P=>{P.is_ancestry=!0}),A.forEach(P=>P.depth===1?P.parent=T[0]:null),[...T,...A.slice(1)]}function k(A){A.forEach(T=>{if(T.y*=T.is_ancestry?-1:1,o){let P=T.x;T.x=T.y,T.y=P}})}function M(A,T){for(let P=A.length;P--;){let L=A[P];if(!L.is_ancestry){let O=L.data.rels.spouses||[];if(L._ignore_spouses&&(O=O.filter(N=>!L._ignore_spouses.includes(N))),O.length>0){if(a&&L.depth>0)continue;let N=L.data.data.gender==="M"?-1:1;L.x+=O.length/2*T*N,O.forEach((V,K)=>{let j={data:m.find(X=>X.id===V),added:!0,depth:L.depth,spouse:L,x:L.x-T*(K+1)*N,y:L.y,tid:`${L.data.id}-spouse-${K}`};j.sx=K>0?j.x:j.x+T/2*N,j.sy=K>0?j.y:j.y+T/2*N,L.spouses||(L.spouses=[]),L.spouses.push(j),A.push(j)})}}if(L.parents&&L.parents.length===2){let O=L.parents[0],N=L.parents[1],V=O.x-(O.x-N.x)/2,K=(j,X)=>V+T/2*(j.x<X.x?1:-1);N.x=K(O,N),O.x=K(N,O)}}}function D(A){A.forEach(T=>{if(T.is_ancestry||T.depth===0||T.added||T.sibling)return;let P=T.parent,L=(P?.spouses||[]).find(N=>T.data.rels.parents.includes(N.data.id));if(P&&L){!P.added&&!L.added&&console.error("no added spouse",P,L);let N=P.added?P:L;O(T,N)}else if(P||L){let N=P||L;if(!N)throw new Error("no progeny parent");N.sx=N.x,N.sy=N.y,O(T,N)}function O(N,V){N.psx=o?V.y:V.sx,N.psy=o?V.sx:V.y}})}function H(A){A.forEach(T=>{if(delete T.children,A.forEach(P=>{P.parent===T&&(P.is_ancestry?(T.parents||(T.parents=[]),T.parents.push(P)):(T.children||(T.children=[]),T.children.push(P)))}),T.parents&&T.parents.length===2){let P=T.parents[0],L=T.parents[1];P.coparent=L,L.coparent=P}})}function q(A,T,P){o&&([T,P]=[P,T]);let L=Ft(A,N=>N.x),O=Ft(A,N=>N.y);if(L[0]===void 0||L[1]===void 0||O[0]===void 0||O[1]===void 0)throw new Error("No extent");return{width:L[1]-L[0]+T,height:O[1]-O[0]+P,x_off:-L[0]+T/2,y_off:-O[0]+P/2}}function x(A){let T=[];for(let O=0;O<A.length;O++){let N=A[O];if(N.rels.children&&N.rels.children.length>0){N.rels.spouses||(N.rels.spouses=[]);let V;N.rels.children.forEach(K=>{let j=A.find(X=>X.id===K);if(j.rels.parents.length!==2){if(V||(V=P(N)),V.rels.children||(V.rels.children=[]),V.rels.children.push(j.id),j.rels.parents.length!==1)throw new Error("child has more than 1 parent");j.rels.parents.push(V.id)}})}}return T.forEach(O=>A.push(O)),A;function P(O){return(O.rels.spouses||[]).map(V=>A.find(K=>K.id===V)).filter(V=>V!==void 0).find(V=>V.to_add)||L(O)}function L(O){let N=ye({data:{gender:O.data.gender==="M"?"F":"M"},rels:{spouses:[O.id]}});return N.to_add=!0,T.push(N),O.rels.spouses||(O.rels.spouses=[]),O.rels.spouses.push(N.id),N}}function R(A,T){let P=T?u:d;if(a&&(P=1),!P&&P!==0)return A;return L(A,0),A;function L(O,N){N===P?O.children&&delete O.children:O.children&&O.children.forEach(V=>{L(V,N+1)})}}function C(A,T,P){P?jf(A,g):Kf(A,T,g)}}function Yf(e){let t=[];e.forEach(n=>{if(t.includes(n.data.id)){let r=e.filter(i=>i.data.id===n.data.id);r.forEach((i,o)=>{i.tid=`${n.data.id}--x${o+1}`,i.duplicate=r.length,t.push(n.data.id)})}else n.tid=n.data.id,t.push(n.data.id)})}function Xf(e){let t,n=Object.assign({transition_time:1e3},e);return n.main_id_history=[],n.data&&(f(n.data),ea(n.data)),{state:n,updateTree:l=>{!n.data||n.data.length===0||(n.tree=i(),!n.main_id&&n.tree&&u(n.tree.main_id),t&&t(l))},updateData:l=>{f(l),ea(l),n.data=l,d()},updateMainId:u,getMainId:()=>n.main_id,getData:()=>n.data,getTree:()=>n.tree,setOnUpdate:l=>t=l,getMainDatum:o,getDatum:a,getTreeMainDatum:s,getTreeDatum:c,getLastAvailableMainDatum:h,methods:{}};function i(){let l={main_id:n.main_id};return n.node_separation!==void 0&&(l.node_separation=n.node_separation),n.level_separation!==void 0&&(l.level_separation=n.level_separation),n.single_parent_empty_card!==void 0&&(l.single_parent_empty_card=n.single_parent_empty_card),n.is_horizontal!==void 0&&(l.is_horizontal=n.is_horizontal),n.one_level_rels!==void 0&&(l.one_level_rels=n.one_level_rels),n.modifyTreeHierarchy!==void 0&&(l.modifyTreeHierarchy=n.modifyTreeHierarchy),n.sortChildrenFunction!==void 0&&(l.sortChildrenFunction=n.sortChildrenFunction),n.sortSpousesFunction!==void 0&&(l.sortSpousesFunction=n.sortSpousesFunction),n.ancestry_depth!==void 0&&(l.ancestry_depth=n.ancestry_depth),n.progeny_depth!==void 0&&(l.progeny_depth=n.progeny_depth),n.show_siblings_of_main!==void 0&&(l.show_siblings_of_main=n.show_siblings_of_main),n.private_cards_config!==void 0&&(l.private_cards_config=n.private_cards_config),n.duplicate_branch_toggle!==void 0&&(l.duplicate_branch_toggle=n.duplicate_branch_toggle),Gf(n.data,l)}function o(){let l=n.data.find(p=>p.id===n.main_id);if(!l)throw new Error("Main datum not found");return l}function a(l){let p=n.data.find(g=>g.id===l);if(p)return p}function s(){if(!n.tree)throw new Error("No tree");let l=n.tree.data.find(p=>p.data.id===n.main_id);if(!l)throw new Error("No tree main datum");return l}function c(l){if(!n.tree)throw new Error("No tree");let p=n.tree.data.find(g=>g.data.id===l);if(p)return p}function u(l){l!==n.main_id&&(n.main_id_history=n.main_id_history.filter(p=>p!==l).slice(-10),n.main_id_history.push(l),n.main_id=l)}function d(){n.main_id?!n.data.find(p=>p.id===n.main_id)&&n.data.length>0&&u(n.data[0].id):n.data.length>0&&u(n.data[0].id)}function h(){let l=n.main_id_history.slice(0).reverse().find(g=>a(g));if(!l&&n.data.length>0&&(l=n.data[0].id),!l)throw new Error("No main id");l!==n.main_id&&u(l);let p=a(l);if(!p)throw new Error("Main datum not found");return p}function f(l){if(n.legacy_format===void 0){for(let p of l)if(p.rels.father||p.rels.mother){n.legacy_format=!0;return}n.legacy_format=!1}}}function sa({t:e,svg:t,transition_time:n=2e3}){let r=_n(t),i=r.__zoomObj;I(r).transition().duration(n||0).delay(n?100:0).call(i.transform,kt.scale(e.k).translate(e.x,e.y))}function Cr({svg:e,svg_dim:t,tree_dim:n,transition_time:r}){let i=la(t,n);sa({t:i,svg:e,transition_time:r})}function la(e,t){let n=Math.min(e.width/t.width,e.height/t.height);n>1&&(n=1);let r=t.x_off+(e.width-t.width*n)/n/2,i=t.y_off+(e.height-t.height*n)/n/2;return{k:n,x:r,y:i}}function ca({datum:e,svg:t,svg_dim:n,scale:r,transition_time:i}){let o=r||1,a=n.width/2-e.x*o,s=n.height/2-e.y,c={k:o,x:a/o,y:s/o};sa({t:c,svg:t,transition_time:i})}function ua({amount:e,svg:t,transition_time:n=500}){let r=_n(t),i=r.__zoomObj;if(!i)throw new Error("Zoom object not found");I(r).transition().duration(n||0).delay(n?100:0).call(i.scaleBy,e)}function Wf(e){let t=_n(e);return pn(t)}function Jf(e,t){let n=_n(e),r=pn(n);ua({amount:t/r.k,svg:e})}function _n(e){let t=e.__zoomObj?e:e.parentNode;if(!t.__zoomObj)throw new Error("Zoom object not found");return t}function fa(e,t={}){if(e.__zoom){console.log("zoom already setup");return}let n=e.querySelector(".view"),r=Jo().on("zoom",t.onZoom||i);I(e).call(r),e.__zoomObj=r,t.zoom_polite&&r.filter(o);function i(a){I(n).attr("transform",a.transform)}function o(a){return a.type==="wheel"&&!a.ctrlKey?!1:!(a.touches&&a.touches.length<2)}}function Qf(e,t=!1){let n=[];return(e.spouses||e.coparent)&&o(e),r(e),i(e),n;function r(l){if(!l.parents)return;let p=l.parents[0],g=l.parents[1]||p,m={x:a(p,g,"x"),y:a(p,g,"y")};n.push({d:c(l,m),_d:()=>{let y={x:l.x,y:l.y},v={x:l.x,y:l.y};return c(y,v)},curve:!0,id:h(l,p,g),depth:l.depth+1,is_ancestry:!0,source:l,target:[p,g]})}function i(l){!l.children||l.children.length===0||l.children.forEach((p,g)=>{let m=f(p,l)||l,y=m.sx;if(typeof y!="number")throw new Error("sx is not a number");let v=t?{x:l.x,y}:{x:y,y:l.y};n.push({d:c(p,v),_d:()=>c(v,{x:s(v,"x"),y:s(v,"y")}),curve:!0,id:h(p,l,m),depth:l.depth+1,is_ancestry:!1,source:[l,m],target:p})})}function o(l){l.spouses?l.spouses.forEach(g=>n.push(p(l,g))):l.coparent&&n.push(p(l,l.coparent));function p(g,m){return{d:[[g.x,g.y],[m.x,m.y]],_d:()=>[g.is_ancestry?[s(g,"x")-1e-4,s(g,"y")]:[g.x,g.y],g.is_ancestry?[s(m,"x"),s(m,"y")]:[g.x-1e-4,g.y]],curve:!1,id:h(g,m),depth:g.depth,spouse:!0,is_ancestry:m.is_ancestry,source:g,target:m}}}function a(l,p,g,m=!1){return m?s(l,g)-(s(l,g)-s(p,g))/2:l[g]-(l[g]-p[g])/2}function s(l,p){let g=l.hasOwnProperty(`_${p}`)?l[`_${p}`]:l[p];if(typeof g!="number")throw new Error(`${p} is not a number`);return g}function c(l,p){return t?d(l,p):u(l,p)}function u(l,p){let g=l.y+(p.y-l.y)/2;return[[l.x,l.y],[l.x,g],[l.x,g],[p.x,g],[p.x,g],[p.x,p.y]]}function d(l,p){let g=l.x+(p.x-l.x)/2;return[[l.x,l.y],[g,l.y],[g,l.y],[g,p.y],[g,p.y],[p.x,p.y]]}function h(...l){return l.map(p=>p.tid).sort().join(", ")}function f(l,p){return(p.spouses||[]).find(m=>l.data.rels.parents.includes(m.data.id))}}function ed(e,t,n={}){let r=t.data.reduce((f,l)=>(Qf(l,t.is_horizontal).forEach(p=>f[p.id]=p),f),{}),i=Object.values(r),o=I(e).select(".links_view").selectAll("path.link").data(i,f=>f.id);if(n.transition_time===void 0)throw new Error("transition_time is undefined");let a=o.exit(),s=o.enter().append("path").attr("class","link"),c=s.merge(o);a.each(h),s.each(u),c.each(d);function u(f){I(this).attr("fill","none").attr("stroke","#fff").attr("stroke-width",1).style("opacity",0).attr("d",wr(f,!0))}function d(f){let l=I(this),p=n.initial?it(t,f,n.transition_time):0;l.transition("path").duration(n.transition_time).delay(p).attr("d",wr(f)).style("opacity",1)}function h(f){let l=I(this);l.transition("op").duration(800).style("opacity",0),l.transition("path").duration(n.transition_time).attr("d",wr(f,!0)).on("end",()=>l.remove())}}function wr(e,t=!1){let n=mr().curve(Xo),r=mr().curve(Vo),i=t?e._d():e.d;return e.curve?r(i):n(i)}function td(e,t,n,r={}){let i=I(e).select(".cards_view").selectAll("g.card_cont").data(t.data,f=>f.data.id),o=i.exit(),a=i.enter().append("g").attr("class","card_cont"),s=a.merge(i);o.each(f=>rt(f,!1,!0)),a.each(f=>rt(f,!0,!1)),o.each(h),i.each(u),a.each(c),s.each(d);function c(f){I(this).attr("transform",`translate(${f._x}, ${f._y})`).style("opacity",0),n.call(this,f)}function u(f){}function d(f){n.call(this,f);let l=r.initial?it(t,f,r.transition_time):0;I(this).transition().duration(r.transition_time).delay(l).attr("transform",`translate(${f.x}, ${f.y})`).style("opacity",1)}function h(f){let l=f,p=l?[l._x,l._y]:[0,0],g=I(this);g.transition().duration(r.transition_time).style("opacity",0).attr("transform",`translate(${p[0]}, ${p[1]})`).on("end",()=>g.remove())}}function nd(e,t,n,r={}){let i=l(e),o=I(i).select(".cards_view").selectAll("div.card_cont").data(t.data,p=>p.tid),a=o.exit(),s=o.enter().append("div").attr("class","card_cont").style("pointer-events","none"),c=s.merge(o);a.each(p=>rt(p,!1,!0)),s.each(p=>rt(p,!0,!1)),a.each(f),o.each(d),s.each(u),c.each(h);function u(p){I(this).style("position","absolute").style("top","0").style("left","0").style("transform",`translate(${p._x}px, ${p._y}px)`).style("opacity",0),n.call(this,p)}function d(p){}function h(p){n.call(this,p);let g=r.initial?it(t,p,r.transition_time):0;I(this).transition().duration(r.transition_time).delay(g).style("transform",`translate(${p.x}px, ${p.y}px)`).style("opacity",1)}function f(p){let g=p,m=g?[g._x,g._y]:[0,0],y=I(this);y.transition().duration(r.transition_time).style("opacity",0).style("transform",`translate(${m[0]}px, ${m[1]}px)`).on("end",()=>y.remove())}function l(p){if(r.cardHtmlDiv)return r.cardHtmlDiv;let g=p.closest("#f3Canvas");if(!g)throw new Error("canvas not found");let m=g.querySelector("#htmlSvg");if(!m)throw new Error("htmlSvg not found");return m}}function da(e,t={}){let n=e.getBoundingClientRect(),r=`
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
  `,i=s(e),o=$e("div").node();o.innerHTML=r;let a=o.querySelector("svg");return i.appendChild(a),e.appendChild(i),fa(i,t),a;function s(c){let u=c.querySelector("#f3Canvas");return u||(u=$e("div").attr("id","f3Canvas").attr("style","position: relative; overflow: hidden; width: 100%; height: 100%;").node()),u}}function Dr(e){return da(e,{onZoom:Rr(()=>e.querySelector("svg .view"),()=>e.querySelector("#htmlSvg .cards_view"))}),ha(e),{svg:e.querySelector("svg.main_svg"),svgView:e.querySelector("svg .view"),htmlSvg:e.querySelector("#htmlSvg"),htmlView:e.querySelector("#htmlSvg .cards_view")}}function ha(e){let n=I(e).select("#f3Canvas").append("div").attr("id","htmlSvg").attr("style","position: absolute; width: 100%; height: 100%; z-index: 2; top: 0; left: 0");return n.append("div").attr("class","cards_view").style("transform-origin","0 0"),n.node()}function Rr(e,t){return function(r){let i=r.transform;I(e()).style("transform",`translate(${i.x}px, ${i.y}px) scale(${i.k}) `),I(t()).style("transform",`translate(${i.x}px, ${i.y}px) scale(${i.k}) `)}}var rd=Object.freeze({__proto__:null,createHtmlSvg:ha,default:Dr,onZoomSetup:Rr});function id(e){let t=()=>e.querySelector("svg .view"),n=()=>e.querySelector("#htmlSvg");return da(e,{onZoom:Rr(t,()=>e.querySelector("#htmlSvg .cards_view"))}),I(n()).append("div").attr("class","cards_view_fake").style("display","none"),pa(n)}function pa(e){let t=[];return function(o){let a=r(o,t);return t=[...o,...a],n(ga(e),t),t};function n(i,o){let a=I(i).selectAll("div.card_cont_2fake").data(o,l=>l.data.id),s=a.exit(),c=a.enter().append("div").attr("class","card_cont_2fake").style("display","none").attr("data-id",()=>Math.random()),u=c.merge(a);s.each(f),c.each(d),u.each(h);function d(l){l.unique_id=I(this).attr("data-id")}function h(l){l.unique_id=I(this).attr("data-id")}function f(l){l&&(l.unique_id=I(this).attr("data-id"),I(this).remove())}}function r(i,o){return o.length>0?o.filter(a=>!i.find(s=>s.data.id===a.data.id)):[]}}function ga(e){return I(e()).select("div.cards_view_fake").node()}function od(e){I(e()).append("div").attr("class","cards_view_fake").style("display","none")}var ad=pa;function sd(e){return e.unique_id}function ld(e,t,n,r={}){let i=r.cardHtmlDiv?r.cardHtmlDiv:e.closest("#f3Canvas").querySelector("#htmlSvg"),o=I(ga(()=>i)).selectAll("div.card_cont_fake").data(t.data,l=>l.data.id),a=o.exit(),s=o.enter().append("div").attr("class","card_cont_fake").style("display","none"),c=s.merge(o);a.each(l=>rt(l,!1,!0)),s.each(l=>rt(l,!0,!1)),a.each(f),o.each(d),s.each(u),c.each(h);function u(l){I(n(l)).style("position","absolute").style("top","0").style("left","0").style("opacity",0).style("transform",`translate(${l._x}px, ${l._y}px)`)}function d(l){}function h(l){let p=I(n(l)),g=r.initial?it(t,l,r.transition_time):0;p.transition().duration(r.transition_time).delay(g).style("transform",`translate(${l.x}px, ${l.y}px)`).style("opacity",1)}function f(l){let p=l,g=p?[p._x,p._y]:[0,0],m=I(n(l)),y=I(this);m.transition().duration(r.transition_time).style("opacity",0).style("transform",`translate(${g[0]}px, ${g[1]}px)`).on("end",()=>y.remove())}}function cd(e,t,n,r={}){r.initial=r.hasOwnProperty("initial")?r.initial:!I(t.parentNode).select(".card_cont").node(),r.transition_time=r.hasOwnProperty("transition_time")?r.transition_time:1e3,r.cardComponent?ld(t,e,n,r):r.cardHtml?nd(t,e,n,r):td(t,e,n,r),ed(t,e,r);let i=r.tree_position||"fit";return r.initial?Cr({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:0}):i==="fit"?Cr({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:r.transition_time}):i==="main_to_middle"&&ca({datum:e.data[0],svg:t,svg_dim:t.getBoundingClientRect(),scale:r.scale,transition_time:r.transition_time}),!0}function Pr(e,{d:t}){return e.updateMainId(t.data.id),e.updateTree({}),!0}function ma(e,t){let n=e.rels,r=[...n.parents,...n.spouses||[],...n.children||[]].filter(i=>!!i);for(let i of r){let o=t.find(a=>a.id===i);if(!Lr(o,t,[e.id]))return!1}return!0}function Lr(e,t,n=[]){let r=t[0];if(e.id===r.id)return!0;let i=[...n],o=!1;return a(e),o;function a(s){if(o)return;let c=s.rels;[...c.parents,...c.spouses||[],...c.children||[]].filter(d=>!!d).forEach(d=>{if(i.includes(d))return;i.push(d);let h=t.find(f=>f.id===d);h.id===r.id?o=!0:a(h)})}}function _a(e,t,n){n.forEach((r,i)=>e.data[i]=r),ya(e,t),e.to_add&&delete e.to_add,e.unknown&&delete e.unknown}function ya(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let r=n.split("__ref__")[1],i=t.find(a=>a.id===r);if(!i)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;i.data[o]=e.data[n]}})}function Sr(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let r=n.split("__ref__")[1],i=t.find(a=>a.id===r);if(!i)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;delete i.data[o]}})}function ud(e,t){return delete e.to_add,e}function va(e,t){return Nr(e,t,!1),!1}function Nr(e,t,n=!0){if(ma(e,t))return r(),n&&yn(t),{success:!0};return i(),{success:!0};function r(){t.forEach(o=>{for(let a in o.rels){if(!o.rels.hasOwnProperty(a))continue;let s=a;Array.isArray(o.rels[s])&&o.rels[s].includes(e.id)&&o.rels[s].splice(o.rels[s].findIndex(c=>c===e.id),1)}}),Sr(e,t),t.splice(t.findIndex(o=>o.id===e.id),1),t.length===0&&t.push(ye({data:{gender:"M"}}))}function i(){Sr(e,t),e.data={gender:e.data.gender},e.unknown=!0}}function ba(e){return yn(e),e.forEach(t=>{delete t.main,delete t._tgdp,delete t._tgdp_sp,delete t.__tgdp_sp}),e.forEach(t=>{Object.keys(t).forEach(n=>{n[0]==="_"&&console.error("key starts with _",n)})}),e}function yn(e){for(let t=e.length-1;t>=0;t--)e[t].to_add&&va(e[t],e)}function fd(){return`
    <g data-icon="user-plus">
      ${he()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
    </g>
  `}function dd(){return`
    <g data-icon="user-plus-close">
      ${he()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
      <line x1="3" y1="3" x2="24" y2="24" stroke="currentColor" stroke-width="2" />
    </g>
  `}function xa(){return`
    <g data-icon="plus">
      ${he()}
      <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
    </g>
  `}function hd(){return`
    <g data-icon="pencil">
      ${he()}
      <path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z" />
    </g>
  `}function pd(){return`
    <g data-icon="pencil-off">
      ${he()}
      <path d="M18.66,2C18.4,2 18.16,2.09 17.97,2.28L16.13,4.13L19.88,7.88L21.72,6.03C22.11,5.64 22.11,5 21.72,4.63L19.38,2.28C19.18,2.09 18.91,2 18.66,2M3.28,4L2,5.28L8.5,11.75L4,16.25V20H7.75L12.25,15.5L18.72,22L20,20.72L13.5,14.25L9.75,10.5L3.28,4M15.06,5.19L11.03,9.22L14.78,12.97L18.81,8.94L15.06,5.19Z" />
    </g>
  `}function gd(){return`
    <g data-icon="history-back">
      ${he()}
      <path d="M20 13.5C20 17.09 17.09 20 13.5 20H6V18H13.5C16 18 18 16 18 13.5S16 9 13.5 9H7.83L10.91 12.09L9.5 13.5L4 8L9.5 2.5L10.92 3.91L7.83 7H13.5C17.09 7 20 9.91 20 13.5Z" />
    </g>
  `}function md(){return`
    <g data-icon="history-forward">
      ${he()}
      <path d="M10.5 18H18V20H10.5C6.91 20 4 17.09 4 13.5S6.91 7 10.5 7H16.17L13.08 3.91L14.5 2.5L20 8L14.5 13.5L13.09 12.09L16.17 9H10.5C8 9 6 11 6 13.5S8 18 10.5 18Z" />
    </g>
  `}function _d(){return`
    <g data-icon="person">
      <path d="M256 288c79.5 0 144-64.5 144-144S335.5 0 256 0 112 
        64.5 112 144s64.5 144 144 144zm128 32h-55.1c-22.2 10.2-46.9 16-72.9 16s-50.6-5.8-72.9-16H128C57.3 320 0 377.3 
        0 448v16c0 26.5 21.5 48 48 48h416c26.5 0 48-21.5 48-48v-16c0-70.7-57.3-128-128-128z" />
    </g>
  `}function yd(){return`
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
  `}function vd(){return`
    <g data-icon="toggle-on">
      ${he()}
      <circle class="f3-small-circle" r="4" cx="18" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M17,15A3,3 0 0,1 14,12A3,3 0 0,1 17,9A3,3 0 0,1 20,12A3,3 0 0,1 17,15Z" />
    </g>
  `}function bd(){return`
    <g data-icon="toggle-off">
      ${he()}
      <circle class="f3-small-circle" r="4" cx="6" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M7,15A3,3 0 0,1 4,12A3,3 0 0,1 7,9A3,3 0 0,1 10,12A3,3 0 0,1 7,15Z" />
    </g>
  `}function xd(){return`
    <g data-icon="chevron-down">
      ${he()}
      <path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z" />
    </g>
  `}function wd(){return`
    <g data-icon="link-off">
      ${he()}
      <path d="M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.43 19.12,14.63 17.79,15L19.25,16.44C20.88,15.61 22,13.95 
      22,12A5,5 0 0,0 17,7M16,11H13.81L15.81,13H16V11M2,4.27L5.11,7.38C3.29,8.12 2,9.91 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 
      3.9,13.71 3.9,12C3.9,10.41 5.11,9.1 6.66,8.93L8.73,11H8V13H10.73L13,15.27V17H14.73L18.74,21L20,19.74L3.27,3L2,4.27Z" />
    </g>
  `}function kd(){return ue(fd())}function Cd(){return ue(dd())}function Sd(){return ue(xa())}function Ed(){return ue(hd())}function Md(){return ue(pd())}function Ad(){return ue(gd())}function Td(){return ue(md())}function wa(){return ue(_d(),"0 0 512 512")}function ka(){return ue(yd(),"0 0 72 25")}function Id(){return ue(vd())}function $d(){return ue(bd())}function Dd(){return ue(xd())}function Rd(){return ue(wd())}function ue(e,t="0 0 24 24"){let n=e.match(/data-icon="([^"]+)"/),r=n?`data-icon="${n[1]}"`:"";return`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${t}" style="fill: currentColor" ${r}>
      ${e}
    </svg>
  `}function he(){return`
    <circle r="12" cx="12" cy="12" style="fill: rgba(0,0,0,0)" />
  `}function Pd(e){return` 
    <form id="familyForm" class="f3-form">
      ${Ma()}
      <h3 class="f3-form-title">${e.title}</h3>
      ${Ca(e)}

      ${Sa(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?Ea(e):""}
    </form>
  `}function Ld(e){return` 
    <form id="familyForm" class="f3-form ${e.editable?"":"non-editable"}">
      ${Ma()}
      <div style="text-align: right; display: 'block'">
        ${e.no_edit?"":zd(e)}
        ${e.no_edit?Hd():Fd(e)}
      </div>

      ${Ca(e)}

      ${Sa(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?Ea(e):""}

      <hr>
      ${Nd(e)}

      ${Od(e)}
    </form>
  `}function Nd(e){return`
    <div>
      <button type="button" class="f3-delete-btn" ${e.can_delete?"":"disabled"}>
        Delete
      </button>
    </div>
  `}function Od(e){return`
    <div>
      <button type="button" class="f3-remove-relative-btn${e.removeRelativeActive?" active":""}">
        ${e.removeRelativeActive?"Cancel Remove Relation":"Remove Relation"}
      </button>
    </div>
  `}function zd(e){return`
    <span class="f3-add-relative-btn">
      ${e.addRelativeActive?Cd():kd()}
    </span>
  `}function Fd(e){return`
    <span class="f3-edit-btn">
      ${e.editable?Md():Ed()}
    </span>
  `}function Ca(e){return e.editable?`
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
  `:""}function Sa(e){if(!e.editable)return n();let t="";return e.fields.forEach(r=>{if(r.type==="text")t+=`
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
        </div>`}),r}}function Ea(e){let t=e.linkExistingRelative.hasOwnProperty("title")?e.linkExistingRelative.title:"Profile already exists?",n=e.linkExistingRelative.hasOwnProperty("select_placeholder")?e.linkExistingRelative.select_placeholder:"Select profile",r=e.linkExistingRelative.options;return`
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
  `}function Ma(){return`
    <span class="f3-close-btn">
      \xD7
    </span>
  `}function Hd(){return'<div style="height: 24px;"></div>'}function Aa(e,t){return Ia(e,t)}function Ta(e,t){return Ia(e,t)}function Ia(e,t){let n=o(e),r=document.createElement("div");return i(),r;function i(){let a=n?Pd(e):Ld(e);r.innerHTML=a,Bd(r,e,t,i),n?qd(r,e):Vd(r,e,i),e.onFormCreation&&e.onFormCreation({cont:r,form_creator:e})}function o(a){return"new_rel"in a}}function Bd(e,t,n,r){let i=e.querySelector("form");i.addEventListener("submit",t.onSubmit),i.querySelector(".f3-cancel-btn").addEventListener("click",s),i.querySelector(".f3-close-btn").addEventListener("click",n);function s(){t.editable=!1,t.onCancel&&t.onCancel(),r()}}function qd(e,t){let r=e.querySelector("form").querySelector(".f3-link-existing-relative select");r&&r.addEventListener("change",t.linkExistingRelative.onSelect)}function Vd(e,t,n){let r=e.querySelector("form"),i=r.querySelector(".f3-edit-btn");i&&i.addEventListener("click",u);let o=r.querySelector(".f3-delete-btn");o&&t.onDelete&&o.addEventListener("click",t.onDelete);let a=r.querySelector(".f3-add-relative-btn");a&&t.addRelative&&a.addEventListener("click",()=>{t.addRelativeActive?t.addRelativeCancel():t.addRelative(),t.addRelativeActive=!t.addRelativeActive,n()});let s=r.querySelector(".f3-remove-relative-btn");s&&t.removeRelative&&s.addEventListener("click",()=>{t.removeRelativeActive?t.removeRelativeCancel():t.removeRelative(),t.removeRelativeActive=!t.removeRelativeActive,n()});let c=r.querySelector(".f3-link-existing-relative select");c&&c.addEventListener("change",t.linkExistingRelative.onSelect);function u(){t.editable=!t.editable,n()}}function $a(e,t,n){let r=[],i=-1;return{changed:o,back:a,forward:s,canForward:c,canBack:u};function o(){i<r.length-1&&(r=r.slice(0,i+1));let h=t();h.main_id=e.getMainId(),r.push(h),i++}function a(){u()&&(i--,d(r[i]))}function s(){c()&&(i++,d(r[i]))}function c(){return i<r.length-1}function u(){return i>0}function d(h){let f=e.getMainId();h=JSON.parse(JSON.stringify(h)),h.find(l=>l.id===f)||e.updateMainId(h.main_id),e.updateData(h),n()}}function Da(e,t){let n=I(e).append("div").attr("class","f3-history-controls");e.insertBefore(n.node(),e.firstChild);let r=n.append("button").attr("class","f3-back-button").on("click",()=>{t.back(),o()}),i=n.append("button").attr("class","f3-forward-button").on("click",()=>{t.forward(),o()});return r.html(Ad()),i.html(Td()),{back_btn:r.node(),forward_btn:i.node(),updateButtons:o,destroy:a};function o(){r.classed("disabled",!t.canBack()),i.classed("disabled",!t.canForward()),!t.canBack()&&!t.canForward()?n.style("opacity",0).style("pointer-events","none"):n.style("opacity",1).style("pointer-events","auto")}function a(){I(e).select(".f3-history-controls").remove()}}var Ct=Object.freeze({__proto__:null,addNewPerson:qf,calculateDelay:it,calculateTreeFit:la,cardChangeMain:Pr,cardComponentSetup:id,cardToMiddle:ca,checkIfConnectedToFirstPerson:Lr,checkIfRelativesConnectedWithoutPerson:ma,cleanupDataJson:ba,createFormEdit:Ta,createFormNew:Aa,createHistory:$a,createHistoryControls:Da,createNewPerson:ye,createNewPersonWithGenderFromRel:Bf,deletePerson:Nr,getCurrentZoom:Wf,htmlContSetup:Dr,isAllRelativeDisplayed:aa,manualZoom:ua,moveToAddToAdded:ud,onDeleteSyncRelReference:Sr,removeToAdd:va,removeToAddFromData:yn,setupZoom:fa,submitFormData:_a,syncRelReference:ya,treeFit:Cr,zoomTo:Jf});function Ra({d:e,card_dim:t,card_display:n}){return{template:`
    <g class="card-body">
      <rect width="${t.w}" height="${t.h}" class="card-body-rect" />
      ${Kd({d:e,card_dim:t,card_display:n}).template}
    </g>
  `}}function Ud({d:e,card_dim:t,label:n}){return{template:`
    <g class="card-body">
      <rect class="card-body-rect" width="${t.w}" height="${t.h}" />
      <text transform="translate(${t.img_w+5}, ${t.h/2})">
        <tspan font-size="18" dy="8" pointer-events="none">${n}</tspan>
      </text>
    </g>
  `}}function Kd({d:e,card_dim:t,card_display:n}){return{template:`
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
  `}}function ta({d:e,card_dim:t,is_new:n}){return{template:`
    <rect width="${t.w}" height="${t.h}" rx="4" ry="4" class="card-outline ${e.data.main&&!n?"card-main-outline":""} ${n?"card-new-outline":""}" />
  `}}function jd({d:e,card_dim:t}){return{template:`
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
  `}}function Zd({d:e,image:t,card_dim:n,maleIcon:r,femaleIcon:i}){return{template:`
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
    `}}function gn(e,t,n){let r=document.createElementNS("http://www.w3.org/2000/svg","g");r.innerHTML=e,n?t.insertBefore(r,t.firstChild):t.appendChild(r)}var na={miniTree:Gd,cardBody:Yd,cardImage:Xd};function Gd(e,t){if(e.data.to_add)return;let n=t.card_dim;if(e.all_rels_displayed)return;let r=$e("svg:g").html(jd({d:e,card_dim:n}).template);return r.on("click",function(i){i.stopPropagation(),t.onMiniTreeClick?t.onMiniTreeClick.call(this,i,e):Pr(t.store,{d:e})}),r.node()}function Yd(e,t){let n=t.card_dim,r=$e("svg:g").html(Ra({d:e,card_dim:n,card_display:t.card_display}).template);return r.on("click",function(i){i.stopPropagation(),t.onCardClick?t.onCardClick.call(this,i,e):Pr(t.store,{d:e})}),r.node()}function Xd(e,t){if(e.data.to_add)return;let n=t.card_dim;return $e("svg:g").html(Zd({d:e,image:e.data.data.avatar||null,card_dim:n,maleIcon:void 0,femaleIcon:void 0}).template).node()}function ra(e,t,n=!1){e&&(n?t.insertBefore(e,t.firstChild):t.appendChild(e))}function Wd(e,t,n,r){if(!t.hasOwnProperty("_toggle"))return;let i=e.querySelector(".card"),o=i.querySelector(".card-inner"),a=e.querySelector(".card").offsetWidth;e.querySelector(".card").offsetHeight;let s,c,u={};if(t.spouse){let h=t.spouse,f=h.data.main?"main":h.parent.data.id;if(s=h.data._tgdp_sp[f][t.data.id]<0,u.top=60,u.left=t.sx-t.x-30+a/2,n&&(u.top=t.sy-t.x+4,u.left=a/2+4,Math.abs(t.sx-t.y)<10&&(u.left=a-4)),c=h._toggle_id_sp?h._toggle_id_sp[t.data.id]:-1,c===-1)return}else{let h=t.data.main?"main":t.parent.data.id;s=t.data._tgdp[h]<0,u.top=-65,u.left=-30+a/2,n&&(u.top=5,u.left=-55),c=t._toggle_id}if(o.style.zIndex=1,I(i).append("div").attr("class","f3-toggle-div").attr("style","cursor: pointer; width: 60px; height: 60px;position: absolute; z-index: -1;").style("top",u.top+"px").style("left",u.left+"px").on("click",h=>{if(h.stopPropagation(),t.spouse){let f=t.spouse,l=f.data.main?"main":f.parent.data.id;f.data._tgdp_sp[l].hasOwnProperty(t.data.id)||console.error("no toggle",t,f);let p=f.data._tgdp_sp[l][t.data.id];p<0?p=new Date().getTime():p=-new Date().getTime(),f.data._tgdp_sp[l][t.data.id]=p}else{let f=t.data.main?"main":t.parent.data.id,l=t.data._tgdp[f];l<0?l=new Date().getTime():l=-new Date().getTime(),t.data._tgdp[f]=l}r()}).append("div").html(s?$d():Id()).select("svg").classed("f3-toggle-icon",!0).style("color",s?"#585656":"#61bf52").style("padding","0"),I(i).select(".f3-toggle-icon .f3-small-circle").style("fill","#fff"),I(i).select(".f3-toggle-icon").append("text").attr("transform",s?"translate(10.6, 14.5)":"translate(4.1, 14.5)").attr("fill","#fff").attr("font-size","7px").text("C"+c),s){let h;t.is_ancestry?n?h="translate(5, -30)rotate(-90)":h="translate(0, -10)":n?h="translate(11, -22)rotate(90)":h="translate(-7, -32)rotate(180)",I(i).select(".f3-toggle-div").insert("div").html(ka()).select("svg").attr("style","position: absolute; z-index: -1;top: 0;left: 0;border-radius: 0;").style("width","66px").style("height","112px").attr("transform",h).attr("viewBox","0 0 72 125").select("line").attr("y1",t.is_ancestry?"62":"92")}}function Jd(e){let t=e.style==="default"?u:e.style==="imageCircleRect"?c:e.style==="imageCircle"?d:e.style==="imageRect"?h:e.style==="rect"?f:u;return function(_){if(this.innerHTML=`
    <div class="card ${l(_).join(" ")}" data-id="${_.tid}" style="transform: translate(-50%, -50%); pointer-events: auto;">
      ${e.mini_tree?s(_):""}
      ${e.cardInnerHtmlCreator&&!_.data._new_rel_data?e.cardInnerHtmlCreator(_):t(_)}
    </div>
    `,this.querySelector(".card").addEventListener("click",w=>e.onCardClick(w,_)),e.onCardUpdate&&e.onCardUpdate.call(this,_),e.onCardMouseenter&&I(this).select(".card").on("mouseenter",w=>e.onCardMouseenter(w,_)),e.onCardMouseleave&&I(this).select(".card").on("mouseleave",w=>e.onCardMouseleave(w,_)),_.duplicate&&v(this,_),e.duplicate_branch_toggle&&Wd(this,_,e.store.state.is_horizontal,e.store.updateTree),location.origin.includes("localhost")&&(_.__node=this.querySelector(".card"),_.__label=_.data.data["first name"],_.data.to_add)){let w=_.spouse||_.coparent||null;w&&I(this).select(".card").attr("data-to-add",w.data.data["first name"])}};function n(_){return`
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
      ${e.card_display.map(w=>`<div>${w(_.data)}</div>`).join("")}
    `}function a(_){let w=[];return w.push(`data-rel-type="${_.data._new_rel_data.rel_type}"`),["son","daughter"].includes(_.data._new_rel_data.rel_type)&&w.push(`data-other-parent-id="${_.data._new_rel_data.other_parent_id}"`),`<div ${w.join(" ")}>${_.data._new_rel_data.label}</div>`}function s(_){return!e.mini_tree||_.data.to_add||_.data._new_rel_data||_.all_rels_displayed?"":`<div class="mini-tree">${ka()}</div>`}function c(_){return _.data.data[e.cardImageField]?d(_):f(_)}function u(_){return r(_)}function d(_){return n(_)}function h(_){return r(_)}function f(_){return i(_)}function l(_){let w=[];return _.data.data.gender==="M"?w.push("card-male"):_.data.data.gender==="F"?w.push("card-female"):w.push("card-genderless"),w.push(`card-depth-${_.is_ancestry?-_.depth:_.depth}`),_.data.main&&w.push("card-main"),_.data._new_rel_data&&w.push("card-new-rel"),_.data.to_add&&w.push("card-to-add"),_.data.unknown&&w.push("card-unknown"),w}function p(){let _='style="';if(e.card_dim.w||e.card_dim.h)_+=`width: ${e.card_dim.w}px; min-height: ${e.card_dim.h}px;`,e.card_dim.height_auto?_+="height: auto;":_+=`height: ${e.card_dim.h}px;`;else return"";return _+='"',_}function g(){let _='style="position: relative;';if(e.card_dim.img_w||e.card_dim.img_h||e.card_dim.img_x||e.card_dim.img_y)_+=`width: ${e.card_dim.img_w}px; height: ${e.card_dim.img_h}px;`,_+=`left: ${e.card_dim.img_x}px; top: ${e.card_dim.img_y}px;`;else return"";return _+='"',_}function m(_){return _.data._new_rel_data?`<div class="person-icon" ${g()}>${Sd()}</div>`:`<div class="person-icon" ${g()}>${e.defaultPersonIcon?e.defaultPersonIcon(_):wa()}</div>`}function y(_){return`<div class="f3-card-duplicate-tag">x${_.duplicate}</div>`}function v(_,w){I(_).on("mouseenter",z=>{I(_.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",$=>$.data.id===w.data.id)}),I(_).on("mouseleave",z=>{I(_.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",!1)})}}function Pa(e,t){if(e.querySelector("defs#f3CardDef"))return;e.insertAdjacentHTML("afterbegin",`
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
    `);function n(r,i,o){let{w:a,h:s}=r,c=i,u=o||[],d=g=>u.includes(g),h=d("lx")?"M0,0":`M0,${c} Q 0,0 5,0`,f=d("rx")?`H${a}`:`H${a-c} Q ${a},0 ${a},5`,l=d("ry")?`V${s}`:`V${s-c} Q ${a},${s} ${a-c},${s}`,p=d("ly")?"H0":`H${c} Q 0,${s} 0,${s-c}`;return`${h} ${f} ${l} ${p} z`}}function Qd(e,t){e.querySelector("defs#f3CardDef")&&e.querySelector("defs#f3CardDef").remove(),Pa(e,t)}function eh(e){return e=t(e),Pa(e.svg,e.card_dim),function(n){let r=n.data.data.gender==="M"?"card-male":n.data.data.gender==="F"?"card-female":"card-genderless",i=e.card_dim,o=$e("svg:g").attr("class",`card ${r}`).attr("transform",`translate(${[-i.w/2,-i.h/2]})`);o.append("g").attr("class","card-inner").attr("clip-path","url(#card_clip)"),this.innerHTML="",this.appendChild(o.node()),o.on("click",function(a){a.stopPropagation(),e.onCardClick.call(this,a,n)}),n.data._new_rel_data?(gn(ta({d:n,card_dim:i,is_new:n.data.to_add}).template,o.node(),!0),gn(Ud({d:n,card_dim:i,label:n.data._new_rel_data.label}).template,this.querySelector(".card-inner"),!0),I(this.querySelector(".card-inner")).append("g").attr("class","card-edit-icon").attr("fill","currentColor").attr("transform",`translate(-1,2)scale(${i.img_h/22})`).html(xa())):(gn(ta({d:n,card_dim:i,is_new:n.data.to_add}).template,o.node(),!0),gn(Ra({d:n,card_dim:i,card_display:e.card_display}).template,this.querySelector(".card-inner"),!1),e.img&&ra(na.cardImage(n,e),this.querySelector(".card")),e.mini_tree&&ra(na.miniTree(n,e),this.querySelector(".card"),!0)),e.onCardUpdate&&e.onCardUpdate.call(this,n)};function t(n){let r={img:!0,mini_tree:!0,link_break:!1,card_dim:{w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5}};n||(n={});for(let i in r)typeof n[i]>"u"&&(n[i]=r[i]);return n}}function th(e,t,n){let r=t.find(d=>d.id===e),i={};return o(r.id,"self",0),a(i),n.show_in_law&&s(i,t),c(i),i;function o(d,h,f,l=void 0){if(!d||i[d])return;h&&(i[d]=h);let g=t.find(m=>m.id===d).rels;if(h==="self")g.parents.forEach(m=>o(m,"parent",f-1,d)),(g.spouses||[]).forEach(m=>o(m,"spouse",f)),(g.children||[]).forEach(m=>o(m,"child",f+1));else if(h==="parent")g.parents.forEach(m=>o(m,"grandparent",f-1,d)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"sibling",f+1)});else if(h!=="spouse")if(h==="child")(g.children||[]).forEach(m=>o(m,"grandchild",f+1));else if(h==="sibling")(g.children||[]).forEach(m=>o(m,"nephew",f+1));else if(h==="grandparent")l||console.error(`${h} should have prev_rel_id`),g.parents.forEach(m=>o(m,"great-grandparent",f-1,d)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"uncle",f+1)});else if(h.includes("grandchild"))(g.children||[]).forEach(m=>o(m,mn(h,f+1),f+1));else if(h.includes("great-grandparent"))l||console.error(`${h} should have prev_rel_id`),g.parents.forEach(m=>o(m,mn(h,f-1),f-1,d)),(g.children||[]).forEach(m=>{if(l&&l===m)return;let y=Na(f+1);y===0?o(m,"granduncle",f+1):y>0?o(m,mn("granduncle",f+1),f+1):console.error(`${h} should have great_count > -1`)});else if(h==="nephew")(g.children||[]).forEach(m=>o(m,"grandnephew",f+1));else if(h.includes("grandnephew"))(g.children||[]).forEach(m=>o(m,mn(h,f+1),f+1));else if(h==="uncle")(g.children||[]).forEach(m=>o(m,"1st Cousin",f+1));else if(h==="granduncle")(g.children||[]).forEach(m=>o(m,"1st Cousin 1x removed",f+1));else if(h.includes("great-granduncle")){let m=f+1,y=Math.abs(m);(g.children||[]).forEach(v=>o(v,`1st Cousin ${y}x removed`,m))}else h.slice(4).startsWith("Cousin")?(g.children||[]).forEach(m=>{let y=f+1,v=Math.abs(y),_=+h[0];y===0?o(m,`${kr(_+1)} Cousin`,y):y<0?o(m,`${kr(_+1)} Cousin ${v}x removed`,y):y>0&&o(m,`${kr(_)} Cousin ${v}x removed`,y)}):console.error(`${h} not found`)}function a(d){let h=[];Object.keys(d).forEach(f=>{let l=d[f];if(l.includes("child")||l==="spouse")return;let p=La(r.id,f,t);if(!p)return console.error(`${t.find(g=>g.id===f).data} not found in main_ancestry`);p.is_half_kin&&h.push(f)}),h.forEach(f=>{d[f]=`Half ${d[f]}`})}function s(d,h){Object.keys(d).forEach(f=>{let l=d[f],p=h.find(g=>g.id===f);if(l==="spouse"){let g=[];p.rels.parents.forEach(m=>(u(m).rels.children||[]).forEach(y=>g.push(y))),g.forEach(m=>{d[m]||(d[m]="sibling-in-law")})}l==="sibling"&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]="sibling-in-law")}),l==="child"&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]="child-in-law")}),l==="uncle"&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]="uncle-in-law")}),l.includes("Cousin")&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]=`${l} in-law`)})})}function c(d){Object.keys(d).forEach(h=>{let f=d[h],p=t.find(g=>g.id===h).data.gender;if(f.includes("parent")){let m=p==="M"?"father":p==="F"?"mother":"parent";d[h]=d[h].replace("parent",m)}else if(f.includes("sibling")){let m=p==="M"?"brother":p==="F"?"sister":"sibling";d[h]=d[h].replace("sibling",m)}else if(f.includes("child")){let m=p==="M"?"son":p==="F"?"daughter":"child";d[h]=d[h].replace("child",m)}else if(f.includes("uncle")){let m=p==="M"?"uncle":p==="F"?"aunt":"aunt/uncle";d[h]=d[h].replace("uncle",m)}else if(f.includes("nephew")){let m=p==="M"?"nephew":p==="F"?"niece":"neice/nephew";d[h]=d[h].replace("nephew",m)}})}function u(d){return t.find(h=>h.id===d)}}function La(e,t,n){let r=c(e),i,o,a;if(d(t),h(t),s(t),!i)return null;return{found:i,is_ancestor:o,is_half_kin:a};function s(l){if(i)return;if(l===e){o=!0,i=l,a=!1;return}let g=n.find(v=>v.id===l).rels,m=u(g),y=r.find(v=>v[0]&&m[0]&&v[0]===m[0]||v[1]&&m[1]&&v[1]===m[1]);if(y){i=m.filter((v,_)=>v===y[_]),a=f(m,y);return}g.parents.forEach(v=>s(v))}function c(l){let p=[];return g(l),p;function g(m){let v=n.find(_=>_.id===m).rels;p.push(u(v)),v.parents.forEach(_=>g(_))}}function u(l){return l.parents}function d(l){let p=n.find(m=>m.id===l);r.find(m=>m[0]===p.id||m[1]===p.id)&&(o=!0,i=l,a=!1)}function h(l){(n.find(g=>g.id===e).rels.spouses||[]).includes(l)&&(i=[e,l])}function f(l,p){return l.some((g,m)=>g!==p[m])||p.some((g,m)=>g!==l[m])}}function kr(e){let t=["st","nd","rd"];return t[e-1]?e+t[e-1]:e+"th"}function Na(e){return Math.abs(e)-2}function mn(e,t){let n=Na(t);return e.includes("great-")&&(e=e.split("great-")[1]),n===1?`great-${e}`:n>1?`${n}x-great-${e}`:(console.error(`${e} should have great_count > 1`),e)}function nh(e,t,n,r){var i;let o,a=r[t].toLowerCase();if(a.includes("in-law")){o=t;let E=n.find(b=>b.id===o);a.includes("sister")||a.includes("brother")?t=e:t=(i=E.rels.spouses)===null||i===void 0?void 0:i.find(b=>r[b]&&!r[b].includes("in-law"))}let s=La(e,t,n);if(!s)return console.error(`${t} not found in main_ancestry`);let c=s.is_ancestor?s.found:s.found[0],u=n.find(E=>E.id===c),d=Ue(u,m),h=d.descendants().map(E=>E.data.id),f=y(e,h),l=y(t,h);g(d);let p=d.descendants().map(E=>{let b={id:E.data.id,data:JSON.parse(JSON.stringify(E.data.data)),kinship:r[E.data.id],rels:{parents:[],spouses:[],children:[]}};return E.children&&E.children.length>0&&(b.rels.children=E.children.map(k=>k.data.id)),b});return p.length>0&&!s.is_ancestor&&!s.is_half_kin&&v(p),o&&_(p),p;function g(E){E.children=(E.children||[]).filter(b=>!!(f.includes(b.data.id)||l.includes(b.data.id))),E.children.forEach(b=>g(b)),E.children.length===0&&delete E.children}function m(E){return[...E.rels.children||[]].map(k=>n.find(M=>M.id===k)).filter(k=>k)}function y(E,b){let k=[E];return M(E),k;function M(D){n.find(x=>x.id===D).rels.parents.forEach(x=>{b.includes(x)&&(k.push(x),M(x))})}}function v(E){let b=E[0];if(!s)return console.error(`${t} not found in main_ancestry`);let k=c===s.found[0]?s.found[1]:s.found[0];b.rels.spouses=[k];let M=n.find(H=>H.id===k),D={id:M.id,data:JSON.parse(JSON.stringify(M.data)),kinship:r[M.id],rels:{spouses:[b.id],children:b.rels.children,parents:[]}};E.push(D),(b.rels.children||[]).forEach(H=>{let q=n.find(R=>R.id===H),x=E.find(R=>R.id===H);x.rels.parents=[...q.rels.parents]})}function _(E){a.includes("sister")||a.includes("brother")?z(E):w(E)}function w(E){let b=E.find(H=>H.id===t),k=o;b.rels.spouses=[k];let M=n.find(H=>H.id===k),D={id:M.id,data:JSON.parse(JSON.stringify(M.data)),kinship:r[M.id],rels:{spouses:[b.id],children:[],parents:[]}};E.push(D)}function z(E){var b;let k=E.find(R=>R.id===t),M=$(o);E.push({id:o,data:JSON.parse(JSON.stringify(M.data)),kinship:r[o],rels:{spouses:[],children:[],parents:[]}});let D=[];M.rels.parents.forEach(R=>($(R).rels.children||[]).forEach(C=>D.push(C)));let H=(b=$(t).rels.spouses)===null||b===void 0?void 0:b.find(R=>D.includes(R));k.rels.spouses=[H];let q=$(H),x={id:q.id,data:JSON.parse(JSON.stringify(q.data)),kinship:r[q.id],rels:{spouses:[k.id],children:[],parents:[]}};E.push(x),M.rels.parents.forEach(R=>{let C=$(R),A=C.data.gender==="M"?"Father-in-law":C.data.gender==="F"?"Mother-in-law":"Parent-in-law",T={id:C.id,data:JSON.parse(JSON.stringify(C.data)),kinship:A,rels:{spouses:[],children:[H,o],parents:[]}},P=M.rels.parents.find(L=>L!==L);P&&T.rels.parents.push(P),E.unshift(T)})}function $(E){return n.find(b=>b.id===E)}}function Oa(e,t,n){let r=e.id;n.forEach(a=>{a.rels.parents.includes(r)&&(a.rels.parents[a.rels.parents.indexOf(r)]=t),a.rels.spouses&&a.rels.spouses.includes(r)&&(a.rels.spouses=a.rels.spouses.filter(s=>s!==r),a.rels.spouses.includes(t)||a.rels.spouses.push(t)),a.rels.children&&a.rels.children.includes(r)&&(a.rels.children=a.rels.children.filter(s=>s!==r),a.rels.children.includes(t)||a.rels.children.push(t))});let i=n.find(a=>a.id===t),o=n.find(a=>a.id===r);if(!o)throw new Error("New rel not found");if(!i)throw new Error("Link rel not found");if((o.rels.children||[]).forEach(a=>{i.rels.children||(i.rels.children=[]),i.rels.children.includes(a)||i.rels.children.push(a)}),(o.rels.spouses||[]).forEach(a=>{i.rels.spouses||(i.rels.spouses=[]),i.rels.spouses.includes(a)||i.rels.spouses.push(a)}),i.rels.parents.length===0)i.rels.parents=[...o.rels.parents];else{let a=i.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="M"}),s=i.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="F"}),c=o.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="M"}),u=o.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="F"});c&&(a?(console.error("link rel already has father"),i.rels.parents[i.rels.parents.indexOf(a)]=c):i.rels.parents.push(c)),u&&(s?(console.error("link rel already has mother"),i.rels.parents[i.rels.parents.indexOf(s)]=u):i.rels.parents.push(u))}n.splice(n.findIndex(a=>a.id===r),1)}function rh(e,t){let n=e._new_rel_data?t.find(s=>s.id===e._new_rel_data.rel_id):null,r=o(e,t),i=a(e,t);if(e._new_rel_data&&["son","daughter"].includes(e._new_rel_data.rel_type)){if(!n)throw new Error("Rel datum not found");i.push(...a(n,t))}return t.filter(s=>s.id!==e.id&&s.id!==n?.id&&!s._new_rel_data&&!s.to_add&&!s.unknown).filter(s=>!r.includes(s.id)).filter(s=>!i.includes(s.id)).filter(s=>!(s.rels.spouses||[]).includes(e.id));function o(s,c){let u=[];return d(s),u;function d(h){h.rels.parents.forEach(f=>{if(f){u.push(f);let l=c.find(p=>p.id===f);if(!l)throw new Error("Parent not found");d(l)}})}}function a(s,c){let u=[];return d(s),u;function d(h){(h.rels.children?[...h.rels.children]:[]).forEach(l=>{u.push(l);let p=c.find(g=>g.id===l);if(!p)throw new Error("Child not found");d(p)})}}}function ih({datum:e,store:t,fields:n,postSubmitHandler:r,addRelative:i,removeRelative:o,deletePerson:a,onCancel:s,editFirst:c,link_existing_rel_config:u,onFormCreation:d,no_edit:h,onSubmit:f,onDelete:l,canEdit:p,canDelete:g}){let m=g?g(e):!0;(p?p(e):!0)||(h=!0,m=!1);let v,_={datum_id:e.id,fields:[],onSubmit:b,onCancel:s,onFormCreation:d,no_edit:h,gender_field:w()};if(e._new_rel_data)v=Object.assign(Object.assign({},_),{title:e._new_rel_data.label,new_rel:!0,editable:!0});else{if(!i)throw new Error("addRelative is required");if(!o)throw new Error("removeRelative is required");v=Object.assign(Object.assign({},_),{onDelete:M,addRelative:()=>i.activate(e),addRelativeCancel:()=>i.onCancel(),addRelativeActive:i.is_active,removeRelative:()=>o.activate(e),removeRelativeCancel:()=>o.onCancel(),removeRelativeActive:o.is_active,editable:!1,can_delete:m})}return(e._new_rel_data||e.to_add||e.unknown)&&u&&(v.linkExistingRelative=E(e,t.getData(),u)),h?v.editable=!1:c&&(v.editable=!0),n.forEach(D=>{D.type==="rel_reference"?z(D):D.type==="select"?$(D):v.fields.push({id:D.id,type:D.type,label:D.label,initial_value:e.data[D.id]})}),v;function w(){return{id:"gender",type:"switch",label:"Gender",initial_value:e.data.gender,disabled:!1,options:[{value:"M",label:"Male"},{value:"F",label:"Female"}]}}function z(D){D.getRelLabel||console.error("getRelLabel is not set"),D.rel_type==="spouse"&&(e.rels.spouses||[]).forEach(H=>{let q=t.getDatum(H);if(!q)throw new Error("Spouse not found");let x=`${D.id}__ref__${H}`,R={id:x,type:"rel_reference",label:D.label,rel_id:H,rel_label:D.getRelLabel(q),initial_value:e.data[x],rel_type:D.rel_type};v.fields.push(R)})}function $(D){if(!D.options&&!D.optionCreator)return console.error("optionCreator or options is not set for field",D);let H={id:D.id,type:D.type,label:D.label,initial_value:e.data[D.id],placeholder:D.placeholder,options:D.options||D.optionCreator(e)};v.fields.push(H)}function E(D,H,q){if(!q)throw new Error("link_existing_rel_config is required");return{title:q.title,select_placeholder:q.select_placeholder,options:rh(D,H).map(R=>({value:R.id,label:q.linkRelLabel(R)})).sort((R,C)=>typeof R.label=="string"&&typeof C.label=="string"?R.label.localeCompare(C.label):R.label<C.label?-1:1),onSelect:k}}function b(D){f?f(D,e,H,()=>r({})):(D.preventDefault(),H(),r({}));function H(){let q=new FormData(D.target);_a(e,t.getData(),q)}}function k(D){let H=D.target.value;r({link_rel_id:H})}function M(){l?l(e,()=>a(),()=>r({delete:!0})):(a(),r({delete:!0}))}}function oh(e,t){t.forEach(n=>{let r=n._new_rel_data;r&&r.rel_type==="spouse"&&(n.data.gender=n.data.gender==="M"?"F":"M")})}function ah(e){for(let t=e.length-1;t>=0;t--){let n=e[t];n._new_rel_data&&(e.forEach(r=>{r.rels.parents.includes(n.id)&&r.rels.parents.splice(r.rels.parents.indexOf(n.id),1),r.rels.children&&r.rels.children.includes(n.id)&&r.rels.children.splice(r.rels.children.indexOf(n.id),1),r.rels.spouses&&r.rels.spouses.includes(n.id)&&r.rels.spouses.splice(r.rels.spouses.indexOf(n.id),1)}),e.splice(t,1))}}function sh(e,t,n,r){let i={parent:!0,spouse:!0,child:!0};r&&(i=Object.assign(i,r(e))),e.rels.spouses||(e.rels.spouses=[]),e.rels.children||(e.rels.children=[]),i.parent&&o(),i.spouse&&(a(),s()),i.child&&c();function o(){let u=e.rels.parents,d=u.find(p=>{var g;return((g=t.find(m=>m.id===p))===null||g===void 0?void 0:g.data.gender)==="M"}),h=u.find(p=>{var g;return((g=t.find(m=>m.id===p))===null||g===void 0?void 0:g.data.gender)==="F"});if(u.length<2&&!d){let p=ye({data:{gender:"M"},rels:{children:[e.id]}});p._new_rel_data={rel_type:"father",label:n.father,rel_id:e.id},e.rels.parents.push(p.id),t.push(p)}if(u.length<2&&!h){let p=ye({data:{gender:"F"},rels:{children:[e.id]}});p._new_rel_data={rel_type:"mother",label:n.mother,rel_id:e.id},e.rels.parents.push(p.id),t.push(p)}let f=t.find(p=>p.id===e.rels.parents[0]),l=t.find(p=>p.id===e.rels.parents[1]);f.rels.spouses||(f.rels.spouses=[]),l.rels.spouses||(l.rels.spouses=[]),f.rels.spouses.includes(l.id)||f.rels.spouses.push(l.id),l.rels.spouses.includes(f.id)||l.rels.spouses.push(f.id),f.rels.children||(f.rels.children=[]),l.rels.children||(l.rels.children=[]),f.rels.children.includes(e.id)||f.rels.children.push(e.id),l.rels.children.includes(e.id)||l.rels.children.push(e.id)}function a(){if(e.rels.spouses||(e.rels.spouses=[]),e.rels.children){let u;e.rels.children.forEach(d=>{let h=t.find(f=>f.id===d);if(h.rels.parents.length===1){let l=t.find(p=>p.id===h.rels.parents[0]).data.gender==="M"?"F":"M";u||(u=ye({data:{gender:l},rels:{spouses:[e.id]}})),u._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},u.rels.children.push(h.id),e.rels.spouses.push(u.id),h.rels.parents.push(u.id),t.push(u)}})}}function s(){e.rels.spouses||(e.rels.spouses=[]);let u=e.data.gender==="M"?"F":"M",d=ye({data:{gender:u},rels:{spouses:[e.id]}});d._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},e.rels.spouses.push(d.id),t.push(d)}function c(){e.rels.children||(e.rels.children=[]),e.rels.spouses||(e.rels.spouses=[]),e.rels.spouses.forEach(u=>{let d=t.find(l=>l.id===u);d.rels.children||(d.rels.children=[]);let h=ye({data:{gender:"M"},rels:{parents:[e.id,d.id]}});h._new_rel_data={rel_type:"son",label:n.son,other_parent_id:d.id,rel_id:e.id},d.rels.children.push(h.id),e.rels.children.push(h.id),t.push(h);let f=ye({data:{gender:"F"},rels:{parents:[e.id,d.id]}});f._new_rel_data={rel_type:"daughter",label:n.daughter,other_parent_id:d.id,rel_id:e.id},d.rels.children.push(f.id),e.rels.children.push(f.id),t.push(f)})}return t}var lh=(e,t,n)=>new Er(e,t,n),Er=class{constructor(t,n,r){return this.store=t,this.onActivate=n,this.cancelCallback=r,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this.addRelLabels=this.addRelLabelsDefault(),this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;this.datum=t;let r=this.datum.data.gender;sh(t,this.getStoreData(),this.addRelLabels,this.canAdd),n.updateTree({}),this.onChange=i,this.onCancel=()=>o(this);function i(a,s){a?._new_rel_data?s?.link_rel_id?Oa(a,s.link_rel_id,n.getData()):delete a._new_rel_data:a.id===t.id?a.data.gender!==r&&(r=a.data.gender,oh(a,n.getData())):console.error("Something went wrong")}function o(a){a.is_active&&(a.is_active=!1,a.store.state.one_level_rels=!1,a.cleanUp(),a.cancelCallback(a.datum),a.datum=null,a.onChange=null,a.onCancel=null)}}setAddRelLabels(t){if(typeof t!="object"){console.error("add_rel_labels must be an object");return}for(let n in t){let r=n;this.addRelLabels[r]=t[r]}return this}setCanAdd(t){return this.canAdd=t,this}addRelLabelsDefault(){return{father:"Add Father",mother:"Add Mother",spouse:"Add Spouse",son:"Add Son",daughter:"Add Daughter"}}getStoreData(){return this.store.getData()}cleanUp(t){return t||(t=this.store.getData()),ah(t),t}},ch=(e,t,n,r)=>new Mr(e,t,n,r),Mr=class{constructor(t,n,r,i){return this.store=t,this.onActivate=n,this.cancelCallback=r,this.modal=i,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;n.updateTree({}),this.datum=t,this.onChange=r.bind(this),this.onCancel=i.bind(this);function r(o,a){let s=f(o),c=t.rels;s==="parent"?u.call(this):s==="spouse"?d.call(this):s==="children"&&h.call(this);function u(){let l=o.data.id,p=n.getDatum(l);if(!p)throw new Error("Parent not found");if(!p.rels.children)throw new Error("Parent has no children");p.rels.children=p.rels.children.filter(g=>g!==t.id),c.parents=c.parents.filter(g=>g!==l),a()}function d(){let l=o.data;p()?g.call(this):m.call(this,!0);function p(){return(l.rels.children||[]).some(v=>{let _=n.getDatum(v);if(!_)throw new Error("Child not found");return!!_.rels.parents.includes(l.id)})}function g(){let y=t.data.gender==="M"?"f3-male-bg":t.data.gender==="F"?"f3-female-bg":null,v=l.data.gender==="M"?"f3-male-bg":l.data.gender==="F"?"f3-female-bg":null,_=$e("div").html(`
            <p>You are removing a spouse relationship. Since there are shared children, please choose which parent should keep them in the family tree.</p>
            <div class="f3-modal-options">
              <button data-option="assign-to-current" class="f3-btn ${y}">Keep children with current person</button>
              <button data-option="assign-to-spouse" class="f3-btn ${v}">Keep children with spouse</button>
            </div>
          `);_.selectAll('[data-option="assign-to-current"]').on("click",()=>{m(!0),this.modal.close()}),_.selectAll('[data-option="assign-to-spouse"]').on("click",()=>{m(!1),this.modal.close()}),this.modal.activate(_.node())}function m(y){o.data.rels.spouses=o.data.rels.spouses.filter(w=>w!==t.id),c.spouses=c.spouses.filter(w=>w!==o.data.id);let v=y?t:o.data,_=y?o.data:t;(c.children||[]).forEach(w=>{let z=n.getDatum(w);if(!z)throw new Error("Child not found");z.rels.parents.includes(_.id)&&(z.rels.parents=z.rels.parents.filter($=>$!==_.id))}),_.rels.children&&(_.rels.children=_.rels.children.filter(w=>!(v.rels.children||[]).includes(w))),a()}}function h(){if(!c.children)throw new Error("Children not found");c.children=c.children.filter(l=>l!==o.data.id),o.data.rels.parents=o.data.rels.parents.filter(l=>l!==t.id),a()}function f(l){if(l.is_ancestry){if(t.rels.parents.includes(l.data.id))return"parent"}else if(l.spouse){if(!t.rels.spouses)throw new Error("Spouses not found");if(t.rels.spouses.includes(l.data.id))return"spouse"}else{if(!t.rels.children)throw new Error("Children not found");if(t.rels.children.includes(l.data.id))return"children"}return null}}function i(){if(this.is_active){if(this.is_active=!1,this.store.state.one_level_rels=!1,!this.datum)throw new Error("Datum not found");this.cancelCallback(this.datum),this.datum=null,this.onChange=null,this.onCancel=null}}}};function uh(e){return new Ar(e)}var Ar=class{constructor(t){this.cont=t,this.active=!1,this.onClose=null,this.modal_cont=I(this.cont).append("div").attr("class","f3-modal").node(),I(this.modal_cont).style("display","none"),this.create()}create(){let t=I(this.modal_cont);t.html(`
      <div class="f3-modal-content">
        <span class="f3-modal-close">&times;</span>
        <div class="f3-modal-content-inner"></div>
        <div class="f3-modal-content-bottom"></div>
      </div>
    `),t.select(".f3-modal-close").on("click",()=>{this.close()}),t.on("click",n=>{n.target==t.node()&&this.close()})}activate(t,{boolean:n,onAccept:r,onCancel:i}={}){this.reset();let o=I(this.modal_cont).select(".f3-modal-content-inner").node();if(typeof t=="string"?o.innerHTML=t:o.appendChild(t),n){if(!r)throw new Error("onAccept is required");if(!i)throw new Error("onCancel is required");I(this.modal_cont).select(".f3-modal-content-bottom").html(`
        <button class="f3-modal-accept f3-btn">Accept</button>
        <button class="f3-modal-cancel f3-btn">Cancel</button>
      `),I(this.modal_cont).select(".f3-modal-accept").on("click",()=>{r(),this.reset(),this.close()}),I(this.modal_cont).select(".f3-modal-cancel").on("click",()=>{this.close()}),this.onClose=i}this.open()}reset(){this.onClose=null,I(this.modal_cont).select(".f3-modal-content-inner").html(""),I(this.modal_cont).select(".f3-modal-content-bottom").html("")}open(){this.modal_cont.style.display="block",this.active=!0}close(){this.modal_cont.style.display="none",this.active=!1,this.onClose&&this.onClose()}},fh=(e,t)=>new Tr(e,t),Tr=class{constructor(t,n){return this.cont=t,this.store=n,this.fields=[{type:"text",label:"first name",id:"first name"},{type:"text",label:"last name",id:"last name"},{type:"text",label:"birthday",id:"birthday"},{type:"text",label:"avatar",id:"avatar"}],this.is_fixed=!0,this.no_edit=!1,this.onChange=null,this.editFirst=!1,this.postSubmit=null,this.onFormCreation=null,this.createFormEdit=null,this.createFormNew=null,this.formCont=this.getFormContDefault(),this.modal=this.setupModal(),this.addRelativeInstance=this.setupAddRelative(),this.removeRelativeInstance=this.setupRemoveRelative(),this.history=this.createHistory(),this}open(t){t.rels||(t=t.data),this.addRelativeInstance.is_active?n(this):this.removeRelativeInstance.is_active?r(this,this.store.getTreeDatum(t.id)):this.cardEditForm(t);function n(i){t._new_rel_data?i.cardEditForm(t):(i.addRelativeInstance.onCancel(),i.cardEditForm(t),i.store.updateMainId(t.id),i.store.updateTree({}))}function r(i,o){if(!o)throw new Error("Tree datum not found");if(!i.removeRelativeInstance.datum)throw new Error("Remove relative datum not found");if(!i.removeRelativeInstance.onCancel)throw new Error("Remove relative onCancel not found");if(!i.removeRelativeInstance.onChange)throw new Error("Remove relative onChange not found");if(t.id===i.removeRelativeInstance.datum.id)i.removeRelativeInstance.onCancel(),i.cardEditForm(t);else{let a=function(){i.removeRelativeInstance.onCancel(),i.updateHistory(),i.store.updateTree({})};i.removeRelativeInstance.onChange(o,a.bind(i))}}}setupAddRelative(){return lh(this.store,()=>t(this),r=>n(this,r));function t(r){r.removeRelativeInstance.is_active&&r.removeRelativeInstance.onCancel()}function n(r,i){r.store.updateMainId(i.id),r.store.updateTree({}),r.openFormWithId(i.id)}}setupRemoveRelative(){return ch(this.store,t.bind(this),n.bind(this),this.modal);function t(){this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),r(this.cont,!0)}function n(i){r(this.cont,!1),this.store.updateMainId(i.id),this.store.updateTree({}),this.openFormWithId(i.id)}function r(i,o){I(i).select("#f3Canvas").classed("f3-remove-relative-active",o)}}createHistory(){let t=$a(this.store,this._getStoreDataCopy.bind(this),i.bind(this)),n=this.cont.querySelector(".f3-nav-cont");if(!n)throw new Error("Nav cont not found");let r=Da(n,t);return t.changed(),r.updateButtons(),Object.assign(Object.assign({},t),{controls:r});function i(){var o;console.log("historyUpdateTree"),this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),this.removeRelativeInstance.is_active&&this.removeRelativeInstance.onCancel(),this.store.updateTree({initial:!1}),this.history.controls.updateButtons(),this.openFormWithId((o=this.store.getMainDatum())===null||o===void 0?void 0:o.id),this.onChange&&this.onChange()}}openWithoutRelCancel(t){this.cardEditForm(t)}getFormContDefault(){let t=I(this.cont).select("div.f3-form-cont").node();return t||(t=I(this.cont).append("div").classed("f3-form-cont",!0).node()),{el:t,populate(n){t.innerHTML="",t.appendChild(n)},open(){I(t).classed("opened",!0)},close(){I(t).classed("opened",!1).html("")}}}setFormCont(t){return this.formCont=t,this}cardEditForm(t){let n={},r=t?._new_rel_data;r?n.onCancel=()=>this.addRelativeInstance.onCancel():(n.addRelative=this.addRelativeInstance,n.removeRelative=this.removeRelativeInstance,n.deletePerson=()=>{Nr(t,this.store.getData()),this.openFormWithId(this.store.getLastAvailableMainDatum().id),this.store.updateTree({})});let i=ih(Object.assign({store:this.store,datum:t,postSubmitHandler:s=>a(this,s),fields:this.fields,onCancel:()=>{},editFirst:this.editFirst,no_edit:this.no_edit,link_existing_rel_config:this.link_existing_rel_config,onFormCreation:this.onFormCreation,onSubmit:this.onSubmit,onDelete:this.onDelete,canEdit:this.canEdit,canDelete:this.canDelete},n)),o=r?(this.createFormNew||Aa)(i,this.closeForm.bind(this)):(this.createFormEdit||Ta)(i,this.closeForm.bind(this));this.formCont.populate(o),this.openForm();function a(s,c){if(s.addRelativeInstance.is_active){s.addRelativeInstance.onChange(t,c),s.postSubmit&&s.postSubmit(t,s.store.getData());let u=s.addRelativeInstance.datum;if(!u)throw new Error("Active datum not found");s.store.updateMainId(u.id),s.openWithoutRelCancel(u)}else(t.to_add||t.unknown)&&c?.link_rel_id?(Oa(t,c.link_rel_id,s.store.getData()),s.store.updateMainId(c.link_rel_id),s.openFormWithId(c.link_rel_id)):c?.delete||(s.postSubmit&&s.postSubmit(t,s.store.getData()),s.openFormWithId(t.id));s.is_fixed||s.closeForm(),s.store.updateTree({}),s.updateHistory()}}openForm(){this.formCont.open()}closeForm(){this.formCont.close(),this.store.updateTree({})}fixed(){return this.is_fixed=!0,this.formCont.el&&I(this.formCont.el).style("position","relative"),this}absolute(){return this.is_fixed=!1,this.formCont.el&&I(this.formCont.el).style("position","absolute"),this}setCardClickOpen(t){return t.setOnCardClick((n,r)=>{this.isAddingRelative()?this.open(r.data):this.isRemovingRelative()?this.open(r.data):(this.open(r.data),t.onCardClickDefault(n,r))}),this}openFormWithId(t){if(t){let n=this.store.getDatum(t);if(!n)throw new Error("Datum not found");this.openWithoutRelCancel(n)}else{let n=this.store.getMainDatum();if(!n)throw new Error("Main datum not found");this.openWithoutRelCancel(n)}}setNoEdit(){return this.no_edit=!0,this}setEdit(){return this.no_edit=!1,this}setFields(t){let n=[];if(!Array.isArray(t))return console.error("fields must be an array"),this;for(let r of t)typeof r=="string"?n.push({type:"text",label:r,id:r}):typeof r=="object"?r.id?n.push(r):console.error("fields must be an array of objects with id property"):console.error("fields must be an array of strings or objects");return this.fields=n,this}setOnChange(t){return this.onChange=t,this}setCanEdit(t){return this.canEdit=t,this}setCanDelete(t){return this.canDelete=t,this}setCanAdd(t){return this.addRelativeInstance.setCanAdd(t),this}addRelative(t){return t||(t=this.store.getMainDatum()),this.addRelativeInstance.activate(t),this}setupModal(){return uh(this.cont)}setEditFirst(t){return this.editFirst=t,this}isAddingRelative(){return this.addRelativeInstance.is_active}isRemovingRelative(){return this.removeRelativeInstance.is_active}setAddRelLabels(t){return this.addRelativeInstance.setAddRelLabels(t),this}setLinkExistingRelConfig(t){return this.link_existing_rel_config=t,this}setOnFormCreation(t){return this.onFormCreation=t,this}setCreateFormEdit(t){return this.createFormEdit=t,this}setCreateFormNew(t){return this.createFormNew=t,this}_getStoreDataCopy(){let t=JSON.parse(JSON.stringify(this.store.getData()));return this.addRelativeInstance.is_active&&(t=this.addRelativeInstance.cleanUp(t)),t=ba(t),t}getStoreDataCopy(){return this.exportData()}exportData(){let t=this._getStoreDataCopy();return t=Zf(t,this.store.state.legacy_format),t}getDataJson(){return JSON.stringify(this.exportData(),null,2)}updateHistory(){this.history&&(this.history.changed(),this.history.controls.updateButtons()),this.onChange&&this.onChange()}setPostSubmit(t){return this.postSubmit=t,this}setOnSubmit(t){return this.onSubmit=t,this}setOnDelete(t){return this.onDelete=t,this}destroy(){return this.history.controls.destroy(),this.history=null,this.formCont.el&&I(this.formCont.el).remove(),this.addRelativeInstance.onCancel&&this.addRelativeInstance.onCancel(),this.store.updateTree({}),this}};function dh(e,t,n){let r=[];t.data.forEach(f=>{f.coparent&&f.data.data.gender==="F"&&r.push({nodes:[f,f.coparent],id:`${f.data.id}--${f.coparent.data.id}`}),f.spouses&&f.spouses.forEach(l=>r.push({nodes:[l,f],id:`${l.data.id}--${f.data.id}`}))});let i=I(e).select(".links_view").selectAll("g.link-text").data(r,f=>f.id),o=i.exit(),a=i.enter().append("g").attr("class","link-text"),s=a.merge(i),c=(f,l)=>f.spouse&&f.data.data.gender==="F"?f.x-n.node_separation/2:l.spouse&&l.data.data.gender==="M"?l.x+n.node_separation/2:Math.min(f.x,l.x)+n.node_separation/2;o.each(h),a.each(u),s.each(d);function u(f){let[l,p]=f.nodes,g=I(this);g.attr("transform",`translate(${c(l,p)}, ${l.y-3})`).style("opacity",0),g.append("text").style("font-size","12px").style("fill","#fff").style("text-anchor","middle")}function d(f){let[l,p]=f.nodes,g=I(this),m=n.initial?it(t,l,n.transition_time):0;g.select("text").text(n.linkSpouseText(l,p)),g.transition("text").duration(n.transition_time).delay(m).attr("transform",`translate(${c(l,p)}, ${l.y-3})`),g.transition("text-op").duration(100).delay(m+n.transition_time).style("opacity",1)}function h(f){let l=I(this);l.transition("text").duration(100).style("opacity",0).on("end",()=>l.remove())}}function hh(e,t,n={}){return new Ir(e,t,n)}var Ir=class{constructor(t,n,r={}){this.cont=t,this.options=[],this.onSelect=n,this.config=r,this.autocomplete_cont=I(this.cont).append("div").attr("class","f3-autocomplete-cont").node(),this.create()}create(){var t;let n=this;I(this.autocomplete_cont).html(`
      <div class="f3-autocomplete">
        <div class="f3-autocomplete-input-cont">
          <input type="text" placeholder="${((t=this.config)===null||t===void 0?void 0:t.placeholder)||"Search"}">
          <span class="f3-autocomplete-toggle">${Dd()}</span>
        </div>
        <div class="f3-autocomplete-items" tabindex="0"></div>
      </div>
    `);let r=I(this.autocomplete_cont).select(".f3-autocomplete"),i=r.select("input"),o=r.select(".f3-autocomplete-items");r.on("focusout",()=>{setTimeout(()=>{r.node().contains(document.activeElement)||s()},200)}),i.on("focus",()=>{u(),a()}).on("input",a).on("keydown",d),o.on("wheel",h=>h.stopPropagation()),r.select(".f3-autocomplete-toggle").on("click",h=>{h.stopPropagation();let f=r.classed("active");r.classed("active",!f),f?s():(i.node().focus(),a())});function a(){r.classed("active",!0);let h=i.property("value"),f=n.options.filter(g=>g.label.toLowerCase().includes(h.toLowerCase()));f.forEach(l),f.sort(p),c(f);function l(g){let m=g.label.toLowerCase().indexOf(h.toLowerCase());m!==-1?g.label_html=y():g.label_html=g.label;function y(){return g.label.substring(0,m)+"<strong>"+g.label.substring(m,m+h.length)+"</strong>"+g.label.substring(m+h.length)}}function p(g,m){return g.label<m.label?-1:g.label>m.label?1:0}}function s(){r.classed("active",!1),c([])}function c(h){o.selectAll("div.f3-autocomplete-item").data(h,l=>l?.value).join("div").attr("class","f3-autocomplete-item").on("click",(l,p)=>{n.onSelect(p.value)}).html(l=>l.optionHtml?l.optionHtml(l):f(l));function f(l){return`<div class="${l.class?l.class:""}">${l.label_html}</div>`}}function u(){n.options=n.getOptions()}function d(h){let f=o.selectAll("div.f3-autocomplete-item").nodes(),l=f.findIndex(g=>I(g).classed("f3-selected"));if(h.key==="ArrowDown"){h.preventDefault();let g=l<f.length-1?l+1:0;p(f,g)}else if(h.key==="ArrowUp"){h.preventDefault();let g=l>0?l-1:f.length-1;p(f,g)}else if(h.key==="Enter"&&l!==-1){h.preventDefault();let g=I(f[l]).datum();g&&n.onSelect(g.value)}function p(g,m){g.forEach(y=>I(y).classed("f3-selected",!1)),g[m]&&(I(g[m]).classed("f3-selected",!0),g[m].scrollIntoView({block:"nearest"}))}}}setOptionsGetter(t){return this.getOptions=t,this}setOptionsGetterPerson(t,n){return this.getOptions=()=>{let o=[];return t().forEach(s=>{s.to_add||s.unknown||s._new_rel_data||o.find(c=>c.value===s.id)||o.push({label:n(s),value:s.id,optionHtml:r(s)})}),o},this;function r(o){let a=!Lr(o,t());return s=>`
        <div>
          <span style="float: left; width: 10px; height: 10px; margin-right: 10px;" class="f3-${i(o)}-color">${wa()}</span>
          <span>${s.label_html}</span>
          ${a?`<span style="float: right; width: 10px; height: 10px; margin-left: 5px;" title="This profile is not connected to the main profile">${Rd()}</span>`:""}
        </div>
      `}function i(o){return o.data.gender==="M"?"male":o.data.gender==="F"?"female":"genderless"}}destroy(){this.autocomplete_cont.remove()}};function za(e){let t=[];return Array.isArray(e)?e.forEach(n=>{typeof n=="function"?t.push(n):typeof n=="string"?t.push(r=>r.data[n]):Array.isArray(n)&&t.push(r=>n.map(i=>r.data[i]).join(" "))}):typeof e=="function"?t.push(e):typeof e=="string"&&t.push(n=>n.data[e]),t}function ph(e,t,n,r){let i=n.is_ancestry,o=t.data(),a=[],s=[];if(i){let h=[],f=n,l=0;for(;f!==r&&l<100;){l++;let g=o.find(m=>m.spouse===!0&&(m.source===f||m.target===f));if(g){let m=o.filter(v=>Array.isArray(v.target)&&v.target.includes(g.source)&&v.target.includes(g.target)),y=d(m,r);if(!y)break;h.push(g),h.push(y),f=y.source}else{let m=o.filter(v=>Array.isArray(v.target)&&v.target.includes(f)),y=d(m,r);if(!y)break;h.push(y),f=y.source}}t.each(function(g){h.includes(g)&&a.push({link:g,node:this})});let p=u(n,h);e.each(function(g){p.includes(g)&&s.push({card:g,node:this})})}else if(n.spouse&&n.spouse.data===r.data){t.each(function(f){f.target===n&&a.push({link:f,node:this})});let h=[r,n];e.each(function(f){h.includes(f)&&s.push({card:f,node:this})})}else if(n.sibling){t.each(function(f){if(!Array.isArray(n.parents))throw new Error("datum.parents is not an array");f.source===n&&a.push({link:f,node:this}),f.source===r&&Array.isArray(f.target)&&f.target.length===2&&a.push({link:f,node:this}),n.parents.includes(f.source)&&!Array.isArray(f.target)&&n.parents.includes(f.target)&&a.push({link:f,node:this})});let h=[r,n,...n.parents||[]];e.each(function(f){h.includes(f)&&s.push({card:f,node:this})})}else{let h=[],f=n,l=0;for(;f!==r&&l<100;){l++;let g=o.find(m=>m.target===f&&Array.isArray(m.source));if(g){let m=o.find(y=>y.spouse===!0&&c([y.source,y.target],g.source));h.push(g),h.push(m),m?f=m.source:f=g.source[0]}else{let m=o.find(y=>y.target===f&&!Array.isArray(y.source));if(!m)break;h.push(m),f=m.source}}t.each(function(g){h.includes(g)&&a.push({link:g,node:this})});let p=u(r,h);e.each(function(g){p.includes(g)&&s.push({card:g,node:this})})}return{cards_node_to_main:s,links_node_to_main:a};function c(h,f){return h.every(l=>f.some(p=>l===p))}function u(h,f){let l=f.filter(m=>m).reduce((m,y)=>(Array.isArray(y.target)?m.push(...y.target):m.push(y.target),Array.isArray(y.source)?m.push(...y.source):m.push(y.source),m),[]),p=[r,n];return g(h),p;function g(m){m.data.rels.children&&m.data.rels.children.forEach(y=>{let v=l.find(_=>_.data.id===y);v&&(p.push(v),g(v))})}}function d(h,f){return h.length===0?null:h.length===1?h[0]:h.find(l=>l.source===f)}}function ia(e,t){return new gh(e,t)}var gh=class{constructor(t,n){return this.cont=t,this.svg=this.cont.querySelector("svg.main_svg"),this.store=n,this.card_display=[r=>`${r.data["first name"]} ${r.data["last name"]}`],this.cardImageField="avatar",this.onCardClick=this.onCardClickDefault,this.style="default",this.mini_tree=!1,this.card_dim={},this}getCard(){return Jd({store:this.store,card_display:this.card_display,cardImageField:this.cardImageField,defaultPersonIcon:this.defaultPersonIcon,onCardClick:this.onCardClick,style:this.style,mini_tree:this.mini_tree,onCardUpdate:this.onCardUpdate,card_dim:this.card_dim,empty_card_label:this.store.state.single_parent_empty_card_label||"",unknown_card_label:this.store.state.unknown_card_label||"",cardInnerHtmlCreator:this.cardInnerHtmlCreator,duplicate_branch_toggle:this.store.state.duplicate_branch_toggle,onCardMouseenter:this.onCardMouseenter?this.onCardMouseenter.bind(this):void 0,onCardMouseleave:this.onCardMouseleave?this.onCardMouseleave.bind(this):void 0})}setCardDisplay(t){return this.card_display=za(t),this}setCardImageField(t){return this.cardImageField=t,this}setDefaultPersonIcon(t){return this.defaultPersonIcon=t,this}setOnCardClick(t){return this.onCardClick=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setStyle(t){return this.style=t,this}setMiniTree(t){return this.mini_tree=t,this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let r=t[n];if(typeof r!="number"&&typeof r!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=r}return this}resetCardDim(){return this.card_dim={},this}setCardInnerHtmlCreator(t){return this.cardInnerHtmlCreator=t,this}setOnHoverPathToMain(){return this.onCardMouseenter=this.onEnterPathToMain.bind(this),this.onCardMouseleave=this.onLeavePathToMain.bind(this),this}unsetOnHoverPathToMain(){return this.onCardMouseenter=void 0,this.onCardMouseleave=void 0,this}onEnterPathToMain(t,n){this.to_transition=n.data.id;let r=this.store.getTreeMainDatum(),i=I(this.cont).select("div.cards_view").selectAll(".card_cont"),o=I(this.cont).select("svg.main_svg .links_view").selectAll(".link"),{cards_node_to_main:a,links_node_to_main:s}=ph(i,o,n,r);return a.forEach(c=>{let u=Math.abs(n.depth-c.card.depth)*200;I(c.node.querySelector("div.card-inner")).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&I(c.node.querySelector("div.card-inner")).classed("f3-path-to-main",!0))}),s.forEach(c=>{let u=Math.abs(n.depth-c.link.depth)*200;I(c.node).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&I(c.node).classed("f3-path-to-main",!0))}),this}onLeavePathToMain(t,n){return this.to_transition=!1,I(this.cont).select("div.cards_view").selectAll("div.card-inner").classed("f3-path-to-main",!1),I(this.cont).select("svg.main_svg .links_view").selectAll(".link").classed("f3-path-to-main",!1),this}};function oa(e,t){return new mh(e,t)}var mh=class{constructor(t,n){return this.cont=t,this.store=n,this.svg=this.cont.querySelector("svg.main_svg"),this.card_dim={w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5},this.card_display=[],this.mini_tree=!0,this.link_break=!1,this.onCardClick=this.onCardClickDefault.bind(this),this}getCard(){return eh({store:this.store,svg:this.svg,card_dim:this.card_dim,card_display:this.card_display,mini_tree:this.mini_tree,link_break:this.link_break,onCardClick:this.onCardClick,onCardUpdate:this.onCardUpdate})}setCardDisplay(t){return this.card_display=za(t),this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let r=t[n];if(typeof r!="number"&&typeof r!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=r}return Qd(this.svg,this.card_dim),this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setMiniTree(t){return this.mini_tree=t,this}setLinkBreak(t){return this.link_break=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setOnCardClick(t){return this.onCardClick=t,this}};function vn(e,t){return new $r(e,t)}var $r=class{constructor(t,n){this.getCard=null,this.transition_time=2e3,this.linkSpouseText=null,this.personSearch=null,this.is_card_html=!1,this.beforeUpdate=null,this.afterUpdate=null,this.cont=_h(t);let{svg:r}=Dr(this.cont);this.svg=r,yh(this.cont);let i=n&&n.length>0?n[0].id:"";return this.store=this.createStore(n,i),this.setOnUpdate(),this.editTreeInstance=null,this}createStore(t,n){return Xf({data:t,main_id:n,node_separation:250,level_separation:150,single_parent_empty_card:!0,is_horizontal:!1})}setOnUpdate(){this.store.setOnUpdate(t=>{this.beforeUpdate&&this.beforeUpdate(t),t=Object.assign({transition_time:this.store.state.transition_time},t||{}),this.is_card_html&&(t=Object.assign({},t||{},{cardHtml:!0})),cd(this.store.getTree(),this.svg,this.getCard(),t||{}),this.linkSpouseText&&dh(this.svg,this.store.getTree(),Object.assign({},t||{},{linkSpouseText:this.linkSpouseText,node_separation:this.store.state.node_separation})),this.afterUpdate&&this.afterUpdate(t)})}updateTree(t={initial:!1}){return this.store.updateTree(t),this}updateData(t){return this.store.updateData(t),this}setCardYSpacing(t){return typeof t!="number"?(console.error("card_y_spacing must be a number"),this):(this.store.state.level_separation=t,this)}setCardXSpacing(t){return typeof t!="number"?(console.error("card_x_spacing must be a number"),this):(this.store.state.node_separation=t,this)}setOrientationVertical(){return this.store.state.is_horizontal=!1,this}setOrientationHorizontal(){return this.store.state.is_horizontal=!0,this}setShowSiblingsOfMain(t){return this.store.state.show_siblings_of_main=t,this}setModifyTreeHierarchy(t){return this.store.state.modifyTreeHierarchy=t,this}setPrivateCardsConfig(t){return this.store.state.private_cards_config=t,this}setLinkSpouseText(t){return this.linkSpouseText=t,this}setSingleParentEmptyCard(t,{label:n="Unknown"}={}){return this.store.state.single_parent_empty_card=t,this.store.state.single_parent_empty_card_label=n,this.editTreeInstance&&this.editTreeInstance.addRelativeInstance.is_active&&this.editTreeInstance.addRelativeInstance.onCancel(),yn(this.store.getData()||[]),this}setCard(t){if(t===ia)return this.setCardHtml();if(t===oa)return this.setCardSvg();throw new Error("Card must be an instance of cardHtml or cardSvg")}setCardHtml(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!0,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="block";let n=ia(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setCardSvg(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!1,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="none";let n=oa(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setTransitionTime(t){return this.store.state.transition_time=t,this}setSortChildrenFunction(t){return this.store.state.sortChildrenFunction=t,this}setSortSpousesFunction(t){return this.store.state.sortSpousesFunction=t,this}setAncestryDepth(t){return this.store.state.ancestry_depth=t,this}setProgenyDepth(t){return this.store.state.progeny_depth=t,this}getMaxDepth(t){return Hf(t,this.store.getData())}calculateKinships(t,n={}){return th(t,this.store.getData(),n)}getKinshipsDataStash(t,n){return nh(t,n,this.store.getData(),this.calculateKinships(t))}setDuplicateBranchToggle(t){return this.store.state.duplicate_branch_toggle=t,this}editTree(){return this.editTreeInstance=fh(this.cont,this.store)}updateMain(t){let n;return t.id?n=t.id:n=t.data.id,this.store.updateMainId(n),this.store.updateTree({}),this}updateMainId(t){return this.store.updateMainId(t),this}getMainDatum(){return this.store.getMainDatum()}setBeforeUpdate(t){return this.beforeUpdate=t,this}setAfterUpdate(t){return this.afterUpdate=t,this}setPersonDropdown(t,{cont:n=this.cont.querySelector(".f3-nav-cont"),onSelect:r,placeholder:i="Search"}={}){r||(r=o.bind(this)),this.personSearch=hh(n,r,{placeholder:i}),this.personSearch.setOptionsGetterPerson(this.store.getData,t);function o(a){let s=this.store.getDatum(a);if(!s)throw new Error("Datum not found");this.editTreeInstance&&this.editTreeInstance.open(s),this.updateMainId(a),this.updateTree({initial:!1})}return this}unSetPersonSearch(){return this.personSearch.destroy(),this.personSearch=null,this}};function _h(e){if(typeof e=="string"&&(e=document.querySelector(e)),!e)throw new Error("cont not found");return e}function yh(e){I(e).append("div").attr("class","f3-nav-cont")}var dg=Object.assign({},rd,{setupHtmlSvg:od,setupReactiveTreeData:ad,getUniqueId:sd});var Fa=`.f3 {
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
}`;var Ha={en:{layoutSection:"Tree layout",cardsSection:"Cards & details",orientation:"Orientation",vertical:"Vertical",horizontal:"Horizontal",cardStyle:"Card style",styleSvg:"Vector",styleCircleRect:"Card + avatar",styleCircle:"Avatar",styleRect:"Compact",ancestryDepth:"Ancestor generations",progenyDepth:"Descendant generations",showSiblings:"Show siblings of root",duplicateToggle:"Duplicate branch toggles",showDates:"Show birth/death years",showAvatars:"Show portraits",showMarriageYears:"Show marriage years",showMarriageYearsDesc:"Vertical layout only",showMiniTree:"Show mini-tree icons",zoomOut:"Zoom out",fitBtn:"Fit",zoomIn:"Zoom in",centerBtn:"Center on root",setRoot:"Show chart for this person",selectedPersonFallback:"Selected person",dismissNotice:"Dismiss",loading:"Loading family chart\u2026",noRoot:"Select a person to display the family chart.",notFound:"Selected person could not be found in this dataset.",empty:"No family members to display.",loadError:"Failed to load family data. Please try again.",chartLabel:"Family tree chart",parentNotice:"Only one parent family is shown per person. Cyclic parent links are omitted.",partialNotice:"Showing a bounded neighborhood from a remote data source.",unknownName:"N.N.",marriagePrefix:"m. ",exportTitle:"Donatso Family Chart"},pl:{layoutSection:"Uk\u0142ad drzewa",cardsSection:"Karty i szczeg\xF3\u0142y",orientation:"Orientacja",vertical:"Pionowo",horizontal:"Poziomo",cardStyle:"Styl kart",styleSvg:"Wektorowe",styleCircleRect:"Karta + zdj\u0119cie",styleCircle:"Zdj\u0119cie",styleRect:"Kompaktowe",ancestryDepth:"Pokolenia przodk\xF3w",progenyDepth:"Pokolenia potomk\xF3w",showSiblings:"Poka\u017C rodze\u0144stwo osoby g\u0142\xF3wnej",duplicateToggle:"Prze\u0142\u0105czniki duplikat\xF3w",showDates:"Poka\u017C lata \u017Cycia",showAvatars:"Poka\u017C portrety",showMarriageYears:"Poka\u017C lata \u015Blub\xF3w",showMarriageYearsDesc:"Tylko uk\u0142ad pionowy",showMiniTree:"Poka\u017C ikony poddrzewa",zoomOut:"Pomniejsz",fitBtn:"Dopasuj",zoomIn:"Powi\u0119ksz",centerBtn:"Wy\u015Brodkuj na osobie g\u0142\xF3wnej",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",selectedPersonFallback:"Wybrana osoba",dismissNotice:"Zamknij",loading:"Wczytywanie drzewa rodzinnego\u2026",noRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 drzewo rodzinne.",notFound:"Nie znaleziono wybranej osoby w tym zbiorze danych.",empty:"Brak os\xF3b do wy\u015Bwietlenia.",loadError:"Nie uda\u0142o si\u0119 wczyta\u0107 danych rodzinnych. Spr\xF3buj ponownie.",chartLabel:"Wykres drzewa rodzinnego",parentNotice:"Dla ka\u017Cdej osoby pokazano najwy\u017Cej jedn\u0105 rodzin\u0119 rodzic\xF3w. Pomini\u0119to cykliczne powi\u0105zania.",partialNotice:"Wy\u015Bwietlanie ograniczonego otoczenia ze zdalnego \u017Ar\xF3d\u0142a danych.",unknownName:"N.N.",marriagePrefix:"\u015Bl. ",exportTitle:"Drzewo rodzinne Donatso"}};function te(e){return e.toLowerCase().startsWith("pl")?Ha.pl:Ha.en}function St(e,t){return e<t?`${e}|${t}`:`${t}|${e}`}function bn(e,t="en"){let n=e.name.full?.trim();if(n)return n;let r=e.name.given?.trim()??"",i=e.name.surname?.trim()??"",o=[r,i].filter(Boolean).join(" ").trim();return o||te(t).unknownName}function bh(e,t,n){let r=new Set,i=[t];for(;i.length>0;){let o=i.pop();if(o===e)return!0;if(r.has(o))continue;r.add(o);let a=n.get(o);if(a)for(let s of a)r.has(s)||i.push(s)}return!1}function xn(e,t={}){let n=t.locale??"en",r=te(n),i=t.showDates??!0,o=t.showAvatars??!0,a=t.avatarsByPersonId,s=ii(e),c=new Map,u=new Map,d=new Map,h=new Map,f=new Map,l=new Map,p=new Map,g=!1,m=new Map,y=($,E)=>{let b=$.get(E);return b||(b=new Set,$.set(E,b)),b},v=0;for(let $ of e.individuals){if(!c.has($.id)){let b=`p${v++}`;c.set($.id,b),u.set(b,$.id)}let E=c.get($.id);y(d,E),y(h,E),y(f,E)}for(let $ of e.families){let E=$.husb&&s.peopleById.has($.husb)?c.get($.husb):void 0,b=$.wife&&s.peopleById.has($.wife)?c.get($.wife):void 0;if(E&&b&&E!==b&&(y(h,E).add(b),y(h,b).add(E),$.marriage?.date)){let M=$t($.marriage.date,{locale:n});M&&y(l,St(E,b)).add(M)}let k=[E,b].filter(M=>!!M);if(k.length)for(let M of $.children){if(!c.has(M))continue;let D=p.get(M)??new Map;D.set($.id,k),p.set(M,D)}}let _=new Intl.Collator(n,{numeric:!0});for(let[$,E]of l)m.set($,r.marriagePrefix+[...E].sort(_.compare).join(", "));let w=new Map;for(let[$,E]of p){let b=s.peopleById.get($).famc.find(k=>E.has(k));w.set($,b??[...E.keys()].sort()[0]),E.size>1&&(g=!0)}for(let[$,E]of[...w].sort((b,k)=>b[1]<k[1]?-1:b[1]>k[1]?1:0)){let b=c.get($);for(let k of p.get($).get(E)){if(bh(b,k,d)){g=!0;continue}y(d,b).add(k),y(f,k).add(b)}}return{data:e.individuals.map($=>{let E=c.get($.id),b=bn($,n),k=i?ri($.birth,$.death,{locale:n}):"",M=o?a?.get($.id):void 0,D=M&&M.startsWith("blob:")?M:void 0,H=$.sex==="M"||$.sex==="F"?$.sex:"U";return{id:E,data:{gender:H,fullName:b,lifespan:k,birthPlace:$.birth?.place?.trim()??"",occupation:$.occupations?.[0]?.trim()??"",...D?{avatar:D}:{}},rels:{parents:[...d.get(E)??[]],spouses:[...h.get(E)??[]],children:[...f.get(E)??[]]}}}),omittedParentLinks:g,marriageLabels:m,personToInternalId:c,internalToPersonId:u}}var wn={orientation:"vertical",cardStyle:"svg",ancestryDepth:4,progenyDepth:3,showSiblings:!0,duplicateToggle:!0,showDates:!0,showAvatars:!0,showMarriageYears:!0,showMiniTree:!0};function zr(e){let t=te(e);return{sections:[{id:"layout",title:t.layoutSection,fields:[{key:"orientation",type:"select",label:t.orientation,options:[{value:"vertical",label:t.vertical},{value:"horizontal",label:t.horizontal}],default:"vertical"},{key:"cardStyle",type:"select",label:t.cardStyle,options:[{value:"svg",label:t.styleSvg},{value:"imageCircleRect",label:t.styleCircleRect},{value:"imageCircle",label:t.styleCircle},{value:"rect",label:t.styleRect}],default:"svg"},{key:"ancestryDepth",type:"number",label:t.ancestryDepth,min:1,max:8,step:1,default:4},{key:"progenyDepth",type:"number",label:t.progenyDepth,min:1,max:8,step:1,default:3},{key:"showSiblings",type:"boolean",label:t.showSiblings,default:!0},{key:"duplicateToggle",type:"boolean",label:t.duplicateToggle,default:!0}]},{id:"cards",title:t.cardsSection,fields:[{key:"showDates",type:"boolean",label:t.showDates,default:!0},{key:"showAvatars",type:"boolean",label:t.showAvatars,default:!0},{key:"showMarriageYears",type:"boolean",label:t.showMarriageYears,description:t.showMarriageYearsDesc,default:!0},{key:"showMiniTree",type:"boolean",label:t.showMiniTree,default:!0}]}]}}function ot(e){return e.orientation==="horizontal"?"horizontal":"vertical"}function kn(e){let t=String(e.cardStyle??"svg");return t==="imageCircleRect"||t==="imageCircle"||t==="rect"?t:"svg"}function ve(e,t,n){let r=Number(e[t]??n);return Number.isFinite(r)?Math.max(1,Math.min(8,Math.round(r))):n}var Et=450;function Cn(e,t){let{style:n,settings:r,marriageLabels:i,interactive:o,onCardClick:a,isCardSelected:s}=t,c=ot(r);c==="horizontal"?(e.setOrientationHorizontal(),e.setCardXSpacing(n==="svg"?320:280),e.setCardYSpacing(n==="svg"?130:160)):(e.setOrientationVertical(),e.setCardXSpacing(n==="svg"?340:300),e.setCardYSpacing(n==="svg"?155:180)),e.setAncestryDepth(ve(r,"ancestryDepth",4)),e.setProgenyDepth(ve(r,"progenyDepth",3)),e.setShowSiblingsOfMain(!!r.showSiblings),e.setDuplicateBranchToggle(!!r.duplicateToggle),e.setSingleParentEmptyCard(!1),e.setTransitionTime(o?Et:0),typeof e.setBeforeUpdate=="function"&&e.setBeforeUpdate(()=>{let y=e.store?.getTree?.();if(y?.data)for(let v of y.data){let _=v;Number.isFinite(_.x)||(_.x=0),Number.isFinite(_.y)||(_.y=0),Number.isFinite(_.psx)||(_.psx=_.x),Number.isFinite(_.psy)||(_.psy=_.y)}}),r.showMarriageYears&&c==="vertical"?e.setLinkSpouseText((y,v)=>i.get(St(y.data.id,v.data.id))??""):e.setLinkSpouseText(null);let u=!!r.showDates,d=!!r.showMiniTree,h=264,f=76,l=76,p=h-l-12,g=y=>{let v=y.querySelectorAll(".card-text text tspan");for(let _ of v){if(typeof _.getComputedTextLength!="function")continue;let w=_.textContent??"";if(!w)continue;let z=0;try{z=_.getComputedTextLength()}catch{continue}if(z<=p||z===0)continue;let $=1,E=w.length;for(;$<E;){let b=Math.ceil(($+E)/2);_.textContent=`${w.slice(0,b).trimEnd()}\u2026`,_.getComputedTextLength()<=p?$=b:E=b-1}_.textContent=`${w.slice(0,$).trimEnd()}\u2026`}},m=(y,v)=>{let _=y.querySelector(".card");if(!_)return;let w=v.data.data,z=w.fullName||v.data.id,$=w.lifespan?`${z} (${w.lifespan})`:z,E=!!s?.(v.data.id);_.setAttribute("data-id",v.data.id),_.setAttribute("tabindex","0"),_.setAttribute("role","button"),_.setAttribute("aria-label",$),_.setAttribute("aria-pressed",E?"true":"false"),_.classList.toggle("oaks-selected",E),n==="svg"&&g(_)};if(n==="svg"){let y=e.setCardSvg();y.setCardDim({w:h,h:f,text_x:l,text_y:19,img_w:60,img_h:60,img_x:8,img_y:8}),y.setMiniTree(d);let v=[_=>Dt(_.data.fullName||_.id)];u&&v.push(_=>Dt(_.data.lifespan||"")),v.push(_=>Dt(_.data.birthPlace||_.data.occupation||"")),y.setCardDisplay(v),o&&(a&&y.setOnCardClick(a),y.setOnCardUpdate(function(_){m(this,_)}))}else{let y=e.setCardHtml();y.setStyle(n),y.setMiniTree(d),y.setCardImageField("avatar");let v=[_=>lt(_.data.fullName||_.id)];u&&v.push(_=>lt(_.data.lifespan||"")),y.setCardDisplay(v),o&&(a&&y.setOnCardClick(a),y.setOnHoverPathToMain(),y.setOnCardUpdate(function(_){m(this,_)}))}}function xh(e,t){let n=e==="dark",i=Ot(t,n?"#0f172a":"#f8fafc"),o=t!==void 0?hi(i,n):n;return`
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
  `}async function wh(e){let t=()=>new Promise(n=>{requestAnimationFrame(()=>n())});for(let n=0;n<20;n++){await t();let r=e.querySelectorAll("g.card_cont");if(r.length===0)continue;let i=!0;for(let o of r){let a=o.getAttribute("transform")??"";if(o.style.opacity!=="1"||a.includes("undefined")){i=!1;break}}if(i){await t();return}}}async function kh(e,t,n){if(!e.currentRootId||!e.loadedData.individuals.some(a=>a.id===e.currentRootId))throw new Error("Nothing to export");let r=n??e.currentTheme,i=null,o=null;e.mountedCardStyle==="svg"&&(i=e.chartContainer.querySelector("svg.main_svg"));try{if(!i){o=document.createElement("div"),o.className="fc-root fc-chart f3",o.dataset.theme=r,o.style.position="fixed",o.style.left="-99999px",o.style.top="0",o.style.width="1200px",o.style.height="800px",document.body.appendChild(o);let _=xn(e.loadedData,{locale:e.currentLocale,showDates:!!e.currentSettings.showDates,showAvatars:!!e.currentSettings.showAvatars,avatarsByPersonId:e.avatarsByPersonId}),w=vn(o,_.data);Cn(w,{style:"svg",settings:e.currentSettings,marriageLabels:_.marriageLabels,interactive:!1});let z=_.personToInternalId.get(e.currentRootId);if(!z)throw new Error("Nothing to export");w.updateMainId(z),w.updateTree({initial:!0,tree_position:"fit",transition_time:0}),i=o.querySelector("svg.main_svg"),i&&await wh(i)}if(!i)throw new Error("SVG canvas is not available");let a=i.querySelector("g.view"),s=a?a.getBBox():{x:0,y:0,width:900,height:600},c=s.width>0&&s.height>0?s:{x:0,y:0,width:900,height:600},u=40,d=Math.floor(c.x-u),h=Math.floor(c.y-u),f=Math.max(200,Math.ceil(c.width+u*2)),l=Math.max(150,Math.ceil(c.height+u*2)),p=i.cloneNode(!0);p.removeAttribute("style"),p.querySelectorAll(".card_family_tree, .mini-tree, .f3-toggle-div").forEach(_=>{_.remove()}),p.querySelectorAll("[tabindex], [role], [aria-label], [aria-pressed], .oaks-selected").forEach(_=>{_.removeAttribute("tabindex"),_.removeAttribute("role"),_.removeAttribute("aria-label"),_.removeAttribute("aria-pressed"),_.classList.remove("oaks-selected")});let g=p.querySelector("g.view");g&&(g.removeAttribute("style"),g.removeAttribute("transform"),g.querySelectorAll("g.card_cont, path.link, g.link-text").forEach(_=>{_.style.opacity="1"})),p.setAttribute("viewBox",`${d} ${h} ${f} ${l}`),p.setAttribute("width",String(f)),p.setAttribute("height",String(l));let y=Ot(t,r==="dark"?"#0f172a":"#f8fafc"),v=document.createElementNS("http://www.w3.org/2000/svg","rect");return v.setAttribute("x",String(d)),v.setAttribute("y",String(h)),v.setAttribute("width",String(f)),v.setAttribute("height",String(l)),v.setAttribute("fill",y),p.insertBefore(v,p.firstChild),{svg:p,cleanup:()=>{o?.remove()}}}catch(a){throw o?.remove(),a}}async function Ba(e,t,n){if(t!=="svg"&&t!=="png"&&t!=="print-html")throw new Error(`Unsupported export format: ${t}`);if(n?.scale!==void 0&&(typeof n.scale!="number"||!Number.isFinite(n.scale)||n.scale<=0))throw new Error(`Invalid export scale: ${String(n.scale)}`);let r=t==="print-html"?"light":e.currentTheme,i=t==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#f8fafc",o=Ot(n?.backgroundColor,i),{svg:a,cleanup:s}=await kh(e,o,r),c=xh(r,o),u=(e.currentRootId||"donatso").replace(/[^a-zA-Z0-9_-]+/g,"_");try{if(t==="svg")return{mimeType:"image/svg+xml",data:await Pt(a,{inlineBlobImages:!0,css:c}),filename:`${u}-donatso-family-chart.svg`};if(t==="png")return{mimeType:"image/png",data:await ai(a,{scale:n?.scale??2,backgroundColor:o,inlineBlobImages:!0,css:c}),filename:`${u}-donatso-family-chart.png`};if(t==="print-html"){let d=await Pt(a,{inlineBlobImages:!0,css:c}),h=lt(n?.title??te(e.currentLocale).exportTitle);return{mimeType:"text/html",data:`<!doctype html>
<html lang="${e.currentLocale.toLowerCase().startsWith("pl")?"pl":"en"}">
<head>
<meta charset="utf-8" />
<title>${h}</title>
<style>
  @page { margin: 12mm; size: landscape; }
  html, body { margin: 0; padding: 0; background: ${o}; }
  svg { width: 100%; height: auto; max-height: 100vh; display: block; }
</style>
</head>
<body>${d}</body>
</html>`,filename:`${u}-donatso-family-chart.html`}}throw new Error(`Unsupported export format: ${t}`)}finally{s()}}var qa=`:root {
  --fc-bg: var(--oaks-canvas, #f8fafc);
  --fc-fg: var(--oaks-text, #0f172a);
  --fc-link: #94a3b8;
  --fc-male: #3b6e8c;
  --fc-female: #a85b6d;
  --fc-unknown: #64748b;
  --fc-card-text: #ffffff;
  --fc-main-outline: #0f172a;
  --fc-path-outline: #334155;
  --fc-selected-outline: var(--oaks-selection, #0f172a);
  --fc-selected-soft: var(--oaks-selection-soft, rgba(15, 23, 42, 0.14));
  --fc-selected-shadow: var(--oaks-selection-shadow, drop-shadow(0 0 4px rgba(15, 23, 42, 0.48)));
  --fc-duplicate-outline: var(--oaks-warn-border, #d97706);
}

[data-theme='dark'] {
  --fc-link: #64748b;
  --fc-male: #43728f;
  --fc-female: #a45666;
  --fc-unknown: #475569;
  --fc-main-outline: #cbd5e1;
  --fc-path-outline: #e2e8f0;
  --fc-selected-outline: var(--oaks-selection, #f8fafc);
  --fc-selected-soft: var(--oaks-selection-soft, rgba(248, 250, 252, 0.22));
  --fc-selected-shadow: var(
    --oaks-selection-shadow,
    drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))
  );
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
  stroke: var(--fc-selected-outline) !important;
  stroke-width: 3.5px !important;
  filter: var(--fc-selected-shadow);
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
  box-shadow: 0 0 0 4px var(--fc-selected-soft);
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

.fc-chart.f3 svg.main_svg .card.oaks-selected .card-main-outline {
  stroke: var(--fc-main-outline) !important;
  stroke-dasharray: 6 4;
}

.fc-chart.f3 div.card-main.oaks-selected .card-inner {
  box-shadow:
    inset 0 0 0 2px var(--fc-main-outline),
    0 0 0 4px var(--fc-selected-soft);
}

/* OAKS Canvas Chrome overrides */

.oaks-toolbar,
.oaks-selection-pill,
.oaks-notice {
  z-index: 20;
}

/* Reserve room for four 44px touch targets, gaps, padding and both insets. */
.fc-root .oaks-selection-pill {
  box-sizing: border-box;
  max-width: min(360px, calc(100% - 244px));
}
@media (max-width: 520px) {
  .fc-root .oaks-selection-pill {
    bottom: 76px;
    max-width: calc(100% - 28px);
    flex-wrap: wrap;
  }
}
`;function Sh(e,t){return n=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n]}function Eh(e){let t=e;if(t.__zoomObj)return t;let n=e.parentNode;return n?.__zoomObj?n:null}function Va(e){let t=Eh(e.svg),n=t?.__zoomObj;if(!t||!n)return;n.interpolate(Sh);let r=n.filter();n.filter(function(i){return i.type==="dblclick"&&i.target?.closest(".card")?!1:r.call(this,i)})}function Mh(e){try{let t=Ct.getCurrentZoom(e);if(t&&Number.isFinite(t.k)&&t.k>0)return t.k}catch{}return 1}function Ah(e,t){return{...e,y:e.y*t}}function Mt(e,t){let n=e.store.getTreeMainDatum();if(!n)return;let r=Mh(e.svg);Ct.cardToMiddle({datum:Ah(n,r),svg:e.svg,svg_dim:e.svg.getBoundingClientRect(),scale:r,transition_time:t})}function Fr(e,t,n){t==="main_to_middle"?(e.updateTree({tree_position:"inherit"}),Mt(e,n)):e.updateTree({tree_position:"fit"})}function Th(e){let t=document.createElement("div");t.className="fc-root";let n=document.createElement("div");n.className="fc-chart f3",n.setAttribute("role","region");let r=Tn(),i=Tn(),o="en",a="light",s=Nt(wn),c=null,u=null,d=null,h={individuals:[],families:[]},f=!1,l=!1,p=!1,g=!1,m=!1,y=!1,v=null,_=null,w=null,z=new Map,$=new Map,E=null,b=new Map,k=new Map,M=null,D=null,H=null,q=null,x=!1,R=!1,C=null,A=!1,T=null,P=null;function L(){return!!v&&!!c&&w===c&&!m&&!y}function O(S){return S?z.get(S)??null:null}function N(S){return S?$.get(S)??null:null}function V(S){let B=n.querySelector("svg.main_svg");B&&(g=!0,Ct.manualZoom({amount:S,svg:B,transition_time:180}))}let K=te(o);n.setAttribute("aria-label",K.chartLabel);let j=si({labels:{zoomOut:K.zoomOut,zoomFit:K.fitBtn,zoomIn:K.zoomIn,center:K.centerBtn},onZoomOut:()=>V(.8),onFit:()=>{g=!1,v?.updateTree({tree_position:"fit"})},onZoomIn:()=>V(1.25),onCenter:()=>{v&&Mt(v,Et)}}),X=li(),W=ci(),ie=ui();t.append(n,j.element,X.element,W.element,ie.element);function Me(){let S=te(o);n.setAttribute("aria-label",S.chartLabel),j.setLabels({zoomOut:S.zoomOut,zoomFit:S.fitBtn,zoomIn:S.zoomIn,center:S.centerBtn}),Lt(a),Ae(),Te()}function Ae(){let S=te(o);if(!L()||!f&&!l){W.hide();return}W.show([f&&S.partialNotice,l&&S.parentNotice].filter(Boolean).join(" "),S.dismissNotice)}function Te(){let S=te(o);if(!L()||!u||u===c){i.cancel(),X.update(null);return}let B=u,F=h.individuals.find(re=>re.id===B)??k.get(B),J=F?bn(F,o):S.selectedPersonFallback;if(X.update({label:J,actionLabel:S.setRoot,onAction:()=>be(B)}),!F&&M){let re=M;i.run(async ee=>{let ae=await re.getPeople({ids:[B],depth:0},{signal:ee.signal});if(!ee.isCurrent()||u!==B)return;let Z=ae.data.individuals.find(Y=>Y.id===B);Z&&(k.set(B,Z),X.update({label:bn(Z,o),actionLabel:te(o).setRoot,onAction:()=>be(B)}))}).catch(ee=>{Pe(ee)})}}function U(S){S?(w=null,i.cancel(),ie.show(S),n.style.visibility="hidden",j.element.hidden=!0,X.update(null)):(ie.hide(),n.style.visibility="visible",j.element.hidden=!1)}function G(S){return u!==null&&N(S)===u}function Q(){n.querySelectorAll(".card[data-id]").forEach(S=>{let B=G(S.getAttribute("data-id"));S.classList.toggle("oaks-selected",B),S.setAttribute("aria-pressed",B?"true":"false")})}function oe(S){!S||!M||(u=S,M.selectPerson(S),Q(),Te())}function be(S){if(!M||S===c)return;u=S,g=!1,M.selectPerson(S),M.setRootPerson(S);let B=O(S);L()&&M.init.sourceInfo.isEager&&v&&B&&h.individuals.some(F=>F.id===S)&&(c=S,w=S,v.updateMainId(B),Fr(v,"main_to_middle",Et)),Q(),Te()}function Sn(S,B){if(S.defaultPrevented||R)return;let F=N(B.data.id);F&&oe(F)}async function Hr(S,B,F){if(!s.showAvatars)return!1;E||(E=oi(B,{maxWidth:160,maxHeight:160}));let J=new Set,re=v?.store?.getTree?.()?.data;if(re)for(let Y of re){let le=N(Y.data?.id);le&&J.add(le)}let ee=Y=>Y===c?0:J.has(Y)?1:2,ae=S.individuals.filter(Y=>Y.primaryMediaId&&!b.has(Y.id)).sort((Y,le)=>ee(Y.id)-ee(le.id)).slice(0,60);if(ae.length===0)return!1;let Z=!1;return await Promise.all(ae.map(async Y=>{if(F.aborted||!Y.primaryMediaId||!E)return;let le=await E.get(Y.primaryMediaId,{signal:F});le&&!F.aborted&&(b.set(Y.id,le),Z=!0)})),Z}function Br(S,B,F){if(B==="inherit"){S.updateTree({tree_position:"inherit",...F!==void 0?{transition_time:F}:{}});return}if(F!==void 0){B==="main_to_middle"?(S.updateTree({tree_position:"inherit",transition_time:F}),Mt(S,F)):S.updateTree({tree_position:"fit",transition_time:F});return}Fr(S,B,Et)}function Ke(S,B="fit",F={}){let J=te(o);if(!c){U(J.noRoot),Ae();return}if(h.individuals.length===0){U(J.empty),Ae();return}if(!h.individuals.some(Ie=>Ie.id===c)){U(J.notFound),Ae();return}let ee=c;U(null);let ae=kn(s),Z=O(ee);if(S==="focus"&&v&&_===ae&&Z){w!==ee&&(w=ee,v.updateMainId(Z),Br(v,B,F.transitionTime)),Ae(),Q(),Te();return}let Y=xn(h,{locale:o,showDates:!!s.showDates,showAvatars:!!s.showAvatars,avatarsByPersonId:b});z=Y.personToInternalId,$=Y.internalToPersonId,l=Y.omittedParentLinks;let le=z.get(ee),at=Ie=>Cn(Ie,{style:ae,settings:s,marriageLabels:Y.marriageLabels,interactive:!0,onCardClick:Sn,isCardSelected:G});S==="recreate"||!v||_!==ae?(n.replaceChildren(),v=vn(n,Y.data),Va(v),_=ae,at(v),v.updateMainId(le),v.updateTree({initial:!0,transition_time:0,tree_position:"fit"}),B==="main_to_middle"&&Mt(v,0)):(S==="configure"?at(v):s.showMarriageYears&&ot(s)==="vertical"?v.setLinkSpouseText((Ie,st)=>Y.marriageLabels.get(St(Ie.data.id,st.data.id))??""):v.setLinkSpouseText(null),v.updateData(Y.data),v.updateMainId(le),Br(v,B,F.transitionTime)),w=ee,Ae(),Q(),Te()}async function Ua(S,B={}){await r.run(async F=>{let J=te(o);if(m=!!c,y=!1,W.hide(),!c){U(J.noRoot);return}let re=S.init.sourceInfo.isEager,ee=B.mode??"data";d||U(J.loading);try{if(re){if(!d){let Z=await S.getAll({signal:F.signal});if(!F.isCurrent())return;d=Z.data,f=In(Z,S.init.sourceInfo)}h=d}else{let Z=ve(s,"ancestryDepth",4),Y=ve(s,"progenyDepth",3),[le,at,Ie]=await Promise.all([S.getAncestors({personId:c,generations:Z},{signal:F.signal}),S.getDescendants({personId:c,generations:Y},{signal:F.signal}),S.getPeople({ids:[c],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:F.signal})]);if(!F.isCurrent())return;let st=An(le.data,at.data);st=An(st,Ie.data),h=st,f=[le,at,Ie].some(Za=>In(Za,S.init.sourceInfo)),ee==="focus"&&(ee="data")}m=!1,y=!1}catch(Z){if(!F.isCurrent())return;m=!1,y=!0,Pe(Z)||console.warn("donatso-family-chart-oaks: failed to load genealogy data",Z),U(te(o).loadError),W.hide();return}let ae=B.position??"fit";Ke(p?"recreate":ee,ae),p=!1,L()&&Hr(h,S,F.signal).then(Z=>{Z&&F.isCurrent()&&Ke("data",g?"inherit":ae,{transitionTime:0})}).catch(Z=>{Pe(Z)||console.warn("donatso-family-chart-oaks: avatar hydration failed",Z)})})}let At=0;function En(S,B){let F=++At;t.setAttribute("aria-busy","true"),Ua(S,B).catch(()=>{F===At&&(y=!0,U(te(o).loadError))}).finally(()=>{F===At&&(m=!1,t.setAttribute("aria-busy","false"))})}function qr(){g=!0}function Vr(S){C!==null&&(clearTimeout(C),C=null),R=!1,x=!1,q={x:S.clientX,y:S.clientY},S.target?.closest(".card")||(g=!0)}function Ur(S){if(!q)return;let B=S.clientX-q.x,F=S.clientY-q.y;B*B+F*F>16&&(g=!0,x=!0,q=null)}function Tt(){q=null,x&&(x=!1,R=!0,C!==null&&clearTimeout(C),C=setTimeout(()=>{C=null,R=!1},0))}function Kr(S){if(R){R=!1,C!==null&&(clearTimeout(C),C=null),S.preventDefault(),S.stopPropagation();return}let F=S.target?.closest(".card_family_tree, .mini-tree");if(!F)return;let J=F.closest(".card[data-id]"),re=N(J?.getAttribute("data-id"));re&&(S.preventDefault(),S.stopPropagation(),be(re))}function jr(S){let B=S.target;if(B?.closest(".f3-toggle-div"))return;let F=B?.closest(".card[data-id]"),J=N(F?.getAttribute("data-id"));J&&(S.preventDefault(),S.stopPropagation(),window.getSelection()?.removeAllRanges(),be(J))}function Zr(S){let B=S.target?.closest(".card[data-id]"),F=N(B?.getAttribute("data-id"));F&&(S.key==="Enter"?(S.preventDefault(),be(F)):(S.key===" "||S.key==="Spacebar")&&(S.preventDefault(),oe(F)))}function Ka(){A||(n.addEventListener("wheel",qr,{passive:!0}),n.addEventListener("pointerdown",Vr),n.addEventListener("pointermove",Ur),n.addEventListener("pointerup",Tt),n.addEventListener("pointercancel",Tt),n.addEventListener("click",Kr,!0),n.addEventListener("dblclick",jr,!0),n.addEventListener("keydown",Zr),A=!0)}function ja(){A&&(n.removeEventListener("wheel",qr),n.removeEventListener("pointerdown",Vr),n.removeEventListener("pointermove",Ur),n.removeEventListener("pointerup",Tt),n.removeEventListener("pointercancel",Tt),n.removeEventListener("click",Kr,!0),n.removeEventListener("dblclick",jr,!0),n.removeEventListener("keydown",Zr),A=!1,q=null,x=!1,R=!1,C!==null&&(clearTimeout(C),C=null))}return{async onInit(S,B){Lt(S.theme),T=Rt(Fa,"oaks-family-chart-upstream-css"),P=Rt(qa,"oaks-family-chart-plugin-css");let F=e??document.getElementById("app");return F&&t.parentElement!==F&&F.replaceChildren(t),M=B,o=S.locale,a=S.theme,c=S.rootPersonId,u=S.selectedPersonId,s=Nt(wn,S.settings),d=null,h={individuals:[],families:[]},f=!1,p=!1,l=!1,m=!1,y=!1,w=null,z.clear(),$.clear(),W.resetDismissed(),g=!1,i.cancel(),k.clear(),E?.clear(),E=null,b.clear(),Ka(),H!==null&&(cancelAnimationFrame(H),H=null),D?.disconnect(),typeof ResizeObserver<"u"&&(D=new ResizeObserver(()=>{let J=n.getBoundingClientRect();J.width<=0||J.height<=0||g||!L()||(H!==null&&cancelAnimationFrame(H),H=requestAnimationFrame(()=>{H=null;let re=n.getBoundingClientRect();re.width<=0||re.height<=0||!g&&v&&L()&&v.updateTree({tree_position:"fit",transition_time:0})}))}),D.observe(n)),Me(),En(B,{mode:"recreate",position:"fit"}),{settingsSchema:zr(o),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(S,B){c=S,g=!1,En(B,{mode:"focus",position:"main_to_middle"})},onSelectedPersonChange(S){u=S,Q(),Te()},async onSettingsChange(S,B){let F=s;s=Nt(wn,S);let J=ve(s,"ancestryDepth",4)!==ve(F,"ancestryDepth",4)||ve(s,"progenyDepth",3)!==ve(F,"progenyDepth",3);if(c&&!B.init.sourceInfo.isEager&&J){g=!1,En(B,{mode:"recreate",position:"fit"});return}if(!L()){p=!0;return}let re=J||kn(s)!==kn(F)||ot(s)!==ot(F)||!!s.showSiblings!=!!F.showSiblings,ee=!!s.duplicateToggle!=!!F.duplicateToggle||!!s.showMiniTree!=!!F.showMiniTree||!!s.showDates!=!!F.showDates;if(re?(g=!1,Ke("recreate","fit")):Ke(ee?"configure":"data",g?"inherit":"fit",{transitionTime:0}),s.showAvatars&&!F.showAvatars&&M){let ae=r.begin();Hr(h,M,ae.signal).then(Z=>{Z&&ae.isCurrent()&&Ke("data",g?"inherit":"fit",{transitionTime:0})}).catch(Z=>{Pe(Z)||console.warn("donatso-family-chart-oaks: avatar hydration failed",Z)})}},async onLocaleChange(S,B){if(o=S,Me(),B.setSettingsSchema(zr(S)),y){U(te(o).loadError),W.hide();return}if(m){U(te(o).loading);return}Ke("data","inherit",{transitionTime:0})},onThemeChange(S){a=S,Lt(S)},async onExport(S,B){if(!L())throw new Error("Nothing to export");return Ba({chartContainer:n,mountedCardStyle:_,currentRootId:c,loadedData:h,currentLocale:o,currentTheme:a,currentSettings:s,avatarsByPersonId:b},S,B)},onDestroy(){++At,r.cancel(),i.cancel(),H!==null&&(cancelAnimationFrame(H),H=null),D?.disconnect(),D=null,ja(),E?.clear(),E=null,b.clear(),k.clear(),n.replaceChildren(),t.remove(),T?.remove(),T=null,P?.remove(),P=null,d=null,h={individuals:[],families:[]},m=!1,y=!1,v=null,_=null,w=null,z.clear(),$.clear(),M=null}}}typeof document<"u"&&document.getElementById("app")&&fi(()=>Th());})();
/*!
 * donatso-family-chart-oaks — OAKS v1 visualization plugin (Apache-2.0)
 * Copyright 2026 Przemek Więch
 *
 * Bundles family-chart (https://github.com/donatso/family-chart)
 * ISC License — Copyright (c) 2021-2026 Donat Soric (donatso)
 * Bundles D3.js (https://d3js.org) — ISC License, Copyright Mike Bostock
 */
