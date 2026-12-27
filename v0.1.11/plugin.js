"use strict";(()=>{var pe=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},$t=new Map;function Wr(e){return $t.get(e)}function Jr(e,t){let n=null,r=k=>{t?.syncDocumentLanguage!==!1&&typeof document<"u"&&document.documentElement&&(document.documentElement.lang=k)},i=!1,o=0,a=null,s=new Map,c=new Map,u=new Set,d=null,h=null,f=(k,w)=>{!n||i||(w&&w.length>0?n.postMessage(k,w):n.postMessage(k))},l=k=>f(k),p=(k,w,M)=>{if(i||!n)return Promise.reject(new pe({code:"CANCELLED",message:"Plugin session is not active"}));if(M?.aborted)return Promise.reject(new pe({code:"CANCELLED",message:"Request aborted"}));let z=`p_${++o}`;return new Promise((V,b)=>{let I;if(M){let C=()=>{s.get(z)&&(s.delete(z),l({kind:"notification",method:"cancelRequest",params:{requestId:z}}),b(new pe({code:"CANCELLED",message:"Request cancelled"})))};M.addEventListener("abort",C,{once:!0}),I=()=>M.removeEventListener("abort",C)}s.set(z,{resolve:V,reject:b,cleanupAbort:I}),f({kind:"request",requestId:z,method:k,params:w})})},g=k=>({get init(){return a??k},getPeople:(w,M)=>p("getPeople",w,M?.signal),getAncestors:(w,M)=>p("getAncestors",w,M?.signal),getDescendants:(w,M)=>p("getDescendants",w,M?.signal),getAll:w=>p("getAll",{},w?.signal),getMedia:(w,M)=>p("getMedia",w,M?.signal),async getMediaObjectUrl(w,M){let z=await p("getMedia",{mediaId:w,maxWidth:M?.maxWidth,maxHeight:M?.maxHeight},M?.signal),V=new Blob([z.data],{type:z.mimeType||"application/octet-stream"}),b=URL.createObjectURL(V);return u.add(b),$t.set(b,V),b},revokeMediaObjectUrl(w){if(u.delete(w)){$t.delete(w);try{URL.revokeObjectURL(w)}catch{}}},openPersonLink:(w,M,z)=>p("openPersonLink",{personId:w,url:M},z?.signal),selectPerson:w=>l({kind:"notification",method:"selectPerson",params:{personId:w}}),setRootPerson:w=>l({kind:"notification",method:"requestRootPerson",params:{personId:w}}),setPluginState:w=>l({kind:"notification",method:"updatePluginState",params:{pluginState:w}}),setSettingsSchema:w=>l({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:w}}),reportFatalError:(w,M)=>l({kind:"notification",method:"fatalError",params:{message:w,stack:M}})}),m=null,_=!1,v=!1,y=[],x=Promise.resolve(),B=async k=>{if(!i)try{switch(k.method){case"setRootPerson":{a&&(a={...a,rootPersonId:k.params.personId}),m&&e.onRootPersonChange&&await e.onRootPersonChange(k.params.personId,m);break}case"setSelectedPerson":{a&&(a={...a,selectedPersonId:k.params.personId}),m&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(k.params.personId,m);break}case"setSettings":{a&&(a={...a,settings:k.params.settings}),m&&e.onSettingsChange&&await e.onSettingsChange(k.params.settings,m);break}case"setLocale":{r(k.params.locale),a&&(a={...a,locale:k.params.locale}),m&&e.onLocaleChange&&await e.onLocaleChange(k.params.locale,m);break}case"setTheme":{a&&(a={...a,theme:k.params.theme}),m&&e.onThemeChange&&await e.onThemeChange(k.params.theme,m);break}}}catch(w){let M=w instanceof Error?w.message:String(w),z=w instanceof Error?w.stack:void 0;l({kind:"notification",method:"fatalError",params:{message:M,stack:z}})}},$=k=>{x=x.then(()=>B(k))},A=async k=>{if(i)return;let w=k.data;if(!(!w||typeof w!="object")){if(w.kind==="response"){let M=s.get(w.requestId);if(!M)return;s.delete(w.requestId),M.cleanupAbort?.();let z=w.payload;z.ok?M.resolve(z.result):M.reject(new pe(z.error));return}if(w.kind==="request"){if(w.method!=="export"){let z=w;typeof z.requestId=="string"&&f({kind:"response",requestId:z.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_METHOD",message:`Unknown RPC method: ${String(z.method)}`}}});return}if(!v||!m){f({kind:"response",requestId:w.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:"Plugin is not initialized yet"}}});return}if(!e.onExport){f({kind:"response",requestId:w.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${w.params.format}" is not implemented`}}});return}let M=new AbortController;c.set(w.requestId,M);try{let z=M.signal;if(await new Promise(I=>{let C=()=>{z.removeEventListener("abort",C),I()};z.addEventListener("abort",C,{once:!0}),x.then(C)}),z.aborted)throw new DOMException("Export cancelled","AbortError");let V=await e.onExport(w.params.format,w.params.options,m,M.signal);if(M.signal.aborted){f({kind:"response",requestId:w.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let b=V.data instanceof ArrayBuffer?[V.data]:[];f({kind:"response",requestId:w.requestId,payload:{ok:!0,result:V}},b)}catch(z){if(M.signal.aborted||z instanceof DOMException&&z.name==="AbortError"){f({kind:"response",requestId:w.requestId,payload:{ok:!1,error:{code:"CANCELLED",message:"Export cancelled"}}});return}let V=z instanceof Error?z.message:String(z),b=z instanceof pe?{code:z.code,message:z.message,...z.retryable?{retryable:!0}:{}}:{code:"INTERNAL_ERROR",message:V};f({kind:"response",requestId:w.requestId,payload:{ok:!1,error:b}})}finally{c.get(w.requestId)===M&&c.delete(w.requestId)}return}if(w.kind==="notification"){if(w.method==="cancelRequest"){let M=c.get(w.params.requestId);M&&(M.abort(),c.delete(w.params.requestId));return}if(w.method==="init"){if(_)return;_=!0;try{r(w.params.locale),a=w.params,m=g(w.params);let M=await e.onInit(w.params,m);if(i)return;v=!0,l({kind:"notification",method:"ready",params:M});let z=y.splice(0);for(let V of z)$(V)}catch(M){let z=M instanceof Error?M.message:String(M),V=M instanceof Error?M.stack:void 0;l({kind:"notification",method:"fatalError",params:{message:z,stack:V}})}return}v?$(w):y.push(w)}}},R=k=>{n||i||(n=k,n.onmessage=w=>{A(w)},n.start(),l({kind:"notification",method:"booted"}))};if(t?.port)R(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)R(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(R),d=k=>{if(k.source!==window.parent)return;let w=k.data;!w||w.type!=="oaks:bootstrap"||w.protocolVersion!=="1"||!k.ports?.[0]||(d&&(window.removeEventListener("message",d),d=null),R(k.ports[0]))},window.addEventListener("message",d);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return t?.forwardHostShortcuts!==!1&&typeof window<"u"&&typeof window.addEventListener=="function"&&(h=k=>{if(i||!n||k.defaultPrevented)return;let w=k.target;if(w){let I=w.tagName?.toUpperCase();if(I==="INPUT"||I==="TEXTAREA"||I==="SELECT"||w.isContentEditable||w.closest?.('[contenteditable=""], [contenteditable="true"]'))return}let M=k.key==="Escape"&&!k.ctrlKey&&!k.metaKey&&!k.altKey,z=k.key==="/"&&!k.ctrlKey&&!k.metaKey&&!k.altKey,V=(k.key==="k"||k.key==="K")&&(k.metaKey||k.ctrlKey)&&!k.altKey,b=k.altKey&&!k.ctrlKey&&!k.metaKey&&(k.key==="1"||k.key==="2"||k.key==="3"||k.code==="Digit1"||k.code==="Digit2"||k.code==="Digit3");!M&&!z&&!V&&!b||(k.preventDefault(),l({kind:"notification",method:"hostShortcut",params:{key:k.key,...k.code?{code:k.code}:{},...k.ctrlKey?{ctrlKey:!0}:{},...k.metaKey?{metaKey:!0}:{},...k.altKey?{altKey:!0}:{},...k.shiftKey?{shiftKey:!0}:{}}}))},window.addEventListener("keydown",h)),{destroy(){if(!i){if(i=!0,y.length=0,typeof window<"u"&&(d&&(window.removeEventListener("message",d),d=null),h&&(window.removeEventListener("keydown",h),h=null),Array.isArray(window.__OAKS_PORT_CALLBACKS__))){let k=window.__OAKS_PORT_CALLBACKS__.indexOf(R);k!==-1&&window.__OAKS_PORT_CALLBACKS__.splice(k,1)}for(let[,k]of c)k.abort();c.clear();for(let[,k]of s)k.cleanupAbort?.(),k.reject(new pe({code:"CANCELLED",message:"Plugin destroyed"}));s.clear();for(let k of u){$t.delete(k);try{URL.revokeObjectURL(k)}catch{}}if(u.clear(),n){try{n.close()}catch{}n=null}e.onDestroy?.()}}}}var Wa={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ja={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},Qa=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function ct(e){return e.replace(/[&<>"']/g,t=>Wa[t]??t)}function Nt(e){return e.replace(Qa,"").replace(/[&<>"']/g,t=>Ja[t]??t)}function Pt(e,t){if(t){let r=document.getElementById(t);if(r&&r.tagName.toLowerCase()==="style")return r.textContent=e,r}let n=document.createElement("style");return t&&(n.id=t),n.textContent=e,(document.head??document.documentElement).appendChild(n),n}var Qr={bg:{about:"\u043E\u043A. ",before:"\u043F\u0440\u0435\u0434\u0438 ",after:"\u0441\u043B\u0435\u0434 ",calculated:"\u043F\u0440\u0438\u0431\u043B. ",estimated:"\u043E\u0446. ",betweenPrefix:"\u043C\u0435\u0436\u0434\u0443 ",betweenJoin:" \u0438 ",fromPrefix:"",fromJoin:"\u2013",born:"\u0440\u043E\u0434. ",died:"\u043F\u043E\u0447. "},cs:{about:"okolo ",before:"p\u0159ed ",after:"po ",calculated:"vypo\u010Dt. ",estimated:"odhadem ",betweenPrefix:"mezi ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},es:{about:"aprox. ",before:"antes de ",after:"despu\xE9s de ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" y ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"f. "},fi:{about:"n. ",before:"ennen ",after:{text:" j\xE4lkeen",suffix:!0},calculated:"lask. ",estimated:"arv. ",betweenPrefix:"",betweenJoin:"\u2013",betweenSuffix:" v\xE4lill\xE4",fromPrefix:"",fromJoin:"\u2013",born:"s. ",died:"k. "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "},hu:{about:"kb. ",before:{text:" el\u0151tt",suffix:!0},after:{text:" ut\xE1n",suffix:!0},calculated:"sz\xE1m. ",estimated:"becs. ",betweenPrefix:"",betweenJoin:" \xE9s ",betweenSuffix:" k\xF6z\xF6tt",fromPrefix:"",fromJoin:"\u2013",born:"sz\xFCl. ",died:"\u2020 "},it:{about:"circa ",before:"prima del ",after:"dopo il ",calculated:"calc. ",estimated:"stim. ",betweenPrefix:"tra ",betweenJoin:" e ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"m. "},nl:{about:"ca. ",before:"voor ",after:"na ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"tussen ",betweenJoin:" en ",fromPrefix:"",fromJoin:"\u2013",born:"geb. ",died:"overl. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},pt:{about:"aprox. ",before:"antes de ",after:"ap\xF3s ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" e ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"f. "},ru:{about:"\u043E\u043A. ",before:"\u0434\u043E ",after:"\u043F\u043E\u0441\u043B\u0435 ",calculated:"\u0432\u044B\u0447. ",estimated:"\u043E\u0446\u0435\u043D. ",betweenPrefix:"\u043C\u0435\u0436\u0434\u0443 ",betweenJoin:" \u0438 ",fromPrefix:"",fromJoin:"\u2013",born:"\u0440\u043E\u0434. ",died:"\u0443\u043C. "},sv:{about:"ung. ",before:"f\xF6re ",after:"efter ",calculated:"ber. ",estimated:"uppsk. ",betweenPrefix:"mellan ",betweenJoin:" och ",fromPrefix:"",fromJoin:"\u2013",born:"f. ",died:"d. "},uk:{about:"\u0431\u043B. ",before:"\u0434\u043E ",after:"\u043F\u0456\u0441\u043B\u044F ",calculated:"\u043E\u0431\u0447\u0438\u0441\u043B. ",estimated:"\u043E\u0440\u0456\u0454\u043D\u0442. ",betweenPrefix:"\u043C\u0456\u0436 ",betweenJoin:" \u0456 ",fromPrefix:"",fromJoin:"\u2013",born:"\u043D\u0430\u0440. ",died:"\u043F\u043E\u043C. "}},es={about:"~",before:"<",after:">",calculated:"~",estimated:"~",betweenPrefix:"",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"*",died:"\u2020"};function oi(e,t=!1){if(t)return es;let n=e.toLowerCase().split(/[-_]/)[0]??"en";return Qr[n]??Qr.en}function lt(e,t){return typeof t=="string"?`${t}${e}`:t.suffix?`${e}${t.text}`:`${t.text}${e}`}function ts(e,t,n,r){if(!t||t==="exact")return n?`${e}\u2013${n}`:e;switch(t){case"about":return lt(e,r.about);case"before":return lt(e,r.before);case"after":return lt(e,r.after);case"calculated":return lt(e,r.calculated);case"estimated":return lt(e,r.estimated);case"between":return n?`${r.betweenPrefix}${e}${r.betweenJoin}${n}${r.betweenSuffix??""}`:`${r.betweenPrefix}${e}${r.betweenSuffix??""}`;case"from_to":return n?`${r.fromPrefix}${e}${r.fromJoin}${n}`:e}}function Dt(e,t={}){if(!e)return"";if(e.year===void 0)return e.raw?.trim()??"";let n=t.locale??"en",r=t.includeQualifier??!0,i=String(e.year),o=e.end?.year!==void 0?String(e.end.year):"";return r?ts(i,e.qualifier,o,oi(n,t.compact)):o?`${i}\u2013${o}`:i}function ei(e){if(e)return"date"in e||"place"in e||"type"in e||"description"in e?e.date:e}function ai(e,t,n={}){let r=Dt(ei(e),n),i=Dt(ei(t),n);if(r&&i)return`${r}\u2013${i}`;let o=oi(n.locale??"en",n.compact);return r?`${o.born}${r}`:i?`${o.died}${i}`:""}function Tn(e,t){let n=new Map;for(let i of e.individuals)n.set(i.id,i);for(let i of t.individuals){let o=n.get(i.id);o?n.set(i.id,{...o,...i,famc:[...new Set([...o.famc,...i.famc])],fams:[...new Set([...o.fams,...i.fams])],mediaIds:[...new Set([...o.mediaIds,...i.mediaIds])]}):n.set(i.id,i)}let r=new Map;for(let i of e.families)r.set(i.id,i);for(let i of t.families){let o=r.get(i.id);o?r.set(i.id,{...o,...i,husb:i.husb??o.husb,wife:i.wife??o.wife,children:[...new Set([...o.children,...i.children])]}):r.set(i.id,i)}return{individuals:[...n.values()],families:[...r.values()]}}function si(e){let t=new Map;for(let i of e.individuals)t.set(i.id,i);let n=new Map;for(let i of e.families)n.set(i.id,i);let r=(i,o)=>{let a=new Set,s=[];for(let c of i){if(!c||c===o||a.has(c))continue;a.add(c);let u=t.get(c);u&&s.push(u)}return s};return{peopleById:t,familiesById:n,getPerson:i=>i?t.get(i):void 0,getFamily:i=>i?n.get(i):void 0,getParents(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(c.husb,c.wife)}return r(a,i)},getSpouses(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&(c.husb&&c.husb!==i&&a.push(c.husb),c.wife&&c.wife!==i&&a.push(c.wife))}return r(a,i)},getChildren(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&a.push(...c.children)}return r(a,i)},getSiblings(i){let o=t.get(i);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(...c.children)}return r(a,i)},hasUnfetchedParents(i){let o=t.get(i);if(!o)return!1;for(let a of o.famc){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0}return!1},hasUnfetchedSpouseFamilies(i){let o=t.get(i);if(!o)return!1;for(let a of o.fams){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0;for(let c of s.children)if(!t.has(c))return!0}return!1}}}function li(e,t={}){let n=new Map,r=new Map,i=0,o=(a,s)=>{let c=s?.maxWidth??t.maxWidth??"",u=s?.maxHeight??t.maxHeight??"";return`${a}@${c}x${u}`};return{peek(a,s){return n.get(o(a,s))},async get(a,s){let c=s?.signal;if(c?.aborted)return null;let u=o(a,s);if(n.has(u))return n.get(u)??null;let d=r.get(u),h=d??{controller:new AbortController,subscribers:new Set},{controller:f,subscribers:l}=h,p=new Promise(_=>{let v=x=>{c?.removeEventListener("abort",y),l.delete(v),_(x)},y=()=>{v(null),l.size||(r.delete(u),f.abort())};l.add(v),c?.addEventListener("abort",y,{once:!0})});if(d)return p;r.set(u,h);let g=i;return(async()=>{let _=null;try{let v=await e.getMediaObjectUrl(a,{maxWidth:s?.maxWidth??t.maxWidth,maxHeight:s?.maxHeight??t.maxHeight,signal:f.signal});g!==i||f.signal.aborted?e.revokeMediaObjectUrl(v):(n.set(u,v),_=v)}catch(v){g===i&&!f.signal.aborted&&!Pe(v)&&n.set(u,null)}finally{r.get(u)===h&&r.delete(u);for(let v of l)v(_)}})(),p},clear(){i+=1;for(let a of n.values())a&&e.revokeMediaObjectUrl(a);n.clear();for(let{controller:a,subscribers:s}of r.values()){for(let c of s)c(null);a.abort()}r.clear()}}}function Pe(e){return!!(e instanceof pe&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function In(){let e=0,t=null,n=()=>{e+=1,t?.abort(),t=null},r=()=>{t?.abort();let i=++e,o=new AbortController;return t=o,{seq:i,signal:o.signal,isCurrent:()=>i===e&&!o.signal.aborted}};return{begin:r,cancel:n,async run(i){let o=r();try{let a=await i(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||Pe(a))return;throw a}}}}function ti(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>{typeof r.result=="string"?t(r.result):n(new Error("Failed to encode blob as data URL"))},r.onerror=()=>n(r.error??new Error("FileReader error")),r.readAsDataURL(e)})}function ns(e){return new Promise((t,n)=>{let r=new Image;r.onload=()=>{let i=r.naturalWidth||r.width,o=r.naturalHeight||r.height;if(i<=0||o<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=i,a.height=o;let s=a.getContext("2d");if(!s){n(new Error("Could not obtain 2D canvas context"));return}s.drawImage(r,0,0);try{t(a.toDataURL("image/png"))}catch(c){n(c instanceof Error?c:new Error(String(c)))}},r.onerror=()=>n(new Error("Failed to load blob image")),r.src=e})}async function rs(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let t=Wr(e);if(t)return ti(t);if(typeof Image<"u"&&typeof document<"u")return ns(e);let n=await fetch(e);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return ti(await n.blob())}async function is(e){let t=e.cloneNode(!0),n=new Map,r=a=>{let s=n.get(a);return s||(s=rs(a),n.set(a,s)),s},i=Array.from(t.querySelectorAll("image")),o=Array.from(t.querySelectorAll("foreignObject img, img"));return await Promise.all([...i.map(async a=>{let s=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(s.startsWith("blob:"))try{let c=await r(s);a.setAttribute("href",c),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",c)}catch{}}),...o.map(async a=>{let s=a.getAttribute("src")??"";if(s.startsWith("blob:"))try{let c=await r(s);a.setAttribute("src",c)}catch{}})]),t}var os={"--oaks-bg":"#ffffff","--oaks-canvas":"#f8fafc","--oaks-surface":"rgba(255, 255, 255, 0.94)","--oaks-surface-solid":"#f8fafc","--oaks-surface-hover":"#f1f5f9","--oaks-text":"#0f172a","--oaks-text-secondary":"#334155","--oaks-text-muted":"#475569","--oaks-border":"#e2e8f0","--oaks-border-strong":"#cbd5e1","--oaks-accent":"#2563eb","--oaks-accent-soft":"rgba(37, 99, 235, 0.14)","--oaks-accent-text":"#1d4ed8","--oaks-selection":"#0f172a","--oaks-selection-soft":"rgba(15, 23, 42, 0.14)","--oaks-selection-shadow":"drop-shadow(0 0 4px rgba(15, 23, 42, 0.48))","--oaks-shadow":"0 2px 12px rgba(15, 23, 42, 0.1)","--oaks-warn-bg":"#fffbeb","--oaks-warn-border":"#f59e0b","--oaks-warn-text":"#92400e","--oaks-error-bg":"#fef2f2","--oaks-error-border":"#fca5a5","--oaks-error-text":"#991b1b","--oaks-info-bg":"#eff6ff","--oaks-info-border":"#bfdbfe","--oaks-info-text":"#1e40af","--oaks-radius":"8px"},as={"--oaks-bg":"#0f172a","--oaks-canvas":"#0f172a","--oaks-surface":"rgba(30, 41, 59, 0.94)","--oaks-surface-solid":"#1e293b","--oaks-surface-hover":"#334155","--oaks-text":"#f1f5f9","--oaks-text-secondary":"#cbd5e1","--oaks-text-muted":"#94a3b8","--oaks-border":"#334155","--oaks-border-strong":"#475569","--oaks-accent":"#60a5fa","--oaks-accent-soft":"rgba(96, 165, 250, 0.2)","--oaks-accent-text":"#93c5fd","--oaks-selection":"#f8fafc","--oaks-selection-soft":"rgba(248, 250, 252, 0.22)","--oaks-selection-shadow":"drop-shadow(0 0 5px rgba(248, 250, 252, 0.55))","--oaks-shadow":"0 2px 14px rgba(0, 0, 0, 0.45)","--oaks-warn-bg":"#292014","--oaks-warn-border":"#d97706","--oaks-warn-text":"#fcd34d","--oaks-error-bg":"#450a0a","--oaks-error-border":"#dc2626","--oaks-error-text":"#fecaca","--oaks-info-bg":"#172554","--oaks-info-border":"#1d4ed8","--oaks-info-text":"#bfdbfe","--oaks-radius":"8px"};function ss(e){let t=typeof document<"u"&&document.documentElement?.dataset?.theme==="dark"?"dark":"light",r=(e??t)==="dark"?as:os,i=!e&&typeof window<"u"&&typeof window.getComputedStyle=="function"?window.getComputedStyle(document.documentElement):null,o=[];for(let[a,s]of Object.entries(r)){let c=i?.getPropertyValue(a).trim();o.push(`${a}: ${c||s};`)}return`:root, svg {
  ${o.join(`
  `)}
}`}async function Rt(e,t={}){let r=t.inlineBlobImages??!0?await is(e):e.cloneNode(!0);for(let o of t.stripSelectors??[])r.querySelectorAll(o).forEach(a=>a.remove());let i=[];if(t.resolveCssVariables&&i.push(ss(t.theme)),t.css&&i.push(t.css),i.length>0){let o=document.createElementNS("http://www.w3.org/2000/svg","style");o.textContent=i.join(`
`),r.insertBefore(o,r.firstChild)}return t.width!==void 0&&Number.isFinite(t.width)&&t.width>0&&r.setAttribute("width",String(Math.round(t.width))),t.height!==void 0&&Number.isFinite(t.height)&&t.height>0&&r.setAttribute("height",String(Math.round(t.height))),r.getAttribute("xmlns")||r.setAttribute("xmlns","http://www.w3.org/2000/svg"),r.getAttribute("xmlns:xlink")||r.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(r)}function ni(e){if(!e)return;let t=e.trim();if(!t||t.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(t);if(!n)return;let r=Number(n[1]);return Number.isFinite(r)&&r>0?r:void 0}function ls(e){let t=e.viewBox?.baseVal;if(t&&t.width>0&&t.height>0)return{width:t.width,height:t.height};let n=ni(e.getAttribute("width")),r=ni(e.getAttribute("height"));if(n!==void 0&&r!==void 0)return{width:n,height:r};let i=e.getBoundingClientRect();return{width:Math.max(1,Math.round(i.width||800)),height:Math.max(1,Math.round(i.height||600))}}async function cs(e,t={}){let n=ls(e),r=t.width??n.width,i=t.height??n.height,o=t.scale??2;if(!Number.isFinite(r)||!Number.isFinite(i)||r<=0||i<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(o)||o<=0)throw new Error("SVG rasterization scale must be a positive finite number");let a=Math.max(1,Math.round(r)),s=Math.max(1,Math.round(i)),c=Math.max(.25,o),u=t.maxCanvasPixels??64e6;a*c*(s*c)>u&&(c=Math.sqrt(u/(a*s)));let h=await Rt(e,{inlineBlobImages:t.inlineBlobImages??!0,css:t.css,resolveCssVariables:t.resolveCssVariables??!0,theme:t.theme,stripSelectors:t.stripSelectors,width:a,height:s}),f=new Blob([h],{type:"image/svg+xml;charset=utf-8"}),l=URL.createObjectURL(f);try{let p=await new Promise((_,v)=>{let y=new Image;y.onload=()=>_(y),y.onerror=()=>v(new Error("Failed to load serialized SVG into Image")),y.src=l}),g=document.createElement("canvas");g.width=Math.max(1,Math.round(a*c)),g.height=Math.max(1,Math.round(s*c));let m=g.getContext("2d");if(!m)throw new Error("Could not obtain 2D canvas context");return t.backgroundColor&&(m.fillStyle=t.backgroundColor,m.fillRect(0,0,g.width,g.height)),m.scale(c,c),m.drawImage(p,0,0,a,s),g}finally{URL.revokeObjectURL(l)}}async function ci(e,t={}){let n=await cs(e,t);return(await new Promise((i,o)=>{n.toBlob(a=>a?i(a):o(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}var us=`:root {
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
`;function zt(e){let t=e==="dark"?"dark":"light";Pt(us,"oaks-theme-tokens"),document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function ui(e){let t=document.createElement("div");t.className="oaks-toolbar",t.setAttribute("role","toolbar");let n=document.createElement("button");n.type="button",n.className="oaks-toolbar-btn",n.textContent="\u2212",n.addEventListener("click",e.onZoomOut);let r=document.createElement("button");r.type="button",r.className="oaks-toolbar-btn",r.textContent="\u2922",r.addEventListener("click",e.onFit);let i=document.createElement("button");i.type="button",i.className="oaks-toolbar-btn",i.textContent="+",i.addEventListener("click",e.onZoomIn);let o=null;e.onCenter&&(o=document.createElement("button"),o.type="button",o.className="oaks-toolbar-btn",o.textContent="\u2316",o.addEventListener("click",e.onCenter));let a=s=>{if(t.setAttribute("aria-label",s.toolbar??e.ariaLabel??"Canvas controls"),n.title=s.zoomOut,n.setAttribute("aria-label",s.zoomOut),r.title=s.zoomFit,r.setAttribute("aria-label",s.zoomFit),i.title=s.zoomIn,i.setAttribute("aria-label",s.zoomIn),o){let c=s.center??e.centerLabel??"Center";o.title=c,o.setAttribute("aria-label",c)}};return a(e.labels),o?t.append(n,r,i,o):t.append(n,r,i),{element:t,setLabels:a}}function fi(){let e=document.createElement("div");e.className="oaks-selection-pill",e.hidden=!0;let t=document.createElement("span");t.className="oaks-pill-label";let n=document.createElement("span");n.className="oaks-pill-meta";let r=document.createElement("button");r.type="button",r.className="oaks-pill-btn";let i=null;return r.addEventListener("click",()=>{i?.()}),{element:e,update(o){if(!o){i=null,e.hidden=!0;return}t.textContent=o.label,t.parentNode!==e&&e.insertBefore(t,e.firstChild),o.meta?(n.textContent=o.meta,n.parentNode!==e&&e.insertBefore(n,t.nextSibling)):n.parentNode===e&&n.remove(),o.actionLabel&&o.onAction?(i=o.onAction,r.textContent=o.actionLabel,r.parentNode!==e&&e.append(r)):(i=null,r.parentNode===e&&r.remove()),e.hidden=!1}}}function di(e){let t=document.createElement("div"),n=e?.variant==="inline"?"oaks-notice oaks-notice-inline":"oaks-notice",r=e?.tone??"info";t.hidden=!0;let i=!1,o=document.createElement("span"),a=document.createElement("button");a.type="button",a.className="oaks-notice-close",a.textContent="\xD7",a.addEventListener("click",()=>{i=!0,t.hidden=!0}),t.append(o,a);let s=c=>{t.className=c==="error"?`${n} oaks-notice-error`:c==="warn"?`${n} oaks-notice-warn`:n,t.setAttribute("role",c==="error"?"alert":"status")};return s(r),{element:t,show(c,u,d){let h=d?.tone??r;if(s(h),i){t.hidden=!0;return}o.textContent=c,a.title=u,a.setAttribute("aria-label",u),t.hidden=!1},hide(){t.hidden=!0},isDismissed(){return i},resetDismissed(){i=!1}}}function hi(){let e=document.createElement("div");return e.className="oaks-empty",e.setAttribute("role","status"),e.setAttribute("aria-live","polite"),e.hidden=!0,{element:e,show(t){e.textContent=t,e.hidden=!1},hide(){e.hidden=!0}}}function Lt(e,t){let n={...e};if(t)for(let[r,i]of Object.entries(t))i!==void 0&&(n[r]=i);return n}function $n(e,t){return e.scope?.truncated===!0?!0:e.scope?.truncated===!1?!1:!!(t&&t.isEager===!1&&e.complete===!1)}function pi(e){let t=globalThis;return typeof window>"u"||t.__vitest_worker__||t.process?.env?.VITEST?null:Jr(e())}var gi=/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,fs=/^(?:rgba?|hsla?)\(\s*[0-9.%deg\s,/+-]+\s*\)$/i,ds=/^var\(\s*--[a-zA-Z0-9_-]+(?:\s*,\s*#[0-9a-fA-F]{3,8})?\s*\)$/,hs=/^[a-zA-Z]{3,20}$/;function Ot(e,t){if(typeof e!="string")return t;let n=e.trim();return!n||n.length>80?t:gi.test(n)||fs.test(n)||ds.test(n)||hs.test(n)?n:t}var ri={aqua:[0,255,255],beige:[245,245,220],black:[0,0,0],blue:[0,0,255],brown:[165,42,42],coral:[255,127,80],crimson:[220,20,60],cyan:[0,255,255],darkblue:[0,0,139],darkgray:[169,169,169],darkgreen:[0,100,0],darkgrey:[169,169,169],darkred:[139,0,0],dimgray:[105,105,105],dimgrey:[105,105,105],fuchsia:[255,0,255],gold:[255,215,0],gray:[128,128,128],green:[0,128,0],grey:[128,128,128],indigo:[75,0,130],ivory:[255,255,240],lightblue:[173,216,230],lightgray:[211,211,211],lightgreen:[144,238,144],lightgrey:[211,211,211],lightyellow:[255,255,224],lime:[0,255,0],magenta:[255,0,255],maroon:[128,0,0],midnightblue:[25,25,112],navy:[0,0,128],olive:[128,128,0],orange:[255,165,0],pink:[255,192,203],purple:[128,0,128],red:[255,0,0],silver:[192,192,192],snow:[255,250,250],teal:[0,128,128],violet:[238,130,238],white:[255,255,255],whitesmoke:[245,245,245],yellow:[255,255,0]};function ii(e){if(!e)return 1;let t=e.trim();if(t.endsWith("%")){let r=Number(t.slice(0,-1));return Number.isFinite(r)?Math.min(1,Math.max(0,r/100)):1}let n=Number(t);return Number.isFinite(n)?Math.min(1,Math.max(0,n)):1}function An(e){let t=e.trim();if(t.endsWith("%")){let r=Number(t.slice(0,-1));return Number.isFinite(r)?Math.min(255,Math.max(0,r/100*255)):NaN}let n=Number(t);return Number.isFinite(n)?Math.min(255,Math.max(0,n)):NaN}function ps(e,t,n){let r=(e%360+360)%360,i=Math.min(1,Math.max(0,t/100)),o=Math.min(1,Math.max(0,n/100)),a=(1-Math.abs(2*o-1))*i,s=a*(1-Math.abs(r/60%2-1)),c=o-a/2,u=0,d=0,h=0;return r<60?[u,d,h]=[a,s,0]:r<120?[u,d,h]=[s,a,0]:r<180?[u,d,h]=[0,a,s]:r<240?[u,d,h]=[0,s,a]:r<300?[u,d,h]=[s,0,a]:[u,d,h]=[a,0,s],[Math.round((u+c)*255),Math.round((d+c)*255),Math.round((h+c)*255)]}function mi(e,t=!1){let n=e.trim(),r=n.toLowerCase();if(!r||r==="transparent")return t;let i,o,a,s=1;if(gi.test(n)){let u=n.slice(1);u.length===3||u.length===4?(i=parseInt(u[0]+u[0],16),o=parseInt(u[1]+u[1],16),a=parseInt(u[2]+u[2],16),u.length===4&&(s=parseInt(u[3]+u[3],16)/255)):(i=parseInt(u.slice(0,2),16),o=parseInt(u.slice(2,4),16),a=parseInt(u.slice(4,6),16),u.length===8&&(s=parseInt(u.slice(6,8),16)/255))}else if(r in ri)[i,o,a]=ri[r];else{let u=/^rgba?\(\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(n);if(u){if(i=An(u[1]),o=An(u[2]),a=An(u[3]),s=ii(u[4]),!Number.isFinite(i)||!Number.isFinite(o)||!Number.isFinite(a))return t}else{let d=/^hsla?\(\s*(-?[0-9.]+)(deg|rad|turn)?\s*[,\s]\s*([0-9.]+)%\s*[,\s]\s*([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(n);if(!d)return t;let h=Number(d[1]),f=d[2]?.toLowerCase();f==="rad"?h=h*180/Math.PI:f==="turn"&&(h*=360);let l=Number(d[3]),p=Number(d[4]);if(s=ii(d[5]),!Number.isFinite(h)||!Number.isFinite(l)||!Number.isFinite(p))return t;[i,o,a]=ps(h,l,p)}}return s<.5?t:(.299*i+.587*o+.114*a)/255<.5}function Ft(e,t){return e==null||t==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function gs(e,t){return e==null||t==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function yi(e){let t,n,r;e.length!==2?(t=Ft,n=(s,c)=>Ft(e(s),c),r=(s,c)=>e(s)-c):(t=e===Ft||e===gs?e:ms,n=e,r=e);function i(s,c,u=0,d=s.length){if(u<d){if(t(c,c)!==0)return d;do{let h=u+d>>>1;n(s[h],c)<0?u=h+1:d=h}while(u<d)}return u}function o(s,c,u=0,d=s.length){if(u<d){if(t(c,c)!==0)return d;do{let h=u+d>>>1;n(s[h],c)<=0?u=h+1:d=h}while(u<d)}return u}function a(s,c,u=0,d=s.length){let h=i(s,c,u,d-1);return h>u&&r(s[h-1],c)>-r(s[h],c)?h-1:h}return{left:i,center:a,right:o}}function ms(){return 0}function ys(e){return e===null?NaN:+e}var _i=yi(Ft),zh=_i.right,Lh=_i.left,Oh=yi(ys).center;var Fh=vi(bi),Bh=vi(_s);function vi(e){return function(t,n,r=n){if(!((n=+n)>=0))throw new RangeError("invalid rx");if(!((r=+r)>=0))throw new RangeError("invalid ry");let{data:i,width:o,height:a}=t;if(!((o=Math.floor(o))>=0))throw new RangeError("invalid width");if(!((a=Math.floor(a!==void 0?a:i.length/o))>=0))throw new RangeError("invalid height");if(!o||!a||!n&&!r)return t;let s=n&&e(n),c=r&&e(r),u=i.slice();return s&&c?(Ke(s,u,i,o,a),Ke(s,i,u,o,a),Ke(s,u,i,o,a),Ye(c,i,u,o,a),Ye(c,u,i,o,a),Ye(c,i,u,o,a)):s?(Ke(s,i,u,o,a),Ke(s,u,i,o,a),Ke(s,i,u,o,a)):c&&(Ye(c,i,u,o,a),Ye(c,u,i,o,a),Ye(c,i,u,o,a)),t}}function Ke(e,t,n,r,i){for(let o=0,a=r*i;o<a;)e(t,n,o,o+=r,1)}function Ye(e,t,n,r,i){for(let o=0,a=r*i;o<r;++o)e(t,n,o,o+a,r)}function _s(e){let t=bi(e);return(n,r,i,o,a)=>{i<<=2,o<<=2,a<<=2,t(n,r,i+0,o+0,a),t(n,r,i+1,o+1,a),t(n,r,i+2,o+2,a),t(n,r,i+3,o+3,a)}}function bi(e){let t=Math.floor(e);if(t===e)return vs(e);let n=e-t,r=2*e+1;return(i,o,a,s,c)=>{if(!((s-=c)>=a))return;let u=t*o[a],d=c*t,h=d+c;for(let f=a,l=a+d;f<l;f+=c)u+=o[Math.min(s,f)];for(let f=a,l=s;f<=l;f+=c)u+=o[Math.min(s,f+d)],i[f]=(u+n*(o[Math.max(a,f-h)]+o[Math.min(s,f+h)]))/r,u-=o[Math.max(a,f-d)]}}function vs(e){let t=2*e+1;return(n,r,i,o,a)=>{if(!((o-=a)>=i))return;let s=e*r[i],c=a*e;for(let u=i,d=i+c;u<d;u+=a)s+=r[Math.min(o,u)];for(let u=i,d=o;u<=d;u+=a)s+=r[Math.min(o,u+c)],n[u]=s/t,s-=r[Math.max(i,u-c)]}}function Bt(e,t){let n,r;if(t===void 0)for(let i of e)i!=null&&(n===void 0?i>=i&&(n=r=i):(n>i&&(n=i),r<i&&(r=i)));else{let i=-1;for(let o of e)(o=t(o,++i,e))!=null&&(n===void 0?o>=o&&(n=r=o):(n>o&&(n=o),r<o&&(r=o)))}return[n,r]}var bs=Array.prototype,Hh=bs.slice;var Vh=Math.sqrt(50),qh=Math.sqrt(10),Uh=Math.sqrt(2);var jh=ws(Math.random);function ws(e){return function(n,r=0,i=n.length){let o=i-(r=+r);for(;o;){let a=e()*o--|0,s=n[o+r];n[o+r]=n[a+r],n[a+r]=s}return n}}var xs={value:()=>{}};function ut(){for(var e=0,t=arguments.length,n={},r;e<t;++e){if(!(r=arguments[e]+"")||r in n||/[\s.]/.test(r))throw new Error("illegal type: "+r);n[r]=[]}return new Ht(n)}function Ht(e){this._=e}function ks(e,t){return e.trim().split(/^|\s+/).map(function(n){var r="",i=n.indexOf(".");if(i>=0&&(r=n.slice(i+1),n=n.slice(0,i)),n&&!t.hasOwnProperty(n))throw new Error("unknown type: "+n);return{type:n,name:r}})}Ht.prototype=ut.prototype={constructor:Ht,on:function(e,t){var n=this._,r=ks(e+"",n),i,o=-1,a=r.length;if(arguments.length<2){for(;++o<a;)if((i=(e=r[o]).type)&&(i=Cs(n[i],e.name)))return i;return}if(t!=null&&typeof t!="function")throw new Error("invalid callback: "+t);for(;++o<a;)if(i=(e=r[o]).type)n[i]=wi(n[i],e.name,t);else if(t==null)for(i in n)n[i]=wi(n[i],e.name,null);return this},copy:function(){var e={},t=this._;for(var n in t)e[n]=t[n].slice();return new Ht(e)},call:function(e,t){if((i=arguments.length-2)>0)for(var n=new Array(i),r=0,i,o;r<i;++r)n[r]=arguments[r+2];if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(o=this._[e],r=0,i=o.length;r<i;++r)o[r].value.apply(t,n)},apply:function(e,t,n){if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(var r=this._[e],i=0,o=r.length;i<o;++i)r[i].value.apply(t,n)}};function Cs(e,t){for(var n=0,r=e.length,i;n<r;++n)if((i=e[n]).name===t)return i.value}function wi(e,t,n){for(var r=0,i=e.length;r<i;++r)if(e[r].name===t){e[r]=xs,e=e.slice(0,r).concat(e.slice(r+1));break}return n!=null&&e.push({name:t,value:n}),e}var Dn="http://www.w3.org/1999/xhtml",xi={svg:"http://www.w3.org/2000/svg",xhtml:Dn,xlink:"http://www.w3.org/1999/xlink",xml:"http://www.w3.org/XML/1998/namespace",xmlns:"http://www.w3.org/2000/xmlns/"};function ft(e){var t=e+="",n=t.indexOf(":");return n>=0&&(t=e.slice(0,n))!=="xmlns"&&(e=e.slice(n+1)),xi.hasOwnProperty(t)?{space:xi[t],local:e}:e}function Ss(e){return function(){var t=this.ownerDocument,n=this.namespaceURI;return n===Dn&&t.documentElement.namespaceURI===Dn?t.createElement(e):t.createElementNS(n,e)}}function Es(e){return function(){return this.ownerDocument.createElementNS(e.space,e.local)}}function Pn(e){var t=ft(e);return(t.local?Es:Ss)(t)}function Ms(){}function qt(e){return e==null?Ms:function(){return this.querySelector(e)}}function As(e){typeof e!="function"&&(e=qt(e));for(var t=this._groups,n=t.length,r=new Array(n),i=0;i<n;++i)for(var o=t[i],a=o.length,s=r[i]=new Array(a),c,u,d=0;d<a;++d)(c=o[d])&&(u=e.call(c,c.__data__,d,o))&&("__data__"in c&&(u.__data__=c.__data__),s[d]=u);return new ce(r,this._parents)}function Ts(e){return e==null?[]:Array.isArray(e)?e:Array.from(e)}function Is(){return[]}function Rn(e){return e==null?Is:function(){return this.querySelectorAll(e)}}function $s(e){return function(){return Ts(e.apply(this,arguments))}}function Ds(e){typeof e=="function"?e=$s(e):e=Rn(e);for(var t=this._groups,n=t.length,r=[],i=[],o=0;o<n;++o)for(var a=t[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&(r.push(e.call(c,c.__data__,u,a)),i.push(c));return new ce(r,i)}function zn(e){return function(){return this.matches(e)}}function ki(e){return function(t){return t.matches(e)}}var Ns=Array.prototype.find;function Ps(e){return function(){return Ns.call(this.children,e)}}function Rs(){return this.firstElementChild}function zs(e){return this.select(e==null?Rs:Ps(typeof e=="function"?e:ki(e)))}var Ls=Array.prototype.filter;function Os(){return Array.from(this.children)}function Fs(e){return function(){return Ls.call(this.children,e)}}function Bs(e){return this.selectAll(e==null?Os:Fs(typeof e=="function"?e:ki(e)))}function Hs(e){typeof e!="function"&&(e=zn(e));for(var t=this._groups,n=t.length,r=new Array(n),i=0;i<n;++i)for(var o=t[i],a=o.length,s=r[i]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new ce(r,this._parents)}function Ci(e){return new Array(e.length)}function Vs(){return new ce(this._enter||this._groups.map(Ci),this._parents)}function Vt(e,t){this.ownerDocument=e.ownerDocument,this.namespaceURI=e.namespaceURI,this._next=null,this._parent=e,this.__data__=t}Vt.prototype={constructor:Vt,appendChild:function(e){return this._parent.insertBefore(e,this._next)},insertBefore:function(e,t){return this._parent.insertBefore(e,t)},querySelector:function(e){return this._parent.querySelector(e)},querySelectorAll:function(e){return this._parent.querySelectorAll(e)}};function qs(e){return function(){return e}}function Us(e,t,n,r,i,o){for(var a=0,s,c=t.length,u=o.length;a<u;++a)(s=t[a])?(s.__data__=o[a],r[a]=s):n[a]=new Vt(e,o[a]);for(;a<c;++a)(s=t[a])&&(i[a]=s)}function js(e,t,n,r,i,o,a){var s,c,u=new Map,d=t.length,h=o.length,f=new Array(d),l;for(s=0;s<d;++s)(c=t[s])&&(f[s]=l=a.call(c,c.__data__,s,t)+"",u.has(l)?i[s]=c:u.set(l,c));for(s=0;s<h;++s)l=a.call(e,o[s],s,o)+"",(c=u.get(l))?(r[s]=c,c.__data__=o[s],u.delete(l)):n[s]=new Vt(e,o[s]);for(s=0;s<d;++s)(c=t[s])&&u.get(f[s])===c&&(i[s]=c)}function Ks(e){return e.__data__}function Ys(e,t){if(!arguments.length)return Array.from(this,Ks);var n=t?js:Us,r=this._parents,i=this._groups;typeof e!="function"&&(e=qs(e));for(var o=i.length,a=new Array(o),s=new Array(o),c=new Array(o),u=0;u<o;++u){var d=r[u],h=i[u],f=h.length,l=Gs(e.call(d,d&&d.__data__,u,r)),p=l.length,g=s[u]=new Array(p),m=a[u]=new Array(p),_=c[u]=new Array(f);n(d,h,g,m,_,l,t);for(var v=0,y=0,x,B;v<p;++v)if(x=g[v]){for(v>=y&&(y=v+1);!(B=m[y])&&++y<p;);x._next=B||null}}return a=new ce(a,r),a._enter=s,a._exit=c,a}function Gs(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function Zs(){return new ce(this._exit||this._groups.map(Ci),this._parents)}function Xs(e,t,n){var r=this.enter(),i=this,o=this.exit();return typeof e=="function"?(r=e(r),r&&(r=r.selection())):r=r.append(e+""),t!=null&&(i=t(i),i&&(i=i.selection())),n==null?o.remove():n(o),r&&i?r.merge(i).order():i}function Ws(e){for(var t=e.selection?e.selection():e,n=this._groups,r=t._groups,i=n.length,o=r.length,a=Math.min(i,o),s=new Array(i),c=0;c<a;++c)for(var u=n[c],d=r[c],h=u.length,f=s[c]=new Array(h),l,p=0;p<h;++p)(l=u[p]||d[p])&&(f[p]=l);for(;c<i;++c)s[c]=n[c];return new ce(s,this._parents)}function Js(){for(var e=this._groups,t=-1,n=e.length;++t<n;)for(var r=e[t],i=r.length-1,o=r[i],a;--i>=0;)(a=r[i])&&(o&&a.compareDocumentPosition(o)^4&&o.parentNode.insertBefore(a,o),o=a);return this}function Qs(e){e||(e=el);function t(h,f){return h&&f?e(h.__data__,f.__data__):!h-!f}for(var n=this._groups,r=n.length,i=new Array(r),o=0;o<r;++o){for(var a=n[o],s=a.length,c=i[o]=new Array(s),u,d=0;d<s;++d)(u=a[d])&&(c[d]=u);c.sort(t)}return new ce(i,this._parents).order()}function el(e,t){return e<t?-1:e>t?1:e>=t?0:NaN}function tl(){var e=arguments[0];return arguments[0]=this,e.apply(null,arguments),this}function nl(){return Array.from(this)}function rl(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var r=e[t],i=0,o=r.length;i<o;++i){var a=r[i];if(a)return a}return null}function il(){let e=0;for(let t of this)++e;return e}function ol(){return!this.node()}function al(e){for(var t=this._groups,n=0,r=t.length;n<r;++n)for(var i=t[n],o=0,a=i.length,s;o<a;++o)(s=i[o])&&e.call(s,s.__data__,o,i);return this}function sl(e){return function(){this.removeAttribute(e)}}function ll(e){return function(){this.removeAttributeNS(e.space,e.local)}}function cl(e,t){return function(){this.setAttribute(e,t)}}function ul(e,t){return function(){this.setAttributeNS(e.space,e.local,t)}}function fl(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttribute(e):this.setAttribute(e,n)}}function dl(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttributeNS(e.space,e.local):this.setAttributeNS(e.space,e.local,n)}}function hl(e,t){var n=ft(e);if(arguments.length<2){var r=this.node();return n.local?r.getAttributeNS(n.space,n.local):r.getAttribute(n)}return this.each((t==null?n.local?ll:sl:typeof t=="function"?n.local?dl:fl:n.local?ul:cl)(n,t))}function Si(e){return e.ownerDocument&&e.ownerDocument.defaultView||e.document&&e||e.defaultView}function pl(e){return function(){this.style.removeProperty(e)}}function gl(e,t,n){return function(){this.style.setProperty(e,t,n)}}function ml(e,t,n){return function(){var r=t.apply(this,arguments);r==null?this.style.removeProperty(e):this.style.setProperty(e,r,n)}}function yl(e,t,n){return arguments.length>1?this.each((t==null?pl:typeof t=="function"?ml:gl)(e,t,n??"")):Re(this.node(),e)}function Re(e,t){return e.style.getPropertyValue(t)||Si(e).getComputedStyle(e,null).getPropertyValue(t)}function _l(e){return function(){delete this[e]}}function vl(e,t){return function(){this[e]=t}}function bl(e,t){return function(){var n=t.apply(this,arguments);n==null?delete this[e]:this[e]=n}}function wl(e,t){return arguments.length>1?this.each((t==null?_l:typeof t=="function"?bl:vl)(e,t)):this.node()[e]}function Ei(e){return e.trim().split(/^|\s+/)}function Ln(e){return e.classList||new Mi(e)}function Mi(e){this._node=e,this._names=Ei(e.getAttribute("class")||"")}Mi.prototype={add:function(e){var t=this._names.indexOf(e);t<0&&(this._names.push(e),this._node.setAttribute("class",this._names.join(" ")))},remove:function(e){var t=this._names.indexOf(e);t>=0&&(this._names.splice(t,1),this._node.setAttribute("class",this._names.join(" ")))},contains:function(e){return this._names.indexOf(e)>=0}};function Ai(e,t){for(var n=Ln(e),r=-1,i=t.length;++r<i;)n.add(t[r])}function Ti(e,t){for(var n=Ln(e),r=-1,i=t.length;++r<i;)n.remove(t[r])}function xl(e){return function(){Ai(this,e)}}function kl(e){return function(){Ti(this,e)}}function Cl(e,t){return function(){(t.apply(this,arguments)?Ai:Ti)(this,e)}}function Sl(e,t){var n=Ei(e+"");if(arguments.length<2){for(var r=Ln(this.node()),i=-1,o=n.length;++i<o;)if(!r.contains(n[i]))return!1;return!0}return this.each((typeof t=="function"?Cl:t?xl:kl)(n,t))}function El(){this.textContent=""}function Ml(e){return function(){this.textContent=e}}function Al(e){return function(){var t=e.apply(this,arguments);this.textContent=t??""}}function Tl(e){return arguments.length?this.each(e==null?El:(typeof e=="function"?Al:Ml)(e)):this.node().textContent}function Il(){this.innerHTML=""}function $l(e){return function(){this.innerHTML=e}}function Dl(e){return function(){var t=e.apply(this,arguments);this.innerHTML=t??""}}function Nl(e){return arguments.length?this.each(e==null?Il:(typeof e=="function"?Dl:$l)(e)):this.node().innerHTML}function Pl(){this.nextSibling&&this.parentNode.appendChild(this)}function Rl(){return this.each(Pl)}function zl(){this.previousSibling&&this.parentNode.insertBefore(this,this.parentNode.firstChild)}function Ll(){return this.each(zl)}function Ol(e){var t=typeof e=="function"?e:Pn(e);return this.select(function(){return this.appendChild(t.apply(this,arguments))})}function Fl(){return null}function Bl(e,t){var n=typeof e=="function"?e:Pn(e),r=t==null?Fl:typeof t=="function"?t:qt(t);return this.select(function(){return this.insertBefore(n.apply(this,arguments),r.apply(this,arguments)||null)})}function Hl(){var e=this.parentNode;e&&e.removeChild(this)}function Vl(){return this.each(Hl)}function ql(){var e=this.cloneNode(!1),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function Ul(){var e=this.cloneNode(!0),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function jl(e){return this.select(e?Ul:ql)}function Kl(e){return arguments.length?this.property("__data__",e):this.node().__data__}function Yl(e){return function(t){e.call(this,t,this.__data__)}}function Gl(e){return e.trim().split(/^|\s+/).map(function(t){var n="",r=t.indexOf(".");return r>=0&&(n=t.slice(r+1),t=t.slice(0,r)),{type:t,name:n}})}function Zl(e){return function(){var t=this.__on;if(t){for(var n=0,r=-1,i=t.length,o;n<i;++n)o=t[n],(!e.type||o.type===e.type)&&o.name===e.name?this.removeEventListener(o.type,o.listener,o.options):t[++r]=o;++r?t.length=r:delete this.__on}}}function Xl(e,t,n){return function(){var r=this.__on,i,o=Yl(t);if(r){for(var a=0,s=r.length;a<s;++a)if((i=r[a]).type===e.type&&i.name===e.name){this.removeEventListener(i.type,i.listener,i.options),this.addEventListener(i.type,i.listener=o,i.options=n),i.value=t;return}}this.addEventListener(e.type,o,n),i={type:e.type,name:e.name,value:t,listener:o,options:n},r?r.push(i):this.__on=[i]}}function Wl(e,t,n){var r=Gl(e+""),i,o=r.length,a;if(arguments.length<2){var s=this.node().__on;if(s){for(var c=0,u=s.length,d;c<u;++c)for(i=0,d=s[c];i<o;++i)if((a=r[i]).type===d.type&&a.name===d.name)return d.value}return}for(s=t?Xl:Zl,i=0;i<o;++i)this.each(s(r[i],t,n));return this}function Ii(e,t,n){var r=Si(e),i=r.CustomEvent;typeof i=="function"?i=new i(t,n):(i=r.document.createEvent("Event"),n?(i.initEvent(t,n.bubbles,n.cancelable),i.detail=n.detail):i.initEvent(t,!1,!1)),e.dispatchEvent(i)}function Jl(e,t){return function(){return Ii(this,e,t)}}function Ql(e,t){return function(){return Ii(this,e,t.apply(this,arguments))}}function ec(e,t){return this.each((typeof t=="function"?Ql:Jl)(e,t))}function*tc(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var r=e[t],i=0,o=r.length,a;i<o;++i)(a=r[i])&&(yield a)}var $i=[null];function ce(e,t){this._groups=e,this._parents=t}function ze(){return new ce([[document.documentElement]],$i)}function nc(){return this}ce.prototype=ze.prototype={constructor:ce,select:As,selectAll:Ds,selectChild:zs,selectChildren:Bs,filter:Hs,data:Ys,enter:Vs,exit:Zs,join:Xs,merge:Ws,selection:nc,order:Js,sort:Qs,call:tl,nodes:nl,node:rl,size:il,empty:ol,each:al,attr:hl,style:yl,property:wl,classed:Sl,text:Tl,html:Nl,raise:Rl,lower:Ll,append:Ol,insert:Bl,remove:Vl,clone:jl,datum:Kl,on:Wl,dispatch:ec,[Symbol.iterator]:tc};function D(e){return typeof e=="string"?new ce([[document.querySelector(e)]],[document.documentElement]):new ce([[e]],$i)}function $e(e){return D(Pn(e).call(document.documentElement))}var rc=0;function ic(){return new Nn}function Nn(){this._="@"+(++rc).toString(36)}Nn.prototype=ic.prototype={constructor:Nn,get:function(e){for(var t=this._;!(t in e);)if(!(e=e.parentNode))return;return e[t]},set:function(e,t){return e[this._]=t},remove:function(e){return this._ in e&&delete e[this._]},toString:function(){return this._}};function oc(e){let t;for(;t=e.sourceEvent;)e=t;return e}function we(e,t){if(e=oc(e),t===void 0&&(t=e.currentTarget),t){var n=t.ownerSVGElement||t;if(n.createSVGPoint){var r=n.createSVGPoint();return r.x=e.clientX,r.y=e.clientY,r=r.matrixTransform(t.getScreenCTM().inverse()),[r.x,r.y]}if(t.getBoundingClientRect){var i=t.getBoundingClientRect();return[e.clientX-i.left-t.clientLeft,e.clientY-i.top-t.clientTop]}}return[e.pageX,e.pageY]}var On={capture:!0,passive:!1};function Fn(e){e.preventDefault(),e.stopImmediatePropagation()}function Di(e){var t=e.document.documentElement,n=D(e).on("dragstart.drag",Fn,On);"onselectstart"in t?n.on("selectstart.drag",Fn,On):(t.__noselect=t.style.MozUserSelect,t.style.MozUserSelect="none")}function Ni(e,t){var n=e.document.documentElement,r=D(e).on("dragstart.drag",null);t&&(r.on("click.drag",Fn,On),setTimeout(function(){r.on("click.drag",null)},0)),"onselectstart"in n?r.on("selectstart.drag",null):(n.style.MozUserSelect=n.__noselect,delete n.__noselect)}function ac(e,{sourceEvent:t,subject:n,target:r,identifier:i,active:o,x:a,y:s,dx:c,dy:u,dispatch:d}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},subject:{value:n,enumerable:!0,configurable:!0},target:{value:r,enumerable:!0,configurable:!0},identifier:{value:i,enumerable:!0,configurable:!0},active:{value:o,enumerable:!0,configurable:!0},x:{value:a,enumerable:!0,configurable:!0},y:{value:s,enumerable:!0,configurable:!0},dx:{value:c,enumerable:!0,configurable:!0},dy:{value:u,enumerable:!0,configurable:!0},_:{value:d}})}ac.prototype.on=function(){var e=this._.on.apply(this._,arguments);return e===this._?this:e};function We(e,t,n){e.prototype=t.prototype=n,n.constructor=e}function pt(e,t){var n=Object.create(e.prototype);for(var r in t)n[r]=t[r];return n}function De(){}var Be=.7,Xe=1/Be,Ge="\\s*([+-]?\\d+)\\s*",dt="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*",ge="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*",sc=/^#([0-9a-f]{3,8})$/,lc=new RegExp(`^rgb\\(${Ge},${Ge},${Ge}\\)$`),cc=new RegExp(`^rgb\\(${ge},${ge},${ge}\\)$`),uc=new RegExp(`^rgba\\(${Ge},${Ge},${Ge},${dt}\\)$`),fc=new RegExp(`^rgba\\(${ge},${ge},${ge},${dt}\\)$`),dc=new RegExp(`^hsl\\(${dt},${ge},${ge}\\)$`),hc=new RegExp(`^hsla\\(${dt},${ge},${ge},${dt}\\)$`),Pi={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074};We(De,He,{copy(e){return Object.assign(new this.constructor,this,e)},displayable(){return this.rgb().displayable()},hex:Ri,formatHex:Ri,formatHex8:pc,formatHsl:gc,formatRgb:zi,toString:zi});function Ri(){return this.rgb().formatHex()}function pc(){return this.rgb().formatHex8()}function gc(){return ji(this).formatHsl()}function zi(){return this.rgb().formatRgb()}function He(e){var t,n;return e=(e+"").trim().toLowerCase(),(t=sc.exec(e))?(n=t[1].length,t=parseInt(t[1],16),n===6?Li(t):n===3?new ne(t>>8&15|t>>4&240,t>>4&15|t&240,(t&15)<<4|t&15,1):n===8?Ut(t>>24&255,t>>16&255,t>>8&255,(t&255)/255):n===4?Ut(t>>12&15|t>>8&240,t>>8&15|t>>4&240,t>>4&15|t&240,((t&15)<<4|t&15)/255):null):(t=lc.exec(e))?new ne(t[1],t[2],t[3],1):(t=cc.exec(e))?new ne(t[1]*255/100,t[2]*255/100,t[3]*255/100,1):(t=uc.exec(e))?Ut(t[1],t[2],t[3],t[4]):(t=fc.exec(e))?Ut(t[1]*255/100,t[2]*255/100,t[3]*255/100,t[4]):(t=dc.exec(e))?Bi(t[1],t[2]/100,t[3]/100,1):(t=hc.exec(e))?Bi(t[1],t[2]/100,t[3]/100,t[4]):Pi.hasOwnProperty(e)?Li(Pi[e]):e==="transparent"?new ne(NaN,NaN,NaN,0):null}function Li(e){return new ne(e>>16&255,e>>8&255,e&255,1)}function Ut(e,t,n,r){return r<=0&&(e=t=n=NaN),new ne(e,t,n,r)}function jn(e){return e instanceof De||(e=He(e)),e?(e=e.rgb(),new ne(e.r,e.g,e.b,e.opacity)):new ne}function gt(e,t,n,r){return arguments.length===1?jn(e):new ne(e,t,n,r??1)}function ne(e,t,n,r){this.r=+e,this.g=+t,this.b=+n,this.opacity=+r}We(ne,gt,pt(De,{brighter(e){return e=e==null?Xe:Math.pow(Xe,e),new ne(this.r*e,this.g*e,this.b*e,this.opacity)},darker(e){return e=e==null?Be:Math.pow(Be,e),new ne(this.r*e,this.g*e,this.b*e,this.opacity)},rgb(){return this},clamp(){return new ne(Oe(this.r),Oe(this.g),Oe(this.b),Kt(this.opacity))},displayable(){return-.5<=this.r&&this.r<255.5&&-.5<=this.g&&this.g<255.5&&-.5<=this.b&&this.b<255.5&&0<=this.opacity&&this.opacity<=1},hex:Oi,formatHex:Oi,formatHex8:mc,formatRgb:Fi,toString:Fi}));function Oi(){return`#${Le(this.r)}${Le(this.g)}${Le(this.b)}`}function mc(){return`#${Le(this.r)}${Le(this.g)}${Le(this.b)}${Le((isNaN(this.opacity)?1:this.opacity)*255)}`}function Fi(){let e=Kt(this.opacity);return`${e===1?"rgb(":"rgba("}${Oe(this.r)}, ${Oe(this.g)}, ${Oe(this.b)}${e===1?")":`, ${e})`}`}function Kt(e){return isNaN(e)?1:Math.max(0,Math.min(1,e))}function Oe(e){return Math.max(0,Math.min(255,Math.round(e)||0))}function Le(e){return e=Oe(e),(e<16?"0":"")+e.toString(16)}function Bi(e,t,n,r){return r<=0?e=t=n=NaN:n<=0||n>=1?e=t=NaN:t<=0&&(e=NaN),new fe(e,t,n,r)}function ji(e){if(e instanceof fe)return new fe(e.h,e.s,e.l,e.opacity);if(e instanceof De||(e=He(e)),!e)return new fe;if(e instanceof fe)return e;e=e.rgb();var t=e.r/255,n=e.g/255,r=e.b/255,i=Math.min(t,n,r),o=Math.max(t,n,r),a=NaN,s=o-i,c=(o+i)/2;return s?(t===o?a=(n-r)/s+(n<r)*6:n===o?a=(r-t)/s+2:a=(t-n)/s+4,s/=c<.5?o+i:2-o-i,a*=60):s=c>0&&c<1?0:a,new fe(a,s,c,e.opacity)}function Gt(e,t,n,r){return arguments.length===1?ji(e):new fe(e,t,n,r??1)}function fe(e,t,n,r){this.h=+e,this.s=+t,this.l=+n,this.opacity=+r}We(fe,Gt,pt(De,{brighter(e){return e=e==null?Xe:Math.pow(Xe,e),new fe(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?Be:Math.pow(Be,e),new fe(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=this.h%360+(this.h<0)*360,t=isNaN(e)||isNaN(this.s)?0:this.s,n=this.l,r=n+(n<.5?n:1-n)*t,i=2*n-r;return new ne(Bn(e>=240?e-240:e+120,i,r),Bn(e,i,r),Bn(e<120?e+240:e-120,i,r),this.opacity)},clamp(){return new fe(Hi(this.h),jt(this.s),jt(this.l),Kt(this.opacity))},displayable(){return(0<=this.s&&this.s<=1||isNaN(this.s))&&0<=this.l&&this.l<=1&&0<=this.opacity&&this.opacity<=1},formatHsl(){let e=Kt(this.opacity);return`${e===1?"hsl(":"hsla("}${Hi(this.h)}, ${jt(this.s)*100}%, ${jt(this.l)*100}%${e===1?")":`, ${e})`}`}}));function Hi(e){return e=(e||0)%360,e<0?e+360:e}function jt(e){return Math.max(0,Math.min(1,e||0))}function Bn(e,t,n){return(e<60?t+(n-t)*e/60:e<180?n:e<240?t+(n-t)*(240-e)/60:t)*255}var Ki=Math.PI/180,Yi=180/Math.PI,Yt=18,Gi=.96422,Zi=1,Xi=.82521,Wi=4/29,Ze=6/29,Ji=3*Ze*Ze,yc=Ze*Ze*Ze;function Qi(e){if(e instanceof me)return new me(e.l,e.a,e.b,e.opacity);if(e instanceof xe)return to(e);e instanceof ne||(e=jn(e));var t=Un(e.r),n=Un(e.g),r=Un(e.b),i=Hn((.2225045*t+.7168786*n+.0606169*r)/Zi),o,a;return t===n&&n===r?o=a=i:(o=Hn((.4360747*t+.3850649*n+.1430804*r)/Gi),a=Hn((.0139322*t+.0971045*n+.7141733*r)/Xi)),new me(116*i-16,500*(o-i),200*(i-a),e.opacity)}function eo(e,t,n,r){return arguments.length===1?Qi(e):new me(e,t,n,r??1)}function me(e,t,n,r){this.l=+e,this.a=+t,this.b=+n,this.opacity=+r}We(me,eo,pt(De,{brighter(e){return new me(this.l+Yt*(e??1),this.a,this.b,this.opacity)},darker(e){return new me(this.l-Yt*(e??1),this.a,this.b,this.opacity)},rgb(){var e=(this.l+16)/116,t=isNaN(this.a)?e:e+this.a/500,n=isNaN(this.b)?e:e-this.b/200;return t=Gi*Vn(t),e=Zi*Vn(e),n=Xi*Vn(n),new ne(qn(3.1338561*t-1.6168667*e-.4906146*n),qn(-.9787684*t+1.9161415*e+.033454*n),qn(.0719453*t-.2289914*e+1.4052427*n),this.opacity)}}));function Hn(e){return e>yc?Math.pow(e,1/3):e/Ji+Wi}function Vn(e){return e>Ze?e*e*e:Ji*(e-Wi)}function qn(e){return 255*(e<=.0031308?12.92*e:1.055*Math.pow(e,1/2.4)-.055)}function Un(e){return(e/=255)<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function _c(e){if(e instanceof xe)return new xe(e.h,e.c,e.l,e.opacity);if(e instanceof me||(e=Qi(e)),e.a===0&&e.b===0)return new xe(NaN,0<e.l&&e.l<100?0:NaN,e.l,e.opacity);var t=Math.atan2(e.b,e.a)*Yi;return new xe(t<0?t+360:t,Math.sqrt(e.a*e.a+e.b*e.b),e.l,e.opacity)}function Zt(e,t,n,r){return arguments.length===1?_c(e):new xe(e,t,n,r??1)}function xe(e,t,n,r){this.h=+e,this.c=+t,this.l=+n,this.opacity=+r}function to(e){if(isNaN(e.h))return new me(e.l,0,0,e.opacity);var t=e.h*Ki;return new me(e.l,Math.cos(t)*e.c,Math.sin(t)*e.c,e.opacity)}We(xe,Zt,pt(De,{brighter(e){return new xe(this.h,this.c,this.l+Yt*(e??1),this.opacity)},darker(e){return new xe(this.h,this.c,this.l-Yt*(e??1),this.opacity)},rgb(){return to(this).rgb()}}));var no=-.14861,Kn=1.78277,Yn=-.29227,Xt=-.90649,ht=1.97294,Vi=ht*Xt,qi=ht*Kn,Ui=Kn*Yn-Xt*no;function vc(e){if(e instanceof Fe)return new Fe(e.h,e.s,e.l,e.opacity);e instanceof ne||(e=jn(e));var t=e.r/255,n=e.g/255,r=e.b/255,i=(Ui*r+Vi*t-qi*n)/(Ui+Vi-qi),o=r-i,a=(ht*(n-i)-Yn*o)/Xt,s=Math.sqrt(a*a+o*o)/(ht*i*(1-i)),c=s?Math.atan2(a,o)*Yi-120:NaN;return new Fe(c<0?c+360:c,s,i,e.opacity)}function Wt(e,t,n,r){return arguments.length===1?vc(e):new Fe(e,t,n,r??1)}function Fe(e,t,n,r){this.h=+e,this.s=+t,this.l=+n,this.opacity=+r}We(Fe,Wt,pt(De,{brighter(e){return e=e==null?Xe:Math.pow(Xe,e),new Fe(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?Be:Math.pow(Be,e),new Fe(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=isNaN(this.h)?0:(this.h+120)*Ki,t=+this.l,n=isNaN(this.s)?0:this.s*t*(1-t),r=Math.cos(e),i=Math.sin(e);return new ne(255*(t+n*(no*r+Kn*i)),255*(t+n*(Yn*r+Xt*i)),255*(t+n*(ht*r)),this.opacity)}}));function oo(e,t,n,r,i){var o=e*e,a=o*e;return((1-3*e+3*o-a)*t+(4-6*o+3*a)*n+(1+3*e+3*o-3*a)*r+a*i)/6}function bc(e){var t=e.length-1;return function(n){var r=n<=0?n=0:n>=1?(n=1,t-1):Math.floor(n*t),i=e[r],o=e[r+1],a=r>0?e[r-1]:2*i-o,s=r<t-1?e[r+2]:2*o-i;return oo((n-r/t)*t,a,i,o,s)}}function wc(e){var t=e.length;return function(n){var r=Math.floor(((n%=1)<0?++n:n)*t),i=e[(r+t-1)%t],o=e[r%t],a=e[(r+1)%t],s=e[(r+2)%t];return oo((n-r/t)*t,i,o,a,s)}}var Wn=e=>()=>e;function ao(e,t){return function(n){return e+n*t}}function xc(e,t,n){return e=Math.pow(e,n),t=Math.pow(t,n)-e,n=1/n,function(r){return Math.pow(e+r*t,n)}}function Jn(e,t){var n=t-e;return n?ao(e,n>180||n<-180?n-360*Math.round(n/360):n):Wn(isNaN(e)?t:e)}function kc(e){return(e=+e)==1?se:function(t,n){return n-t?xc(t,n,e):Wn(isNaN(t)?n:t)}}function se(e,t){var n=t-e;return n?ao(e,n):Wn(isNaN(e)?t:e)}var Qn=(function e(t){var n=kc(t);function r(i,o){var a=n((i=gt(i)).r,(o=gt(o)).r),s=n(i.g,o.g),c=n(i.b,o.b),u=se(i.opacity,o.opacity);return function(d){return i.r=a(d),i.g=s(d),i.b=c(d),i.opacity=u(d),i+""}}return r.gamma=e,r})(1);function so(e){return function(t){var n=t.length,r=new Array(n),i=new Array(n),o=new Array(n),a,s;for(a=0;a<n;++a)s=gt(t[a]),r[a]=s.r||0,i[a]=s.g||0,o[a]=s.b||0;return r=e(r),i=e(i),o=e(o),s.opacity=1,function(c){return s.r=r(c),s.g=i(c),s.b=o(c),s+""}}}var Qh=so(bc),ep=so(wc);function ke(e,t){return e=+e,t=+t,function(n){return e*(1-n)+t*n}}var Zn=/[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,Gn=new RegExp(Zn.source,"g");function Cc(e){return function(){return e}}function Sc(e){return function(t){return e(t)+""}}function lo(e,t){var n=Zn.lastIndex=Gn.lastIndex=0,r,i,o,a=-1,s=[],c=[];for(e=e+"",t=t+"";(r=Zn.exec(e))&&(i=Gn.exec(t));)(o=i.index)>n&&(o=t.slice(n,o),s[a]?s[a]+=o:s[++a]=o),(r=r[0])===(i=i[0])?s[a]?s[a]+=i:s[++a]=i:(s[++a]=null,c.push({i:a,x:ke(r,i)})),n=Gn.lastIndex;return n<t.length&&(o=t.slice(n),s[a]?s[a]+=o:s[++a]=o),s.length<2?c[0]?Sc(c[0].x):Cc(t):(t=c.length,function(u){for(var d=0,h;d<t;++d)s[(h=c[d]).i]=h.x(u);return s.join("")})}var ro=180/Math.PI,Xn={translateX:0,translateY:0,rotate:0,skewX:0,scaleX:1,scaleY:1};function co(e,t,n,r,i,o){var a,s,c;return(a=Math.sqrt(e*e+t*t))&&(e/=a,t/=a),(c=e*n+t*r)&&(n-=e*c,r-=t*c),(s=Math.sqrt(n*n+r*r))&&(n/=s,r/=s,c/=s),e*r<t*n&&(e=-e,t=-t,c=-c,a=-a),{translateX:i,translateY:o,rotate:Math.atan2(t,e)*ro,skewX:Math.atan(c)*ro,scaleX:a,scaleY:s}}var Jt;function Ec(e){let t=new(typeof DOMMatrix=="function"?DOMMatrix:WebKitCSSMatrix)(e+"");return t.isIdentity?Xn:co(t.a,t.b,t.c,t.d,t.e,t.f)}function Mc(e){return e==null||(Jt||(Jt=document.createElementNS("http://www.w3.org/2000/svg","g")),Jt.setAttribute("transform",e),!(e=Jt.transform.baseVal.consolidate()))?Xn:(e=e.matrix,co(e.a,e.b,e.c,e.d,e.e,e.f))}function uo(e,t,n,r){function i(u){return u.length?u.pop()+" ":""}function o(u,d,h,f,l,p){if(u!==h||d!==f){var g=l.push("translate(",null,t,null,n);p.push({i:g-4,x:ke(u,h)},{i:g-2,x:ke(d,f)})}else(h||f)&&l.push("translate("+h+t+f+n)}function a(u,d,h,f){u!==d?(u-d>180?d+=360:d-u>180&&(u+=360),f.push({i:h.push(i(h)+"rotate(",null,r)-2,x:ke(u,d)})):d&&h.push(i(h)+"rotate("+d+r)}function s(u,d,h,f){u!==d?f.push({i:h.push(i(h)+"skewX(",null,r)-2,x:ke(u,d)}):d&&h.push(i(h)+"skewX("+d+r)}function c(u,d,h,f,l,p){if(u!==h||d!==f){var g=l.push(i(l)+"scale(",null,",",null,")");p.push({i:g-4,x:ke(u,h)},{i:g-2,x:ke(d,f)})}else(h!==1||f!==1)&&l.push(i(l)+"scale("+h+","+f+")")}return function(u,d){var h=[],f=[];return u=e(u),d=e(d),o(u.translateX,u.translateY,d.translateX,d.translateY,h,f),a(u.rotate,d.rotate,h,f),s(u.skewX,d.skewX,h,f),c(u.scaleX,u.scaleY,d.scaleX,d.scaleY,h,f),u=d=null,function(l){for(var p=-1,g=f.length,m;++p<g;)h[(m=f[p]).i]=m.x(l);return h.join("")}}}var fo=uo(Ec,"px, ","px)","deg)"),ho=uo(Mc,", ",")",")"),Ac=1e-12;function io(e){return((e=Math.exp(e))+1/e)/2}function Tc(e){return((e=Math.exp(e))-1/e)/2}function Ic(e){return((e=Math.exp(2*e))-1)/(e+1)}var po=(function e(t,n,r){function i(o,a){var s=o[0],c=o[1],u=o[2],d=a[0],h=a[1],f=a[2],l=d-s,p=h-c,g=l*l+p*p,m,_;if(g<Ac)_=Math.log(f/u)/t,m=function(A){return[s+A*l,c+A*p,u*Math.exp(t*A*_)]};else{var v=Math.sqrt(g),y=(f*f-u*u+r*g)/(2*u*n*v),x=(f*f-u*u-r*g)/(2*f*n*v),B=Math.log(Math.sqrt(y*y+1)-y),$=Math.log(Math.sqrt(x*x+1)-x);_=($-B)/t,m=function(A){var R=A*_,k=io(B),w=u/(n*v)*(k*Ic(t*R+B)-Tc(B));return[s+w*l,c+w*p,u*k/io(t*R+B)]}}return m.duration=Math.abs(_)*1e3*t/Math.SQRT2,m}return i.rho=function(o){var a=Math.max(.001,+o),s=a*a,c=s*s;return e(a,s,c)},i})(Math.SQRT2,2,4);function go(e){return function(t,n){var r=e((t=Gt(t)).h,(n=Gt(n)).h),i=se(t.s,n.s),o=se(t.l,n.l),a=se(t.opacity,n.opacity);return function(s){return t.h=r(s),t.s=i(s),t.l=o(s),t.opacity=a(s),t+""}}}var tp=go(Jn),np=go(se);function mo(e){return function(t,n){var r=e((t=Zt(t)).h,(n=Zt(n)).h),i=se(t.c,n.c),o=se(t.l,n.l),a=se(t.opacity,n.opacity);return function(s){return t.h=r(s),t.c=i(s),t.l=o(s),t.opacity=a(s),t+""}}}var rp=mo(Jn),ip=mo(se);function yo(e){return(function t(n){n=+n;function r(i,o){var a=e((i=Wt(i)).h,(o=Wt(o)).h),s=se(i.s,o.s),c=se(i.l,o.l),u=se(i.opacity,o.opacity);return function(d){return i.h=a(d),i.s=s(d),i.l=c(Math.pow(d,n)),i.opacity=u(d),i+""}}return r.gamma=t,r})(1)}var op=yo(Jn),ap=yo(se);var Je=0,yt=0,mt=0,vo=1e3,Qt,_t,en=0,Ve=0,nn=0,vt=typeof performance=="object"&&performance.now?performance:Date,bo=typeof window=="object"&&window.requestAnimationFrame?window.requestAnimationFrame.bind(window):function(e){setTimeout(e,17)};function rn(){return Ve||(bo($c),Ve=vt.now()+nn)}function $c(){Ve=0}function tn(){this._call=this._time=this._next=null}tn.prototype=tr.prototype={constructor:tn,restart:function(e,t,n){if(typeof e!="function")throw new TypeError("callback is not a function");n=(n==null?rn():+n)+(t==null?0:+t),!this._next&&_t!==this&&(_t?_t._next=this:Qt=this,_t=this),this._call=e,this._time=n,er()},stop:function(){this._call&&(this._call=null,this._time=1/0,er())}};function tr(e,t,n){var r=new tn;return r.restart(e,t,n),r}function Dc(){rn(),++Je;for(var e=Qt,t;e;)(t=Ve-e._time)>=0&&e._call.call(void 0,t),e=e._next;--Je}function _o(){Ve=(en=vt.now())+nn,Je=yt=0;try{Dc()}finally{Je=0,Pc(),Ve=0}}function Nc(){var e=vt.now(),t=e-en;t>vo&&(nn-=t,en=e)}function Pc(){for(var e,t=Qt,n,r=1/0;t;)t._call?(r>t._time&&(r=t._time),e=t,t=t._next):(n=t._next,t._next=null,t=e?e._next=n:Qt=n);_t=e,er(r)}function er(e){if(!Je){yt&&(yt=clearTimeout(yt));var t=e-Ve;t>24?(e<1/0&&(yt=setTimeout(_o,Math.ceil(e-vt.now()-nn)+1)),mt&&(mt=clearInterval(mt))):(mt||(en=vt.now(),mt=setInterval(Nc,vo)),Je=1,bo(_o))}}function nr(e,t,n){var r=new tn;return t=t==null?0:+t,r.restart(i=>{r.stop(),e(i+t)},t,n),r}function xo(e){return((e*=2)<=1?e*e*e:(e-=2)*e*e+2)/2}var rr=3,cp=(function e(t){t=+t;function n(r){return Math.pow(r,t)}return n.exponent=e,n})(rr),up=(function e(t){t=+t;function n(r){return 1-Math.pow(1-r,t)}return n.exponent=e,n})(rr),fp=(function e(t){t=+t;function n(r){return((r*=2)<=1?Math.pow(r,t):2-Math.pow(2-r,t))/2}return n.exponent=e,n})(rr),Rc=Math.PI,dp=Rc/2;function on(e){return(Math.pow(2,-10*e)-.0009765625)*1.0009775171065494}var wo=4/11,hp=6/11,pp=8/11,gp=3/4,mp=9/11,yp=10/11,_p=15/16,vp=21/22,bp=63/64,wp=1/wo/wo;var ir=1.70158,xp=(function e(t){t=+t;function n(r){return(r=+r)*r*(t*(r-1)+r)}return n.overshoot=e,n})(ir),kp=(function e(t){t=+t;function n(r){return--r*r*((r+1)*t+r)+1}return n.overshoot=e,n})(ir),Cp=(function e(t){t=+t;function n(r){return((r*=2)<1?r*r*((t+1)*r-t):(r-=2)*r*((t+1)*r+t)+2)/2}return n.overshoot=e,n})(ir),Qe=2*Math.PI,or=1,ar=.3,Sp=(function e(t,n){var r=Math.asin(1/(t=Math.max(1,t)))*(n/=Qe);function i(o){return t*on(- --o)*Math.sin((r-o)/n)}return i.amplitude=function(o){return e(o,n*Qe)},i.period=function(o){return e(t,o)},i})(or,ar),Ep=(function e(t,n){var r=Math.asin(1/(t=Math.max(1,t)))*(n/=Qe);function i(o){return 1-t*on(o=+o)*Math.sin((o+r)/n)}return i.amplitude=function(o){return e(o,n*Qe)},i.period=function(o){return e(t,o)},i})(or,ar),Mp=(function e(t,n){var r=Math.asin(1/(t=Math.max(1,t)))*(n/=Qe);function i(o){return((o=o*2-1)<0?t*on(-o)*Math.sin((r-o)/n):2-t*on(o)*Math.sin((r+o)/n))/2}return i.amplitude=function(o){return e(o,n*Qe)},i.period=function(o){return e(t,o)},i})(or,ar);var zc=ut("start","end","cancel","interrupt"),Lc=[],So=0,ko=1,sr=2,an=3,Co=4,lr=5,sn=6;function ln(e,t,n,r,i,o){var a=e.__transition;if(!a)e.__transition={};else if(n in a)return;Oc(e,n,{name:t,index:r,group:i,on:zc,tween:Lc,time:o.time,delay:o.delay,duration:o.duration,ease:o.ease,timer:null,state:So})}function cr(e,t){var n=de(e,t);if(n.state>So)throw new Error("too late; already scheduled");return n}function ye(e,t){var n=de(e,t);if(n.state>an)throw new Error("too late; already running");return n}function de(e,t){var n=e.__transition;if(!n||!(n=n[t]))throw new Error("transition not found");return n}function Oc(e,t,n){var r=e.__transition,i;r[t]=n,n.timer=tr(o,0,n.time);function o(u){n.state=ko,n.timer.restart(a,n.delay,n.time),n.delay<=u&&a(u-n.delay)}function a(u){var d,h,f,l;if(n.state!==ko)return c();for(d in r)if(l=r[d],l.name===n.name){if(l.state===an)return nr(a);l.state===Co?(l.state=sn,l.timer.stop(),l.on.call("interrupt",e,e.__data__,l.index,l.group),delete r[d]):+d<t&&(l.state=sn,l.timer.stop(),l.on.call("cancel",e,e.__data__,l.index,l.group),delete r[d])}if(nr(function(){n.state===an&&(n.state=Co,n.timer.restart(s,n.delay,n.time),s(u))}),n.state=sr,n.on.call("start",e,e.__data__,n.index,n.group),n.state===sr){for(n.state=an,i=new Array(f=n.tween.length),d=0,h=-1;d<f;++d)(l=n.tween[d].value.call(e,e.__data__,n.index,n.group))&&(i[++h]=l);i.length=h+1}}function s(u){for(var d=u<n.duration?n.ease.call(null,u/n.duration):(n.timer.restart(c),n.state=lr,1),h=-1,f=i.length;++h<f;)i[h].call(e,d);n.state===lr&&(n.on.call("end",e,e.__data__,n.index,n.group),c())}function c(){n.state=sn,n.timer.stop(),delete r[t];for(var u in r)return;delete e.__transition}}function bt(e,t){var n=e.__transition,r,i,o=!0,a;if(n){t=t==null?null:t+"";for(a in n){if((r=n[a]).name!==t){o=!1;continue}i=r.state>sr&&r.state<lr,r.state=sn,r.timer.stop(),r.on.call(i?"interrupt":"cancel",e,e.__data__,r.index,r.group),delete n[a]}o&&delete e.__transition}}function Fc(e){return this.each(function(){bt(this,e)})}function Bc(e,t){var n,r;return function(){var i=ye(this,e),o=i.tween;if(o!==n){r=n=o;for(var a=0,s=r.length;a<s;++a)if(r[a].name===t){r=r.slice(),r.splice(a,1);break}}i.tween=r}}function Hc(e,t,n){var r,i;if(typeof n!="function")throw new Error;return function(){var o=ye(this,e),a=o.tween;if(a!==r){i=(r=a).slice();for(var s={name:t,value:n},c=0,u=i.length;c<u;++c)if(i[c].name===t){i[c]=s;break}c===u&&i.push(s)}o.tween=i}}function Vc(e,t){var n=this._id;if(e+="",arguments.length<2){for(var r=de(this.node(),n).tween,i=0,o=r.length,a;i<o;++i)if((a=r[i]).name===e)return a.value;return null}return this.each((t==null?Bc:Hc)(n,e,t))}function ur(e,t,n){var r=e._id;return e.each(function(){var i=ye(this,r);(i.value||(i.value={}))[t]=n.apply(this,arguments)}),function(i){return de(i,r).value[t]}}function Eo(e,t){var n;return(typeof t=="number"?ke:t instanceof He?Qn:(n=He(t))?(t=n,Qn):lo)(e,t)}function qc(e){return function(){this.removeAttribute(e)}}function Uc(e){return function(){this.removeAttributeNS(e.space,e.local)}}function jc(e,t,n){var r,i=n+"",o;return function(){var a=this.getAttribute(e);return a===i?null:a===r?o:o=t(r=a,n)}}function Kc(e,t,n){var r,i=n+"",o;return function(){var a=this.getAttributeNS(e.space,e.local);return a===i?null:a===r?o:o=t(r=a,n)}}function Yc(e,t,n){var r,i,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttribute(e):(a=this.getAttribute(e),c=s+"",a===c?null:a===r&&c===i?o:(i=c,o=t(r=a,s)))}}function Gc(e,t,n){var r,i,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttributeNS(e.space,e.local):(a=this.getAttributeNS(e.space,e.local),c=s+"",a===c?null:a===r&&c===i?o:(i=c,o=t(r=a,s)))}}function Zc(e,t){var n=ft(e),r=n==="transform"?ho:Eo;return this.attrTween(e,typeof t=="function"?(n.local?Gc:Yc)(n,r,ur(this,"attr."+e,t)):t==null?(n.local?Uc:qc)(n):(n.local?Kc:jc)(n,r,t))}function Xc(e,t){return function(n){this.setAttribute(e,t.call(this,n))}}function Wc(e,t){return function(n){this.setAttributeNS(e.space,e.local,t.call(this,n))}}function Jc(e,t){var n,r;function i(){var o=t.apply(this,arguments);return o!==r&&(n=(r=o)&&Wc(e,o)),n}return i._value=t,i}function Qc(e,t){var n,r;function i(){var o=t.apply(this,arguments);return o!==r&&(n=(r=o)&&Xc(e,o)),n}return i._value=t,i}function eu(e,t){var n="attr."+e;if(arguments.length<2)return(n=this.tween(n))&&n._value;if(t==null)return this.tween(n,null);if(typeof t!="function")throw new Error;var r=ft(e);return this.tween(n,(r.local?Jc:Qc)(r,t))}function tu(e,t){return function(){cr(this,e).delay=+t.apply(this,arguments)}}function nu(e,t){return t=+t,function(){cr(this,e).delay=t}}function ru(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?tu:nu)(t,e)):de(this.node(),t).delay}function iu(e,t){return function(){ye(this,e).duration=+t.apply(this,arguments)}}function ou(e,t){return t=+t,function(){ye(this,e).duration=t}}function au(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?iu:ou)(t,e)):de(this.node(),t).duration}function su(e,t){if(typeof t!="function")throw new Error;return function(){ye(this,e).ease=t}}function lu(e){var t=this._id;return arguments.length?this.each(su(t,e)):de(this.node(),t).ease}function cu(e,t){return function(){var n=t.apply(this,arguments);if(typeof n!="function")throw new Error;ye(this,e).ease=n}}function uu(e){if(typeof e!="function")throw new Error;return this.each(cu(this._id,e))}function fu(e){typeof e!="function"&&(e=zn(e));for(var t=this._groups,n=t.length,r=new Array(n),i=0;i<n;++i)for(var o=t[i],a=o.length,s=r[i]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new Se(r,this._parents,this._name,this._id)}function du(e){if(e._id!==this._id)throw new Error;for(var t=this._groups,n=e._groups,r=t.length,i=n.length,o=Math.min(r,i),a=new Array(r),s=0;s<o;++s)for(var c=t[s],u=n[s],d=c.length,h=a[s]=new Array(d),f,l=0;l<d;++l)(f=c[l]||u[l])&&(h[l]=f);for(;s<r;++s)a[s]=t[s];return new Se(a,this._parents,this._name,this._id)}function hu(e){return(e+"").trim().split(/^|\s+/).every(function(t){var n=t.indexOf(".");return n>=0&&(t=t.slice(0,n)),!t||t==="start"})}function pu(e,t,n){var r,i,o=hu(t)?cr:ye;return function(){var a=o(this,e),s=a.on;s!==r&&(i=(r=s).copy()).on(t,n),a.on=i}}function gu(e,t){var n=this._id;return arguments.length<2?de(this.node(),n).on.on(e):this.each(pu(n,e,t))}function mu(e){return function(){var t=this.parentNode;for(var n in this.__transition)if(+n!==e)return;t&&t.removeChild(this)}}function yu(){return this.on("end.remove",mu(this._id))}function _u(e){var t=this._name,n=this._id;typeof e!="function"&&(e=qt(e));for(var r=this._groups,i=r.length,o=new Array(i),a=0;a<i;++a)for(var s=r[a],c=s.length,u=o[a]=new Array(c),d,h,f=0;f<c;++f)(d=s[f])&&(h=e.call(d,d.__data__,f,s))&&("__data__"in d&&(h.__data__=d.__data__),u[f]=h,ln(u[f],t,n,f,u,de(d,n)));return new Se(o,this._parents,t,n)}function vu(e){var t=this._name,n=this._id;typeof e!="function"&&(e=Rn(e));for(var r=this._groups,i=r.length,o=[],a=[],s=0;s<i;++s)for(var c=r[s],u=c.length,d,h=0;h<u;++h)if(d=c[h]){for(var f=e.call(d,d.__data__,h,c),l,p=de(d,n),g=0,m=f.length;g<m;++g)(l=f[g])&&ln(l,t,n,g,f,p);o.push(f),a.push(d)}return new Se(o,a,t,n)}var bu=ze.prototype.constructor;function wu(){return new bu(this._groups,this._parents)}function xu(e,t){var n,r,i;return function(){var o=Re(this,e),a=(this.style.removeProperty(e),Re(this,e));return o===a?null:o===n&&a===r?i:i=t(n=o,r=a)}}function Mo(e){return function(){this.style.removeProperty(e)}}function ku(e,t,n){var r,i=n+"",o;return function(){var a=Re(this,e);return a===i?null:a===r?o:o=t(r=a,n)}}function Cu(e,t,n){var r,i,o;return function(){var a=Re(this,e),s=n(this),c=s+"";return s==null&&(c=s=(this.style.removeProperty(e),Re(this,e))),a===c?null:a===r&&c===i?o:(i=c,o=t(r=a,s))}}function Su(e,t){var n,r,i,o="style."+t,a="end."+o,s;return function(){var c=ye(this,e),u=c.on,d=c.value[o]==null?s||(s=Mo(t)):void 0;(u!==n||i!==d)&&(r=(n=u).copy()).on(a,i=d),c.on=r}}function Eu(e,t,n){var r=(e+="")=="transform"?fo:Eo;return t==null?this.styleTween(e,xu(e,r)).on("end.style."+e,Mo(e)):typeof t=="function"?this.styleTween(e,Cu(e,r,ur(this,"style."+e,t))).each(Su(this._id,e)):this.styleTween(e,ku(e,r,t),n).on("end.style."+e,null)}function Mu(e,t,n){return function(r){this.style.setProperty(e,t.call(this,r),n)}}function Au(e,t,n){var r,i;function o(){var a=t.apply(this,arguments);return a!==i&&(r=(i=a)&&Mu(e,a,n)),r}return o._value=t,o}function Tu(e,t,n){var r="style."+(e+="");if(arguments.length<2)return(r=this.tween(r))&&r._value;if(t==null)return this.tween(r,null);if(typeof t!="function")throw new Error;return this.tween(r,Au(e,t,n??""))}function Iu(e){return function(){this.textContent=e}}function $u(e){return function(){var t=e(this);this.textContent=t??""}}function Du(e){return this.tween("text",typeof e=="function"?$u(ur(this,"text",e)):Iu(e==null?"":e+""))}function Nu(e){return function(t){this.textContent=e.call(this,t)}}function Pu(e){var t,n;function r(){var i=e.apply(this,arguments);return i!==n&&(t=(n=i)&&Nu(i)),t}return r._value=e,r}function Ru(e){var t="text";if(arguments.length<1)return(t=this.tween(t))&&t._value;if(e==null)return this.tween(t,null);if(typeof e!="function")throw new Error;return this.tween(t,Pu(e))}function zu(){for(var e=this._name,t=this._id,n=Ao(),r=this._groups,i=r.length,o=0;o<i;++o)for(var a=r[o],s=a.length,c,u=0;u<s;++u)if(c=a[u]){var d=de(c,t);ln(c,e,n,u,a,{time:d.time+d.delay+d.duration,delay:0,duration:d.duration,ease:d.ease})}return new Se(r,this._parents,e,n)}function Lu(){var e,t,n=this,r=n._id,i=n.size();return new Promise(function(o,a){var s={value:a},c={value:function(){--i===0&&o()}};n.each(function(){var u=ye(this,r),d=u.on;d!==e&&(t=(e=d).copy(),t._.cancel.push(s),t._.interrupt.push(s),t._.end.push(c)),u.on=t}),i===0&&o()})}var Ou=0;function Se(e,t,n,r){this._groups=e,this._parents=t,this._name=n,this._id=r}function Fu(e){return ze().transition(e)}function Ao(){return++Ou}var Ce=ze.prototype;Se.prototype=Fu.prototype={constructor:Se,select:_u,selectAll:vu,selectChild:Ce.selectChild,selectChildren:Ce.selectChildren,filter:fu,merge:du,selection:wu,transition:zu,call:Ce.call,nodes:Ce.nodes,node:Ce.node,size:Ce.size,empty:Ce.empty,each:Ce.each,on:gu,attr:Zc,attrTween:eu,style:Eu,styleTween:Tu,text:Du,textTween:Ru,remove:yu,tween:Vc,delay:ru,duration:au,ease:lu,easeVarying:uu,end:Lu,[Symbol.iterator]:Ce[Symbol.iterator]};var Bu={time:null,delay:0,duration:250,ease:xo};function Hu(e,t){for(var n;!(n=e.__transition)||!(n=n[t]);)if(!(e=e.parentNode))throw new Error(`transition ${t} not found`);return n}function Vu(e){var t,n;e instanceof Se?(t=e._id,e=e._name):(t=Ao(),(n=Bu).time=rn(),e=e==null?null:e+"");for(var r=this._groups,i=r.length,o=0;o<i;++o)for(var a=r[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&ln(c,e,t,u,a,n||Hu(c,t));return new Se(r,this._parents,e,t)}ze.prototype.interrupt=Fc;ze.prototype.transition=Vu;var wt=Math.PI,fr=2*wt,qe=1e-6,qu=fr-qe;function To(e){this._+=e[0];for(let t=1,n=e.length;t<n;++t)this._+=arguments[t]+e[t]}function Uu(e){let t=Math.floor(e);if(!(t>=0))throw new Error(`invalid digits: ${e}`);if(t>15)return To;let n=10**t;return function(r){this._+=r[0];for(let i=1,o=r.length;i<o;++i)this._+=Math.round(arguments[i]*n)/n+r[i]}}function Io(e,t,n,r){return e===n&&t===r}function ju(e){let t=Math.floor(e);if(!(t<=15))return Io;let n=10**t,r=function(i){return Math.round(i*n)};return function(i,o,a,s){return r(i)===r(a)&&r(o)===r(s)}}var et=class{constructor(t){this._x0=this._y0=this._x1=this._y1=null,this._="",this._append=t==null?To:Uu(t),this._equal=t==null?Io:ju(t)}moveTo(t,n){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}`}closePath(){this._x1!==null&&(this._x1=this._x0,this._y1=this._y0,this._append`Z`)}lineTo(t,n){this._append`L${this._x1=+t},${this._y1=+n}`}quadraticCurveTo(t,n,r,i){this._append`Q${+t},${+n},${this._x1=+r},${this._y1=+i}`}bezierCurveTo(t,n,r,i,o,a){this._append`C${+t},${+n},${+r},${+i},${this._x1=+o},${this._y1=+a}`}arcTo(t,n,r,i,o){if(t=+t,n=+n,r=+r,i=+i,o=+o,o<0)throw new Error(`negative radius: ${o}`);let a=this._x1,s=this._y1,c=r-t,u=i-n,d=a-t,h=s-n,f=d*d+h*h;if(this._x1===null)this._append`M${this._x1=t},${this._y1=n}`;else if(f>qe)if(!(Math.abs(h*c-u*d)>qe)||!o)this._append`L${this._x1=t},${this._y1=n}`;else{let l=r-a,p=i-s,g=c*c+u*u,m=l*l+p*p,_=Math.sqrt(g),v=Math.sqrt(f),y=o*Math.tan((wt-Math.acos((g+f-m)/(2*_*v)))/2),x=y/v,B=y/_;Math.abs(x-1)>qe&&this._append`L${t+x*d},${n+x*h}`,this._append`A${o},${o},0,0,${+(h*l>d*p)},${this._x1=t+B*c},${this._y1=n+B*u}`}}arc(t,n,r,i,o,a){if(t=+t,n=+n,r=+r,a=!!a,r<0)throw new Error(`negative radius: ${r}`);let s=r*Math.cos(i),c=r*Math.sin(i),u=t+s,d=n+c,h=1^a,f=a?i-o:o-i;if(this._x1===null?this._append`M${u},${d}`:(Math.abs(this._x1-u)>qe||Math.abs(this._y1-d)>qe)&&this._append`L${u},${d}`,!!r){if(f<0&&(f=f%fr+fr),f>qu)this._append`A${r},${r},0,1,${h},${t-s},${n-c}A${r},${r},0,1,${h},${this._x1=u},${this._y1=d}`;else if(f>qe){let l=t+r*Math.cos(o),p=n+r*Math.sin(o);if(f>=wt&&this._equal(u,d,l,p)){f/=2;let g=i+f;this._append`A${r},${r},0,${+(f>=wt)},${h},${t+r*Math.cos(g)},${n+r*Math.sin(g)}`}this._append`A${r},${r},0,${+(f>=wt)},${h},${this._x1=l},${this._y1=p}`}}}rect(t,n,r,i){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}h${r=+r}v${+i}h${-r}Z`}toString(){return this._}};function Ku(){return new et}Ku.prototype=et.prototype;function Yu(e){var t=0,n=e.children,r=n&&n.length;if(!r)t=1;else for(;--r>=0;)t+=n[r].value;e.value=t}function Gu(){return this.eachAfter(Yu)}function Zu(e,t){let n=-1;for(let r of this)e.call(t,r,++n,this);return this}function Xu(e,t){for(var n=this,r=[n],i,o,a=-1;n=r.pop();)if(e.call(t,n,++a,this),i=n.children)for(o=i.length-1;o>=0;--o)r.push(i[o]);return this}function Wu(e,t){for(var n=this,r=[n],i=[],o,a,s,c=-1;n=r.pop();)if(i.push(n),o=n.children)for(a=0,s=o.length;a<s;++a)r.push(o[a]);for(;n=i.pop();)e.call(t,n,++c,this);return this}function Ju(e,t){let n=-1;for(let r of this)if(e.call(t,r,++n,this))return r}function Qu(e){return this.eachAfter(function(t){for(var n=+e(t.data)||0,r=t.children,i=r&&r.length;--i>=0;)n+=r[i].value;t.value=n})}function ef(e){return this.eachBefore(function(t){t.children&&t.children.sort(e)})}function tf(e){for(var t=this,n=nf(t,e),r=[t];t!==n;)t=t.parent,r.push(t);for(var i=r.length;e!==n;)r.splice(i,0,e),e=e.parent;return r}function nf(e,t){if(e===t)return e;var n=e.ancestors(),r=t.ancestors(),i=null;for(e=n.pop(),t=r.pop();e===t;)i=e,e=n.pop(),t=r.pop();return i}function rf(){for(var e=this,t=[e];e=e.parent;)t.push(e);return t}function of(){return Array.from(this)}function af(){var e=[];return this.eachBefore(function(t){t.children||e.push(t)}),e}function sf(){var e=this,t=[];return e.each(function(n){n!==e&&t.push({source:n.parent,target:n})}),t}function*lf(){var e=this,t,n=[e],r,i,o;do for(t=n.reverse(),n=[];e=t.pop();)if(yield e,r=e.children)for(i=0,o=r.length;i<o;++i)n.push(r[i]);while(n.length)}function Ue(e,t){e instanceof Map?(e=[void 0,e],t===void 0&&(t=ff)):t===void 0&&(t=uf);for(var n=new xt(e),r,i=[n],o,a,s,c;r=i.pop();)if((a=t(r.data))&&(c=(a=Array.from(a)).length))for(r.children=a,s=c-1;s>=0;--s)i.push(o=a[s]=new xt(a[s])),o.parent=r,o.depth=r.depth+1;return n.eachBefore(hf)}function cf(){return Ue(this).eachBefore(df)}function uf(e){return e.children}function ff(e){return Array.isArray(e)?e[1]:null}function df(e){e.data.value!==void 0&&(e.value=e.data.value),e.data=e.data.data}function hf(e){var t=0;do e.height=t;while((e=e.parent)&&e.height<++t)}function xt(e){this.data=e,this.depth=this.height=0,this.parent=null}xt.prototype=Ue.prototype={constructor:xt,count:Gu,each:Zu,eachAfter:Wu,eachBefore:Xu,find:Ju,sum:Qu,sort:ef,path:tf,ancestors:rf,descendants:of,leaves:af,links:sf,copy:cf,[Symbol.iterator]:lf};function $o(e,t,n,r,i){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(r-t)/e.value;++s<c;)a=o[s],a.y0=n,a.y1=i,a.x0=t,a.x1=t+=a.value*u}function pf(e,t){return e.parent===t.parent?1:2}function dr(e){var t=e.children;return t?t[0]:e.t}function hr(e){var t=e.children;return t?t[t.length-1]:e.t}function gf(e,t,n){var r=n/(t.i-e.i);t.c-=r,t.s+=n,e.c+=r,t.z+=n,t.m+=n}function mf(e){for(var t=0,n=0,r=e.children,i=r.length,o;--i>=0;)o=r[i],o.z+=t,o.m+=t,t+=o.s+(n+=o.c)}function yf(e,t,n){return e.a.parent===t.parent?e.a:n}function cn(e,t){this._=e,this.parent=null,this.children=null,this.A=null,this.a=this,this.z=0,this.m=0,this.c=0,this.s=0,this.t=null,this.i=t}cn.prototype=Object.create(xt.prototype);function _f(e){for(var t=new cn(e,0),n,r=[t],i,o,a,s;n=r.pop();)if(o=n._.children)for(n.children=new Array(s=o.length),a=s-1;a>=0;--a)r.push(i=n.children[a]=new cn(o[a],a)),i.parent=n;return(t.parent=new cn(null,0)).children=[t],t}function Do(){var e=pf,t=1,n=1,r=null;function i(u){var d=_f(u);if(d.eachAfter(o),d.parent.m=-d.z,d.eachBefore(a),r)u.eachBefore(c);else{var h=u,f=u,l=u;u.eachBefore(function(v){v.x<h.x&&(h=v),v.x>f.x&&(f=v),v.depth>l.depth&&(l=v)});var p=h===f?1:e(h,f)/2,g=p-h.x,m=t/(f.x+p+g),_=n/(l.depth||1);u.eachBefore(function(v){v.x=(v.x+g)*m,v.y=v.depth*_})}return u}function o(u){var d=u.children,h=u.parent.children,f=u.i?h[u.i-1]:null;if(d){mf(u);var l=(d[0].z+d[d.length-1].z)/2;f?(u.z=f.z+e(u._,f._),u.m=u.z-l):u.z=l}else f&&(u.z=f.z+e(u._,f._));u.parent.A=s(u,f,u.parent.A||h[0])}function a(u){u._.x=u.z+u.parent.m,u.m+=u.parent.m}function s(u,d,h){if(d){for(var f=u,l=u,p=d,g=f.parent.children[0],m=f.m,_=l.m,v=p.m,y=g.m,x;p=hr(p),f=dr(f),p&&f;)g=dr(g),l=hr(l),l.a=u,x=p.z+v-f.z-m+e(p._,f._),x>0&&(gf(yf(p,u,h),u,x),m+=x,_+=x),v+=p.m,m+=f.m,y+=g.m,_+=l.m;p&&!hr(l)&&(l.t=p,l.m+=v-_),f&&!dr(g)&&(g.t=f,g.m+=m-y,h=u)}return h}function c(u){u.x*=t,u.y=u.depth*n}return i.separation=function(u){return arguments.length?(e=u,i):e},i.size=function(u){return arguments.length?(r=!1,t=+u[0],n=+u[1],i):r?null:[t,n]},i.nodeSize=function(u){return arguments.length?(r=!0,t=+u[0],n=+u[1],i):r?[t,n]:null},i}function No(e,t,n,r,i){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(i-n)/e.value;++s<c;)a=o[s],a.x0=t,a.x1=r,a.y0=n,a.y1=n+=a.value*u}var Po=(1+Math.sqrt(5))/2;function Ro(e,t,n,r,i,o){for(var a=[],s=t.children,c,u,d=0,h=0,f=s.length,l,p,g=t.value,m,_,v,y,x,B,$;d<f;){l=i-n,p=o-r;do m=s[h++].value;while(!m&&h<f);for(_=v=m,B=Math.max(p/l,l/p)/(g*e),$=m*m*B,x=Math.max(v/$,$/_);h<f;++h){if(m+=u=s[h].value,u<_&&(_=u),u>v&&(v=u),$=m*m*B,y=Math.max(v/$,$/_),y>x){m-=u;break}x=y}a.push(c={value:m,dice:l<p,children:s.slice(d,h)}),c.dice?$o(c,n,r,i,g?r+=p*m/g:o):No(c,n,r,g?n+=l*m/g:i,o),g-=m,d=h}return a}var Lp=(function e(t){function n(r,i,o,a,s){Ro(t,r,i,o,a,s)}return n.ratio=function(r){return e((r=+r)>1?r:1)},n})(Po);var Op=(function e(t){function n(r,i,o,a,s){if((c=r._squarify)&&c.ratio===t)for(var c,u,d,h,f=-1,l,p=c.length,g=r.value;++f<p;){for(u=c[f],d=u.children,h=u.value=0,l=d.length;h<l;++h)u.value+=d[h].value;u.dice?$o(u,i,o,a,g?o+=(s-o)*u.value/g:s):No(u,i,o,g?i+=(a-i)*u.value/g:a,s),g-=u.value}else r._squarify=c=Ro(t,r,i,o,a,s),c.ratio=t}return n.ratio=function(r){return e((r=+r)>1?r:1)},n})(Po);function tt(e){return function(){return e}}var vf=Math.cos;var gr=Math.sin,nt=Math.sqrt,zo=1e-12,un=Math.PI,Hp=un/2,Ho=2*un;function bf(e){let t=3;return e.digits=function(n){if(!arguments.length)return t;if(n==null)t=null;else{let r=Math.floor(n);if(!(r>=0))throw new RangeError(`invalid digits: ${n}`);t=r}return e},()=>new et(t)}var Vp=Array.prototype.slice;function wf(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function Vo(e){this._context=e}Vo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:this._context.lineTo(e,t);break}}};function qo(e){return new Vo(e)}function xf(e){return e[0]}function kf(e){return e[1]}function yr(e,t){var n=tt(!0),r=null,i=qo,o=null,a=bf(s);e=typeof e=="function"?e:e===void 0?xf:tt(e),t=typeof t=="function"?t:t===void 0?kf:tt(t);function s(c){var u,d=(c=wf(c)).length,h,f=!1,l;for(r==null&&(o=i(l=a())),u=0;u<=d;++u)!(u<d&&n(h=c[u],u,c))===f&&((f=!f)?o.lineStart():o.lineEnd()),f&&o.point(+e(h,u,c),+t(h,u,c));if(l)return o=null,l+""||null}return s.x=function(c){return arguments.length?(e=typeof c=="function"?c:tt(+c),s):e},s.y=function(c){return arguments.length?(t=typeof c=="function"?c:tt(+c),s):t},s.defined=function(c){return arguments.length?(n=typeof c=="function"?c:tt(!!c),s):n},s.curve=function(c){return arguments.length?(i=c,r!=null&&(o=i(r)),s):i},s.context=function(c){return arguments.length?(c==null?r=o=null:o=i(r=c),s):r},s}var qp=Cf(qo);function Uo(e){this._curve=e}Uo.prototype={areaStart:function(){this._curve.areaStart()},areaEnd:function(){this._curve.areaEnd()},lineStart:function(){this._curve.lineStart()},lineEnd:function(){this._curve.lineEnd()},point:function(e,t){this._curve.point(t*Math.sin(e),t*-Math.cos(e))}};function Cf(e){function t(n){return new Uo(e(n))}return t._curve=e,t}var Up=nt(3);var Sf=nt(1/3),jp=Sf*2;var jo=gr(un/10)/gr(7*un/10),Kp=gr(Ho/10)*jo,Yp=-vf(Ho/10)*jo;var Gp=nt(3);var Zp=nt(3);var Xp=nt(3)/2,Ef=1/nt(12),Wp=(Ef/2+1)*3;function Ne(){}function fn(e,t,n){e._context.bezierCurveTo((2*e._x0+e._x1)/3,(2*e._y0+e._y1)/3,(e._x0+2*e._x1)/3,(e._y0+2*e._y1)/3,(e._x0+4*e._x1+t)/6,(e._y0+4*e._y1+n)/6)}function hn(e){this._context=e}hn.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){switch(this._point){case 3:fn(this,this._x1,this._y1);case 2:this._context.lineTo(this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,this._context.lineTo((5*this._x0+this._x1)/6,(5*this._y0+this._y1)/6);default:fn(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Ko(e){return new hn(e)}function Mf(e){this._context=e}Mf.prototype={areaStart:Ne,areaEnd:Ne,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._y0=this._y1=this._y2=this._y3=this._y4=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x2,this._y2),this._context.closePath();break}case 2:{this._context.moveTo((this._x2+2*this._x3)/3,(this._y2+2*this._y3)/3),this._context.lineTo((this._x3+2*this._x2)/3,(this._y3+2*this._y2)/3),this._context.closePath();break}case 3:{this.point(this._x2,this._y2),this.point(this._x3,this._y3),this.point(this._x4,this._y4);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x2=e,this._y2=t;break;case 1:this._point=2,this._x3=e,this._y3=t;break;case 2:this._point=3,this._x4=e,this._y4=t,this._context.moveTo((this._x0+4*this._x1+e)/6,(this._y0+4*this._y1+t)/6);break;default:fn(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Af(e){this._context=e}Af.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3;var n=(this._x0+4*this._x1+e)/6,r=(this._y0+4*this._y1+t)/6;this._line?this._context.lineTo(n,r):this._context.moveTo(n,r);break;case 3:this._point=4;default:fn(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Yo(e,t){this._basis=new hn(e),this._beta=t}Yo.prototype={lineStart:function(){this._x=[],this._y=[],this._basis.lineStart()},lineEnd:function(){var e=this._x,t=this._y,n=e.length-1;if(n>0)for(var r=e[0],i=t[0],o=e[n]-r,a=t[n]-i,s=-1,c;++s<=n;)c=s/n,this._basis.point(this._beta*e[s]+(1-this._beta)*(r+c*o),this._beta*t[s]+(1-this._beta)*(i+c*a));this._x=this._y=null,this._basis.lineEnd()},point:function(e,t){this._x.push(+e),this._y.push(+t)}};var Jp=(function e(t){function n(r){return t===1?new hn(r):new Yo(r,t)}return n.beta=function(r){return e(+r)},n})(.85);function dn(e,t,n){e._context.bezierCurveTo(e._x1+e._k*(e._x2-e._x0),e._y1+e._k*(e._y2-e._y0),e._x2+e._k*(e._x1-t),e._y2+e._k*(e._y1-n),e._x2,e._y2)}function _r(e,t){this._context=e,this._k=(1-t)/6}_r.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:dn(this,this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2,this._x1=e,this._y1=t;break;case 2:this._point=3;default:dn(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Qp=(function e(t){function n(r){return new _r(r,t)}return n.tension=function(r){return e(+r)},n})(0);function vr(e,t){this._context=e,this._k=(1-t)/6}vr.prototype={areaStart:Ne,areaEnd:Ne,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:dn(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var eg=(function e(t){function n(r){return new vr(r,t)}return n.tension=function(r){return e(+r)},n})(0);function br(e,t){this._context=e,this._k=(1-t)/6}br.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:dn(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var tg=(function e(t){function n(r){return new br(r,t)}return n.tension=function(r){return e(+r)},n})(0);function wr(e,t,n){var r=e._x1,i=e._y1,o=e._x2,a=e._y2;if(e._l01_a>zo){var s=2*e._l01_2a+3*e._l01_a*e._l12_a+e._l12_2a,c=3*e._l01_a*(e._l01_a+e._l12_a);r=(r*s-e._x0*e._l12_2a+e._x2*e._l01_2a)/c,i=(i*s-e._y0*e._l12_2a+e._y2*e._l01_2a)/c}if(e._l23_a>zo){var u=2*e._l23_2a+3*e._l23_a*e._l12_a+e._l12_2a,d=3*e._l23_a*(e._l23_a+e._l12_a);o=(o*u+e._x1*e._l23_2a-t*e._l12_2a)/d,a=(a*u+e._y1*e._l23_2a-n*e._l12_2a)/d}e._context.bezierCurveTo(r,i,o,a,e._x2,e._y2)}function Go(e,t){this._context=e,this._alpha=t}Go.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:this.point(this._x2,this._y2);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+r*r,this._alpha))}switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3;default:wr(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var ng=(function e(t){function n(r){return t?new Go(r,t):new _r(r,0)}return n.alpha=function(r){return e(+r)},n})(.5);function Zo(e,t){this._context=e,this._alpha=t}Zo.prototype={areaStart:Ne,areaEnd:Ne,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+r*r,this._alpha))}switch(this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:wr(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var rg=(function e(t){function n(r){return t?new Zo(r,t):new vr(r,0)}return n.alpha=function(r){return e(+r)},n})(.5);function Xo(e,t){this._context=e,this._alpha=t}Xo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,r=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+r*r,this._alpha))}switch(this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:wr(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var ig=(function e(t){function n(r){return t?new Xo(r,t):new br(r,0)}return n.alpha=function(r){return e(+r)},n})(.5);function Tf(e){this._context=e}Tf.prototype={areaStart:Ne,areaEnd:Ne,lineStart:function(){this._point=0},lineEnd:function(){this._point&&this._context.closePath()},point:function(e,t){e=+e,t=+t,this._point?this._context.lineTo(e,t):(this._point=1,this._context.moveTo(e,t))}};function Lo(e){return e<0?-1:1}function Oo(e,t,n){var r=e._x1-e._x0,i=t-e._x1,o=(e._y1-e._y0)/(r||i<0&&-0),a=(n-e._y1)/(i||r<0&&-0),s=(o*i+a*r)/(r+i);return(Lo(o)+Lo(a))*Math.min(Math.abs(o),Math.abs(a),.5*Math.abs(s))||0}function Fo(e,t){var n=e._x1-e._x0;return n?(3*(e._y1-e._y0)/n-t)/2:t}function pr(e,t,n){var r=e._x0,i=e._y0,o=e._x1,a=e._y1,s=(o-r)/3;e._context.bezierCurveTo(r+s,i+s*t,o-s,a-s*n,o,a)}function mr(e){this._context=e}mr.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=this._t0=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x1,this._y1);break;case 3:pr(this,this._t0,Fo(this,this._t0));break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){var n=NaN;if(e=+e,t=+t,!(e===this._x1&&t===this._y1)){switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,pr(this,Fo(this,n=Oo(this,e,t)),n);break;default:pr(this,this._t0,n=Oo(this,e,t));break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t,this._t0=n}}};function Wo(e){this._context=new Jo(e)}(Wo.prototype=Object.create(mr.prototype)).point=function(e,t){mr.prototype.point.call(this,t,e)};function Jo(e){this._context=e}Jo.prototype={moveTo:function(e,t){this._context.moveTo(t,e)},closePath:function(){this._context.closePath()},lineTo:function(e,t){this._context.lineTo(t,e)},bezierCurveTo:function(e,t,n,r,i,o){this._context.bezierCurveTo(t,e,r,n,o,i)}};function Qo(e){return new Wo(e)}function If(e){this._context=e}If.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=[],this._y=[]},lineEnd:function(){var e=this._x,t=this._y,n=e.length;if(n)if(this._line?this._context.lineTo(e[0],t[0]):this._context.moveTo(e[0],t[0]),n===2)this._context.lineTo(e[1],t[1]);else for(var r=Bo(e),i=Bo(t),o=0,a=1;a<n;++o,++a)this._context.bezierCurveTo(r[0][o],i[0][o],r[1][o],i[1][o],e[a],t[a]);(this._line||this._line!==0&&n===1)&&this._context.closePath(),this._line=1-this._line,this._x=this._y=null},point:function(e,t){this._x.push(+e),this._y.push(+t)}};function Bo(e){var t,n=e.length-1,r,i=new Array(n),o=new Array(n),a=new Array(n);for(i[0]=0,o[0]=2,a[0]=e[0]+2*e[1],t=1;t<n-1;++t)i[t]=1,o[t]=4,a[t]=4*e[t]+2*e[t+1];for(i[n-1]=2,o[n-1]=7,a[n-1]=8*e[n-1]+e[n],t=1;t<n;++t)r=i[t]/o[t-1],o[t]-=r,a[t]-=r*a[t-1];for(i[n-1]=a[n-1]/o[n-1],t=n-2;t>=0;--t)i[t]=(a[t]-i[t+1])/o[t];for(o[n-1]=(e[n]+i[n-1])/2,t=0;t<n-1;++t)o[t]=2*e[t+1]-i[t+1];return[i,o]}function $f(e,t){this._context=e,this._t=t}$f.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=this._y=NaN,this._point=0},lineEnd:function(){0<this._t&&this._t<1&&this._point===2&&this._context.lineTo(this._x,this._y),(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line>=0&&(this._t=1-this._t,this._line=1-this._line)},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:{if(this._t<=0)this._context.lineTo(this._x,t),this._context.lineTo(e,t);else{var n=this._x*(1-this._t)+e*this._t;this._context.lineTo(n,this._y),this._context.lineTo(n,t)}break}}this._x=e,this._y=t}};var pn=e=>()=>e;function Df(e,{sourceEvent:t,target:n,transform:r,dispatch:i}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},target:{value:n,enumerable:!0,configurable:!0},transform:{value:r,enumerable:!0,configurable:!0},_:{value:i}})}function Ee(e,t,n){this.k=e,this.x=t,this.y=n}Ee.prototype={constructor:Ee,scale:function(e){return e===1?this:new Ee(this.k*e,this.x,this.y)},translate:function(e,t){return e===0&t===0?this:new Ee(this.k,this.x+this.k*e,this.y+this.k*t)},apply:function(e){return[e[0]*this.k+this.x,e[1]*this.k+this.y]},applyX:function(e){return e*this.k+this.x},applyY:function(e){return e*this.k+this.y},invert:function(e){return[(e[0]-this.x)/this.k,(e[1]-this.y)/this.k]},invertX:function(e){return(e-this.x)/this.k},invertY:function(e){return(e-this.y)/this.k},rescaleX:function(e){return e.copy().domain(e.range().map(this.invertX,this).map(e.invert,e))},rescaleY:function(e){return e.copy().domain(e.range().map(this.invertY,this).map(e.invert,e))},toString:function(){return"translate("+this.x+","+this.y+") scale("+this.k+")"}};var Ct=new Ee(1,0,0);gn.prototype=Ee.prototype;function gn(e){for(;!e.__zoom;)if(!(e=e.parentNode))return Ct;return e.__zoom}function xr(e){e.stopImmediatePropagation()}function kt(e){e.preventDefault(),e.stopImmediatePropagation()}function Nf(e){return(!e.ctrlKey||e.type==="wheel")&&!e.button}function Pf(){var e=this;return e instanceof SVGElement?(e=e.ownerSVGElement||e,e.hasAttribute("viewBox")?(e=e.viewBox.baseVal,[[e.x,e.y],[e.x+e.width,e.y+e.height]]):[[0,0],[e.width.baseVal.value,e.height.baseVal.value]]):[[0,0],[e.clientWidth,e.clientHeight]]}function ea(){return this.__zoom||Ct}function Rf(e){return-e.deltaY*(e.deltaMode===1?.05:e.deltaMode?1:.002)*(e.ctrlKey?10:1)}function zf(){return navigator.maxTouchPoints||"ontouchstart"in this}function Lf(e,t,n){var r=e.invertX(t[0][0])-n[0][0],i=e.invertX(t[1][0])-n[1][0],o=e.invertY(t[0][1])-n[0][1],a=e.invertY(t[1][1])-n[1][1];return e.translate(i>r?(r+i)/2:Math.min(0,r)||Math.max(0,i),a>o?(o+a)/2:Math.min(0,o)||Math.max(0,a))}function ta(){var e=Nf,t=Pf,n=Lf,r=Rf,i=zf,o=[0,1/0],a=[[-1/0,-1/0],[1/0,1/0]],s=250,c=po,u=ut("start","zoom","end"),d,h,f,l=500,p=150,g=0,m=10;function _(b){b.property("__zoom",ea).on("wheel.zoom",R,{passive:!1}).on("mousedown.zoom",k).on("dblclick.zoom",w).filter(i).on("touchstart.zoom",M).on("touchmove.zoom",z).on("touchend.zoom touchcancel.zoom",V).style("-webkit-tap-highlight-color","rgba(0,0,0,0)")}_.transform=function(b,I,C,E){var T=b.selection?b.selection():b;T.property("__zoom",ea),b!==T?B(b,I,C,E):T.interrupt().each(function(){$(this,arguments).event(E).start().zoom(null,typeof I=="function"?I.apply(this,arguments):I).end()})},_.scaleBy=function(b,I,C,E){_.scaleTo(b,function(){var T=this.__zoom.k,N=typeof I=="function"?I.apply(this,arguments):I;return T*N},C,E)},_.scaleTo=function(b,I,C,E){_.transform(b,function(){var T=t.apply(this,arguments),N=this.__zoom,P=C==null?x(T):typeof C=="function"?C.apply(this,arguments):C,O=N.invert(P),L=typeof I=="function"?I.apply(this,arguments):I;return n(y(v(N,L),P,O),T,a)},C,E)},_.translateBy=function(b,I,C,E){_.transform(b,function(){return n(this.__zoom.translate(typeof I=="function"?I.apply(this,arguments):I,typeof C=="function"?C.apply(this,arguments):C),t.apply(this,arguments),a)},null,E)},_.translateTo=function(b,I,C,E,T){_.transform(b,function(){var N=t.apply(this,arguments),P=this.__zoom,O=E==null?x(N):typeof E=="function"?E.apply(this,arguments):E;return n(Ct.translate(O[0],O[1]).scale(P.k).translate(typeof I=="function"?-I.apply(this,arguments):-I,typeof C=="function"?-C.apply(this,arguments):-C),N,a)},E,T)};function v(b,I){return I=Math.max(o[0],Math.min(o[1],I)),I===b.k?b:new Ee(I,b.x,b.y)}function y(b,I,C){var E=I[0]-C[0]*b.k,T=I[1]-C[1]*b.k;return E===b.x&&T===b.y?b:new Ee(b.k,E,T)}function x(b){return[(+b[0][0]+ +b[1][0])/2,(+b[0][1]+ +b[1][1])/2]}function B(b,I,C,E){b.on("start.zoom",function(){$(this,arguments).event(E).start()}).on("interrupt.zoom end.zoom",function(){$(this,arguments).event(E).end()}).tween("zoom",function(){var T=this,N=arguments,P=$(T,N).event(E),O=t.apply(T,N),L=C==null?x(O):typeof C=="function"?C.apply(T,N):C,q=Math.max(O[1][0]-O[0][0],O[1][1]-O[0][1]),j=T.__zoom,K=typeof I=="function"?I.apply(T,N):I,X=c(j.invert(L).concat(q/j.k),K.invert(L).concat(q/K.k));return function(W){if(W===1)W=K;else{var ie=X(W),Me=q/ie[2];W=new Ee(Me,L[0]-ie[0]*Me,L[1]-ie[1]*Me)}P.zoom(null,W)}})}function $(b,I,C){return!C&&b.__zooming||new A(b,I)}function A(b,I){this.that=b,this.args=I,this.active=0,this.sourceEvent=null,this.extent=t.apply(b,I),this.taps=0}A.prototype={event:function(b){return b&&(this.sourceEvent=b),this},start:function(){return++this.active===1&&(this.that.__zooming=this,this.emit("start")),this},zoom:function(b,I){return this.mouse&&b!=="mouse"&&(this.mouse[1]=I.invert(this.mouse[0])),this.touch0&&b!=="touch"&&(this.touch0[1]=I.invert(this.touch0[0])),this.touch1&&b!=="touch"&&(this.touch1[1]=I.invert(this.touch1[0])),this.that.__zoom=I,this.emit("zoom"),this},end:function(){return--this.active===0&&(delete this.that.__zooming,this.emit("end")),this},emit:function(b){var I=D(this.that).datum();u.call(b,this.that,new Df(b,{sourceEvent:this.sourceEvent,target:_,transform:this.that.__zoom,dispatch:u}),I)}};function R(b,...I){if(!e.apply(this,arguments))return;var C=$(this,I).event(b),E=this.__zoom,T=Math.max(o[0],Math.min(o[1],E.k*Math.pow(2,r.apply(this,arguments)))),N=we(b);if(C.wheel)(C.mouse[0][0]!==N[0]||C.mouse[0][1]!==N[1])&&(C.mouse[1]=E.invert(C.mouse[0]=N)),clearTimeout(C.wheel);else{if(E.k===T)return;C.mouse=[N,E.invert(N)],bt(this),C.start()}kt(b),C.wheel=setTimeout(P,p),C.zoom("mouse",n(y(v(E,T),C.mouse[0],C.mouse[1]),C.extent,a));function P(){C.wheel=null,C.end()}}function k(b,...I){if(f||!e.apply(this,arguments))return;var C=b.currentTarget,E=$(this,I,!0).event(b),T=D(b.view).on("mousemove.zoom",L,!0).on("mouseup.zoom",q,!0),N=we(b,C),P=b.clientX,O=b.clientY;Di(b.view),xr(b),E.mouse=[N,this.__zoom.invert(N)],bt(this),E.start();function L(j){if(kt(j),!E.moved){var K=j.clientX-P,X=j.clientY-O;E.moved=K*K+X*X>g}E.event(j).zoom("mouse",n(y(E.that.__zoom,E.mouse[0]=we(j,C),E.mouse[1]),E.extent,a))}function q(j){T.on("mousemove.zoom mouseup.zoom",null),Ni(j.view,E.moved),kt(j),E.event(j).end()}}function w(b,...I){if(e.apply(this,arguments)){var C=this.__zoom,E=we(b.changedTouches?b.changedTouches[0]:b,this),T=C.invert(E),N=C.k*(b.shiftKey?.5:2),P=n(y(v(C,N),E,T),t.apply(this,I),a);kt(b),s>0?D(this).transition().duration(s).call(B,P,E,b):D(this).call(_.transform,P,E,b)}}function M(b,...I){if(e.apply(this,arguments)){var C=b.touches,E=C.length,T=$(this,I,b.changedTouches.length===E).event(b),N,P,O,L;for(xr(b),P=0;P<E;++P)O=C[P],L=we(O,this),L=[L,this.__zoom.invert(L),O.identifier],T.touch0?!T.touch1&&T.touch0[2]!==L[2]&&(T.touch1=L,T.taps=0):(T.touch0=L,N=!0,T.taps=1+!!d);d&&(d=clearTimeout(d)),N&&(T.taps<2&&(h=L[0],d=setTimeout(function(){d=null},l)),bt(this),T.start())}}function z(b,...I){if(this.__zooming){var C=$(this,I).event(b),E=b.changedTouches,T=E.length,N,P,O,L;for(kt(b),N=0;N<T;++N)P=E[N],O=we(P,this),C.touch0&&C.touch0[2]===P.identifier?C.touch0[0]=O:C.touch1&&C.touch1[2]===P.identifier&&(C.touch1[0]=O);if(P=C.that.__zoom,C.touch1){var q=C.touch0[0],j=C.touch0[1],K=C.touch1[0],X=C.touch1[1],W=(W=K[0]-q[0])*W+(W=K[1]-q[1])*W,ie=(ie=X[0]-j[0])*ie+(ie=X[1]-j[1])*ie;P=v(P,Math.sqrt(W/ie)),O=[(q[0]+K[0])/2,(q[1]+K[1])/2],L=[(j[0]+X[0])/2,(j[1]+X[1])/2]}else if(C.touch0)O=C.touch0[0],L=C.touch0[1];else return;C.zoom("touch",n(y(P,O,L),C.extent,a))}}function V(b,...I){if(this.__zooming){var C=$(this,I).event(b),E=b.changedTouches,T=E.length,N,P;for(xr(b),f&&clearTimeout(f),f=setTimeout(function(){f=null},l),N=0;N<T;++N)P=E[N],C.touch0&&C.touch0[2]===P.identifier?delete C.touch0:C.touch1&&C.touch1[2]===P.identifier&&delete C.touch1;if(C.touch1&&!C.touch0&&(C.touch0=C.touch1,delete C.touch1),C.touch0)C.touch0[1]=this.__zoom.invert(C.touch0[0]);else if(C.end(),C.taps===2&&(P=we(P,this),Math.hypot(h[0]-P[0],h[1]-P[1])<m)){var O=D(this).on("dblclick.zoom");O&&O.apply(this,arguments)}}}return _.wheelDelta=function(b){return arguments.length?(r=typeof b=="function"?b:pn(+b),_):r},_.filter=function(b){return arguments.length?(e=typeof b=="function"?b:pn(!!b),_):e},_.touchable=function(b){return arguments.length?(i=typeof b=="function"?b:pn(!!b),_):i},_.extent=function(b){return arguments.length?(t=typeof b=="function"?b:pn([[+b[0][0],+b[0][1]],[+b[1][0],+b[1][1]]]),_):t},_.scaleExtent=function(b){return arguments.length?(o[0]=+b[0],o[1]=+b[1],_):[o[0],o[1]]},_.translateExtent=function(b){return arguments.length?(a[0][0]=+b[0][0],a[1][0]=+b[1][0],a[0][1]=+b[0][1],a[1][1]=+b[1][1],_):[[a[0][0],a[0][1]],[a[1][0],a[1][1]]]},_.constrain=function(b){return arguments.length?(n=b,_):n},_.duration=function(b){return arguments.length?(s=+b,_):s},_.interpolate=function(b){return arguments.length?(c=b,_):c},_.on=function(){var b=u.on.apply(u,arguments);return b===u?_:b},_.clickDistance=function(b){return arguments.length?(g=(b=+b)*b,_):Math.sqrt(g)},_.tapDistance=function(b){return arguments.length?(m=+b,_):m},_}function Of(e,t,n){if(!t.rels.children)return;let r=t.rels.spouses||[];return e.sort((i,o)=>{let a=na(i,t,n),s=na(o,t,n),c=a?r.indexOf(a.id):-1,u=s?r.indexOf(s.id):-1;return t.data.gender==="M"?c-u:u-c})}function Ff(e){return e.sort((t,n)=>{let r=t._new_rel_data,i=n._new_rel_data;return r&&!i?1:!r&&i?-1:0})}function na(e,t,n){return n.find(r=>r.id!==t.id&&e.rels.parents.includes(r.id))}function rt(e,t,n){if(e.exiting=n,t)if(e.depth===0&&!e.spouse)e._x=e.x,e._y=e.y;else if(e.spouse)e._x=e.spouse.x,e._y=e.spouse.y;else if(e.is_ancestry){if(!e.parent)throw new Error("no parent");e._x=e.parent.x,e._y=e.parent.y}else e._x=e.psx,e._y=e.psy;else if(n){let r=e.x>0?1:-1,i=e.y>0?1:-1;e._x=e.x+400*r,e._y=e.y+400*i}}function Bf({tree:e,data_stash:t,node_separation:n,sortChildrenFunction:r}){let i=e.find(f=>f.data.main);if(!i)throw new Error("no main");let o=i.data.rels.parents[0],a=i.data.rels.parents[1],s=u(i);if(s.length>0&&!i.parents)throw new Error("no parents");let c=d(i);h(i);function u(f){return t.filter(l=>l.id===f.data.id?!1:!!(o&&l.rels.parents.includes(o)||a&&l.rels.parents.includes(a)))}function d(f){let l=[];for(let p=0;p<s.length;p++){let g={data:s[p],sibling:!0,x:0,y:f.y,depth:f.depth-1,parents:[]},m=f.parents.find(v=>v.data.id===g.data.rels.parents[0]),_=f.parents.find(v=>v.data.id===g.data.rels.parents[1]);m&&g.parents.push(m),_&&g.parents.push(_),e.push(g),l.push(g)}return l}function h(f){var l,p;let g=[f,...c];r&&g.sort((x,B)=>r(x.data,B.data)),g.sort((x,B)=>{let $=f.parents.find(w=>w.data.id===x.data.rels.parents[0]),A=f.parents.find(w=>w.data.id===x.data.rels.parents[1]),R=f.parents.find(w=>w.data.id===B.data.rels.parents[0]),k=f.parents.find(w=>w.data.id===B.data.rels.parents[1]);return!A&&k?-1:A&&!k||!$&&R?1:$&&!R?-1:0});let m=f.x,_=(f.spouses||[]).map(x=>x.x),v=Bt([m,..._]),y=g.findIndex(x=>x.data.id===f.data.id);for(let x=0;x<g.length;x++){if(x===y)continue;let B=g[x];x<y?B.x=((l=v[0])!==null&&l!==void 0?l:0)-n*(y-x):B.x=((p=v[1])!==null&&p!==void 0?p:0)+n*(x-y)}}}function Hf({tree:e,data_stash:t,private_cards_config:n}){let r={},i=n.condition;if(!i)return console.error("private_cards_config.condition is not set");e.forEach(a=>{if(a.data._new_rel_data)return;let s=o(a.data.id);s&&(a.is_private=s)});function o(a){let s=[],c=!1;return u(a),r[a]=c,c;function u(d){if(c)return;if(r.hasOwnProperty(d))return c=r[d],c;let h=t.find(l=>l.id===d);if(!h)throw new Error("no d");if(h._new_rel_data)return;if(i(h))return c=!0,!0;let f=h.rels;[...f.parents,...f.spouses||[]].forEach(l=>{l&&(s.includes(l)||(s.push(l),u(l)))})}}}function Vf(e,t){let n=t.find(s=>s.id===e);if(!n)throw new Error("no datum");let r=Ue(n,s=>a(s)),i=Ue(n,s=>o(s));return{ancestry:r.height,progeny:i.height};function o(s){return[...s.rels.children||[]].map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}function a(s){return s.rels.parents.filter(c=>c).map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}}function _e({data:e,rels:t}){return{id:jf(),data:e||{},rels:Object.assign({parents:[],children:[],spouses:[]},t||{})}}function qf({data:e,rel_type:t,rel_datum:n}){let r=i(n,t);return e=Object.assign(e||{},{gender:r}),_e({data:e});function i(o,a){return["daughter","mother"].includes(a)||a==="spouse"&&o.data.gender==="M"?"F":"M"}}function Uf({data_stash:e,datum:t}){e.push(t)}function jf(){var e=new Date().getTime(),t=performance&&performance.now&&performance.now()*1e3||0;return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(n){var r=Math.random()*16;return e>0?(r=(e+r)%16|0,e=Math.floor(e/16)):(r=(t+r)%16|0,t=Math.floor(t/16)),(n==="x"?r:r&3|8).toString(16)})}function ca(e,t){let n=e.data.rels;return[...n.parents,...n.spouses||[],...n.children||[]].filter(i=>i).every(i=>t.some(o=>o.data.id===i))}function it(e,t,n){let r=n*.4,i=Math.max(...e.data.map(a=>a.is_ancestry?a.depth:0)),o=t.depth*r;return(t.depth!==0||t.spouse)&&!t.is_ancestry&&(o+=i*r,t.spouse&&(o+=r),o+=t.depth*r),o}function Kf(e){e.forEach(t=>{if(!t.spouse)return;let n=t.spouse;if(t.duplicate&&n.data._tgdp_sp){let r=n.data.main?"main":n.parent.data.id;n.data._tgdp_sp[r]?.hasOwnProperty(t.data.id)&&(t._toggle=n.data._tgdp_sp[r][t.data.id])}})}function Yf(e,t,n=!0){let r=[];i(e),f(r);function i(l){if(!l.children)return;let p=l.data,g=(l.data.rels.spouses||[]).map(_=>t.find(v=>v.id===_)),m=h(l);g.forEach(_=>{if(r.some(y=>y.some(x=>d([p,_],[x.p1,x.p2]))))return;let v=u(l,p,_);if(v.length>0){let y=[{d:l,p1:p,p2:_},...v];r.push(y),o(y),a(y)}else{let y=e===l?"main":l.parent.data.id;s(l,y,_),(m[_.id]||[]).forEach(x=>{i(x)})}})}function o(l){if(l.forEach(({d:p,p1:g,p2:m},_)=>{p.data._tgdp_sp||(p.data._tgdp_sp={});let v=e===p?"main":p.parent.data.id;c(p,v,m),p.data._tgdp_sp[v]||(p.data._tgdp_sp[v]={});let y=1;p.data._tgdp_sp[v].hasOwnProperty(m.id)?y=p.data._tgdp_sp[v][m.id]:p.data._tgdp_sp[v][m.id]=y,l[_].val=y}),n){if(l.every(p=>p.val<0)){let p=l.sort((y,x)=>x.val-y.val)[0],{d:g,p1:m,p2:_}=p,v=e===g?"main":g.parent.data.id;g.data._tgdp_sp[v][_.id]=1}if(l.filter(p=>p.val>0).length>1){let p=l.sort((g,m)=>m.val-g.val)[0];l.forEach(g=>{if(g===p)return;let{d:m,p1:_,p2:v}=g,y=e===m?"main":m.parent.data.id;m.data._tgdp_sp[y][v.id]=-1})}}}function a(l){l.forEach(({d:p,p1:g,p2:m})=>{let _=e===p?"main":p.parent.data.id;if(p.data._tgdp_sp[_][m.id]<0){let v=h(p);v[m.id]&&(p.children=p.children.filter(y=>!v[m.id].includes(y)),p.children.length===0&&delete p.children)}})}function s(l,p,g){l.data._tgdp_sp&&l.data._tgdp_sp[p]&&l.data._tgdp_sp[p].hasOwnProperty(g.id)&&(l.data.__tgdp_sp||(l.data.__tgdp_sp={}),l.data.__tgdp_sp[p]||(l.data.__tgdp_sp[p]={}),l.data.__tgdp_sp[p][g.id]=l.data._tgdp_sp[p][g.id],delete l.data._tgdp_sp[p][g.id])}function c(l,p,g){l.data.__tgdp_sp&&l.data.__tgdp_sp[p]&&l.data.__tgdp_sp[p].hasOwnProperty(g.id)&&(l.data._tgdp_sp[p][g.id]=l.data.__tgdp_sp[p][g.id],delete l.data.__tgdp_sp[p][g.id])}function u(l,p,g){let m=[];return _(e),m;function _(v){if(v!==l&&v.children){let y=v.data,x=(v.data.rels.spouses||[]).map($=>t.find(A=>A.id===$)),B=h(v);x.forEach($=>{d([p,g],[y,$])?m.push({d:v,p1:y,p2:$}):(B[$.id]||[]).forEach(A=>{_(A)})})}}}function d(l,p){return l.every(g=>p.some(m=>g.id===m.id))}function h(l){let p={},g=l;return(l.children||[]).forEach(m=>{let _=m.data.rels,v=_.parents[0]===g.data.id?_.parents[1]:_.parents[0];p[v]||(p[v]=[]),p[v].push(m)}),p}function f(l){let p=0;l.forEach(g=>{p=p+1,g.forEach(m=>{m.d._toggle_id_sp||(m.d._toggle_id_sp={}),m.d._toggle_id_sp[m.p2.id]=p})})}}function Gf(e,t=!0){let n=[];r(e),c(n);function r(u){if(u.children){if(n.some(h=>h.includes(u)))return;let d=a(u.children);if(d.length>0){let h=[u,...d];n.push(h),i(h),o(h)}else u.children.forEach(h=>{r(h)})}}function i(u){if(u.forEach(d=>{d.data._tgdp||(d.data._tgdp={});let h=e===d?"main":d.parent.data.id;d.data._tgdp[h]||(d.data._tgdp[h]=-1),d._toggle=d.data._tgdp[h]}),t){if(u.every(d=>d._toggle<0)){let h=u.sort((l,p)=>p._toggle-l._toggle)[0],f=e===h?"main":h.parent.data.id;h.data._tgdp[f]=1}if(u.filter(d=>d._toggle>0).length>1){let d=u.sort((h,f)=>f._toggle-h._toggle)[0];u.forEach(h=>{if(h===d)return;let f=h,l=e===f?"main":f.parent.data.id;f.data._tgdp[l]=-1})}}}function o(u){u.forEach(d=>{let h=e===d?"main":d.parent.data.id;d.data._tgdp[h]<0&&delete d.children})}function a(u){let d=[];return h(e),d;function h(f){f.children&&(s(u,f.children)?d.push(f):f.children.forEach(l=>{h(l)}))}}function s(u,d){return u!==d&&u.every(h=>d.some(f=>h.data.id===f.data.id))}function c(u){let d=0;u.forEach(h=>{d=d+1,h.forEach(f=>{f._toggle_id=d})})}}function ra(e){return e.forEach(n=>{n.rels.parents||(n.rels.parents=[]),n.rels.spouses||(n.rels.spouses=[]),n.rels.children||(n.rels.children=[]),t(n)}),e;function t(n){n.rels.parents||(n.rels.parents=[]),n.rels.father&&n.rels.parents.push(n.rels.father),n.rels.mother&&n.rels.parents.push(n.rels.mother),delete n.rels.father,delete n.rels.mother}}function Zf(e,t=!1){return e.forEach(n=>{var r;if(t){let i,o;(r=n.rels.parents)===null||r===void 0||r.forEach(a=>{let s=e.find(c=>c.id===a);if(!s)throw new Error("Parent not found");s.data.gender==="M"&&(i?o=s.id:i=s.id),s.data.gender==="F"&&(o?i=s.id:o=s.id)}),i&&(n.rels.father=i),o&&(n.rels.mother=o),delete n.rels.parents}n.rels.parents&&n.rels.parents.length===0&&delete n.rels.parents,n.rels.spouses&&n.rels.spouses.length===0&&delete n.rels.spouses,n.rels.children&&n.rels.children.length===0&&delete n.rels.children}),e}function Xf(e,{main_id:t=null,node_separation:n=250,level_separation:r=150,single_parent_empty_card:i=!0,is_horizontal:o=!1,one_level_rels:a=!1,sortChildrenFunction:s=void 0,sortSpousesFunction:c=void 0,ancestry_depth:u=void 0,progeny_depth:d=void 0,show_siblings_of_main:h=!1,modifyTreeHierarchy:f=void 0,private_cards_config:l=void 0,duplicate_branch_toggle:p=!1,on_toggle_one_close_others:g=!0}){if(!e||!e.length)throw new Error("No data");o&&([n,r]=[r,n]);let m=i?b(e):e;(!t||!m.find(E=>E.id===t))&&(t=m[0].id);let _=m.find(E=>E.id===t);if(!_)throw new Error("Main not found");let v=$(_,"children",!1),y=$(_,"parents",!0);m.forEach(E=>E.main=E===_),A(y,v);let x=R(y,v);z(x),w(x,n),h&&!a&&Bf({tree:x,data_stash:m,node_separation:n,sortChildrenFunction:s}),M(x),k(x),x.forEach(E=>E.all_rels_displayed=ca(E,x)),l&&Hf({tree:x,data_stash:m,private_cards_config:l}),Wf(x),p&&Kf(x);let B=V(x,n,r);return{data:x,data_stash:m,dim:B,main_id:_.id,is_horizontal:o};function $(E,T,N){let P=T==="children"?Me:Ae,O=Do().nodeSize([n,r]).separation(j),L=Ue(E,P);I(L,N),p&&C(L,m,N),f&&f(L,N),O(L);let q=L.descendants();return q.forEach(U=>{U.x===void 0&&(U.x=0),U.y===void 0&&(U.y=0)}),q;function j(U,G){let Q=1;return N||(K(U,G)||(Q+=.25),a||ie(U,G)&&(Q+=Te(U,G)),K(U,G)&&!X(U,G)&&(Q+=.125)),Q}function K(U,G){return U.parent==G.parent}function X(U,G){let Q=[...U.data.rels.parents].sort(),oe=[...G.data.rels.parents].sort();return Q.length===oe.length&&Q.every((be,En)=>be===oe[En])}function W(U){return U.data.rels.spouses&&U.data.rels.spouses.length>0}function ie(U,G){return W(U)||W(G)}function Me(U){let G=[...U.rels.children||[]].map(Q=>m.find(oe=>oe.id===Q)).filter(Q=>Q!==void 0);return s&&G.sort(s),Ff(G),c&&c(U,m),Of(G,U,m),G}function Ae(U){let G=[...U.rels.parents],Q=m.find(oe=>oe.id===G[0]);return Q&&Q.data.gender==="F"&&G.reverse(),G.filter(oe=>oe).map(oe=>m.find(be=>be.id===oe)).filter(oe=>oe!==void 0)}function Te(U,G){return((U.data.rels.spouses||[]).length+(G.data.rels.spouses||[]).length)*.5}}function A(E,T){let N=(E[0].x-T[0].x)/2;E.forEach(P=>P.x-=N),T.forEach(P=>P.x+=N)}function R(E,T){return E.forEach(N=>{N.is_ancestry=!0}),E.forEach(N=>N.depth===1?N.parent=T[0]:null),[...T,...E.slice(1)]}function k(E){E.forEach(T=>{if(T.y*=T.is_ancestry?-1:1,o){let N=T.x;T.x=T.y,T.y=N}})}function w(E,T){for(let N=E.length;N--;){let P=E[N];if(!P.is_ancestry){let O=P.data.rels.spouses||[];if(P._ignore_spouses&&(O=O.filter(L=>!P._ignore_spouses.includes(L))),O.length>0){if(a&&P.depth>0)continue;let L=P.data.data.gender==="M"?-1:1;P.x+=O.length/2*T*L,O.forEach((q,j)=>{let K={data:m.find(X=>X.id===q),added:!0,depth:P.depth,spouse:P,x:P.x-T*(j+1)*L,y:P.y,tid:`${P.data.id}-spouse-${j}`};K.sx=j>0?K.x:K.x+T/2*L,K.sy=j>0?K.y:K.y+T/2*L,P.spouses||(P.spouses=[]),P.spouses.push(K),E.push(K)})}}if(P.parents&&P.parents.length===2){let O=P.parents[0],L=P.parents[1],q=O.x-(O.x-L.x)/2,j=(K,X)=>q+T/2*(K.x<X.x?1:-1);L.x=j(O,L),O.x=j(L,O)}}}function M(E){E.forEach(T=>{if(T.is_ancestry||T.depth===0||T.added||T.sibling)return;let N=T.parent,P=(N?.spouses||[]).find(L=>T.data.rels.parents.includes(L.data.id));if(N&&P){!N.added&&!P.added&&console.error("no added spouse",N,P);let L=N.added?N:P;O(T,L)}else if(N||P){let L=N||P;if(!L)throw new Error("no progeny parent");L.sx=L.x,L.sy=L.y,O(T,L)}function O(L,q){L.psx=o?q.y:q.sx,L.psy=o?q.sx:q.y}})}function z(E){E.forEach(T=>{if(delete T.children,E.forEach(N=>{N.parent===T&&(N.is_ancestry?(T.parents||(T.parents=[]),T.parents.push(N)):(T.children||(T.children=[]),T.children.push(N)))}),T.parents&&T.parents.length===2){let N=T.parents[0],P=T.parents[1];N.coparent=P,P.coparent=N}})}function V(E,T,N){o&&([T,N]=[N,T]);let P=Bt(E,L=>L.x),O=Bt(E,L=>L.y);if(P[0]===void 0||P[1]===void 0||O[0]===void 0||O[1]===void 0)throw new Error("No extent");return{width:P[1]-P[0]+T,height:O[1]-O[0]+N,x_off:-P[0]+T/2,y_off:-O[0]+N/2}}function b(E){let T=[];for(let O=0;O<E.length;O++){let L=E[O];if(L.rels.children&&L.rels.children.length>0){L.rels.spouses||(L.rels.spouses=[]);let q;L.rels.children.forEach(j=>{let K=E.find(X=>X.id===j);if(K.rels.parents.length!==2){if(q||(q=N(L)),q.rels.children||(q.rels.children=[]),q.rels.children.push(K.id),K.rels.parents.length!==1)throw new Error("child has more than 1 parent");K.rels.parents.push(q.id)}})}}return T.forEach(O=>E.push(O)),E;function N(O){return(O.rels.spouses||[]).map(q=>E.find(j=>j.id===q)).filter(q=>q!==void 0).find(q=>q.to_add)||P(O)}function P(O){let L=_e({data:{gender:O.data.gender==="M"?"F":"M"},rels:{spouses:[O.id]}});return L.to_add=!0,T.push(L),O.rels.spouses||(O.rels.spouses=[]),O.rels.spouses.push(L.id),L}}function I(E,T){let N=T?u:d;if(a&&(N=1),!N&&N!==0)return E;return P(E,0),E;function P(O,L){L===N?O.children&&delete O.children:O.children&&O.children.forEach(q=>{P(q,L+1)})}}function C(E,T,N){N?Gf(E,g):Yf(E,T,g)}}function Wf(e){let t=[];e.forEach(n=>{if(t.includes(n.data.id)){let r=e.filter(i=>i.data.id===n.data.id);r.forEach((i,o)=>{i.tid=`${n.data.id}--x${o+1}`,i.duplicate=r.length,t.push(n.data.id)})}else n.tid=n.data.id,t.push(n.data.id)})}function Jf(e){let t,n=Object.assign({transition_time:1e3},e);return n.main_id_history=[],n.data&&(f(n.data),ra(n.data)),{state:n,updateTree:l=>{!n.data||n.data.length===0||(n.tree=i(),!n.main_id&&n.tree&&u(n.tree.main_id),t&&t(l))},updateData:l=>{f(l),ra(l),n.data=l,d()},updateMainId:u,getMainId:()=>n.main_id,getData:()=>n.data,getTree:()=>n.tree,setOnUpdate:l=>t=l,getMainDatum:o,getDatum:a,getTreeMainDatum:s,getTreeDatum:c,getLastAvailableMainDatum:h,methods:{}};function i(){let l={main_id:n.main_id};return n.node_separation!==void 0&&(l.node_separation=n.node_separation),n.level_separation!==void 0&&(l.level_separation=n.level_separation),n.single_parent_empty_card!==void 0&&(l.single_parent_empty_card=n.single_parent_empty_card),n.is_horizontal!==void 0&&(l.is_horizontal=n.is_horizontal),n.one_level_rels!==void 0&&(l.one_level_rels=n.one_level_rels),n.modifyTreeHierarchy!==void 0&&(l.modifyTreeHierarchy=n.modifyTreeHierarchy),n.sortChildrenFunction!==void 0&&(l.sortChildrenFunction=n.sortChildrenFunction),n.sortSpousesFunction!==void 0&&(l.sortSpousesFunction=n.sortSpousesFunction),n.ancestry_depth!==void 0&&(l.ancestry_depth=n.ancestry_depth),n.progeny_depth!==void 0&&(l.progeny_depth=n.progeny_depth),n.show_siblings_of_main!==void 0&&(l.show_siblings_of_main=n.show_siblings_of_main),n.private_cards_config!==void 0&&(l.private_cards_config=n.private_cards_config),n.duplicate_branch_toggle!==void 0&&(l.duplicate_branch_toggle=n.duplicate_branch_toggle),Xf(n.data,l)}function o(){let l=n.data.find(p=>p.id===n.main_id);if(!l)throw new Error("Main datum not found");return l}function a(l){let p=n.data.find(g=>g.id===l);if(p)return p}function s(){if(!n.tree)throw new Error("No tree");let l=n.tree.data.find(p=>p.data.id===n.main_id);if(!l)throw new Error("No tree main datum");return l}function c(l){if(!n.tree)throw new Error("No tree");let p=n.tree.data.find(g=>g.data.id===l);if(p)return p}function u(l){l!==n.main_id&&(n.main_id_history=n.main_id_history.filter(p=>p!==l).slice(-10),n.main_id_history.push(l),n.main_id=l)}function d(){n.main_id?!n.data.find(p=>p.id===n.main_id)&&n.data.length>0&&u(n.data[0].id):n.data.length>0&&u(n.data[0].id)}function h(){let l=n.main_id_history.slice(0).reverse().find(g=>a(g));if(!l&&n.data.length>0&&(l=n.data[0].id),!l)throw new Error("No main id");l!==n.main_id&&u(l);let p=a(l);if(!p)throw new Error("Main datum not found");return p}function f(l){if(n.legacy_format===void 0){for(let p of l)if(p.rels.father||p.rels.mother){n.legacy_format=!0;return}n.legacy_format=!1}}}function ua({t:e,svg:t,transition_time:n=2e3}){let r=_n(t),i=r.__zoomObj;D(r).transition().duration(n||0).delay(n?100:0).call(i.transform,Ct.scale(e.k).translate(e.x,e.y))}function Sr({svg:e,svg_dim:t,tree_dim:n,transition_time:r}){let i=fa(t,n);ua({t:i,svg:e,transition_time:r})}function fa(e,t){let n=Math.min(e.width/t.width,e.height/t.height);n>1&&(n=1);let r=t.x_off+(e.width-t.width*n)/n/2,i=t.y_off+(e.height-t.height*n)/n/2;return{k:n,x:r,y:i}}function da({datum:e,svg:t,svg_dim:n,scale:r,transition_time:i}){let o=r||1,a=n.width/2-e.x*o,s=n.height/2-e.y,c={k:o,x:a/o,y:s/o};ua({t:c,svg:t,transition_time:i})}function ha({amount:e,svg:t,transition_time:n=500}){let r=_n(t),i=r.__zoomObj;if(!i)throw new Error("Zoom object not found");D(r).transition().duration(n||0).delay(n?100:0).call(i.scaleBy,e)}function Qf(e){let t=_n(e);return gn(t)}function ed(e,t){let n=_n(e),r=gn(n);ha({amount:t/r.k,svg:e})}function _n(e){let t=e.__zoomObj?e:e.parentNode;if(!t.__zoomObj)throw new Error("Zoom object not found");return t}function pa(e,t={}){if(e.__zoom){console.log("zoom already setup");return}let n=e.querySelector(".view"),r=ta().on("zoom",t.onZoom||i);D(e).call(r),e.__zoomObj=r,t.zoom_polite&&r.filter(o);function i(a){D(n).attr("transform",a.transform)}function o(a){return a.type==="wheel"&&!a.ctrlKey?!1:!(a.touches&&a.touches.length<2)}}function td(e,t=!1){let n=[];return(e.spouses||e.coparent)&&o(e),r(e),i(e),n;function r(l){if(!l.parents)return;let p=l.parents[0],g=l.parents[1]||p,m={x:a(p,g,"x"),y:a(p,g,"y")};n.push({d:c(l,m),_d:()=>{let _={x:l.x,y:l.y},v={x:l.x,y:l.y};return c(_,v)},curve:!0,id:h(l,p,g),depth:l.depth+1,is_ancestry:!0,source:l,target:[p,g]})}function i(l){!l.children||l.children.length===0||l.children.forEach((p,g)=>{let m=f(p,l)||l,_=m.sx;if(typeof _!="number")throw new Error("sx is not a number");let v=t?{x:l.x,y:_}:{x:_,y:l.y};n.push({d:c(p,v),_d:()=>c(v,{x:s(v,"x"),y:s(v,"y")}),curve:!0,id:h(p,l,m),depth:l.depth+1,is_ancestry:!1,source:[l,m],target:p})})}function o(l){l.spouses?l.spouses.forEach(g=>n.push(p(l,g))):l.coparent&&n.push(p(l,l.coparent));function p(g,m){return{d:[[g.x,g.y],[m.x,m.y]],_d:()=>[g.is_ancestry?[s(g,"x")-1e-4,s(g,"y")]:[g.x,g.y],g.is_ancestry?[s(m,"x"),s(m,"y")]:[g.x-1e-4,g.y]],curve:!1,id:h(g,m),depth:g.depth,spouse:!0,is_ancestry:m.is_ancestry,source:g,target:m}}}function a(l,p,g,m=!1){return m?s(l,g)-(s(l,g)-s(p,g))/2:l[g]-(l[g]-p[g])/2}function s(l,p){let g=l.hasOwnProperty(`_${p}`)?l[`_${p}`]:l[p];if(typeof g!="number")throw new Error(`${p} is not a number`);return g}function c(l,p){return t?d(l,p):u(l,p)}function u(l,p){let g=l.y+(p.y-l.y)/2;return[[l.x,l.y],[l.x,g],[l.x,g],[p.x,g],[p.x,g],[p.x,p.y]]}function d(l,p){let g=l.x+(p.x-l.x)/2;return[[l.x,l.y],[g,l.y],[g,l.y],[g,p.y],[g,p.y],[p.x,p.y]]}function h(...l){return l.map(p=>p.tid).sort().join(", ")}function f(l,p){return(p.spouses||[]).find(m=>l.data.rels.parents.includes(m.data.id))}}function nd(e,t,n={}){let r=t.data.reduce((f,l)=>(td(l,t.is_horizontal).forEach(p=>f[p.id]=p),f),{}),i=Object.values(r),o=D(e).select(".links_view").selectAll("path.link").data(i,f=>f.id);if(n.transition_time===void 0)throw new Error("transition_time is undefined");let a=o.exit(),s=o.enter().append("path").attr("class","link"),c=s.merge(o);a.each(h),s.each(u),c.each(d);function u(f){D(this).attr("fill","none").attr("stroke","#fff").attr("stroke-width",1).style("opacity",0).attr("d",kr(f,!0))}function d(f){let l=D(this),p=n.initial?it(t,f,n.transition_time):0;l.transition("path").duration(n.transition_time).delay(p).attr("d",kr(f)).style("opacity",1)}function h(f){let l=D(this);l.transition("op").duration(800).style("opacity",0),l.transition("path").duration(n.transition_time).attr("d",kr(f,!0)).on("end",()=>l.remove())}}function kr(e,t=!1){let n=yr().curve(Qo),r=yr().curve(Ko),i=t?e._d():e.d;return e.curve?r(i):n(i)}function rd(e,t,n,r={}){let i=D(e).select(".cards_view").selectAll("g.card_cont").data(t.data,f=>f.data.id),o=i.exit(),a=i.enter().append("g").attr("class","card_cont"),s=a.merge(i);o.each(f=>rt(f,!1,!0)),a.each(f=>rt(f,!0,!1)),o.each(h),i.each(u),a.each(c),s.each(d);function c(f){D(this).attr("transform",`translate(${f._x}, ${f._y})`).style("opacity",0),n.call(this,f)}function u(f){}function d(f){n.call(this,f);let l=r.initial?it(t,f,r.transition_time):0;D(this).transition().duration(r.transition_time).delay(l).attr("transform",`translate(${f.x}, ${f.y})`).style("opacity",1)}function h(f){let l=f,p=l?[l._x,l._y]:[0,0],g=D(this);g.transition().duration(r.transition_time).style("opacity",0).attr("transform",`translate(${p[0]}, ${p[1]})`).on("end",()=>g.remove())}}function id(e,t,n,r={}){let i=l(e),o=D(i).select(".cards_view").selectAll("div.card_cont").data(t.data,p=>p.tid),a=o.exit(),s=o.enter().append("div").attr("class","card_cont").style("pointer-events","none"),c=s.merge(o);a.each(p=>rt(p,!1,!0)),s.each(p=>rt(p,!0,!1)),a.each(f),o.each(d),s.each(u),c.each(h);function u(p){D(this).style("position","absolute").style("top","0").style("left","0").style("transform",`translate(${p._x}px, ${p._y}px)`).style("opacity",0),n.call(this,p)}function d(p){}function h(p){n.call(this,p);let g=r.initial?it(t,p,r.transition_time):0;D(this).transition().duration(r.transition_time).delay(g).style("transform",`translate(${p.x}px, ${p.y}px)`).style("opacity",1)}function f(p){let g=p,m=g?[g._x,g._y]:[0,0],_=D(this);_.transition().duration(r.transition_time).style("opacity",0).style("transform",`translate(${m[0]}px, ${m[1]}px)`).on("end",()=>_.remove())}function l(p){if(r.cardHtmlDiv)return r.cardHtmlDiv;let g=p.closest("#f3Canvas");if(!g)throw new Error("canvas not found");let m=g.querySelector("#htmlSvg");if(!m)throw new Error("htmlSvg not found");return m}}function ga(e,t={}){let n=e.getBoundingClientRect(),r=`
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
  `,i=s(e),o=$e("div").node();o.innerHTML=r;let a=o.querySelector("svg");return i.appendChild(a),e.appendChild(i),pa(i,t),a;function s(c){let u=c.querySelector("#f3Canvas");return u||(u=$e("div").attr("id","f3Canvas").attr("style","position: relative; overflow: hidden; width: 100%; height: 100%;").node()),u}}function Nr(e){return ga(e,{onZoom:Pr(()=>e.querySelector("svg .view"),()=>e.querySelector("#htmlSvg .cards_view"))}),ma(e),{svg:e.querySelector("svg.main_svg"),svgView:e.querySelector("svg .view"),htmlSvg:e.querySelector("#htmlSvg"),htmlView:e.querySelector("#htmlSvg .cards_view")}}function ma(e){let n=D(e).select("#f3Canvas").append("div").attr("id","htmlSvg").attr("style","position: absolute; width: 100%; height: 100%; z-index: 2; top: 0; left: 0");return n.append("div").attr("class","cards_view").style("transform-origin","0 0"),n.node()}function Pr(e,t){return function(r){let i=r.transform;D(e()).style("transform",`translate(${i.x}px, ${i.y}px) scale(${i.k}) `),D(t()).style("transform",`translate(${i.x}px, ${i.y}px) scale(${i.k}) `)}}var od=Object.freeze({__proto__:null,createHtmlSvg:ma,default:Nr,onZoomSetup:Pr});function ad(e){let t=()=>e.querySelector("svg .view"),n=()=>e.querySelector("#htmlSvg");return ga(e,{onZoom:Pr(t,()=>e.querySelector("#htmlSvg .cards_view"))}),D(n()).append("div").attr("class","cards_view_fake").style("display","none"),ya(n)}function ya(e){let t=[];return function(o){let a=r(o,t);return t=[...o,...a],n(_a(e),t),t};function n(i,o){let a=D(i).selectAll("div.card_cont_2fake").data(o,l=>l.data.id),s=a.exit(),c=a.enter().append("div").attr("class","card_cont_2fake").style("display","none").attr("data-id",()=>Math.random()),u=c.merge(a);s.each(f),c.each(d),u.each(h);function d(l){l.unique_id=D(this).attr("data-id")}function h(l){l.unique_id=D(this).attr("data-id")}function f(l){l&&(l.unique_id=D(this).attr("data-id"),D(this).remove())}}function r(i,o){return o.length>0?o.filter(a=>!i.find(s=>s.data.id===a.data.id)):[]}}function _a(e){return D(e()).select("div.cards_view_fake").node()}function sd(e){D(e()).append("div").attr("class","cards_view_fake").style("display","none")}var ld=ya;function cd(e){return e.unique_id}function ud(e,t,n,r={}){let i=r.cardHtmlDiv?r.cardHtmlDiv:e.closest("#f3Canvas").querySelector("#htmlSvg"),o=D(_a(()=>i)).selectAll("div.card_cont_fake").data(t.data,l=>l.data.id),a=o.exit(),s=o.enter().append("div").attr("class","card_cont_fake").style("display","none"),c=s.merge(o);a.each(l=>rt(l,!1,!0)),s.each(l=>rt(l,!0,!1)),a.each(f),o.each(d),s.each(u),c.each(h);function u(l){D(n(l)).style("position","absolute").style("top","0").style("left","0").style("opacity",0).style("transform",`translate(${l._x}px, ${l._y}px)`)}function d(l){}function h(l){let p=D(n(l)),g=r.initial?it(t,l,r.transition_time):0;p.transition().duration(r.transition_time).delay(g).style("transform",`translate(${l.x}px, ${l.y}px)`).style("opacity",1)}function f(l){let p=l,g=p?[p._x,p._y]:[0,0],m=D(n(l)),_=D(this);m.transition().duration(r.transition_time).style("opacity",0).style("transform",`translate(${g[0]}px, ${g[1]}px)`).on("end",()=>_.remove())}}function fd(e,t,n,r={}){r.initial=r.hasOwnProperty("initial")?r.initial:!D(t.parentNode).select(".card_cont").node(),r.transition_time=r.hasOwnProperty("transition_time")?r.transition_time:1e3,r.cardComponent?ud(t,e,n,r):r.cardHtml?id(t,e,n,r):rd(t,e,n,r),nd(t,e,r);let i=r.tree_position||"fit";return r.initial?Sr({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:0}):i==="fit"?Sr({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:r.transition_time}):i==="main_to_middle"&&da({datum:e.data[0],svg:t,svg_dim:t.getBoundingClientRect(),scale:r.scale,transition_time:r.transition_time}),!0}function Rr(e,{d:t}){return e.updateMainId(t.data.id),e.updateTree({}),!0}function va(e,t){let n=e.rels,r=[...n.parents,...n.spouses||[],...n.children||[]].filter(i=>!!i);for(let i of r){let o=t.find(a=>a.id===i);if(!zr(o,t,[e.id]))return!1}return!0}function zr(e,t,n=[]){let r=t[0];if(e.id===r.id)return!0;let i=[...n],o=!1;return a(e),o;function a(s){if(o)return;let c=s.rels;[...c.parents,...c.spouses||[],...c.children||[]].filter(d=>!!d).forEach(d=>{if(i.includes(d))return;i.push(d);let h=t.find(f=>f.id===d);h.id===r.id?o=!0:a(h)})}}function ba(e,t,n){n.forEach((r,i)=>e.data[i]=r),wa(e,t),e.to_add&&delete e.to_add,e.unknown&&delete e.unknown}function wa(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let r=n.split("__ref__")[1],i=t.find(a=>a.id===r);if(!i)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;i.data[o]=e.data[n]}})}function Er(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let r=n.split("__ref__")[1],i=t.find(a=>a.id===r);if(!i)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;delete i.data[o]}})}function dd(e,t){return delete e.to_add,e}function xa(e,t){return Lr(e,t,!1),!1}function Lr(e,t,n=!0){if(va(e,t))return r(),n&&vn(t),{success:!0};return i(),{success:!0};function r(){t.forEach(o=>{for(let a in o.rels){if(!o.rels.hasOwnProperty(a))continue;let s=a;Array.isArray(o.rels[s])&&o.rels[s].includes(e.id)&&o.rels[s].splice(o.rels[s].findIndex(c=>c===e.id),1)}}),Er(e,t),t.splice(t.findIndex(o=>o.id===e.id),1),t.length===0&&t.push(_e({data:{gender:"M"}}))}function i(){Er(e,t),e.data={gender:e.data.gender},e.unknown=!0}}function ka(e){return vn(e),e.forEach(t=>{delete t.main,delete t._tgdp,delete t._tgdp_sp,delete t.__tgdp_sp}),e.forEach(t=>{Object.keys(t).forEach(n=>{n[0]==="_"&&console.error("key starts with _",n)})}),e}function vn(e){for(let t=e.length-1;t>=0;t--)e[t].to_add&&xa(e[t],e)}function hd(){return`
    <g data-icon="user-plus">
      ${he()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
    </g>
  `}function pd(){return`
    <g data-icon="user-plus-close">
      ${he()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
      <line x1="3" y1="3" x2="24" y2="24" stroke="currentColor" stroke-width="2" />
    </g>
  `}function Ca(){return`
    <g data-icon="plus">
      ${he()}
      <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
    </g>
  `}function gd(){return`
    <g data-icon="pencil">
      ${he()}
      <path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z" />
    </g>
  `}function md(){return`
    <g data-icon="pencil-off">
      ${he()}
      <path d="M18.66,2C18.4,2 18.16,2.09 17.97,2.28L16.13,4.13L19.88,7.88L21.72,6.03C22.11,5.64 22.11,5 21.72,4.63L19.38,2.28C19.18,2.09 18.91,2 18.66,2M3.28,4L2,5.28L8.5,11.75L4,16.25V20H7.75L12.25,15.5L18.72,22L20,20.72L13.5,14.25L9.75,10.5L3.28,4M15.06,5.19L11.03,9.22L14.78,12.97L18.81,8.94L15.06,5.19Z" />
    </g>
  `}function yd(){return`
    <g data-icon="history-back">
      ${he()}
      <path d="M20 13.5C20 17.09 17.09 20 13.5 20H6V18H13.5C16 18 18 16 18 13.5S16 9 13.5 9H7.83L10.91 12.09L9.5 13.5L4 8L9.5 2.5L10.92 3.91L7.83 7H13.5C17.09 7 20 9.91 20 13.5Z" />
    </g>
  `}function _d(){return`
    <g data-icon="history-forward">
      ${he()}
      <path d="M10.5 18H18V20H10.5C6.91 20 4 17.09 4 13.5S6.91 7 10.5 7H16.17L13.08 3.91L14.5 2.5L20 8L14.5 13.5L13.09 12.09L16.17 9H10.5C8 9 6 11 6 13.5S8 18 10.5 18Z" />
    </g>
  `}function vd(){return`
    <g data-icon="person">
      <path d="M256 288c79.5 0 144-64.5 144-144S335.5 0 256 0 112 
        64.5 112 144s64.5 144 144 144zm128 32h-55.1c-22.2 10.2-46.9 16-72.9 16s-50.6-5.8-72.9-16H128C57.3 320 0 377.3 
        0 448v16c0 26.5 21.5 48 48 48h416c26.5 0 48-21.5 48-48v-16c0-70.7-57.3-128-128-128z" />
    </g>
  `}function bd(){return`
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
  `}function wd(){return`
    <g data-icon="toggle-on">
      ${he()}
      <circle class="f3-small-circle" r="4" cx="18" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M17,15A3,3 0 0,1 14,12A3,3 0 0,1 17,9A3,3 0 0,1 20,12A3,3 0 0,1 17,15Z" />
    </g>
  `}function xd(){return`
    <g data-icon="toggle-off">
      ${he()}
      <circle class="f3-small-circle" r="4" cx="6" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M7,15A3,3 0 0,1 4,12A3,3 0 0,1 7,9A3,3 0 0,1 10,12A3,3 0 0,1 7,15Z" />
    </g>
  `}function kd(){return`
    <g data-icon="chevron-down">
      ${he()}
      <path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z" />
    </g>
  `}function Cd(){return`
    <g data-icon="link-off">
      ${he()}
      <path d="M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.43 19.12,14.63 17.79,15L19.25,16.44C20.88,15.61 22,13.95 
      22,12A5,5 0 0,0 17,7M16,11H13.81L15.81,13H16V11M2,4.27L5.11,7.38C3.29,8.12 2,9.91 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 
      3.9,13.71 3.9,12C3.9,10.41 5.11,9.1 6.66,8.93L8.73,11H8V13H10.73L13,15.27V17H14.73L18.74,21L20,19.74L3.27,3L2,4.27Z" />
    </g>
  `}function Sd(){return ue(hd())}function Ed(){return ue(pd())}function Md(){return ue(Ca())}function Ad(){return ue(gd())}function Td(){return ue(md())}function Id(){return ue(yd())}function $d(){return ue(_d())}function Sa(){return ue(vd(),"0 0 512 512")}function Ea(){return ue(bd(),"0 0 72 25")}function Dd(){return ue(wd())}function Nd(){return ue(xd())}function Pd(){return ue(kd())}function Rd(){return ue(Cd())}function ue(e,t="0 0 24 24"){let n=e.match(/data-icon="([^"]+)"/),r=n?`data-icon="${n[1]}"`:"";return`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${t}" style="fill: currentColor" ${r}>
      ${e}
    </svg>
  `}function he(){return`
    <circle r="12" cx="12" cy="12" style="fill: rgba(0,0,0,0)" />
  `}function zd(e){return` 
    <form id="familyForm" class="f3-form">
      ${Ia()}
      <h3 class="f3-form-title">${e.title}</h3>
      ${Ma(e)}

      ${Aa(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?Ta(e):""}
    </form>
  `}function Ld(e){return` 
    <form id="familyForm" class="f3-form ${e.editable?"":"non-editable"}">
      ${Ia()}
      <div style="text-align: right; display: 'block'">
        ${e.no_edit?"":Bd(e)}
        ${e.no_edit?Vd():Hd(e)}
      </div>

      ${Ma(e)}

      ${Aa(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?Ta(e):""}

      <hr>
      ${Od(e)}

      ${Fd(e)}
    </form>
  `}function Od(e){return`
    <div>
      <button type="button" class="f3-delete-btn" ${e.can_delete?"":"disabled"}>
        Delete
      </button>
    </div>
  `}function Fd(e){return`
    <div>
      <button type="button" class="f3-remove-relative-btn${e.removeRelativeActive?" active":""}">
        ${e.removeRelativeActive?"Cancel Remove Relation":"Remove Relation"}
      </button>
    </div>
  `}function Bd(e){return`
    <span class="f3-add-relative-btn">
      ${e.addRelativeActive?Ed():Sd()}
    </span>
  `}function Hd(e){return`
    <span class="f3-edit-btn">
      ${e.editable?Td():Ad()}
    </span>
  `}function Ma(e){return e.editable?`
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
  `:""}function Aa(e){if(!e.editable)return n();let t="";return e.fields.forEach(r=>{if(r.type==="text")t+=`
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
        </div>`}),r}}function Ta(e){let t=e.linkExistingRelative.hasOwnProperty("title")?e.linkExistingRelative.title:"Profile already exists?",n=e.linkExistingRelative.hasOwnProperty("select_placeholder")?e.linkExistingRelative.select_placeholder:"Select profile",r=e.linkExistingRelative.options;return`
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
  `}function Ia(){return`
    <span class="f3-close-btn">
      \xD7
    </span>
  `}function Vd(){return'<div style="height: 24px;"></div>'}function $a(e,t){return Na(e,t)}function Da(e,t){return Na(e,t)}function Na(e,t){let n=o(e),r=document.createElement("div");return i(),r;function i(){let a=n?zd(e):Ld(e);r.innerHTML=a,qd(r,e,t,i),n?Ud(r,e):jd(r,e,i),e.onFormCreation&&e.onFormCreation({cont:r,form_creator:e})}function o(a){return"new_rel"in a}}function qd(e,t,n,r){let i=e.querySelector("form");i.addEventListener("submit",t.onSubmit),i.querySelector(".f3-cancel-btn").addEventListener("click",s),i.querySelector(".f3-close-btn").addEventListener("click",n);function s(){t.editable=!1,t.onCancel&&t.onCancel(),r()}}function Ud(e,t){let r=e.querySelector("form").querySelector(".f3-link-existing-relative select");r&&r.addEventListener("change",t.linkExistingRelative.onSelect)}function jd(e,t,n){let r=e.querySelector("form"),i=r.querySelector(".f3-edit-btn");i&&i.addEventListener("click",u);let o=r.querySelector(".f3-delete-btn");o&&t.onDelete&&o.addEventListener("click",t.onDelete);let a=r.querySelector(".f3-add-relative-btn");a&&t.addRelative&&a.addEventListener("click",()=>{t.addRelativeActive?t.addRelativeCancel():t.addRelative(),t.addRelativeActive=!t.addRelativeActive,n()});let s=r.querySelector(".f3-remove-relative-btn");s&&t.removeRelative&&s.addEventListener("click",()=>{t.removeRelativeActive?t.removeRelativeCancel():t.removeRelative(),t.removeRelativeActive=!t.removeRelativeActive,n()});let c=r.querySelector(".f3-link-existing-relative select");c&&c.addEventListener("change",t.linkExistingRelative.onSelect);function u(){t.editable=!t.editable,n()}}function Pa(e,t,n){let r=[],i=-1;return{changed:o,back:a,forward:s,canForward:c,canBack:u};function o(){i<r.length-1&&(r=r.slice(0,i+1));let h=t();h.main_id=e.getMainId(),r.push(h),i++}function a(){u()&&(i--,d(r[i]))}function s(){c()&&(i++,d(r[i]))}function c(){return i<r.length-1}function u(){return i>0}function d(h){let f=e.getMainId();h=JSON.parse(JSON.stringify(h)),h.find(l=>l.id===f)||e.updateMainId(h.main_id),e.updateData(h),n()}}function Ra(e,t){let n=D(e).append("div").attr("class","f3-history-controls");e.insertBefore(n.node(),e.firstChild);let r=n.append("button").attr("class","f3-back-button").on("click",()=>{t.back(),o()}),i=n.append("button").attr("class","f3-forward-button").on("click",()=>{t.forward(),o()});return r.html(Id()),i.html($d()),{back_btn:r.node(),forward_btn:i.node(),updateButtons:o,destroy:a};function o(){r.classed("disabled",!t.canBack()),i.classed("disabled",!t.canForward()),!t.canBack()&&!t.canForward()?n.style("opacity",0).style("pointer-events","none"):n.style("opacity",1).style("pointer-events","auto")}function a(){D(e).select(".f3-history-controls").remove()}}var St=Object.freeze({__proto__:null,addNewPerson:Uf,calculateDelay:it,calculateTreeFit:fa,cardChangeMain:Rr,cardComponentSetup:ad,cardToMiddle:da,checkIfConnectedToFirstPerson:zr,checkIfRelativesConnectedWithoutPerson:va,cleanupDataJson:ka,createFormEdit:Da,createFormNew:$a,createHistory:Pa,createHistoryControls:Ra,createNewPerson:_e,createNewPersonWithGenderFromRel:qf,deletePerson:Lr,getCurrentZoom:Qf,htmlContSetup:Nr,isAllRelativeDisplayed:ca,manualZoom:ha,moveToAddToAdded:dd,onDeleteSyncRelReference:Er,removeToAdd:xa,removeToAddFromData:vn,setupZoom:pa,submitFormData:ba,syncRelReference:wa,treeFit:Sr,zoomTo:ed});function za({d:e,card_dim:t,card_display:n}){return{template:`
    <g class="card-body">
      <rect width="${t.w}" height="${t.h}" class="card-body-rect" />
      ${Yd({d:e,card_dim:t,card_display:n}).template}
    </g>
  `}}function Kd({d:e,card_dim:t,label:n}){return{template:`
    <g class="card-body">
      <rect class="card-body-rect" width="${t.w}" height="${t.h}" />
      <text transform="translate(${t.img_w+5}, ${t.h/2})">
        <tspan font-size="18" dy="8" pointer-events="none">${n}</tspan>
      </text>
    </g>
  `}}function Yd({d:e,card_dim:t,card_display:n}){return{template:`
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
  `}}function ia({d:e,card_dim:t,is_new:n}){return{template:`
    <rect width="${t.w}" height="${t.h}" rx="4" ry="4" class="card-outline ${e.data.main&&!n?"card-main-outline":""} ${n?"card-new-outline":""}" />
  `}}function Gd({d:e,card_dim:t}){return{template:`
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
    `}}function mn(e,t,n){let r=document.createElementNS("http://www.w3.org/2000/svg","g");r.innerHTML=e,n?t.insertBefore(r,t.firstChild):t.appendChild(r)}var oa={miniTree:Xd,cardBody:Wd,cardImage:Jd};function Xd(e,t){if(e.data.to_add)return;let n=t.card_dim;if(e.all_rels_displayed)return;let r=$e("svg:g").html(Gd({d:e,card_dim:n}).template);return r.on("click",function(i){i.stopPropagation(),t.onMiniTreeClick?t.onMiniTreeClick.call(this,i,e):Rr(t.store,{d:e})}),r.node()}function Wd(e,t){let n=t.card_dim,r=$e("svg:g").html(za({d:e,card_dim:n,card_display:t.card_display}).template);return r.on("click",function(i){i.stopPropagation(),t.onCardClick?t.onCardClick.call(this,i,e):Rr(t.store,{d:e})}),r.node()}function Jd(e,t){if(e.data.to_add)return;let n=t.card_dim;return $e("svg:g").html(Zd({d:e,image:e.data.data.avatar||null,card_dim:n,maleIcon:void 0,femaleIcon:void 0}).template).node()}function aa(e,t,n=!1){e&&(n?t.insertBefore(e,t.firstChild):t.appendChild(e))}function Qd(e,t,n,r){if(!t.hasOwnProperty("_toggle"))return;let i=e.querySelector(".card"),o=i.querySelector(".card-inner"),a=e.querySelector(".card").offsetWidth;e.querySelector(".card").offsetHeight;let s,c,u={};if(t.spouse){let h=t.spouse,f=h.data.main?"main":h.parent.data.id;if(s=h.data._tgdp_sp[f][t.data.id]<0,u.top=60,u.left=t.sx-t.x-30+a/2,n&&(u.top=t.sy-t.x+4,u.left=a/2+4,Math.abs(t.sx-t.y)<10&&(u.left=a-4)),c=h._toggle_id_sp?h._toggle_id_sp[t.data.id]:-1,c===-1)return}else{let h=t.data.main?"main":t.parent.data.id;s=t.data._tgdp[h]<0,u.top=-65,u.left=-30+a/2,n&&(u.top=5,u.left=-55),c=t._toggle_id}if(o.style.zIndex=1,D(i).append("div").attr("class","f3-toggle-div").attr("style","cursor: pointer; width: 60px; height: 60px;position: absolute; z-index: -1;").style("top",u.top+"px").style("left",u.left+"px").on("click",h=>{if(h.stopPropagation(),t.spouse){let f=t.spouse,l=f.data.main?"main":f.parent.data.id;f.data._tgdp_sp[l].hasOwnProperty(t.data.id)||console.error("no toggle",t,f);let p=f.data._tgdp_sp[l][t.data.id];p<0?p=new Date().getTime():p=-new Date().getTime(),f.data._tgdp_sp[l][t.data.id]=p}else{let f=t.data.main?"main":t.parent.data.id,l=t.data._tgdp[f];l<0?l=new Date().getTime():l=-new Date().getTime(),t.data._tgdp[f]=l}r()}).append("div").html(s?Nd():Dd()).select("svg").classed("f3-toggle-icon",!0).style("color",s?"#585656":"#61bf52").style("padding","0"),D(i).select(".f3-toggle-icon .f3-small-circle").style("fill","#fff"),D(i).select(".f3-toggle-icon").append("text").attr("transform",s?"translate(10.6, 14.5)":"translate(4.1, 14.5)").attr("fill","#fff").attr("font-size","7px").text("C"+c),s){let h;t.is_ancestry?n?h="translate(5, -30)rotate(-90)":h="translate(0, -10)":n?h="translate(11, -22)rotate(90)":h="translate(-7, -32)rotate(180)",D(i).select(".f3-toggle-div").insert("div").html(Ea()).select("svg").attr("style","position: absolute; z-index: -1;top: 0;left: 0;border-radius: 0;").style("width","66px").style("height","112px").attr("transform",h).attr("viewBox","0 0 72 125").select("line").attr("y1",t.is_ancestry?"62":"92")}}function eh(e){let t=e.style==="default"?u:e.style==="imageCircleRect"?c:e.style==="imageCircle"?d:e.style==="imageRect"?h:e.style==="rect"?f:u;return function(y){if(this.innerHTML=`
    <div class="card ${l(y).join(" ")}" data-id="${y.tid}" style="transform: translate(-50%, -50%); pointer-events: auto;">
      ${e.mini_tree?s(y):""}
      ${e.cardInnerHtmlCreator&&!y.data._new_rel_data?e.cardInnerHtmlCreator(y):t(y)}
    </div>
    `,this.querySelector(".card").addEventListener("click",x=>e.onCardClick(x,y)),e.onCardUpdate&&e.onCardUpdate.call(this,y),e.onCardMouseenter&&D(this).select(".card").on("mouseenter",x=>e.onCardMouseenter(x,y)),e.onCardMouseleave&&D(this).select(".card").on("mouseleave",x=>e.onCardMouseleave(x,y)),y.duplicate&&v(this,y),e.duplicate_branch_toggle&&Qd(this,y,e.store.state.is_horizontal,e.store.updateTree),location.origin.includes("localhost")&&(y.__node=this.querySelector(".card"),y.__label=y.data.data["first name"],y.data.to_add)){let x=y.spouse||y.coparent||null;x&&D(this).select(".card").attr("data-to-add",x.data.data["first name"])}};function n(y){return`
    <div class="card-inner card-image-circle" ${p()}>
      ${y.data.data[e.cardImageField]?`<img src="${y.data.data[e.cardImageField]}" ${g()}>`:m(y)}
      <div class="card-label">${o(y)}</div>
      ${y.duplicate?_(y):""}
    </div>
    `}function r(y){return`
    <div class="card-inner card-image-rect" ${p()}>
      ${y.data.data[e.cardImageField]?`<img src="${y.data.data[e.cardImageField]}" ${g()}>`:m(y)}
      <div class="card-label">${o(y)}</div>
      ${y.duplicate?_(y):""}
    </div>
    `}function i(y){return`
    <div class="card-inner card-rect" ${p()}>
      ${o(y)}
      ${y.duplicate?_(y):""}
    </div>
    `}function o(y){return y.data._new_rel_data?a(y):y.data.to_add?`<div>${e.empty_card_label||"ADD"}</div>`:y.data.unknown?`<div>${e.unknown_card_label||"UNKNOWN"}</div>`:`
      ${e.card_display.map(x=>`<div>${x(y.data)}</div>`).join("")}
    `}function a(y){let x=[];return x.push(`data-rel-type="${y.data._new_rel_data.rel_type}"`),["son","daughter"].includes(y.data._new_rel_data.rel_type)&&x.push(`data-other-parent-id="${y.data._new_rel_data.other_parent_id}"`),`<div ${x.join(" ")}>${y.data._new_rel_data.label}</div>`}function s(y){return!e.mini_tree||y.data.to_add||y.data._new_rel_data||y.all_rels_displayed?"":`<div class="mini-tree">${Ea()}</div>`}function c(y){return y.data.data[e.cardImageField]?d(y):f(y)}function u(y){return r(y)}function d(y){return n(y)}function h(y){return r(y)}function f(y){return i(y)}function l(y){let x=[];return y.data.data.gender==="M"?x.push("card-male"):y.data.data.gender==="F"?x.push("card-female"):x.push("card-genderless"),x.push(`card-depth-${y.is_ancestry?-y.depth:y.depth}`),y.data.main&&x.push("card-main"),y.data._new_rel_data&&x.push("card-new-rel"),y.data.to_add&&x.push("card-to-add"),y.data.unknown&&x.push("card-unknown"),x}function p(){let y='style="';if(e.card_dim.w||e.card_dim.h)y+=`width: ${e.card_dim.w}px; min-height: ${e.card_dim.h}px;`,e.card_dim.height_auto?y+="height: auto;":y+=`height: ${e.card_dim.h}px;`;else return"";return y+='"',y}function g(){let y='style="position: relative;';if(e.card_dim.img_w||e.card_dim.img_h||e.card_dim.img_x||e.card_dim.img_y)y+=`width: ${e.card_dim.img_w}px; height: ${e.card_dim.img_h}px;`,y+=`left: ${e.card_dim.img_x}px; top: ${e.card_dim.img_y}px;`;else return"";return y+='"',y}function m(y){return y.data._new_rel_data?`<div class="person-icon" ${g()}>${Md()}</div>`:`<div class="person-icon" ${g()}>${e.defaultPersonIcon?e.defaultPersonIcon(y):Sa()}</div>`}function _(y){return`<div class="f3-card-duplicate-tag">x${y.duplicate}</div>`}function v(y,x){D(y).on("mouseenter",B=>{D(y.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",$=>$.data.id===x.data.id)}),D(y).on("mouseleave",B=>{D(y.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",!1)})}}function La(e,t){if(e.querySelector("defs#f3CardDef"))return;e.insertAdjacentHTML("afterbegin",`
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
    `);function n(r,i,o){let{w:a,h:s}=r,c=i,u=o||[],d=g=>u.includes(g),h=d("lx")?"M0,0":`M0,${c} Q 0,0 5,0`,f=d("rx")?`H${a}`:`H${a-c} Q ${a},0 ${a},5`,l=d("ry")?`V${s}`:`V${s-c} Q ${a},${s} ${a-c},${s}`,p=d("ly")?"H0":`H${c} Q 0,${s} 0,${s-c}`;return`${h} ${f} ${l} ${p} z`}}function th(e,t){e.querySelector("defs#f3CardDef")&&e.querySelector("defs#f3CardDef").remove(),La(e,t)}function nh(e){return e=t(e),La(e.svg,e.card_dim),function(n){let r=n.data.data.gender==="M"?"card-male":n.data.data.gender==="F"?"card-female":"card-genderless",i=e.card_dim,o=$e("svg:g").attr("class",`card ${r}`).attr("transform",`translate(${[-i.w/2,-i.h/2]})`);o.append("g").attr("class","card-inner").attr("clip-path","url(#card_clip)"),this.innerHTML="",this.appendChild(o.node()),o.on("click",function(a){a.stopPropagation(),e.onCardClick.call(this,a,n)}),n.data._new_rel_data?(mn(ia({d:n,card_dim:i,is_new:n.data.to_add}).template,o.node(),!0),mn(Kd({d:n,card_dim:i,label:n.data._new_rel_data.label}).template,this.querySelector(".card-inner"),!0),D(this.querySelector(".card-inner")).append("g").attr("class","card-edit-icon").attr("fill","currentColor").attr("transform",`translate(-1,2)scale(${i.img_h/22})`).html(Ca())):(mn(ia({d:n,card_dim:i,is_new:n.data.to_add}).template,o.node(),!0),mn(za({d:n,card_dim:i,card_display:e.card_display}).template,this.querySelector(".card-inner"),!1),e.img&&aa(oa.cardImage(n,e),this.querySelector(".card")),e.mini_tree&&aa(oa.miniTree(n,e),this.querySelector(".card"),!0)),e.onCardUpdate&&e.onCardUpdate.call(this,n)};function t(n){let r={img:!0,mini_tree:!0,link_break:!1,card_dim:{w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5}};n||(n={});for(let i in r)typeof n[i]>"u"&&(n[i]=r[i]);return n}}function rh(e,t,n){let r=t.find(d=>d.id===e),i={};return o(r.id,"self",0),a(i),n.show_in_law&&s(i,t),c(i),i;function o(d,h,f,l=void 0){if(!d||i[d])return;h&&(i[d]=h);let g=t.find(m=>m.id===d).rels;if(h==="self")g.parents.forEach(m=>o(m,"parent",f-1,d)),(g.spouses||[]).forEach(m=>o(m,"spouse",f)),(g.children||[]).forEach(m=>o(m,"child",f+1));else if(h==="parent")g.parents.forEach(m=>o(m,"grandparent",f-1,d)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"sibling",f+1)});else if(h!=="spouse")if(h==="child")(g.children||[]).forEach(m=>o(m,"grandchild",f+1));else if(h==="sibling")(g.children||[]).forEach(m=>o(m,"nephew",f+1));else if(h==="grandparent")l||console.error(`${h} should have prev_rel_id`),g.parents.forEach(m=>o(m,"great-grandparent",f-1,d)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"uncle",f+1)});else if(h.includes("grandchild"))(g.children||[]).forEach(m=>o(m,yn(h,f+1),f+1));else if(h.includes("great-grandparent"))l||console.error(`${h} should have prev_rel_id`),g.parents.forEach(m=>o(m,yn(h,f-1),f-1,d)),(g.children||[]).forEach(m=>{if(l&&l===m)return;let _=Fa(f+1);_===0?o(m,"granduncle",f+1):_>0?o(m,yn("granduncle",f+1),f+1):console.error(`${h} should have great_count > -1`)});else if(h==="nephew")(g.children||[]).forEach(m=>o(m,"grandnephew",f+1));else if(h.includes("grandnephew"))(g.children||[]).forEach(m=>o(m,yn(h,f+1),f+1));else if(h==="uncle")(g.children||[]).forEach(m=>o(m,"1st Cousin",f+1));else if(h==="granduncle")(g.children||[]).forEach(m=>o(m,"1st Cousin 1x removed",f+1));else if(h.includes("great-granduncle")){let m=f+1,_=Math.abs(m);(g.children||[]).forEach(v=>o(v,`1st Cousin ${_}x removed`,m))}else h.slice(4).startsWith("Cousin")?(g.children||[]).forEach(m=>{let _=f+1,v=Math.abs(_),y=+h[0];_===0?o(m,`${Cr(y+1)} Cousin`,_):_<0?o(m,`${Cr(y+1)} Cousin ${v}x removed`,_):_>0&&o(m,`${Cr(y)} Cousin ${v}x removed`,_)}):console.error(`${h} not found`)}function a(d){let h=[];Object.keys(d).forEach(f=>{let l=d[f];if(l.includes("child")||l==="spouse")return;let p=Oa(r.id,f,t);if(!p)return console.error(`${t.find(g=>g.id===f).data} not found in main_ancestry`);p.is_half_kin&&h.push(f)}),h.forEach(f=>{d[f]=`Half ${d[f]}`})}function s(d,h){Object.keys(d).forEach(f=>{let l=d[f],p=h.find(g=>g.id===f);if(l==="spouse"){let g=[];p.rels.parents.forEach(m=>(u(m).rels.children||[]).forEach(_=>g.push(_))),g.forEach(m=>{d[m]||(d[m]="sibling-in-law")})}l==="sibling"&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]="sibling-in-law")}),l==="child"&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]="child-in-law")}),l==="uncle"&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]="uncle-in-law")}),l.includes("Cousin")&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]=`${l} in-law`)})})}function c(d){Object.keys(d).forEach(h=>{let f=d[h],p=t.find(g=>g.id===h).data.gender;if(f.includes("parent")){let m=p==="M"?"father":p==="F"?"mother":"parent";d[h]=d[h].replace("parent",m)}else if(f.includes("sibling")){let m=p==="M"?"brother":p==="F"?"sister":"sibling";d[h]=d[h].replace("sibling",m)}else if(f.includes("child")){let m=p==="M"?"son":p==="F"?"daughter":"child";d[h]=d[h].replace("child",m)}else if(f.includes("uncle")){let m=p==="M"?"uncle":p==="F"?"aunt":"aunt/uncle";d[h]=d[h].replace("uncle",m)}else if(f.includes("nephew")){let m=p==="M"?"nephew":p==="F"?"niece":"neice/nephew";d[h]=d[h].replace("nephew",m)}})}function u(d){return t.find(h=>h.id===d)}}function Oa(e,t,n){let r=c(e),i,o,a;if(d(t),h(t),s(t),!i)return null;return{found:i,is_ancestor:o,is_half_kin:a};function s(l){if(i)return;if(l===e){o=!0,i=l,a=!1;return}let g=n.find(v=>v.id===l).rels,m=u(g),_=r.find(v=>v[0]&&m[0]&&v[0]===m[0]||v[1]&&m[1]&&v[1]===m[1]);if(_){i=m.filter((v,y)=>v===_[y]),a=f(m,_);return}g.parents.forEach(v=>s(v))}function c(l){let p=[];return g(l),p;function g(m){let v=n.find(y=>y.id===m).rels;p.push(u(v)),v.parents.forEach(y=>g(y))}}function u(l){return l.parents}function d(l){let p=n.find(m=>m.id===l);r.find(m=>m[0]===p.id||m[1]===p.id)&&(o=!0,i=l,a=!1)}function h(l){(n.find(g=>g.id===e).rels.spouses||[]).includes(l)&&(i=[e,l])}function f(l,p){return l.some((g,m)=>g!==p[m])||p.some((g,m)=>g!==l[m])}}function Cr(e){let t=["st","nd","rd"];return t[e-1]?e+t[e-1]:e+"th"}function Fa(e){return Math.abs(e)-2}function yn(e,t){let n=Fa(t);return e.includes("great-")&&(e=e.split("great-")[1]),n===1?`great-${e}`:n>1?`${n}x-great-${e}`:(console.error(`${e} should have great_count > 1`),e)}function ih(e,t,n,r){var i;let o,a=r[t].toLowerCase();if(a.includes("in-law")){o=t;let A=n.find(R=>R.id===o);a.includes("sister")||a.includes("brother")?t=e:t=(i=A.rels.spouses)===null||i===void 0?void 0:i.find(R=>r[R]&&!r[R].includes("in-law"))}let s=Oa(e,t,n);if(!s)return console.error(`${t} not found in main_ancestry`);let c=s.is_ancestor?s.found:s.found[0],u=n.find(A=>A.id===c),d=Ue(u,m),h=d.descendants().map(A=>A.data.id),f=_(e,h),l=_(t,h);g(d);let p=d.descendants().map(A=>{let R={id:A.data.id,data:JSON.parse(JSON.stringify(A.data.data)),kinship:r[A.data.id],rels:{parents:[],spouses:[],children:[]}};return A.children&&A.children.length>0&&(R.rels.children=A.children.map(k=>k.data.id)),R});return p.length>0&&!s.is_ancestor&&!s.is_half_kin&&v(p),o&&y(p),p;function g(A){A.children=(A.children||[]).filter(R=>!!(f.includes(R.data.id)||l.includes(R.data.id))),A.children.forEach(R=>g(R)),A.children.length===0&&delete A.children}function m(A){return[...A.rels.children||[]].map(k=>n.find(w=>w.id===k)).filter(k=>k)}function _(A,R){let k=[A];return w(A),k;function w(M){n.find(b=>b.id===M).rels.parents.forEach(b=>{R.includes(b)&&(k.push(b),w(b))})}}function v(A){let R=A[0];if(!s)return console.error(`${t} not found in main_ancestry`);let k=c===s.found[0]?s.found[1]:s.found[0];R.rels.spouses=[k];let w=n.find(z=>z.id===k),M={id:w.id,data:JSON.parse(JSON.stringify(w.data)),kinship:r[w.id],rels:{spouses:[R.id],children:R.rels.children,parents:[]}};A.push(M),(R.rels.children||[]).forEach(z=>{let V=n.find(I=>I.id===z),b=A.find(I=>I.id===z);b.rels.parents=[...V.rels.parents]})}function y(A){a.includes("sister")||a.includes("brother")?B(A):x(A)}function x(A){let R=A.find(z=>z.id===t),k=o;R.rels.spouses=[k];let w=n.find(z=>z.id===k),M={id:w.id,data:JSON.parse(JSON.stringify(w.data)),kinship:r[w.id],rels:{spouses:[R.id],children:[],parents:[]}};A.push(M)}function B(A){var R;let k=A.find(I=>I.id===t),w=$(o);A.push({id:o,data:JSON.parse(JSON.stringify(w.data)),kinship:r[o],rels:{spouses:[],children:[],parents:[]}});let M=[];w.rels.parents.forEach(I=>($(I).rels.children||[]).forEach(C=>M.push(C)));let z=(R=$(t).rels.spouses)===null||R===void 0?void 0:R.find(I=>M.includes(I));k.rels.spouses=[z];let V=$(z),b={id:V.id,data:JSON.parse(JSON.stringify(V.data)),kinship:r[V.id],rels:{spouses:[k.id],children:[],parents:[]}};A.push(b),w.rels.parents.forEach(I=>{let C=$(I),E=C.data.gender==="M"?"Father-in-law":C.data.gender==="F"?"Mother-in-law":"Parent-in-law",T={id:C.id,data:JSON.parse(JSON.stringify(C.data)),kinship:E,rels:{spouses:[],children:[z,o],parents:[]}},N=w.rels.parents.find(P=>P!==P);N&&T.rels.parents.push(N),A.unshift(T)})}function $(A){return n.find(R=>R.id===A)}}function Ba(e,t,n){let r=e.id;n.forEach(a=>{a.rels.parents.includes(r)&&(a.rels.parents[a.rels.parents.indexOf(r)]=t),a.rels.spouses&&a.rels.spouses.includes(r)&&(a.rels.spouses=a.rels.spouses.filter(s=>s!==r),a.rels.spouses.includes(t)||a.rels.spouses.push(t)),a.rels.children&&a.rels.children.includes(r)&&(a.rels.children=a.rels.children.filter(s=>s!==r),a.rels.children.includes(t)||a.rels.children.push(t))});let i=n.find(a=>a.id===t),o=n.find(a=>a.id===r);if(!o)throw new Error("New rel not found");if(!i)throw new Error("Link rel not found");if((o.rels.children||[]).forEach(a=>{i.rels.children||(i.rels.children=[]),i.rels.children.includes(a)||i.rels.children.push(a)}),(o.rels.spouses||[]).forEach(a=>{i.rels.spouses||(i.rels.spouses=[]),i.rels.spouses.includes(a)||i.rels.spouses.push(a)}),i.rels.parents.length===0)i.rels.parents=[...o.rels.parents];else{let a=i.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="M"}),s=i.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="F"}),c=o.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="M"}),u=o.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="F"});c&&(a?(console.error("link rel already has father"),i.rels.parents[i.rels.parents.indexOf(a)]=c):i.rels.parents.push(c)),u&&(s?(console.error("link rel already has mother"),i.rels.parents[i.rels.parents.indexOf(s)]=u):i.rels.parents.push(u))}n.splice(n.findIndex(a=>a.id===r),1)}function oh(e,t){let n=e._new_rel_data?t.find(s=>s.id===e._new_rel_data.rel_id):null,r=o(e,t),i=a(e,t);if(e._new_rel_data&&["son","daughter"].includes(e._new_rel_data.rel_type)){if(!n)throw new Error("Rel datum not found");i.push(...a(n,t))}return t.filter(s=>s.id!==e.id&&s.id!==n?.id&&!s._new_rel_data&&!s.to_add&&!s.unknown).filter(s=>!r.includes(s.id)).filter(s=>!i.includes(s.id)).filter(s=>!(s.rels.spouses||[]).includes(e.id));function o(s,c){let u=[];return d(s),u;function d(h){h.rels.parents.forEach(f=>{if(f){u.push(f);let l=c.find(p=>p.id===f);if(!l)throw new Error("Parent not found");d(l)}})}}function a(s,c){let u=[];return d(s),u;function d(h){(h.rels.children?[...h.rels.children]:[]).forEach(l=>{u.push(l);let p=c.find(g=>g.id===l);if(!p)throw new Error("Child not found");d(p)})}}}function ah({datum:e,store:t,fields:n,postSubmitHandler:r,addRelative:i,removeRelative:o,deletePerson:a,onCancel:s,editFirst:c,link_existing_rel_config:u,onFormCreation:d,no_edit:h,onSubmit:f,onDelete:l,canEdit:p,canDelete:g}){let m=g?g(e):!0;(p?p(e):!0)||(h=!0,m=!1);let v,y={datum_id:e.id,fields:[],onSubmit:R,onCancel:s,onFormCreation:d,no_edit:h,gender_field:x()};if(e._new_rel_data)v=Object.assign(Object.assign({},y),{title:e._new_rel_data.label,new_rel:!0,editable:!0});else{if(!i)throw new Error("addRelative is required");if(!o)throw new Error("removeRelative is required");v=Object.assign(Object.assign({},y),{onDelete:w,addRelative:()=>i.activate(e),addRelativeCancel:()=>i.onCancel(),addRelativeActive:i.is_active,removeRelative:()=>o.activate(e),removeRelativeCancel:()=>o.onCancel(),removeRelativeActive:o.is_active,editable:!1,can_delete:m})}return(e._new_rel_data||e.to_add||e.unknown)&&u&&(v.linkExistingRelative=A(e,t.getData(),u)),h?v.editable=!1:c&&(v.editable=!0),n.forEach(M=>{M.type==="rel_reference"?B(M):M.type==="select"?$(M):v.fields.push({id:M.id,type:M.type,label:M.label,initial_value:e.data[M.id]})}),v;function x(){return{id:"gender",type:"switch",label:"Gender",initial_value:e.data.gender,disabled:!1,options:[{value:"M",label:"Male"},{value:"F",label:"Female"}]}}function B(M){M.getRelLabel||console.error("getRelLabel is not set"),M.rel_type==="spouse"&&(e.rels.spouses||[]).forEach(z=>{let V=t.getDatum(z);if(!V)throw new Error("Spouse not found");let b=`${M.id}__ref__${z}`,I={id:b,type:"rel_reference",label:M.label,rel_id:z,rel_label:M.getRelLabel(V),initial_value:e.data[b],rel_type:M.rel_type};v.fields.push(I)})}function $(M){if(!M.options&&!M.optionCreator)return console.error("optionCreator or options is not set for field",M);let z={id:M.id,type:M.type,label:M.label,initial_value:e.data[M.id],placeholder:M.placeholder,options:M.options||M.optionCreator(e)};v.fields.push(z)}function A(M,z,V){if(!V)throw new Error("link_existing_rel_config is required");return{title:V.title,select_placeholder:V.select_placeholder,options:oh(M,z).map(I=>({value:I.id,label:V.linkRelLabel(I)})).sort((I,C)=>typeof I.label=="string"&&typeof C.label=="string"?I.label.localeCompare(C.label):I.label<C.label?-1:1),onSelect:k}}function R(M){f?f(M,e,z,()=>r({})):(M.preventDefault(),z(),r({}));function z(){let V=new FormData(M.target);ba(e,t.getData(),V)}}function k(M){let z=M.target.value;r({link_rel_id:z})}function w(){l?l(e,()=>a(),()=>r({delete:!0})):(a(),r({delete:!0}))}}function sh(e,t){t.forEach(n=>{let r=n._new_rel_data;r&&r.rel_type==="spouse"&&(n.data.gender=n.data.gender==="M"?"F":"M")})}function lh(e){for(let t=e.length-1;t>=0;t--){let n=e[t];n._new_rel_data&&(e.forEach(r=>{r.rels.parents.includes(n.id)&&r.rels.parents.splice(r.rels.parents.indexOf(n.id),1),r.rels.children&&r.rels.children.includes(n.id)&&r.rels.children.splice(r.rels.children.indexOf(n.id),1),r.rels.spouses&&r.rels.spouses.includes(n.id)&&r.rels.spouses.splice(r.rels.spouses.indexOf(n.id),1)}),e.splice(t,1))}}function ch(e,t,n,r){let i={parent:!0,spouse:!0,child:!0};r&&(i=Object.assign(i,r(e))),e.rels.spouses||(e.rels.spouses=[]),e.rels.children||(e.rels.children=[]),i.parent&&o(),i.spouse&&(a(),s()),i.child&&c();function o(){let u=e.rels.parents,d=u.find(p=>{var g;return((g=t.find(m=>m.id===p))===null||g===void 0?void 0:g.data.gender)==="M"}),h=u.find(p=>{var g;return((g=t.find(m=>m.id===p))===null||g===void 0?void 0:g.data.gender)==="F"});if(u.length<2&&!d){let p=_e({data:{gender:"M"},rels:{children:[e.id]}});p._new_rel_data={rel_type:"father",label:n.father,rel_id:e.id},e.rels.parents.push(p.id),t.push(p)}if(u.length<2&&!h){let p=_e({data:{gender:"F"},rels:{children:[e.id]}});p._new_rel_data={rel_type:"mother",label:n.mother,rel_id:e.id},e.rels.parents.push(p.id),t.push(p)}let f=t.find(p=>p.id===e.rels.parents[0]),l=t.find(p=>p.id===e.rels.parents[1]);f.rels.spouses||(f.rels.spouses=[]),l.rels.spouses||(l.rels.spouses=[]),f.rels.spouses.includes(l.id)||f.rels.spouses.push(l.id),l.rels.spouses.includes(f.id)||l.rels.spouses.push(f.id),f.rels.children||(f.rels.children=[]),l.rels.children||(l.rels.children=[]),f.rels.children.includes(e.id)||f.rels.children.push(e.id),l.rels.children.includes(e.id)||l.rels.children.push(e.id)}function a(){if(e.rels.spouses||(e.rels.spouses=[]),e.rels.children){let u;e.rels.children.forEach(d=>{let h=t.find(f=>f.id===d);if(h.rels.parents.length===1){let l=t.find(p=>p.id===h.rels.parents[0]).data.gender==="M"?"F":"M";u||(u=_e({data:{gender:l},rels:{spouses:[e.id]}})),u._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},u.rels.children.push(h.id),e.rels.spouses.push(u.id),h.rels.parents.push(u.id),t.push(u)}})}}function s(){e.rels.spouses||(e.rels.spouses=[]);let u=e.data.gender==="M"?"F":"M",d=_e({data:{gender:u},rels:{spouses:[e.id]}});d._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},e.rels.spouses.push(d.id),t.push(d)}function c(){e.rels.children||(e.rels.children=[]),e.rels.spouses||(e.rels.spouses=[]),e.rels.spouses.forEach(u=>{let d=t.find(l=>l.id===u);d.rels.children||(d.rels.children=[]);let h=_e({data:{gender:"M"},rels:{parents:[e.id,d.id]}});h._new_rel_data={rel_type:"son",label:n.son,other_parent_id:d.id,rel_id:e.id},d.rels.children.push(h.id),e.rels.children.push(h.id),t.push(h);let f=_e({data:{gender:"F"},rels:{parents:[e.id,d.id]}});f._new_rel_data={rel_type:"daughter",label:n.daughter,other_parent_id:d.id,rel_id:e.id},d.rels.children.push(f.id),e.rels.children.push(f.id),t.push(f)})}return t}var uh=(e,t,n)=>new Mr(e,t,n),Mr=class{constructor(t,n,r){return this.store=t,this.onActivate=n,this.cancelCallback=r,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this.addRelLabels=this.addRelLabelsDefault(),this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;this.datum=t;let r=this.datum.data.gender;ch(t,this.getStoreData(),this.addRelLabels,this.canAdd),n.updateTree({}),this.onChange=i,this.onCancel=()=>o(this);function i(a,s){a?._new_rel_data?s?.link_rel_id?Ba(a,s.link_rel_id,n.getData()):delete a._new_rel_data:a.id===t.id?a.data.gender!==r&&(r=a.data.gender,sh(a,n.getData())):console.error("Something went wrong")}function o(a){a.is_active&&(a.is_active=!1,a.store.state.one_level_rels=!1,a.cleanUp(),a.cancelCallback(a.datum),a.datum=null,a.onChange=null,a.onCancel=null)}}setAddRelLabels(t){if(typeof t!="object"){console.error("add_rel_labels must be an object");return}for(let n in t){let r=n;this.addRelLabels[r]=t[r]}return this}setCanAdd(t){return this.canAdd=t,this}addRelLabelsDefault(){return{father:"Add Father",mother:"Add Mother",spouse:"Add Spouse",son:"Add Son",daughter:"Add Daughter"}}getStoreData(){return this.store.getData()}cleanUp(t){return t||(t=this.store.getData()),lh(t),t}},fh=(e,t,n,r)=>new Ar(e,t,n,r),Ar=class{constructor(t,n,r,i){return this.store=t,this.onActivate=n,this.cancelCallback=r,this.modal=i,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;n.updateTree({}),this.datum=t,this.onChange=r.bind(this),this.onCancel=i.bind(this);function r(o,a){let s=f(o),c=t.rels;s==="parent"?u.call(this):s==="spouse"?d.call(this):s==="children"&&h.call(this);function u(){let l=o.data.id,p=n.getDatum(l);if(!p)throw new Error("Parent not found");if(!p.rels.children)throw new Error("Parent has no children");p.rels.children=p.rels.children.filter(g=>g!==t.id),c.parents=c.parents.filter(g=>g!==l),a()}function d(){let l=o.data;p()?g.call(this):m.call(this,!0);function p(){return(l.rels.children||[]).some(v=>{let y=n.getDatum(v);if(!y)throw new Error("Child not found");return!!y.rels.parents.includes(l.id)})}function g(){let _=t.data.gender==="M"?"f3-male-bg":t.data.gender==="F"?"f3-female-bg":null,v=l.data.gender==="M"?"f3-male-bg":l.data.gender==="F"?"f3-female-bg":null,y=$e("div").html(`
            <p>You are removing a spouse relationship. Since there are shared children, please choose which parent should keep them in the family tree.</p>
            <div class="f3-modal-options">
              <button data-option="assign-to-current" class="f3-btn ${_}">Keep children with current person</button>
              <button data-option="assign-to-spouse" class="f3-btn ${v}">Keep children with spouse</button>
            </div>
          `);y.selectAll('[data-option="assign-to-current"]').on("click",()=>{m(!0),this.modal.close()}),y.selectAll('[data-option="assign-to-spouse"]').on("click",()=>{m(!1),this.modal.close()}),this.modal.activate(y.node())}function m(_){o.data.rels.spouses=o.data.rels.spouses.filter(x=>x!==t.id),c.spouses=c.spouses.filter(x=>x!==o.data.id);let v=_?t:o.data,y=_?o.data:t;(c.children||[]).forEach(x=>{let B=n.getDatum(x);if(!B)throw new Error("Child not found");B.rels.parents.includes(y.id)&&(B.rels.parents=B.rels.parents.filter($=>$!==y.id))}),y.rels.children&&(y.rels.children=y.rels.children.filter(x=>!(v.rels.children||[]).includes(x))),a()}}function h(){if(!c.children)throw new Error("Children not found");c.children=c.children.filter(l=>l!==o.data.id),o.data.rels.parents=o.data.rels.parents.filter(l=>l!==t.id),a()}function f(l){if(l.is_ancestry){if(t.rels.parents.includes(l.data.id))return"parent"}else if(l.spouse){if(!t.rels.spouses)throw new Error("Spouses not found");if(t.rels.spouses.includes(l.data.id))return"spouse"}else{if(!t.rels.children)throw new Error("Children not found");if(t.rels.children.includes(l.data.id))return"children"}return null}}function i(){if(this.is_active){if(this.is_active=!1,this.store.state.one_level_rels=!1,!this.datum)throw new Error("Datum not found");this.cancelCallback(this.datum),this.datum=null,this.onChange=null,this.onCancel=null}}}};function dh(e){return new Tr(e)}var Tr=class{constructor(t){this.cont=t,this.active=!1,this.onClose=null,this.modal_cont=D(this.cont).append("div").attr("class","f3-modal").node(),D(this.modal_cont).style("display","none"),this.create()}create(){let t=D(this.modal_cont);t.html(`
      <div class="f3-modal-content">
        <span class="f3-modal-close">&times;</span>
        <div class="f3-modal-content-inner"></div>
        <div class="f3-modal-content-bottom"></div>
      </div>
    `),t.select(".f3-modal-close").on("click",()=>{this.close()}),t.on("click",n=>{n.target==t.node()&&this.close()})}activate(t,{boolean:n,onAccept:r,onCancel:i}={}){this.reset();let o=D(this.modal_cont).select(".f3-modal-content-inner").node();if(typeof t=="string"?o.innerHTML=t:o.appendChild(t),n){if(!r)throw new Error("onAccept is required");if(!i)throw new Error("onCancel is required");D(this.modal_cont).select(".f3-modal-content-bottom").html(`
        <button class="f3-modal-accept f3-btn">Accept</button>
        <button class="f3-modal-cancel f3-btn">Cancel</button>
      `),D(this.modal_cont).select(".f3-modal-accept").on("click",()=>{r(),this.reset(),this.close()}),D(this.modal_cont).select(".f3-modal-cancel").on("click",()=>{this.close()}),this.onClose=i}this.open()}reset(){this.onClose=null,D(this.modal_cont).select(".f3-modal-content-inner").html(""),D(this.modal_cont).select(".f3-modal-content-bottom").html("")}open(){this.modal_cont.style.display="block",this.active=!0}close(){this.modal_cont.style.display="none",this.active=!1,this.onClose&&this.onClose()}},hh=(e,t)=>new Ir(e,t),Ir=class{constructor(t,n){return this.cont=t,this.store=n,this.fields=[{type:"text",label:"first name",id:"first name"},{type:"text",label:"last name",id:"last name"},{type:"text",label:"birthday",id:"birthday"},{type:"text",label:"avatar",id:"avatar"}],this.is_fixed=!0,this.no_edit=!1,this.onChange=null,this.editFirst=!1,this.postSubmit=null,this.onFormCreation=null,this.createFormEdit=null,this.createFormNew=null,this.formCont=this.getFormContDefault(),this.modal=this.setupModal(),this.addRelativeInstance=this.setupAddRelative(),this.removeRelativeInstance=this.setupRemoveRelative(),this.history=this.createHistory(),this}open(t){t.rels||(t=t.data),this.addRelativeInstance.is_active?n(this):this.removeRelativeInstance.is_active?r(this,this.store.getTreeDatum(t.id)):this.cardEditForm(t);function n(i){t._new_rel_data?i.cardEditForm(t):(i.addRelativeInstance.onCancel(),i.cardEditForm(t),i.store.updateMainId(t.id),i.store.updateTree({}))}function r(i,o){if(!o)throw new Error("Tree datum not found");if(!i.removeRelativeInstance.datum)throw new Error("Remove relative datum not found");if(!i.removeRelativeInstance.onCancel)throw new Error("Remove relative onCancel not found");if(!i.removeRelativeInstance.onChange)throw new Error("Remove relative onChange not found");if(t.id===i.removeRelativeInstance.datum.id)i.removeRelativeInstance.onCancel(),i.cardEditForm(t);else{let a=function(){i.removeRelativeInstance.onCancel(),i.updateHistory(),i.store.updateTree({})};i.removeRelativeInstance.onChange(o,a.bind(i))}}}setupAddRelative(){return uh(this.store,()=>t(this),r=>n(this,r));function t(r){r.removeRelativeInstance.is_active&&r.removeRelativeInstance.onCancel()}function n(r,i){r.store.updateMainId(i.id),r.store.updateTree({}),r.openFormWithId(i.id)}}setupRemoveRelative(){return fh(this.store,t.bind(this),n.bind(this),this.modal);function t(){this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),r(this.cont,!0)}function n(i){r(this.cont,!1),this.store.updateMainId(i.id),this.store.updateTree({}),this.openFormWithId(i.id)}function r(i,o){D(i).select("#f3Canvas").classed("f3-remove-relative-active",o)}}createHistory(){let t=Pa(this.store,this._getStoreDataCopy.bind(this),i.bind(this)),n=this.cont.querySelector(".f3-nav-cont");if(!n)throw new Error("Nav cont not found");let r=Ra(n,t);return t.changed(),r.updateButtons(),Object.assign(Object.assign({},t),{controls:r});function i(){var o;console.log("historyUpdateTree"),this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),this.removeRelativeInstance.is_active&&this.removeRelativeInstance.onCancel(),this.store.updateTree({initial:!1}),this.history.controls.updateButtons(),this.openFormWithId((o=this.store.getMainDatum())===null||o===void 0?void 0:o.id),this.onChange&&this.onChange()}}openWithoutRelCancel(t){this.cardEditForm(t)}getFormContDefault(){let t=D(this.cont).select("div.f3-form-cont").node();return t||(t=D(this.cont).append("div").classed("f3-form-cont",!0).node()),{el:t,populate(n){t.innerHTML="",t.appendChild(n)},open(){D(t).classed("opened",!0)},close(){D(t).classed("opened",!1).html("")}}}setFormCont(t){return this.formCont=t,this}cardEditForm(t){let n={},r=t?._new_rel_data;r?n.onCancel=()=>this.addRelativeInstance.onCancel():(n.addRelative=this.addRelativeInstance,n.removeRelative=this.removeRelativeInstance,n.deletePerson=()=>{Lr(t,this.store.getData()),this.openFormWithId(this.store.getLastAvailableMainDatum().id),this.store.updateTree({})});let i=ah(Object.assign({store:this.store,datum:t,postSubmitHandler:s=>a(this,s),fields:this.fields,onCancel:()=>{},editFirst:this.editFirst,no_edit:this.no_edit,link_existing_rel_config:this.link_existing_rel_config,onFormCreation:this.onFormCreation,onSubmit:this.onSubmit,onDelete:this.onDelete,canEdit:this.canEdit,canDelete:this.canDelete},n)),o=r?(this.createFormNew||$a)(i,this.closeForm.bind(this)):(this.createFormEdit||Da)(i,this.closeForm.bind(this));this.formCont.populate(o),this.openForm();function a(s,c){if(s.addRelativeInstance.is_active){s.addRelativeInstance.onChange(t,c),s.postSubmit&&s.postSubmit(t,s.store.getData());let u=s.addRelativeInstance.datum;if(!u)throw new Error("Active datum not found");s.store.updateMainId(u.id),s.openWithoutRelCancel(u)}else(t.to_add||t.unknown)&&c?.link_rel_id?(Ba(t,c.link_rel_id,s.store.getData()),s.store.updateMainId(c.link_rel_id),s.openFormWithId(c.link_rel_id)):c?.delete||(s.postSubmit&&s.postSubmit(t,s.store.getData()),s.openFormWithId(t.id));s.is_fixed||s.closeForm(),s.store.updateTree({}),s.updateHistory()}}openForm(){this.formCont.open()}closeForm(){this.formCont.close(),this.store.updateTree({})}fixed(){return this.is_fixed=!0,this.formCont.el&&D(this.formCont.el).style("position","relative"),this}absolute(){return this.is_fixed=!1,this.formCont.el&&D(this.formCont.el).style("position","absolute"),this}setCardClickOpen(t){return t.setOnCardClick((n,r)=>{this.isAddingRelative()?this.open(r.data):this.isRemovingRelative()?this.open(r.data):(this.open(r.data),t.onCardClickDefault(n,r))}),this}openFormWithId(t){if(t){let n=this.store.getDatum(t);if(!n)throw new Error("Datum not found");this.openWithoutRelCancel(n)}else{let n=this.store.getMainDatum();if(!n)throw new Error("Main datum not found");this.openWithoutRelCancel(n)}}setNoEdit(){return this.no_edit=!0,this}setEdit(){return this.no_edit=!1,this}setFields(t){let n=[];if(!Array.isArray(t))return console.error("fields must be an array"),this;for(let r of t)typeof r=="string"?n.push({type:"text",label:r,id:r}):typeof r=="object"?r.id?n.push(r):console.error("fields must be an array of objects with id property"):console.error("fields must be an array of strings or objects");return this.fields=n,this}setOnChange(t){return this.onChange=t,this}setCanEdit(t){return this.canEdit=t,this}setCanDelete(t){return this.canDelete=t,this}setCanAdd(t){return this.addRelativeInstance.setCanAdd(t),this}addRelative(t){return t||(t=this.store.getMainDatum()),this.addRelativeInstance.activate(t),this}setupModal(){return dh(this.cont)}setEditFirst(t){return this.editFirst=t,this}isAddingRelative(){return this.addRelativeInstance.is_active}isRemovingRelative(){return this.removeRelativeInstance.is_active}setAddRelLabels(t){return this.addRelativeInstance.setAddRelLabels(t),this}setLinkExistingRelConfig(t){return this.link_existing_rel_config=t,this}setOnFormCreation(t){return this.onFormCreation=t,this}setCreateFormEdit(t){return this.createFormEdit=t,this}setCreateFormNew(t){return this.createFormNew=t,this}_getStoreDataCopy(){let t=JSON.parse(JSON.stringify(this.store.getData()));return this.addRelativeInstance.is_active&&(t=this.addRelativeInstance.cleanUp(t)),t=ka(t),t}getStoreDataCopy(){return this.exportData()}exportData(){let t=this._getStoreDataCopy();return t=Zf(t,this.store.state.legacy_format),t}getDataJson(){return JSON.stringify(this.exportData(),null,2)}updateHistory(){this.history&&(this.history.changed(),this.history.controls.updateButtons()),this.onChange&&this.onChange()}setPostSubmit(t){return this.postSubmit=t,this}setOnSubmit(t){return this.onSubmit=t,this}setOnDelete(t){return this.onDelete=t,this}destroy(){return this.history.controls.destroy(),this.history=null,this.formCont.el&&D(this.formCont.el).remove(),this.addRelativeInstance.onCancel&&this.addRelativeInstance.onCancel(),this.store.updateTree({}),this}};function ph(e,t,n){let r=[];t.data.forEach(f=>{f.coparent&&f.data.data.gender==="F"&&r.push({nodes:[f,f.coparent],id:`${f.data.id}--${f.coparent.data.id}`}),f.spouses&&f.spouses.forEach(l=>r.push({nodes:[l,f],id:`${l.data.id}--${f.data.id}`}))});let i=D(e).select(".links_view").selectAll("g.link-text").data(r,f=>f.id),o=i.exit(),a=i.enter().append("g").attr("class","link-text"),s=a.merge(i),c=(f,l)=>f.spouse&&f.data.data.gender==="F"?f.x-n.node_separation/2:l.spouse&&l.data.data.gender==="M"?l.x+n.node_separation/2:Math.min(f.x,l.x)+n.node_separation/2;o.each(h),a.each(u),s.each(d);function u(f){let[l,p]=f.nodes,g=D(this);g.attr("transform",`translate(${c(l,p)}, ${l.y-3})`).style("opacity",0),g.append("text").style("font-size","12px").style("fill","#fff").style("text-anchor","middle")}function d(f){let[l,p]=f.nodes,g=D(this),m=n.initial?it(t,l,n.transition_time):0;g.select("text").text(n.linkSpouseText(l,p)),g.transition("text").duration(n.transition_time).delay(m).attr("transform",`translate(${c(l,p)}, ${l.y-3})`),g.transition("text-op").duration(100).delay(m+n.transition_time).style("opacity",1)}function h(f){let l=D(this);l.transition("text").duration(100).style("opacity",0).on("end",()=>l.remove())}}function gh(e,t,n={}){return new $r(e,t,n)}var $r=class{constructor(t,n,r={}){this.cont=t,this.options=[],this.onSelect=n,this.config=r,this.autocomplete_cont=D(this.cont).append("div").attr("class","f3-autocomplete-cont").node(),this.create()}create(){var t;let n=this;D(this.autocomplete_cont).html(`
      <div class="f3-autocomplete">
        <div class="f3-autocomplete-input-cont">
          <input type="text" placeholder="${((t=this.config)===null||t===void 0?void 0:t.placeholder)||"Search"}">
          <span class="f3-autocomplete-toggle">${Pd()}</span>
        </div>
        <div class="f3-autocomplete-items" tabindex="0"></div>
      </div>
    `);let r=D(this.autocomplete_cont).select(".f3-autocomplete"),i=r.select("input"),o=r.select(".f3-autocomplete-items");r.on("focusout",()=>{setTimeout(()=>{r.node().contains(document.activeElement)||s()},200)}),i.on("focus",()=>{u(),a()}).on("input",a).on("keydown",d),o.on("wheel",h=>h.stopPropagation()),r.select(".f3-autocomplete-toggle").on("click",h=>{h.stopPropagation();let f=r.classed("active");r.classed("active",!f),f?s():(i.node().focus(),a())});function a(){r.classed("active",!0);let h=i.property("value"),f=n.options.filter(g=>g.label.toLowerCase().includes(h.toLowerCase()));f.forEach(l),f.sort(p),c(f);function l(g){let m=g.label.toLowerCase().indexOf(h.toLowerCase());m!==-1?g.label_html=_():g.label_html=g.label;function _(){return g.label.substring(0,m)+"<strong>"+g.label.substring(m,m+h.length)+"</strong>"+g.label.substring(m+h.length)}}function p(g,m){return g.label<m.label?-1:g.label>m.label?1:0}}function s(){r.classed("active",!1),c([])}function c(h){o.selectAll("div.f3-autocomplete-item").data(h,l=>l?.value).join("div").attr("class","f3-autocomplete-item").on("click",(l,p)=>{n.onSelect(p.value)}).html(l=>l.optionHtml?l.optionHtml(l):f(l));function f(l){return`<div class="${l.class?l.class:""}">${l.label_html}</div>`}}function u(){n.options=n.getOptions()}function d(h){let f=o.selectAll("div.f3-autocomplete-item").nodes(),l=f.findIndex(g=>D(g).classed("f3-selected"));if(h.key==="ArrowDown"){h.preventDefault();let g=l<f.length-1?l+1:0;p(f,g)}else if(h.key==="ArrowUp"){h.preventDefault();let g=l>0?l-1:f.length-1;p(f,g)}else if(h.key==="Enter"&&l!==-1){h.preventDefault();let g=D(f[l]).datum();g&&n.onSelect(g.value)}function p(g,m){g.forEach(_=>D(_).classed("f3-selected",!1)),g[m]&&(D(g[m]).classed("f3-selected",!0),g[m].scrollIntoView({block:"nearest"}))}}}setOptionsGetter(t){return this.getOptions=t,this}setOptionsGetterPerson(t,n){return this.getOptions=()=>{let o=[];return t().forEach(s=>{s.to_add||s.unknown||s._new_rel_data||o.find(c=>c.value===s.id)||o.push({label:n(s),value:s.id,optionHtml:r(s)})}),o},this;function r(o){let a=!zr(o,t());return s=>`
        <div>
          <span style="float: left; width: 10px; height: 10px; margin-right: 10px;" class="f3-${i(o)}-color">${Sa()}</span>
          <span>${s.label_html}</span>
          ${a?`<span style="float: right; width: 10px; height: 10px; margin-left: 5px;" title="This profile is not connected to the main profile">${Rd()}</span>`:""}
        </div>
      `}function i(o){return o.data.gender==="M"?"male":o.data.gender==="F"?"female":"genderless"}}destroy(){this.autocomplete_cont.remove()}};function Ha(e){let t=[];return Array.isArray(e)?e.forEach(n=>{typeof n=="function"?t.push(n):typeof n=="string"?t.push(r=>r.data[n]):Array.isArray(n)&&t.push(r=>n.map(i=>r.data[i]).join(" "))}):typeof e=="function"?t.push(e):typeof e=="string"&&t.push(n=>n.data[e]),t}function mh(e,t,n,r){let i=n.is_ancestry,o=t.data(),a=[],s=[];if(i){let h=[],f=n,l=0;for(;f!==r&&l<100;){l++;let g=o.find(m=>m.spouse===!0&&(m.source===f||m.target===f));if(g){let m=o.filter(v=>Array.isArray(v.target)&&v.target.includes(g.source)&&v.target.includes(g.target)),_=d(m,r);if(!_)break;h.push(g),h.push(_),f=_.source}else{let m=o.filter(v=>Array.isArray(v.target)&&v.target.includes(f)),_=d(m,r);if(!_)break;h.push(_),f=_.source}}t.each(function(g){h.includes(g)&&a.push({link:g,node:this})});let p=u(n,h);e.each(function(g){p.includes(g)&&s.push({card:g,node:this})})}else if(n.spouse&&n.spouse.data===r.data){t.each(function(f){f.target===n&&a.push({link:f,node:this})});let h=[r,n];e.each(function(f){h.includes(f)&&s.push({card:f,node:this})})}else if(n.sibling){t.each(function(f){if(!Array.isArray(n.parents))throw new Error("datum.parents is not an array");f.source===n&&a.push({link:f,node:this}),f.source===r&&Array.isArray(f.target)&&f.target.length===2&&a.push({link:f,node:this}),n.parents.includes(f.source)&&!Array.isArray(f.target)&&n.parents.includes(f.target)&&a.push({link:f,node:this})});let h=[r,n,...n.parents||[]];e.each(function(f){h.includes(f)&&s.push({card:f,node:this})})}else{let h=[],f=n,l=0;for(;f!==r&&l<100;){l++;let g=o.find(m=>m.target===f&&Array.isArray(m.source));if(g){let m=o.find(_=>_.spouse===!0&&c([_.source,_.target],g.source));h.push(g),h.push(m),m?f=m.source:f=g.source[0]}else{let m=o.find(_=>_.target===f&&!Array.isArray(_.source));if(!m)break;h.push(m),f=m.source}}t.each(function(g){h.includes(g)&&a.push({link:g,node:this})});let p=u(r,h);e.each(function(g){p.includes(g)&&s.push({card:g,node:this})})}return{cards_node_to_main:s,links_node_to_main:a};function c(h,f){return h.every(l=>f.some(p=>l===p))}function u(h,f){let l=f.filter(m=>m).reduce((m,_)=>(Array.isArray(_.target)?m.push(..._.target):m.push(_.target),Array.isArray(_.source)?m.push(..._.source):m.push(_.source),m),[]),p=[r,n];return g(h),p;function g(m){m.data.rels.children&&m.data.rels.children.forEach(_=>{let v=l.find(y=>y.data.id===_);v&&(p.push(v),g(v))})}}function d(h,f){return h.length===0?null:h.length===1?h[0]:h.find(l=>l.source===f)}}function sa(e,t){return new yh(e,t)}var yh=class{constructor(t,n){return this.cont=t,this.svg=this.cont.querySelector("svg.main_svg"),this.store=n,this.card_display=[r=>`${r.data["first name"]} ${r.data["last name"]}`],this.cardImageField="avatar",this.onCardClick=this.onCardClickDefault,this.style="default",this.mini_tree=!1,this.card_dim={},this}getCard(){return eh({store:this.store,card_display:this.card_display,cardImageField:this.cardImageField,defaultPersonIcon:this.defaultPersonIcon,onCardClick:this.onCardClick,style:this.style,mini_tree:this.mini_tree,onCardUpdate:this.onCardUpdate,card_dim:this.card_dim,empty_card_label:this.store.state.single_parent_empty_card_label||"",unknown_card_label:this.store.state.unknown_card_label||"",cardInnerHtmlCreator:this.cardInnerHtmlCreator,duplicate_branch_toggle:this.store.state.duplicate_branch_toggle,onCardMouseenter:this.onCardMouseenter?this.onCardMouseenter.bind(this):void 0,onCardMouseleave:this.onCardMouseleave?this.onCardMouseleave.bind(this):void 0})}setCardDisplay(t){return this.card_display=Ha(t),this}setCardImageField(t){return this.cardImageField=t,this}setDefaultPersonIcon(t){return this.defaultPersonIcon=t,this}setOnCardClick(t){return this.onCardClick=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setStyle(t){return this.style=t,this}setMiniTree(t){return this.mini_tree=t,this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let r=t[n];if(typeof r!="number"&&typeof r!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=r}return this}resetCardDim(){return this.card_dim={},this}setCardInnerHtmlCreator(t){return this.cardInnerHtmlCreator=t,this}setOnHoverPathToMain(){return this.onCardMouseenter=this.onEnterPathToMain.bind(this),this.onCardMouseleave=this.onLeavePathToMain.bind(this),this}unsetOnHoverPathToMain(){return this.onCardMouseenter=void 0,this.onCardMouseleave=void 0,this}onEnterPathToMain(t,n){this.to_transition=n.data.id;let r=this.store.getTreeMainDatum(),i=D(this.cont).select("div.cards_view").selectAll(".card_cont"),o=D(this.cont).select("svg.main_svg .links_view").selectAll(".link"),{cards_node_to_main:a,links_node_to_main:s}=mh(i,o,n,r);return a.forEach(c=>{let u=Math.abs(n.depth-c.card.depth)*200;D(c.node.querySelector("div.card-inner")).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&D(c.node.querySelector("div.card-inner")).classed("f3-path-to-main",!0))}),s.forEach(c=>{let u=Math.abs(n.depth-c.link.depth)*200;D(c.node).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&D(c.node).classed("f3-path-to-main",!0))}),this}onLeavePathToMain(t,n){return this.to_transition=!1,D(this.cont).select("div.cards_view").selectAll("div.card-inner").classed("f3-path-to-main",!1),D(this.cont).select("svg.main_svg .links_view").selectAll(".link").classed("f3-path-to-main",!1),this}};function la(e,t){return new _h(e,t)}var _h=class{constructor(t,n){return this.cont=t,this.store=n,this.svg=this.cont.querySelector("svg.main_svg"),this.card_dim={w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5},this.card_display=[],this.mini_tree=!0,this.link_break=!1,this.onCardClick=this.onCardClickDefault.bind(this),this}getCard(){return nh({store:this.store,svg:this.svg,card_dim:this.card_dim,card_display:this.card_display,mini_tree:this.mini_tree,link_break:this.link_break,onCardClick:this.onCardClick,onCardUpdate:this.onCardUpdate})}setCardDisplay(t){return this.card_display=Ha(t),this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let r=t[n];if(typeof r!="number"&&typeof r!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=r}return th(this.svg,this.card_dim),this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setMiniTree(t){return this.mini_tree=t,this}setLinkBreak(t){return this.link_break=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setOnCardClick(t){return this.onCardClick=t,this}};function bn(e,t){return new Dr(e,t)}var Dr=class{constructor(t,n){this.getCard=null,this.transition_time=2e3,this.linkSpouseText=null,this.personSearch=null,this.is_card_html=!1,this.beforeUpdate=null,this.afterUpdate=null,this.cont=vh(t);let{svg:r}=Nr(this.cont);this.svg=r,bh(this.cont);let i=n&&n.length>0?n[0].id:"";return this.store=this.createStore(n,i),this.setOnUpdate(),this.editTreeInstance=null,this}createStore(t,n){return Jf({data:t,main_id:n,node_separation:250,level_separation:150,single_parent_empty_card:!0,is_horizontal:!1})}setOnUpdate(){this.store.setOnUpdate(t=>{this.beforeUpdate&&this.beforeUpdate(t),t=Object.assign({transition_time:this.store.state.transition_time},t||{}),this.is_card_html&&(t=Object.assign({},t||{},{cardHtml:!0})),fd(this.store.getTree(),this.svg,this.getCard(),t||{}),this.linkSpouseText&&ph(this.svg,this.store.getTree(),Object.assign({},t||{},{linkSpouseText:this.linkSpouseText,node_separation:this.store.state.node_separation})),this.afterUpdate&&this.afterUpdate(t)})}updateTree(t={initial:!1}){return this.store.updateTree(t),this}updateData(t){return this.store.updateData(t),this}setCardYSpacing(t){return typeof t!="number"?(console.error("card_y_spacing must be a number"),this):(this.store.state.level_separation=t,this)}setCardXSpacing(t){return typeof t!="number"?(console.error("card_x_spacing must be a number"),this):(this.store.state.node_separation=t,this)}setOrientationVertical(){return this.store.state.is_horizontal=!1,this}setOrientationHorizontal(){return this.store.state.is_horizontal=!0,this}setShowSiblingsOfMain(t){return this.store.state.show_siblings_of_main=t,this}setModifyTreeHierarchy(t){return this.store.state.modifyTreeHierarchy=t,this}setPrivateCardsConfig(t){return this.store.state.private_cards_config=t,this}setLinkSpouseText(t){return this.linkSpouseText=t,this}setSingleParentEmptyCard(t,{label:n="Unknown"}={}){return this.store.state.single_parent_empty_card=t,this.store.state.single_parent_empty_card_label=n,this.editTreeInstance&&this.editTreeInstance.addRelativeInstance.is_active&&this.editTreeInstance.addRelativeInstance.onCancel(),vn(this.store.getData()||[]),this}setCard(t){if(t===sa)return this.setCardHtml();if(t===la)return this.setCardSvg();throw new Error("Card must be an instance of cardHtml or cardSvg")}setCardHtml(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!0,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="block";let n=sa(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setCardSvg(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!1,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="none";let n=la(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setTransitionTime(t){return this.store.state.transition_time=t,this}setSortChildrenFunction(t){return this.store.state.sortChildrenFunction=t,this}setSortSpousesFunction(t){return this.store.state.sortSpousesFunction=t,this}setAncestryDepth(t){return this.store.state.ancestry_depth=t,this}setProgenyDepth(t){return this.store.state.progeny_depth=t,this}getMaxDepth(t){return Vf(t,this.store.getData())}calculateKinships(t,n={}){return rh(t,this.store.getData(),n)}getKinshipsDataStash(t,n){return ih(t,n,this.store.getData(),this.calculateKinships(t))}setDuplicateBranchToggle(t){return this.store.state.duplicate_branch_toggle=t,this}editTree(){return this.editTreeInstance=hh(this.cont,this.store)}updateMain(t){let n;return t.id?n=t.id:n=t.data.id,this.store.updateMainId(n),this.store.updateTree({}),this}updateMainId(t){return this.store.updateMainId(t),this}getMainDatum(){return this.store.getMainDatum()}setBeforeUpdate(t){return this.beforeUpdate=t,this}setAfterUpdate(t){return this.afterUpdate=t,this}setPersonDropdown(t,{cont:n=this.cont.querySelector(".f3-nav-cont"),onSelect:r,placeholder:i="Search"}={}){r||(r=o.bind(this)),this.personSearch=gh(n,r,{placeholder:i}),this.personSearch.setOptionsGetterPerson(this.store.getData,t);function o(a){let s=this.store.getDatum(a);if(!s)throw new Error("Datum not found");this.editTreeInstance&&this.editTreeInstance.open(s),this.updateMainId(a),this.updateTree({initial:!1})}return this}unSetPersonSearch(){return this.personSearch.destroy(),this.personSearch=null,this}};function vh(e){if(typeof e=="string"&&(e=document.querySelector(e)),!e)throw new Error("cont not found");return e}function bh(e){D(e).append("div").attr("class","f3-nav-cont")}var gg=Object.assign({},od,{setupHtmlSvg:sd,setupReactiveTreeData:ld,getUniqueId:cd});var Va=`.f3 {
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
}`;var xh={layoutSection:"Tree layout",cardsSection:"Cards & details",orientation:"Orientation",vertical:"Vertical",horizontal:"Horizontal",cardStyle:"Card style",styleSvg:"Vector",styleCircleRect:"Card + avatar",styleCircle:"Avatar",styleRect:"Compact",ancestryDepth:"Ancestor generations",progenyDepth:"Descendant generations",showSiblings:"Show siblings of root",duplicateToggle:"Duplicate branch toggles",showDates:"Show birth/death years",showAvatars:"Show portraits",showMarriageYears:"Show marriage years",showMarriageYearsDesc:"Vertical layout only",showMiniTree:"Show mini-tree icons",zoomOut:"Zoom out",fitBtn:"Fit",zoomIn:"Zoom in",centerBtn:"Center on root",setRoot:"Show chart for this person",selectedPersonFallback:"Selected person",dismissNotice:"Dismiss",loading:"Loading family chart\u2026",noRoot:"Select a person to display the family chart.",notFound:"Selected person could not be found in this dataset.",empty:"No family members to display.",loadError:"Failed to load family data. Please try again.",chartLabel:"Family tree chart",parentNotice:"Only one parent family is shown per person. Cyclic parent links are omitted.",partialNotice:"Showing a bounded neighborhood from a remote data source.",unknownName:"N.N.",marriagePrefix:"m. ",exportTitle:"Donatso Family Chart"},Fr={bg:{layoutSection:"\u041E\u0444\u043E\u0440\u043C\u043B\u0435\u043D\u0438\u0435 \u043D\u0430 \u0434\u044A\u0440\u0432\u043E\u0442\u043E",cardsSection:"\u041A\u0430\u0440\u0442\u0438 \u0438 \u043F\u043E\u0434\u0440\u043E\u0431\u043D\u043E\u0441\u0442\u0438",orientation:"\u041E\u0440\u0438\u0435\u043D\u0442\u0430\u0446\u0438\u044F",vertical:"\u0412\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u043D\u043E",horizontal:"\u0425\u043E\u0440\u0438\u0437\u043E\u043D\u0442\u0430\u043B\u043D\u043E",cardStyle:"\u0421\u0442\u0438\u043B \u043D\u0430 \u043A\u0430\u0440\u0442\u0438\u0442\u0435",styleSvg:"\u0412\u0435\u043A\u0442\u043E\u0440\u043D\u0438",styleCircleRect:"\u041A\u0430\u0440\u0442\u0430 + \u043F\u043E\u0440\u0442\u0440\u0435\u0442",styleCircle:"\u041F\u043E\u0440\u0442\u0440\u0435\u0442",styleRect:"\u041A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u0438",ancestryDepth:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F \u043F\u0440\u0435\u0434\u0446\u0438",progenyDepth:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F \u043F\u043E\u0442\u043E\u043C\u0446\u0438",showSiblings:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435 \u043D\u0430 \u0431\u0440\u0430\u0442\u044F \u0438 \u0441\u0435\u0441\u0442\u0440\u0438 \u043D\u0430 \u043A\u043E\u0440\u0435\u043D\u0430",duplicateToggle:"\u041F\u0440\u0435\u0432\u043A\u043B\u044E\u0447\u0432\u0430\u0442\u0435\u043B\u0438 \u0437\u0430 \u043F\u043E\u0432\u0442\u0430\u0440\u044F\u0449\u0438 \u0441\u0435 \u043A\u043B\u043E\u043D\u0438",showDates:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435 \u043D\u0430 \u0433\u043E\u0434\u0438\u043D\u0438 \u043D\u0430 \u0440\u0430\u0436\u0434\u0430\u043D\u0435 \u0438 \u0441\u043C\u044A\u0440\u0442",showAvatars:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435 \u043D\u0430 \u043F\u043E\u0440\u0442\u0440\u0435\u0442\u0438",showMarriageYears:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435 \u043D\u0430 \u0433\u043E\u0434\u0438\u043D\u0438 \u043D\u0430 \u0431\u0440\u0430\u043A",showMarriageYearsDesc:"\u0421\u0430\u043C\u043E \u043F\u0440\u0438 \u0432\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u043D\u043E \u043E\u0444\u043E\u0440\u043C\u043B\u0435\u043D\u0438\u0435",showMiniTree:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435 \u043D\u0430 \u0438\u043A\u043E\u043D\u0438 \u0437\u0430 \u043C\u0438\u043D\u0438-\u0434\u044A\u0440\u0432\u043E",zoomOut:"\u041D\u0430\u043C\u0430\u043B\u044F\u0432\u0430\u043D\u0435",fitBtn:"\u041F\u043E\u0431\u0438\u0440\u0430\u043D\u0435",zoomIn:"\u0423\u0432\u0435\u043B\u0438\u0447\u0430\u0432\u0430\u043D\u0435",centerBtn:"\u0426\u0435\u043D\u0442\u0440\u0438\u0440\u0430\u043D\u0435 \u0432\u044A\u0440\u0445\u0443 \u043A\u043E\u0440\u0435\u043D\u0430",setRoot:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435 \u043D\u0430 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430 \u0437\u0430 \u0442\u043E\u0432\u0430 \u043B\u0438\u0446\u0435",selectedPersonFallback:"\u0418\u0437\u0431\u0440\u0430\u043D\u043E \u043B\u0438\u0446\u0435",dismissNotice:"\u0417\u0430\u0442\u0432\u0430\u0440\u044F\u043D\u0435",loading:"\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0441\u0435\u043C\u0435\u0439\u043D\u0430\u0442\u0430 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430\u2026",noRoot:"\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043B\u0438\u0446\u0435, \u0437\u0430 \u0434\u0430 \u0441\u0435 \u043F\u043E\u043A\u0430\u0436\u0435 \u0441\u0435\u043C\u0435\u0439\u043D\u0430\u0442\u0430 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430.",notFound:"\u0418\u0437\u0431\u0440\u0430\u043D\u043E\u0442\u043E \u043B\u0438\u0446\u0435 \u043D\u0435 \u0431\u0435 \u043D\u0430\u043C\u0435\u0440\u0435\u043D\u043E \u0432 \u0442\u043E\u0437\u0438 \u043D\u0430\u0431\u043E\u0440 \u043E\u0442 \u0434\u0430\u043D\u043D\u0438.",empty:"\u041D\u044F\u043C\u0430 \u0447\u043B\u0435\u043D\u043E\u0432\u0435 \u043D\u0430 \u0441\u0435\u043C\u0435\u0439\u0441\u0442\u0432\u043E\u0442\u043E \u0437\u0430 \u043F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435.",loadError:"\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0441\u0435\u043C\u0435\u0439\u043D\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u0438. \u041E\u043F\u0438\u0442\u0430\u0439\u0442\u0435 \u043E\u0442\u043D\u043E\u0432\u043E.",chartLabel:"\u0414\u0438\u0430\u0433\u0440\u0430\u043C\u0430 \u043D\u0430 \u0440\u043E\u0434\u043E\u0441\u043B\u043E\u0432\u043D\u043E \u0434\u044A\u0440\u0432\u043E",parentNotice:"\u0417\u0430 \u0432\u0441\u044F\u043A\u043E \u043B\u0438\u0446\u0435 \u0441\u0435 \u043F\u043E\u043A\u0430\u0437\u0432\u0430 \u0441\u0430\u043C\u043E \u0435\u0434\u043D\u043E \u0440\u043E\u0434\u0438\u0442\u0435\u043B\u0441\u043A\u043E \u0441\u0435\u043C\u0435\u0439\u0441\u0442\u0432\u043E. \u0426\u0438\u043A\u043B\u0438\u0447\u043D\u0438\u0442\u0435 \u0440\u043E\u0434\u0438\u0442\u0435\u043B\u0441\u043A\u0438 \u0432\u0440\u044A\u0437\u043A\u0438 \u0441\u0430 \u043F\u0440\u043E\u043F\u0443\u0441\u043D\u0430\u0442\u0438.",partialNotice:"\u041F\u043E\u043A\u0430\u0437\u0432\u0430 \u0441\u0435 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0430 \u0447\u0430\u0441\u0442 \u043E\u0442 \u043E\u0442\u0434\u0430\u043B\u0435\u0447\u0435\u043D \u0438\u0437\u0442\u043E\u0447\u043D\u0438\u043A \u043D\u0430 \u0434\u0430\u043D\u043D\u0438.",unknownName:"\u041D.\u041D.",marriagePrefix:"\u0431\u0440. ",exportTitle:"\u0421\u0435\u043C\u0435\u0439\u043D\u0430 \u0434\u0438\u0430\u0433\u0440\u0430\u043C\u0430 Donatso"},cs:{layoutSection:"Rozvr\u017Een\xED stromu",cardsSection:"Karty a podrobnosti",orientation:"Orientace",vertical:"Svisle",horizontal:"Vodorovn\u011B",cardStyle:"Styl karet",styleSvg:"Vektorov\xE9",styleCircleRect:"Karta + portr\xE9t",styleCircle:"Portr\xE9t",styleRect:"Kompaktn\xED",ancestryDepth:"Generace p\u0159edk\u016F",progenyDepth:"Generace potomk\u016F",showSiblings:"Zobrazit sourozence hlavn\xED osoby",duplicateToggle:"P\u0159ep\xEDna\u010De duplicitn\xEDch v\u011Btv\xED",showDates:"Zobrazit roky narozen\xED a \xFAmrt\xED",showAvatars:"Zobrazit portr\xE9ty",showMarriageYears:"Zobrazit roky s\u0148atk\u016F",showMarriageYearsDesc:"Pouze pro svisl\xE9 rozvr\u017Een\xED",showMiniTree:"Zobrazit ikony podstrom\u016F",zoomOut:"Odd\xE1lit",fitBtn:"P\u0159izp\u016Fsobit",zoomIn:"P\u0159ibl\xED\u017Eit",centerBtn:"Vycentrovat na hlavn\xED osobu",setRoot:"Zobrazit rodokmen pro tuto osobu",selectedPersonFallback:"Vybran\xE1 osoba",dismissNotice:"Zav\u0159\xEDt",loading:"Na\u010D\xEDt\xE1n\xED rodokmenu\u2026",noRoot:"Vyberte osobu pro zobrazen\xED rodokmenu.",notFound:"Vybranou osobu se v t\xE9to datov\xE9 sad\u011B nepoda\u0159ilo naj\xEDt.",empty:"\u017D\xE1dn\xED \u010Dlenov\xE9 rodiny k zobrazen\xED.",loadError:"Nepoda\u0159ilo se na\u010D\xEDst rodinn\xE1 data. Zkuste to pros\xEDm znovu.",chartLabel:"Graf rodokmenu",parentNotice:"Pro ka\u017Edou osobu je zobrazena pouze jedna rodi\u010Dovsk\xE1 rodina. Cyklick\xE9 rodi\u010Dovsk\xE9 vazby jsou vynech\xE1ny.",partialNotice:"Zobrazuje se omezen\xE9 okol\xED ze vzd\xE1len\xE9ho zdroje dat.",unknownName:"N.N.",marriagePrefix:"odd. ",exportTitle:"Rodokmen Donatso"},de:{layoutSection:"Baumlayout",cardsSection:"Karten & Details",orientation:"Ausrichtung",vertical:"Vertikal",horizontal:"Horizontal",cardStyle:"Kartenstil",styleSvg:"Vektor",styleCircleRect:"Karte + Portr\xE4t",styleCircle:"Portr\xE4t",styleRect:"Kompakt",ancestryDepth:"Vorfahrengenerationen",progenyDepth:"Nachkommengenerationen",showSiblings:"Geschwister der Hauptperson anzeigen",duplicateToggle:"Schalter f\xFCr doppelte Zweige",showDates:"Geburts-/Sterbejahre anzeigen",showAvatars:"Portr\xE4ts anzeigen",showMarriageYears:"Heiratsjahre anzeigen",showMarriageYearsDesc:"Nur im vertikalen Layout",showMiniTree:"Mini-Baum-Symbole anzeigen",zoomOut:"Verkleinern",fitBtn:"Einpassen",zoomIn:"Vergr\xF6\xDFern",centerBtn:"Auf Hauptperson zentrieren",setRoot:"Stammbaum f\xFCr diese Person anzeigen",selectedPersonFallback:"Ausgew\xE4hlte Person",dismissNotice:"Schlie\xDFen",loading:"Stammbaum wird geladen\u2026",noRoot:"W\xE4hlen Sie eine Person aus, um den Stammbaum anzuzeigen.",notFound:"Die ausgew\xE4hlte Person wurde in diesem Datensatz nicht gefunden.",empty:"Keine Familienmitglieder zum Anzeigen vorhanden.",loadError:"Familiendaten konnten nicht geladen werden. Bitte versuchen Sie es erneut.",chartLabel:"Stammbaumdiagramm",parentNotice:"Pro Person wird nur eine Elternfamilie angezeigt. Zyklische Elternverbindungen werden ausgelassen.",partialNotice:"Es wird ein begrenzter Ausschnitt aus einer entfernten Datenquelle angezeigt.",unknownName:"N.N.",marriagePrefix:"geh. ",exportTitle:"Donatso-Stammbaum"},en:xh,es:{layoutSection:"Dise\xF1o del \xE1rbol",cardsSection:"Tarjetas y detalles",orientation:"Orientaci\xF3n",vertical:"Vertical",horizontal:"Horizontal",cardStyle:"Estilo de tarjeta",styleSvg:"Vectorial",styleCircleRect:"Tarjeta + retrato",styleCircle:"Retrato",styleRect:"Compacto",ancestryDepth:"Generaciones de antepasados",progenyDepth:"Generaciones de descendientes",showSiblings:"Mostrar hermanos de la persona principal",duplicateToggle:"Controles de ramas duplicadas",showDates:"Mostrar a\xF1os de nacimiento y defunci\xF3n",showAvatars:"Mostrar retratos",showMarriageYears:"Mostrar a\xF1os de matrimonio",showMarriageYearsDesc:"Solo en dise\xF1o vertical",showMiniTree:"Mostrar iconos de mini\xE1rbol",zoomOut:"Alejar",fitBtn:"Ajustar",zoomIn:"Acercar",centerBtn:"Centrar en la persona principal",setRoot:"Mostrar gr\xE1fico para esta persona",selectedPersonFallback:"Persona seleccionada",dismissNotice:"Cerrar",loading:"Cargando gr\xE1fico familiar\u2026",noRoot:"Seleccione una persona para mostrar el gr\xE1fico familiar.",notFound:"No se encontr\xF3 la persona seleccionada en este conjunto de datos.",empty:"No hay familiares para mostrar.",loadError:"No se pudieron cargar los datos familiares. Int\xE9ntelo de nuevo.",chartLabel:"Gr\xE1fico de \xE1rbol geneal\xF3gico",parentNotice:"Solo se muestra una familia parental por persona. Se omiten los v\xEDnculos parentales c\xEDclicos.",partialNotice:"Mostrando un entorno limitado de una fuente de datos remota.",unknownName:"N.N.",marriagePrefix:"c. ",exportTitle:"Gr\xE1fico familiar Donatso"},fi:{layoutSection:"Puun asettelu",cardsSection:"Kortit ja tiedot",orientation:"Suunta",vertical:"Pysty",horizontal:"Vaaka",cardStyle:"Kortin tyyli",styleSvg:"Vektori",styleCircleRect:"Kortti + muotokuva",styleCircle:"Muotokuva",styleRect:"Tiivis",ancestryDepth:"Esivanhempien sukupolvet",progenyDepth:"J\xE4lkel\xE4isten sukupolvet",showSiblings:"N\xE4yt\xE4 p\xE4\xE4henkil\xF6n sisarukset",duplicateToggle:"Toistuvien haarojen valitsimet",showDates:"N\xE4yt\xE4 syntym\xE4- ja kuolinvuodet",showAvatars:"N\xE4yt\xE4 muotokuvat",showMarriageYears:"N\xE4yt\xE4 avioliittovuodet",showMarriageYearsDesc:"Vain pystyasettelussa",showMiniTree:"N\xE4yt\xE4 pienoispuiden kuvakkeet",zoomOut:"Loitonna",fitBtn:"Sovita",zoomIn:"L\xE4henn\xE4",centerBtn:"Keskit\xE4 p\xE4\xE4henkil\xF6\xF6n",setRoot:"N\xE4yt\xE4 kaavio t\xE4lle henkil\xF6lle",selectedPersonFallback:"Valittu henkil\xF6",dismissNotice:"Sulje",loading:"Ladataan sukukaaviota\u2026",noRoot:"Valitse henkil\xF6 n\xE4ytt\xE4\xE4ksesi sukukaavion.",notFound:"Valittua henkil\xF6\xE4 ei l\xF6ytynyt t\xE4st\xE4 tietoaineistosta.",empty:"Ei n\xE4ytett\xE4vi\xE4 perheenj\xE4seni\xE4.",loadError:"Perhetietojen lataaminen ep\xE4onnistui. Yrit\xE4 uudelleen.",chartLabel:"Sukupuukaavio",parentNotice:"Kullekin henkil\xF6lle n\xE4ytet\xE4\xE4n vain yksi vanhempainperhe. Keh\xE4m\xE4iset vanhempaisuussuhteet ohitetaan.",partialNotice:"N\xE4ytet\xE4\xE4n rajattu osuus et\xE4tietol\xE4hteest\xE4.",unknownName:"N.N.",marriagePrefix:"vih. ",exportTitle:"Donatso-sukukaavio"},fr:{layoutSection:"Disposition de l\u2019arbre",cardsSection:"Cartes et d\xE9tails",orientation:"Orientation",vertical:"Verticale",horizontal:"Horizontale",cardStyle:"Style de carte",styleSvg:"Vectoriel",styleCircleRect:"Carte + portrait",styleCircle:"Portrait",styleRect:"Compact",ancestryDepth:"G\xE9n\xE9rations d\u2019anc\xEAtres",progenyDepth:"G\xE9n\xE9rations de descendants",showSiblings:"Afficher la fratrie de la personne centrale",duplicateToggle:"Boutons des branches en double",showDates:"Afficher les ann\xE9es de naissance/d\xE9c\xE8s",showAvatars:"Afficher les portraits",showMarriageYears:"Afficher les ann\xE9es de mariage",showMarriageYearsDesc:"Disposition verticale uniquement",showMiniTree:"Afficher les ic\xF4nes de mini-arbre",zoomOut:"Zoom arri\xE8re",fitBtn:"Ajuster",zoomIn:"Zoom avant",centerBtn:"Centrer sur la personne centrale",setRoot:"Afficher l\u2019arbre pour cette personne",selectedPersonFallback:"Personne s\xE9lectionn\xE9e",dismissNotice:"Fermer",loading:"Chargement de l\u2019arbre g\xE9n\xE9alogique\u2026",noRoot:"S\xE9lectionnez une personne pour afficher l\u2019arbre g\xE9n\xE9alogique.",notFound:"La personne s\xE9lectionn\xE9e est introuvable dans cet ensemble de donn\xE9es.",empty:"Aucun membre de la famille \xE0 afficher.",loadError:"\xC9chec du chargement des donn\xE9es familiales. Veuillez r\xE9essayer.",chartLabel:"Diagramme d\u2019arbre g\xE9n\xE9alogique",parentNotice:"Une seule famille parentale est affich\xE9e par personne. Les liens parentaux cycliques sont omis.",partialNotice:"Affichage d\u2019un voisinage limit\xE9 depuis une source de donn\xE9es distante.",unknownName:"N.N.",marriagePrefix:"m. ",exportTitle:"Arbre g\xE9n\xE9alogique Donatso"},hu:{layoutSection:"Fa elrendez\xE9se",cardsSection:"K\xE1rty\xE1k \xE9s r\xE9szletek",orientation:"T\xE1jol\xE1s",vertical:"F\xFCgg\u0151leges",horizontal:"V\xEDzszintes",cardStyle:"K\xE1rtyast\xEDlus",styleSvg:"Vektoros",styleCircleRect:"K\xE1rtya + portr\xE9",styleCircle:"Portr\xE9",styleRect:"Kompakt",ancestryDepth:"\u0150s\xF6k gener\xE1ci\xF3i",progenyDepth:"Lesz\xE1rmazottak gener\xE1ci\xF3i",showSiblings:"F\u0151 szem\xE9ly testv\xE9reinek megjelen\xEDt\xE9se",duplicateToggle:"Ism\xE9tl\u0151d\u0151 \xE1gak kapcsol\xF3i",showDates:"Sz\xFClet\xE9si/hal\xE1loz\xE1si \xE9vek megjelen\xEDt\xE9se",showAvatars:"Portr\xE9k megjelen\xEDt\xE9se",showMarriageYears:"H\xE1zass\xE1gk\xF6t\xE9si \xE9vek megjelen\xEDt\xE9se",showMarriageYearsDesc:"Csak f\xFCgg\u0151leges elrendez\xE9sn\xE9l",showMiniTree:"Minifa-ikonok megjelen\xEDt\xE9se",zoomOut:"Kicsiny\xEDt\xE9s",fitBtn:"Igaz\xEDt\xE1s",zoomIn:"Nagy\xEDt\xE1s",centerBtn:"K\xF6z\xE9pre igaz\xEDt\xE1s a f\u0151 szem\xE9lyre",setRoot:"Diagram megjelen\xEDt\xE9se ehhez a szem\xE9lyhez",selectedPersonFallback:"Kiv\xE1lasztott szem\xE9ly",dismissNotice:"Bez\xE1r\xE1s",loading:"Csal\xE1dfa bet\xF6lt\xE9se\u2026",noRoot:"V\xE1lasszon ki egy szem\xE9lyt a csal\xE1dfa megjelen\xEDt\xE9s\xE9hez.",notFound:"A kiv\xE1lasztott szem\xE9ly nem tal\xE1lhat\xF3 ebben az adatk\xE9szletben.",empty:"Nincsenek megjelen\xEDthet\u0151 csal\xE1dtagok.",loadError:"Nem siker\xFClt bet\xF6lteni a csal\xE1di adatokat. K\xE9rj\xFCk, pr\xF3b\xE1lja \xFAjra.",chartLabel:"Csal\xE1dfa-diagram",parentNotice:"Szem\xE9lyenk\xE9nt csak egy sz\xFCl\u0151i csal\xE1d jelenik meg. A ciklikus sz\xFCl\u0151i kapcsolatok kimaradnak.",partialNotice:"T\xE1voli adatforr\xE1s korl\xE1tozott r\xE9szlete l\xE1that\xF3.",unknownName:"N.N.",marriagePrefix:"h. ",exportTitle:"Donatso csal\xE1dfa"},it:{layoutSection:"Layout dell\u2019albero",cardsSection:"Schede e dettagli",orientation:"Orientamento",vertical:"Verticale",horizontal:"Orizzontale",cardStyle:"Stile scheda",styleSvg:"Vettoriale",styleCircleRect:"Scheda + ritratto",styleCircle:"Ritratto",styleRect:"Compatto",ancestryDepth:"Generazioni di antenati",progenyDepth:"Generazioni di discendenti",showSiblings:"Mostra fratelli della persona principale",duplicateToggle:"Selettori per rami duplicati",showDates:"Mostra anni di nascita/morte",showAvatars:"Mostra ritratti",showMarriageYears:"Mostra anni di matrimonio",showMarriageYearsDesc:"Solo con layout verticale",showMiniTree:"Mostra icone mini-albero",zoomOut:"Riduci zoom",fitBtn:"Adatta",zoomIn:"Aumenta zoom",centerBtn:"Centra sulla persona principale",setRoot:"Mostra albero per questa persona",selectedPersonFallback:"Persona selezionata",dismissNotice:"Chiudi",loading:"Caricamento dell\u2019albero genealogico\u2026",noRoot:"Seleziona una persona per visualizzare l\u2019albero genealogico.",notFound:"La persona selezionata non \xE8 stata trovata in questo set di dati.",empty:"Nessun familiare da visualizzare.",loadError:"Impossibile caricare i dati familiari. Riprova.",chartLabel:"Grafico dell\u2019albero genealogico",parentNotice:"Viene mostrata una sola famiglia genitoriale per persona. I collegamenti genitoriali ciclici sono omessi.",partialNotice:"Visualizzazione di un\u2019area limitata da una fonte dati remota.",unknownName:"N.N.",marriagePrefix:"m. ",exportTitle:"Albero genealogico Donatso"},nl:{layoutSection:"Boomindeling",cardsSection:"Kaarten en details",orientation:"Richting",vertical:"Verticaal",horizontal:"Horizontaal",cardStyle:"Kaartstijl",styleSvg:"Vector",styleCircleRect:"Kaart + portret",styleCircle:"Portret",styleRect:"Compact",ancestryDepth:"Generaties voorouders",progenyDepth:"Generaties nakomelingen",showSiblings:"Broers en zussen van hoofdpersoon tonen",duplicateToggle:"Schakelaars voor dubbele takken",showDates:"Geboorte- en sterfjaren tonen",showAvatars:"Portretten tonen",showMarriageYears:"Huwelijksjaren tonen",showMarriageYearsDesc:"Alleen bij verticale indeling",showMiniTree:"Miniboompictogrammen tonen",zoomOut:"Uitzoomen",fitBtn:"Passend maken",zoomIn:"Inzoomen",centerBtn:"Centreren op hoofdpersoon",setRoot:"Diagram voor deze persoon tonen",selectedPersonFallback:"Geselecteerde persoon",dismissNotice:"Sluiten",loading:"Familiediagram laden\u2026",noRoot:"Selecteer een persoon om het familiediagram weer te geven.",notFound:"De geselecteerde persoon is niet gevonden in deze dataset.",empty:"Geen familieleden om weer te geven.",loadError:"Kan familiegegevens niet laden. Probeer het opnieuw.",chartLabel:"Stamboomdiagram",parentNotice:"Per persoon wordt slechts \xE9\xE9n oudergezin getoond. Cyclische ouderverbindingen worden weggelaten.",partialNotice:"Een begrensde omgeving van een externe gegevensbron wordt getoond.",unknownName:"N.N.",marriagePrefix:"geh. ",exportTitle:"Donatso-familiediagram"},pl:{layoutSection:"Uk\u0142ad drzewa",cardsSection:"Karty i szczeg\xF3\u0142y",orientation:"Orientacja",vertical:"Pionowo",horizontal:"Poziomo",cardStyle:"Styl kart",styleSvg:"Wektorowe",styleCircleRect:"Karta + zdj\u0119cie",styleCircle:"Zdj\u0119cie",styleRect:"Kompaktowe",ancestryDepth:"Pokolenia przodk\xF3w",progenyDepth:"Pokolenia potomk\xF3w",showSiblings:"Poka\u017C rodze\u0144stwo osoby g\u0142\xF3wnej",duplicateToggle:"Prze\u0142\u0105czniki duplikat\xF3w",showDates:"Poka\u017C lata \u017Cycia",showAvatars:"Poka\u017C portrety",showMarriageYears:"Poka\u017C lata \u015Blub\xF3w",showMarriageYearsDesc:"Tylko uk\u0142ad pionowy",showMiniTree:"Poka\u017C ikony poddrzewa",zoomOut:"Pomniejsz",fitBtn:"Dopasuj",zoomIn:"Powi\u0119ksz",centerBtn:"Wy\u015Brodkuj na osobie g\u0142\xF3wnej",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",selectedPersonFallback:"Wybrana osoba",dismissNotice:"Zamknij",loading:"Wczytywanie drzewa rodzinnego\u2026",noRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 drzewo rodzinne.",notFound:"Nie znaleziono wybranej osoby w tym zbiorze danych.",empty:"Brak os\xF3b do wy\u015Bwietlenia.",loadError:"Nie uda\u0142o si\u0119 wczyta\u0107 danych rodzinnych. Spr\xF3buj ponownie.",chartLabel:"Wykres drzewa rodzinnego",parentNotice:"Dla ka\u017Cdej osoby pokazano najwy\u017Cej jedn\u0105 rodzin\u0119 rodzic\xF3w. Pomini\u0119to cykliczne powi\u0105zania.",partialNotice:"Wy\u015Bwietlanie ograniczonego otoczenia ze zdalnego \u017Ar\xF3d\u0142a danych.",unknownName:"N.N.",marriagePrefix:"\u015Bl. ",exportTitle:"Drzewo rodzinne Donatso"},pt:{layoutSection:"Layout da \xE1rvore",cardsSection:"Cart\xF5es e detalhes",orientation:"Orienta\xE7\xE3o",vertical:"Vertical",horizontal:"Horizontal",cardStyle:"Estilo do cart\xE3o",styleSvg:"Vetorial",styleCircleRect:"Cart\xE3o + retrato",styleCircle:"Retrato",styleRect:"Compacto",ancestryDepth:"Gera\xE7\xF5es de antepassados",progenyDepth:"Gera\xE7\xF5es de descendentes",showSiblings:"Mostrar irm\xE3os da pessoa principal",duplicateToggle:"Alternadores de ramos duplicados",showDates:"Mostrar anos de nascimento/falecimento",showAvatars:"Mostrar retratos",showMarriageYears:"Mostrar anos de casamento",showMarriageYearsDesc:"Apenas no layout vertical",showMiniTree:"Mostrar \xEDcones de mini\xE1rvore",zoomOut:"Diminuir zoom",fitBtn:"Ajustar",zoomIn:"Aumentar zoom",centerBtn:"Centralizar na pessoa principal",setRoot:"Mostrar gr\xE1fico para esta pessoa",selectedPersonFallback:"Pessoa selecionada",dismissNotice:"Fechar",loading:"Carregando gr\xE1fico familiar\u2026",noRoot:"Selecione uma pessoa para exibir o gr\xE1fico familiar.",notFound:"A pessoa selecionada n\xE3o foi encontrada neste conjunto de dados.",empty:"Nenhum familiar para exibir.",loadError:"Falha ao carregar os dados familiares. Tente novamente.",chartLabel:"Gr\xE1fico de \xE1rvore geneal\xF3gica",parentNotice:"Apenas uma fam\xEDlia parental \xE9 exibida por pessoa. V\xEDnculos parentais c\xEDclicos s\xE3o omitidos.",partialNotice:"Exibindo uma vizinhan\xE7a limitada de uma fonte de dados remota.",unknownName:"N.N.",marriagePrefix:"c. ",exportTitle:"Gr\xE1fico familiar Donatso"},ru:{layoutSection:"\u041C\u0430\u043A\u0435\u0442 \u0434\u0435\u0440\u0435\u0432\u0430",cardsSection:"\u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0438 \u0441\u0432\u0435\u0434\u0435\u043D\u0438\u044F",orientation:"\u041E\u0440\u0438\u0435\u043D\u0442\u0430\u0446\u0438\u044F",vertical:"\u0412\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u044C\u043D\u043E",horizontal:"\u0413\u043E\u0440\u0438\u0437\u043E\u043D\u0442\u0430\u043B\u044C\u043D\u043E",cardStyle:"\u0421\u0442\u0438\u043B\u044C \u043A\u0430\u0440\u0442\u043E\u0447\u0435\u043A",styleSvg:"\u0412\u0435\u043A\u0442\u043E\u0440\u043D\u044B\u0435",styleCircleRect:"\u041A\u0430\u0440\u0442\u043E\u0447\u043A\u0430 + \u043F\u043E\u0440\u0442\u0440\u0435\u0442",styleCircle:"\u041F\u043E\u0440\u0442\u0440\u0435\u0442",styleRect:"\u041A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u044B\u0435",ancestryDepth:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F \u043F\u0440\u0435\u0434\u043A\u043E\u0432",progenyDepth:"\u041F\u043E\u043A\u043E\u043B\u0435\u043D\u0438\u044F \u043F\u043E\u0442\u043E\u043C\u043A\u043E\u0432",showSiblings:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0431\u0440\u0430\u0442\u044C\u0435\u0432 \u0438 \u0441\u0435\u0441\u0442\u0451\u0440 \u043A\u043E\u0440\u043D\u044F",duplicateToggle:"\u041F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0430\u0442\u0435\u043B\u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u044F\u044E\u0449\u0438\u0445\u0441\u044F \u0432\u0435\u0442\u0432\u0435\u0439",showDates:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0433\u043E\u0434\u044B \u0436\u0438\u0437\u043D\u0438",showAvatars:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043F\u043E\u0440\u0442\u0440\u0435\u0442\u044B",showMarriageYears:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0433\u043E\u0434\u044B \u0431\u0440\u0430\u043A\u043E\u0432",showMarriageYearsDesc:"\u0422\u043E\u043B\u044C\u043A\u043E \u0434\u043B\u044F \u0432\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u044C\u043D\u043E\u0433\u043E \u043C\u0430\u043A\u0435\u0442\u0430",showMiniTree:"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0437\u043D\u0430\u0447\u043A\u0438 \u043C\u0438\u043D\u0438-\u0434\u0435\u0440\u0435\u0432\u0430",zoomOut:"\u0423\u043C\u0435\u043D\u044C\u0448\u0438\u0442\u044C",fitBtn:"\u0412\u043F\u0438\u0441\u0430\u0442\u044C",zoomIn:"\u0423\u0432\u0435\u043B\u0438\u0447\u0438\u0442\u044C",centerBtn:"\u0426\u0435\u043D\u0442\u0440\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043D\u0430 \u043A\u043E\u0440\u043D\u0435",setRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0441\u0445\u0435\u043C\u0443 \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430",selectedPersonFallback:"\u0412\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0439 \u0447\u0435\u043B\u043E\u0432\u0435\u043A",dismissNotice:"\u0417\u0430\u043A\u0440\u044B\u0442\u044C",loading:"\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0441\u0435\u043C\u0435\u0439\u043D\u043E\u0439 \u0441\u0445\u0435\u043C\u044B\u2026",noRoot:"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u044C \u0441\u0435\u043C\u0435\u0439\u043D\u0443\u044E \u0441\u0445\u0435\u043C\u0443.",notFound:"\u0412\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0439 \u0447\u0435\u043B\u043E\u0432\u0435\u043A \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D \u0432 \u044D\u0442\u043E\u043C \u043D\u0430\u0431\u043E\u0440\u0435 \u0434\u0430\u043D\u043D\u044B\u0445.",empty:"\u041D\u0435\u0442 \u0447\u043B\u0435\u043D\u043E\u0432 \u0441\u0435\u043C\u044C\u0438 \u0434\u043B\u044F \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F.",loadError:"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0441\u0435\u043C\u0435\u0439\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437.",chartLabel:"\u0421\u0445\u0435\u043C\u0430 \u0433\u0435\u043D\u0435\u0430\u043B\u043E\u0433\u0438\u0447\u0435\u0441\u043A\u043E\u0433\u043E \u0434\u0435\u0440\u0435\u0432\u0430",parentNotice:"\u0414\u043B\u044F \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430 \u043F\u043E\u043A\u0430\u0437\u0430\u043D\u0430 \u0442\u043E\u043B\u044C\u043A\u043E \u043E\u0434\u043D\u0430 \u0440\u043E\u0434\u0438\u0442\u0435\u043B\u044C\u0441\u043A\u0430\u044F \u0441\u0435\u043C\u044C\u044F. \u0426\u0438\u043A\u043B\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0440\u043E\u0434\u0438\u0442\u0435\u043B\u044C\u0441\u043A\u0438\u0435 \u0441\u0432\u044F\u0437\u0438 \u043E\u043F\u0443\u0449\u0435\u043D\u044B.",partialNotice:"\u041E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0435\u0442\u0441\u044F \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u043D\u0430\u044F \u043E\u0431\u043B\u0430\u0441\u0442\u044C \u0438\u0437 \u0443\u0434\u0430\u043B\u0451\u043D\u043D\u043E\u0433\u043E \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A\u0430 \u0434\u0430\u043D\u043D\u044B\u0445.",unknownName:"\u041D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u043E",marriagePrefix:"\u0431\u0440. ",exportTitle:"\u0421\u0435\u043C\u0435\u0439\u043D\u0430\u044F \u0441\u0445\u0435\u043C\u0430 Donatso"},sv:{layoutSection:"Tr\xE4dlayout",cardsSection:"Kort och detaljer",orientation:"Riktning",vertical:"Vertikal",horizontal:"Horisontell",cardStyle:"Kortstil",styleSvg:"Vektor",styleCircleRect:"Kort + portr\xE4tt",styleCircle:"Portr\xE4tt",styleRect:"Kompakt",ancestryDepth:"Generationer av f\xF6rf\xE4der",progenyDepth:"Generationer av \xE4ttlingar",showSiblings:"Visa huvudpersonens syskon",duplicateToggle:"V\xE4xlare f\xF6r dubblettgrenar",showDates:"Visa f\xF6delse- och d\xF6ds\xE5r",showAvatars:"Visa portr\xE4tt",showMarriageYears:"Visa vigsel\xE5r",showMarriageYearsDesc:"Endast vertikal layout",showMiniTree:"Visa minitr\xE4dikoner",zoomOut:"Zooma ut",fitBtn:"Anpassa",zoomIn:"Zooma in",centerBtn:"Centrera p\xE5 huvudpersonen",setRoot:"Visa tr\xE4d f\xF6r denna person",selectedPersonFallback:"Vald person",dismissNotice:"St\xE4ng",loading:"L\xE4ser in stamtr\xE4d\u2026",noRoot:"V\xE4lj en person f\xF6r att visa stamtr\xE4det.",notFound:"Den valda personen hittades inte i den h\xE4r datam\xE4ngden.",empty:"Inga familjemedlemmar att visa.",loadError:"Det gick inte att l\xE4sa in familjedata. F\xF6rs\xF6k igen.",chartLabel:"Stamtr\xE4dsdiagram",parentNotice:"Endast en f\xF6r\xE4ldrafamilj visas per person. Cykliska f\xF6r\xE4ldrakopplingar utel\xE4mnas.",partialNotice:"Visar en begr\xE4nsad omgivning fr\xE5n en fj\xE4rrdatak\xE4lla.",unknownName:"N.N.",marriagePrefix:"g. ",exportTitle:"Donatso stamtr\xE4d"},uk:{layoutSection:"\u0420\u043E\u0437\u0442\u0430\u0448\u0443\u0432\u0430\u043D\u043D\u044F \u0434\u0435\u0440\u0435\u0432\u0430",cardsSection:"\u041A\u0430\u0440\u0442\u043A\u0438 \u0442\u0430 \u0434\u0435\u0442\u0430\u043B\u0456",orientation:"\u041E\u0440\u0456\u0454\u043D\u0442\u0430\u0446\u0456\u044F",vertical:"\u0412\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u044C\u043D\u043E",horizontal:"\u0413\u043E\u0440\u0438\u0437\u043E\u043D\u0442\u0430\u043B\u044C\u043D\u043E",cardStyle:"\u0421\u0442\u0438\u043B\u044C \u043A\u0430\u0440\u0442\u043E\u043A",styleSvg:"\u0412\u0435\u043A\u0442\u043E\u0440\u043D\u0456",styleCircleRect:"\u041A\u0430\u0440\u0442\u043A\u0430 + \u043F\u043E\u0440\u0442\u0440\u0435\u0442",styleCircle:"\u041F\u043E\u0440\u0442\u0440\u0435\u0442",styleRect:"\u041A\u043E\u043C\u043F\u0430\u043A\u0442\u043D\u0456",ancestryDepth:"\u041F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F \u043F\u0440\u0435\u0434\u043A\u0456\u0432",progenyDepth:"\u041F\u043E\u043A\u043E\u043B\u0456\u043D\u043D\u044F \u043D\u0430\u0449\u0430\u0434\u043A\u0456\u0432",showSiblings:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u0431\u0440\u0430\u0442\u0456\u0432 \u0456 \u0441\u0435\u0441\u0442\u0435\u0440 \u043A\u043E\u0440\u0435\u043D\u044F",duplicateToggle:"\u041F\u0435\u0440\u0435\u043C\u0438\u043A\u0430\u0447\u0456 \u043F\u043E\u0432\u0442\u043E\u0440\u044E\u0432\u0430\u043D\u0438\u0445 \u0433\u0456\u043B\u043E\u043A",showDates:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u0440\u043E\u043A\u0438 \u0436\u0438\u0442\u0442\u044F",showAvatars:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u043F\u043E\u0440\u0442\u0440\u0435\u0442\u0438",showMarriageYears:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u0440\u043E\u043A\u0438 \u0448\u043B\u044E\u0431\u0456\u0432",showMarriageYearsDesc:"\u041B\u0438\u0448\u0435 \u0434\u043B\u044F \u0432\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u044C\u043D\u043E\u0433\u043E \u0440\u043E\u0437\u0442\u0430\u0448\u0443\u0432\u0430\u043D\u043D\u044F",showMiniTree:"\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u0437\u043D\u0430\u0447\u043A\u0438 \u043C\u0456\u043D\u0456\u0434\u0435\u0440\u0435\u0432\u0430",zoomOut:"\u0417\u043C\u0435\u043D\u0448\u0438\u0442\u0438",fitBtn:"\u0412\u043C\u0456\u0441\u0442\u0438\u0442\u0438",zoomIn:"\u0417\u0431\u0456\u043B\u044C\u0448\u0438\u0442\u0438",centerBtn:"\u0426\u0435\u043D\u0442\u0440\u0443\u0432\u0430\u0442\u0438 \u043D\u0430 \u043A\u043E\u0440\u0435\u043D\u0456",setRoot:"\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0441\u0445\u0435\u043C\u0443 \u0434\u043B\u044F \u0446\u0456\u0454\u0457 \u043E\u0441\u043E\u0431\u0438",selectedPersonFallback:"\u0412\u0438\u0431\u0440\u0430\u043D\u0430 \u043E\u0441\u043E\u0431\u0430",dismissNotice:"\u0417\u0430\u043A\u0440\u0438\u0442\u0438",loading:"\u0417\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F \u0440\u043E\u0434\u0438\u043D\u043D\u043E\u0457 \u0441\u0445\u0435\u043C\u0438\u2026",noRoot:"\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C \u043E\u0441\u043E\u0431\u0443, \u0449\u043E\u0431 \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0437\u0438\u0442\u0438 \u0440\u043E\u0434\u0438\u043D\u043D\u0443 \u0441\u0445\u0435\u043C\u0443.",notFound:"\u0412\u0438\u0431\u0440\u0430\u043D\u0443 \u043E\u0441\u043E\u0431\u0443 \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E \u0432 \u0446\u044C\u043E\u043C\u0443 \u043D\u0430\u0431\u043E\u0440\u0456 \u0434\u0430\u043D\u0438\u0445.",empty:"\u041D\u0435\u043C\u0430\u0454 \u0447\u043B\u0435\u043D\u0456\u0432 \u0440\u043E\u0434\u0438\u043D\u0438 \u0434\u043B\u044F \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u043D\u044F.",loadError:"\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0440\u043E\u0434\u0438\u043D\u043D\u0456 \u0434\u0430\u043D\u0456. \u0421\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0449\u0435 \u0440\u0430\u0437.",chartLabel:"\u0421\u0445\u0435\u043C\u0430 \u0440\u043E\u0434\u0438\u043D\u043D\u043E\u0433\u043E \u0434\u0435\u0440\u0435\u0432\u0430",parentNotice:"\u0414\u043B\u044F \u043A\u043E\u0436\u043D\u043E\u0457 \u043E\u0441\u043E\u0431\u0438 \u043F\u043E\u043A\u0430\u0437\u0430\u043D\u043E \u043B\u0438\u0448\u0435 \u043E\u0434\u043D\u0443 \u0431\u0430\u0442\u044C\u043A\u0456\u0432\u0441\u044C\u043A\u0443 \u0440\u043E\u0434\u0438\u043D\u0443. \u0426\u0438\u043A\u043B\u0456\u0447\u043D\u0456 \u0431\u0430\u0442\u044C\u043A\u0456\u0432\u0441\u044C\u043A\u0456 \u0437\u0432\u2019\u044F\u0437\u043A\u0438 \u043F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043E.",partialNotice:"\u0412\u0456\u0434\u043E\u0431\u0440\u0430\u0436\u0430\u0454\u0442\u044C\u0441\u044F \u043E\u0431\u043C\u0435\u0436\u0435\u043D\u0435 \u043E\u0442\u043E\u0447\u0435\u043D\u043D\u044F \u0437 \u0432\u0456\u0434\u0434\u0430\u043B\u0435\u043D\u043E\u0433\u043E \u0434\u0436\u0435\u0440\u0435\u043B\u0430 \u0434\u0430\u043D\u0438\u0445.",unknownName:"\u041D.\u041D.",marriagePrefix:"\u0448\u043B. ",exportTitle:"\u0420\u043E\u0434\u0438\u043D\u043D\u0430 \u0441\u0445\u0435\u043C\u0430 Donatso"}},yg=Object.keys(Fr);function Br(e){let t=e?.trim().split(/[-_.@]/)[0]?.toLowerCase();return t&&Object.prototype.hasOwnProperty.call(Fr,t)?t:"en"}function te(e){return Fr[Br(e)]}function Et(e,t){return e<t?`${e}|${t}`:`${t}|${e}`}function wn(e,t="en"){let n=e.name.full?.trim();if(n)return n;let r=e.name.given?.trim()??"",i=e.name.surname?.trim()??"",o=[r,i].filter(Boolean).join(" ").trim();return o||te(t).unknownName}function kh(e,t,n){let r=new Set,i=[t];for(;i.length>0;){let o=i.pop();if(o===e)return!0;if(r.has(o))continue;r.add(o);let a=n.get(o);if(a)for(let s of a)r.has(s)||i.push(s)}return!1}function xn(e,t={}){let n=t.locale??"en",r=te(n),i=t.showDates??!0,o=t.showAvatars??!0,a=t.avatarsByPersonId,s=si(e),c=new Map,u=new Map,d=new Map,h=new Map,f=new Map,l=new Map,p=new Map,g=!1,m=new Map,_=($,A)=>{let R=$.get(A);return R||(R=new Set,$.set(A,R)),R},v=0;for(let $ of e.individuals){if(!c.has($.id)){let R=`p${v++}`;c.set($.id,R),u.set(R,$.id)}let A=c.get($.id);_(d,A),_(h,A),_(f,A)}for(let $ of e.families){let A=$.husb&&s.peopleById.has($.husb)?c.get($.husb):void 0,R=$.wife&&s.peopleById.has($.wife)?c.get($.wife):void 0;if(A&&R&&A!==R&&(_(h,A).add(R),_(h,R).add(A),$.marriage?.date)){let w=Dt($.marriage.date,{locale:n});w&&_(l,Et(A,R)).add(w)}let k=[A,R].filter(w=>!!w);if(k.length)for(let w of $.children){if(!c.has(w))continue;let M=p.get(w)??new Map;M.set($.id,k),p.set(w,M)}}let y=new Intl.Collator(n,{numeric:!0});for(let[$,A]of l)m.set($,r.marriagePrefix+[...A].sort(y.compare).join(", "));let x=new Map;for(let[$,A]of p){let R=s.peopleById.get($).famc.find(k=>A.has(k));x.set($,R??[...A.keys()].sort()[0]),A.size>1&&(g=!0)}for(let[$,A]of[...x].sort((R,k)=>R[1]<k[1]?-1:R[1]>k[1]?1:0)){let R=c.get($);for(let k of p.get($).get(A)){if(kh(R,k,d)){g=!0;continue}_(d,R).add(k),_(f,k).add(R)}}return{data:e.individuals.map($=>{let A=c.get($.id),R=wn($,n),k=i?ai($.birth,$.death,{locale:n}):"",w=o?a?.get($.id):void 0,M=w&&w.startsWith("blob:")?w:void 0,z=$.sex==="M"||$.sex==="F"?$.sex:"U";return{id:A,data:{gender:z,fullName:R,lifespan:k,birthPlace:$.birth?.place?.trim()??"",occupation:$.occupations?.[0]?.trim()??"",...M?{avatar:M}:{}},rels:{parents:[...d.get(A)??[]],spouses:[...h.get(A)??[]],children:[...f.get(A)??[]]}}}),omittedParentLinks:g,marriageLabels:m,personToInternalId:c,internalToPersonId:u}}var kn={orientation:"vertical",cardStyle:"svg",ancestryDepth:4,progenyDepth:3,showSiblings:!0,duplicateToggle:!0,showDates:!0,showAvatars:!0,showMarriageYears:!0,showMiniTree:!0};function Hr(e){let t=te(e);return{sections:[{id:"layout",title:t.layoutSection,fields:[{key:"orientation",type:"select",label:t.orientation,options:[{value:"vertical",label:t.vertical},{value:"horizontal",label:t.horizontal}],default:"vertical"},{key:"cardStyle",type:"select",label:t.cardStyle,options:[{value:"svg",label:t.styleSvg},{value:"imageCircleRect",label:t.styleCircleRect},{value:"imageCircle",label:t.styleCircle},{value:"rect",label:t.styleRect}],default:"svg"},{key:"ancestryDepth",type:"number",label:t.ancestryDepth,min:1,max:8,step:1,default:4},{key:"progenyDepth",type:"number",label:t.progenyDepth,min:1,max:8,step:1,default:3},{key:"showSiblings",type:"boolean",label:t.showSiblings,default:!0},{key:"duplicateToggle",type:"boolean",label:t.duplicateToggle,default:!0}]},{id:"cards",title:t.cardsSection,fields:[{key:"showDates",type:"boolean",label:t.showDates,default:!0},{key:"showAvatars",type:"boolean",label:t.showAvatars,default:!0},{key:"showMarriageYears",type:"boolean",label:t.showMarriageYears,description:t.showMarriageYearsDesc,default:!0},{key:"showMiniTree",type:"boolean",label:t.showMiniTree,default:!0}]}]}}function ot(e){return e.orientation==="horizontal"?"horizontal":"vertical"}function Cn(e){let t=String(e.cardStyle??"svg");return t==="imageCircleRect"||t==="imageCircle"||t==="rect"?t:"svg"}function ve(e,t,n){let r=Number(e[t]??n);return Number.isFinite(r)?Math.max(1,Math.min(8,Math.round(r))):n}var Mt=450;function Sn(e,t){let{style:n,settings:r,marriageLabels:i,interactive:o,onCardClick:a,isCardSelected:s}=t,c=ot(r);c==="horizontal"?(e.setOrientationHorizontal(),e.setCardXSpacing(n==="svg"?320:280),e.setCardYSpacing(n==="svg"?130:160)):(e.setOrientationVertical(),e.setCardXSpacing(n==="svg"?340:300),e.setCardYSpacing(n==="svg"?155:180)),e.setAncestryDepth(ve(r,"ancestryDepth",4)),e.setProgenyDepth(ve(r,"progenyDepth",3)),e.setShowSiblingsOfMain(!!r.showSiblings),e.setDuplicateBranchToggle(!!r.duplicateToggle),e.setSingleParentEmptyCard(!1),e.setTransitionTime(o?Mt:0),typeof e.setBeforeUpdate=="function"&&e.setBeforeUpdate(()=>{let _=e.store?.getTree?.();if(_?.data)for(let v of _.data){let y=v;Number.isFinite(y.x)||(y.x=0),Number.isFinite(y.y)||(y.y=0),Number.isFinite(y.psx)||(y.psx=y.x),Number.isFinite(y.psy)||(y.psy=y.y)}}),r.showMarriageYears&&c==="vertical"?e.setLinkSpouseText((_,v)=>i.get(Et(_.data.id,v.data.id))??""):e.setLinkSpouseText(null);let u=!!r.showDates,d=!!r.showMiniTree,h=264,f=76,l=76,p=h-l-12,g=_=>{let v=_.querySelectorAll(".card-text text tspan");for(let y of v){if(typeof y.getComputedTextLength!="function")continue;let x=y.textContent??"";if(!x)continue;let B=0;try{B=y.getComputedTextLength()}catch{continue}if(B<=p||B===0)continue;let $=1,A=x.length;for(;$<A;){let R=Math.ceil(($+A)/2);y.textContent=`${x.slice(0,R).trimEnd()}\u2026`,y.getComputedTextLength()<=p?$=R:A=R-1}y.textContent=`${x.slice(0,$).trimEnd()}\u2026`}},m=(_,v)=>{let y=_.querySelector(".card");if(!y)return;let x=v.data.data,B=x.fullName||v.data.id,$=x.lifespan?`${B} (${x.lifespan})`:B,A=!!s?.(v.data.id);y.setAttribute("data-id",v.data.id),y.setAttribute("tabindex","0"),y.setAttribute("role","button"),y.setAttribute("aria-label",$),y.setAttribute("aria-pressed",A?"true":"false"),y.classList.toggle("oaks-selected",A),n==="svg"&&g(y)};if(n==="svg"){let _=e.setCardSvg();_.setCardDim({w:h,h:f,text_x:l,text_y:19,img_w:60,img_h:60,img_x:8,img_y:8}),_.setMiniTree(d);let v=[y=>Nt(y.data.fullName||y.id)];u&&v.push(y=>Nt(y.data.lifespan||"")),v.push(y=>Nt(y.data.birthPlace||y.data.occupation||"")),_.setCardDisplay(v),o&&(a&&_.setOnCardClick(a),_.setOnCardUpdate(function(y){m(this,y)}))}else{let _=e.setCardHtml();_.setStyle(n),_.setMiniTree(d),_.setCardImageField("avatar");let v=[y=>ct(y.data.fullName||y.id)];u&&v.push(y=>ct(y.data.lifespan||"")),_.setCardDisplay(v),o&&(a&&_.setOnCardClick(a),_.setOnHoverPathToMain(),_.setOnCardUpdate(function(y){m(this,y)}))}}function Ch(e,t){let n=e==="dark",i=Ot(t,n?"#0f172a":"#f8fafc"),o=t!==void 0?mi(i,n):n;return`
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
  `}async function Sh(e){let t=()=>new Promise(n=>{requestAnimationFrame(()=>n())});for(let n=0;n<20;n++){await t();let r=e.querySelectorAll("g.card_cont");if(r.length===0)continue;let i=!0;for(let o of r){let a=o.getAttribute("transform")??"";if(o.style.opacity!=="1"||a.includes("undefined")){i=!1;break}}if(i){await t();return}}}async function Eh(e,t,n){if(!e.currentRootId||!e.loadedData.individuals.some(a=>a.id===e.currentRootId))throw new Error("Nothing to export");let r=n??e.currentTheme,i=null,o=null;e.mountedCardStyle==="svg"&&(i=e.chartContainer.querySelector("svg.main_svg"));try{if(!i){o=document.createElement("div"),o.className="fc-root fc-chart f3",o.dataset.theme=r,o.style.position="fixed",o.style.left="-99999px",o.style.top="0",o.style.width="1200px",o.style.height="800px",document.body.appendChild(o);let y=xn(e.loadedData,{locale:e.currentLocale,showDates:!!e.currentSettings.showDates,showAvatars:!!e.currentSettings.showAvatars,avatarsByPersonId:e.avatarsByPersonId}),x=bn(o,y.data);Sn(x,{style:"svg",settings:e.currentSettings,marriageLabels:y.marriageLabels,interactive:!1});let B=y.personToInternalId.get(e.currentRootId);if(!B)throw new Error("Nothing to export");x.updateMainId(B),x.updateTree({initial:!0,tree_position:"fit",transition_time:0}),i=o.querySelector("svg.main_svg"),i&&await Sh(i)}if(!i)throw new Error("SVG canvas is not available");let a=i.querySelector("g.view"),s=a?a.getBBox():{x:0,y:0,width:900,height:600},c=s.width>0&&s.height>0?s:{x:0,y:0,width:900,height:600},u=40,d=Math.floor(c.x-u),h=Math.floor(c.y-u),f=Math.max(200,Math.ceil(c.width+u*2)),l=Math.max(150,Math.ceil(c.height+u*2)),p=i.cloneNode(!0);p.removeAttribute("style"),p.querySelectorAll(".card_family_tree, .mini-tree, .f3-toggle-div").forEach(y=>{y.remove()}),p.querySelectorAll("[tabindex], [role], [aria-label], [aria-pressed], .oaks-selected").forEach(y=>{y.removeAttribute("tabindex"),y.removeAttribute("role"),y.removeAttribute("aria-label"),y.removeAttribute("aria-pressed"),y.classList.remove("oaks-selected")});let g=p.querySelector("g.view");g&&(g.removeAttribute("style"),g.removeAttribute("transform"),g.querySelectorAll("g.card_cont, path.link, g.link-text").forEach(y=>{y.style.opacity="1"})),p.setAttribute("viewBox",`${d} ${h} ${f} ${l}`),p.setAttribute("width",String(f)),p.setAttribute("height",String(l));let _=Ot(t,r==="dark"?"#0f172a":"#f8fafc"),v=document.createElementNS("http://www.w3.org/2000/svg","rect");return v.setAttribute("x",String(d)),v.setAttribute("y",String(h)),v.setAttribute("width",String(f)),v.setAttribute("height",String(l)),v.setAttribute("fill",_),p.insertBefore(v,p.firstChild),{svg:p,cleanup:()=>{o?.remove()}}}catch(a){throw o?.remove(),a}}async function qa(e,t,n){if(t!=="svg"&&t!=="png"&&t!=="print-html")throw new Error(`Unsupported export format: ${t}`);if(n?.scale!==void 0&&(typeof n.scale!="number"||!Number.isFinite(n.scale)||n.scale<=0))throw new Error(`Invalid export scale: ${String(n.scale)}`);let r=t==="print-html"?"light":e.currentTheme,i=t==="print-html"?"#ffffff":r==="dark"?"#0f172a":"#f8fafc",o=Ot(n?.backgroundColor,i),{svg:a,cleanup:s}=await Eh(e,o,r),c=Ch(r,o),u=(e.currentRootId||"donatso").replace(/[^a-zA-Z0-9_-]+/g,"_");try{if(t==="svg")return{mimeType:"image/svg+xml",data:await Rt(a,{inlineBlobImages:!0,css:c}),filename:`${u}-donatso-family-chart.svg`};if(t==="png")return{mimeType:"image/png",data:await ci(a,{scale:n?.scale??2,backgroundColor:o,inlineBlobImages:!0,css:c}),filename:`${u}-donatso-family-chart.png`};if(t==="print-html"){let d=await Rt(a,{inlineBlobImages:!0,css:c}),h=ct(n?.title??te(e.currentLocale).exportTitle);return{mimeType:"text/html",data:`<!doctype html>
<html lang="${Br(e.currentLocale)}">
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
</html>`,filename:`${u}-donatso-family-chart.html`}}throw new Error(`Unsupported export format: ${t}`)}finally{s()}}var Ua=`:root {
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
`;function Ah(e,t){return n=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n]}function Th(e){let t=e;if(t.__zoomObj)return t;let n=e.parentNode;return n?.__zoomObj?n:null}function ja(e){let t=Th(e.svg),n=t?.__zoomObj;if(!t||!n)return;n.interpolate(Ah);let r=n.filter();n.filter(function(i){return i.type==="dblclick"&&i.target?.closest(".card")?!1:r.call(this,i)})}function Ih(e){try{let t=St.getCurrentZoom(e);if(t&&Number.isFinite(t.k)&&t.k>0)return t.k}catch{}return 1}function $h(e,t){return{...e,y:e.y*t}}function At(e,t){let n=e.store.getTreeMainDatum();if(!n)return;let r=Ih(e.svg);St.cardToMiddle({datum:$h(n,r),svg:e.svg,svg_dim:e.svg.getBoundingClientRect(),scale:r,transition_time:t})}function Vr(e,t,n){t==="main_to_middle"?(e.updateTree({tree_position:"inherit"}),At(e,n)):e.updateTree({tree_position:"fit"})}function Dh(e){let t=document.createElement("div");t.className="fc-root";let n=document.createElement("div");n.className="fc-chart f3",n.setAttribute("role","region");let r=In(),i=In(),o="en",a="light",s=Lt(kn),c=null,u=null,d=null,h={individuals:[],families:[]},f=!1,l=!1,p=!1,g=!1,m=!1,_=!1,v=null,y=null,x=null,B=new Map,$=new Map,A=null,R=new Map,k=new Map,w=null,M=null,z=null,V=null,b=!1,I=!1,C=null,E=!1,T=null,N=null;function P(){return!!v&&!!c&&x===c&&!m&&!_}function O(S){return S?B.get(S)??null:null}function L(S){return S?$.get(S)??null:null}function q(S){let H=n.querySelector("svg.main_svg");H&&(g=!0,St.manualZoom({amount:S,svg:H,transition_time:180}))}let j=te(o);n.setAttribute("aria-label",j.chartLabel);let K=ui({labels:{zoomOut:j.zoomOut,zoomFit:j.fitBtn,zoomIn:j.zoomIn,center:j.centerBtn},onZoomOut:()=>q(.8),onFit:()=>{g=!1,v?.updateTree({tree_position:"fit"})},onZoomIn:()=>q(1.25),onCenter:()=>{v&&At(v,Mt)}}),X=fi(),W=di(),ie=hi();t.append(n,K.element,X.element,W.element,ie.element);function Me(){let S=te(o);n.setAttribute("aria-label",S.chartLabel),K.setLabels({zoomOut:S.zoomOut,zoomFit:S.fitBtn,zoomIn:S.zoomIn,center:S.centerBtn}),zt(a),Ae(),Te()}function Ae(){let S=te(o);if(!P()||!f&&!l){W.hide();return}W.show([f&&S.partialNotice,l&&S.parentNotice].filter(Boolean).join(" "),S.dismissNotice)}function Te(){let S=te(o);if(!P()||!u||u===c){i.cancel(),X.update(null);return}let H=u,F=h.individuals.find(re=>re.id===H)??k.get(H),J=F?wn(F,o):S.selectedPersonFallback;if(X.update({label:J,actionLabel:S.setRoot,onAction:()=>be(H)}),!F&&w){let re=w;i.run(async ee=>{let ae=await re.getPeople({ids:[H],depth:0},{signal:ee.signal});if(!ee.isCurrent()||u!==H)return;let Y=ae.data.individuals.find(Z=>Z.id===H);Y&&(k.set(H,Y),X.update({label:wn(Y,o),actionLabel:te(o).setRoot,onAction:()=>be(H)}))}).catch(ee=>{Pe(ee)})}}function U(S){S?(x=null,i.cancel(),ie.show(S),n.style.visibility="hidden",K.element.hidden=!0,X.update(null)):(ie.hide(),n.style.visibility="visible",K.element.hidden=!1)}function G(S){return u!==null&&L(S)===u}function Q(){n.querySelectorAll(".card[data-id]").forEach(S=>{let H=G(S.getAttribute("data-id"));S.classList.toggle("oaks-selected",H),S.setAttribute("aria-pressed",H?"true":"false")})}function oe(S){!S||!w||(u=S,w.selectPerson(S),Q(),Te())}function be(S){if(!w||S===c)return;u=S,g=!1,w.selectPerson(S),w.setRootPerson(S);let H=O(S);P()&&w.init.sourceInfo.isEager&&v&&H&&h.individuals.some(F=>F.id===S)&&(c=S,x=S,v.updateMainId(H),Vr(v,"main_to_middle",Mt)),Q(),Te()}function En(S,H){if(S.defaultPrevented||I)return;let F=L(H.data.id);F&&oe(F)}async function qr(S,H,F){if(!s.showAvatars)return!1;A||(A=li(H,{maxWidth:160,maxHeight:160}));let J=new Set,re=v?.store?.getTree?.()?.data;if(re)for(let Z of re){let le=L(Z.data?.id);le&&J.add(le)}let ee=Z=>Z===c?0:J.has(Z)?1:2,ae=S.individuals.filter(Z=>Z.primaryMediaId&&!R.has(Z.id)).sort((Z,le)=>ee(Z.id)-ee(le.id)).slice(0,60);if(ae.length===0)return!1;let Y=!1;return await Promise.all(ae.map(async Z=>{if(F.aborted||!Z.primaryMediaId||!A)return;let le=await A.get(Z.primaryMediaId,{signal:F});le&&!F.aborted&&(R.set(Z.id,le),Y=!0)})),Y}function Ur(S,H,F){if(H==="inherit"){S.updateTree({tree_position:"inherit",...F!==void 0?{transition_time:F}:{}});return}if(F!==void 0){H==="main_to_middle"?(S.updateTree({tree_position:"inherit",transition_time:F}),At(S,F)):S.updateTree({tree_position:"fit",transition_time:F});return}Vr(S,H,Mt)}function je(S,H="fit",F={}){let J=te(o);if(!c){U(J.noRoot),Ae();return}if(h.individuals.length===0){U(J.empty),Ae();return}if(!h.individuals.some(Ie=>Ie.id===c)){U(J.notFound),Ae();return}let ee=c;U(null);let ae=Cn(s),Y=O(ee);if(S==="focus"&&v&&y===ae&&Y){x!==ee&&(x=ee,v.updateMainId(Y),Ur(v,H,F.transitionTime)),Ae(),Q(),Te();return}let Z=xn(h,{locale:o,showDates:!!s.showDates,showAvatars:!!s.showAvatars,avatarsByPersonId:R});B=Z.personToInternalId,$=Z.internalToPersonId,l=Z.omittedParentLinks;let le=B.get(ee),at=Ie=>Sn(Ie,{style:ae,settings:s,marriageLabels:Z.marriageLabels,interactive:!0,onCardClick:En,isCardSelected:G});S==="recreate"||!v||y!==ae?(n.replaceChildren(),v=bn(n,Z.data),ja(v),y=ae,at(v),v.updateMainId(le),v.updateTree({initial:!0,transition_time:0,tree_position:"fit"}),H==="main_to_middle"&&At(v,0)):(S==="configure"?at(v):s.showMarriageYears&&ot(s)==="vertical"?v.setLinkSpouseText((Ie,st)=>Z.marriageLabels.get(Et(Ie.data.id,st.data.id))??""):v.setLinkSpouseText(null),v.updateData(Z.data),v.updateMainId(le),Ur(v,H,F.transitionTime)),x=ee,Ae(),Q(),Te()}async function Ka(S,H={}){await r.run(async F=>{let J=te(o);if(m=!!c,_=!1,W.hide(),!c){U(J.noRoot);return}let re=S.init.sourceInfo.isEager,ee=H.mode??"data";d||U(J.loading);try{if(re){if(!d){let Y=await S.getAll({signal:F.signal});if(!F.isCurrent())return;d=Y.data,f=$n(Y,S.init.sourceInfo)}h=d}else{let Y=ve(s,"ancestryDepth",4),Z=ve(s,"progenyDepth",3),[le,at,Ie]=await Promise.all([S.getAncestors({personId:c,generations:Y},{signal:F.signal}),S.getDescendants({personId:c,generations:Z},{signal:F.signal}),S.getPeople({ids:[c],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:F.signal})]);if(!F.isCurrent())return;let st=Tn(le.data,at.data);st=Tn(st,Ie.data),h=st,f=[le,at,Ie].some(Za=>$n(Za,S.init.sourceInfo)),ee==="focus"&&(ee="data")}m=!1,_=!1}catch(Y){if(!F.isCurrent())return;m=!1,_=!0,Pe(Y)||console.warn("donatso-family-chart-oaks: failed to load genealogy data",Y),U(te(o).loadError),W.hide();return}let ae=H.position??"fit";je(p?"recreate":ee,ae),p=!1,P()&&qr(h,S,F.signal).then(Y=>{Y&&F.isCurrent()&&je("data",g?"inherit":ae,{transitionTime:0})}).catch(Y=>{Pe(Y)||console.warn("donatso-family-chart-oaks: avatar hydration failed",Y)})})}let Tt=0;function Mn(S,H){let F=++Tt;t.setAttribute("aria-busy","true"),Ka(S,H).catch(()=>{F===Tt&&(_=!0,U(te(o).loadError))}).finally(()=>{F===Tt&&(m=!1,t.setAttribute("aria-busy","false"))})}function jr(){g=!0}function Kr(S){C!==null&&(clearTimeout(C),C=null),I=!1,b=!1,V={x:S.clientX,y:S.clientY},S.target?.closest(".card")||(g=!0)}function Yr(S){if(!V)return;let H=S.clientX-V.x,F=S.clientY-V.y;H*H+F*F>16&&(g=!0,b=!0,V=null)}function It(){V=null,b&&(b=!1,I=!0,C!==null&&clearTimeout(C),C=setTimeout(()=>{C=null,I=!1},0))}function Gr(S){if(I){I=!1,C!==null&&(clearTimeout(C),C=null),S.preventDefault(),S.stopPropagation();return}let F=S.target?.closest(".card_family_tree, .mini-tree");if(!F)return;let J=F.closest(".card[data-id]"),re=L(J?.getAttribute("data-id"));re&&(S.preventDefault(),S.stopPropagation(),be(re))}function Zr(S){let H=S.target;if(H?.closest(".f3-toggle-div"))return;let F=H?.closest(".card[data-id]"),J=L(F?.getAttribute("data-id"));J&&(S.preventDefault(),S.stopPropagation(),window.getSelection()?.removeAllRanges(),be(J))}function Xr(S){let H=S.target?.closest(".card[data-id]"),F=L(H?.getAttribute("data-id"));F&&(S.key==="Enter"?(S.preventDefault(),be(F)):(S.key===" "||S.key==="Spacebar")&&(S.preventDefault(),oe(F)))}function Ya(){E||(n.addEventListener("wheel",jr,{passive:!0}),n.addEventListener("pointerdown",Kr),n.addEventListener("pointermove",Yr),n.addEventListener("pointerup",It),n.addEventListener("pointercancel",It),n.addEventListener("click",Gr,!0),n.addEventListener("dblclick",Zr,!0),n.addEventListener("keydown",Xr),E=!0)}function Ga(){E&&(n.removeEventListener("wheel",jr),n.removeEventListener("pointerdown",Kr),n.removeEventListener("pointermove",Yr),n.removeEventListener("pointerup",It),n.removeEventListener("pointercancel",It),n.removeEventListener("click",Gr,!0),n.removeEventListener("dblclick",Zr,!0),n.removeEventListener("keydown",Xr),E=!1,V=null,b=!1,I=!1,C!==null&&(clearTimeout(C),C=null))}return{async onInit(S,H){zt(S.theme),T=Pt(Va,"oaks-family-chart-upstream-css"),N=Pt(Ua,"oaks-family-chart-plugin-css");let F=e??document.getElementById("app");return F&&t.parentElement!==F&&F.replaceChildren(t),w=H,o=S.locale,a=S.theme,c=S.rootPersonId,u=S.selectedPersonId,s=Lt(kn,S.settings),d=null,h={individuals:[],families:[]},f=!1,p=!1,l=!1,m=!1,_=!1,x=null,B.clear(),$.clear(),W.resetDismissed(),g=!1,i.cancel(),k.clear(),A?.clear(),A=null,R.clear(),Ya(),z!==null&&(cancelAnimationFrame(z),z=null),M?.disconnect(),typeof ResizeObserver<"u"&&(M=new ResizeObserver(()=>{let J=n.getBoundingClientRect();J.width<=0||J.height<=0||g||!P()||(z!==null&&cancelAnimationFrame(z),z=requestAnimationFrame(()=>{z=null;let re=n.getBoundingClientRect();re.width<=0||re.height<=0||!g&&v&&P()&&v.updateTree({tree_position:"fit",transition_time:0})}))}),M.observe(n)),Me(),Mn(H,{mode:"recreate",position:"fit"}),{settingsSchema:Hr(o),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(S,H){c=S,g=!1,Mn(H,{mode:"focus",position:"main_to_middle"})},onSelectedPersonChange(S){u=S,Q(),Te()},async onSettingsChange(S,H){let F=s;s=Lt(kn,S);let J=ve(s,"ancestryDepth",4)!==ve(F,"ancestryDepth",4)||ve(s,"progenyDepth",3)!==ve(F,"progenyDepth",3);if(c&&!H.init.sourceInfo.isEager&&J){g=!1,Mn(H,{mode:"recreate",position:"fit"});return}if(!P()){p=!0;return}let re=J||Cn(s)!==Cn(F)||ot(s)!==ot(F)||!!s.showSiblings!=!!F.showSiblings,ee=!!s.duplicateToggle!=!!F.duplicateToggle||!!s.showMiniTree!=!!F.showMiniTree||!!s.showDates!=!!F.showDates;if(re?(g=!1,je("recreate","fit")):je(ee?"configure":"data",g?"inherit":"fit",{transitionTime:0}),s.showAvatars&&!F.showAvatars&&w){let ae=r.begin();qr(h,w,ae.signal).then(Y=>{Y&&ae.isCurrent()&&je("data",g?"inherit":"fit",{transitionTime:0})}).catch(Y=>{Pe(Y)||console.warn("donatso-family-chart-oaks: avatar hydration failed",Y)})}},async onLocaleChange(S,H){if(o=S,Me(),H.setSettingsSchema(Hr(S)),_){U(te(o).loadError),W.hide();return}if(m){U(te(o).loading);return}je("data","inherit",{transitionTime:0})},onThemeChange(S){a=S,zt(S)},async onExport(S,H){if(!P())throw new Error("Nothing to export");return qa({chartContainer:n,mountedCardStyle:y,currentRootId:c,loadedData:h,currentLocale:o,currentTheme:a,currentSettings:s,avatarsByPersonId:R},S,H)},onDestroy(){++Tt,r.cancel(),i.cancel(),z!==null&&(cancelAnimationFrame(z),z=null),M?.disconnect(),M=null,Ga(),A?.clear(),A=null,R.clear(),k.clear(),n.replaceChildren(),t.remove(),T?.remove(),T=null,N?.remove(),N=null,d=null,h={individuals:[],families:[]},m=!1,_=!1,v=null,y=null,x=null,B.clear(),$.clear(),w=null}}}typeof document<"u"&&document.getElementById("app")&&pi(()=>Dh());})();
/*!
 * donatso-family-chart-oaks — OAKS v1 visualization plugin (Apache-2.0)
 * Copyright 2026 Przemek Więch
 *
 * Bundles family-chart (https://github.com/donatso/family-chart)
 * ISC License — Copyright (c) 2021-2026 Donat Soric (donatso)
 * Bundles D3.js (https://d3js.org) — ISC License, Copyright Mike Bostock
 */
