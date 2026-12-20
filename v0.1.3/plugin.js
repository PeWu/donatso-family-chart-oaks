"use strict";(()=>{var _e=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},Tt=new Map;function zi(e){return Tt.get(e)}function Fi(e,t){let n=null,i=!1,r=0,o=null,a=new Map,s=new Set,c=null,u=(m,_)=>{!n||i||(_&&_.length>0?n.postMessage(m,_):n.postMessage(m))},h=m=>u(m),d=(m,_,v)=>{if(i||!n)return Promise.reject(new _e({code:"CANCELLED",message:"Plugin session is not active"}));if(v?.aborted)return Promise.reject(new _e({code:"CANCELLED",message:"Request aborted"}));let y=`p_${++r}`;return new Promise((b,R)=>{let N;if(v){let I=()=>{a.get(y)&&(a.delete(y),h({kind:"notification",method:"cancelRequest",params:{requestId:y}}),R(new _e({code:"CANCELLED",message:"Request cancelled"})))};v.addEventListener("abort",I,{once:!0}),N=()=>v.removeEventListener("abort",I)}a.set(y,{resolve:b,reject:R,cleanupAbort:N}),u({kind:"request",requestId:y,method:m,params:_})})},f=m=>({get init(){return o??m},getPeople:(_,v)=>d("getPeople",_,v?.signal),getAncestors:(_,v)=>d("getAncestors",_,v?.signal),getDescendants:(_,v)=>d("getDescendants",_,v?.signal),getAll:_=>d("getAll",{},_?.signal),getMedia:(_,v)=>d("getMedia",_,v?.signal),async getMediaObjectUrl(_,v){let y=await d("getMedia",{mediaId:_,maxWidth:v?.maxWidth,maxHeight:v?.maxHeight},v?.signal),b=new Blob([y.data],{type:y.mimeType||"application/octet-stream"}),R=URL.createObjectURL(b);return s.add(R),Tt.set(R,b),R},revokeMediaObjectUrl(_){if(s.delete(_)){Tt.delete(_);try{URL.revokeObjectURL(_)}catch{}}},openPersonLink:(_,v)=>d("openPersonLink",{personId:_,url:v}),selectPerson:_=>h({kind:"notification",method:"selectPerson",params:{personId:_}}),setRootPerson:_=>h({kind:"notification",method:"requestRootPerson",params:{personId:_}}),setPluginState:_=>h({kind:"notification",method:"updatePluginState",params:{pluginState:_}}),setSettingsSchema:_=>h({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:_}}),reportFatalError:(_,v)=>h({kind:"notification",method:"fatalError",params:{message:_,stack:v}})}),l=null,p=async m=>{if(i)return;let _=m.data;if(!(!_||typeof _!="object")){if(_.kind==="response"){let v=a.get(_.requestId);if(!v)return;a.delete(_.requestId),v.cleanupAbort?.();let y=_.payload;y.ok?v.resolve(y.result):v.reject(new _e(y.error));return}if(_.kind==="request"&&_.method==="export"){if(!l||!e.onExport){u({kind:"response",requestId:_.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${_.params.format}" is not implemented`}}});return}try{let v=await e.onExport(_.params.format,_.params.options,l),y=v.data instanceof ArrayBuffer?[v.data]:[];u({kind:"response",requestId:_.requestId,payload:{ok:!0,result:v}},y)}catch(v){let y=v instanceof Error?v.message:String(v);u({kind:"response",requestId:_.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:y}}})}return}if(_.kind==="notification")try{switch(_.method){case"init":{o=_.params,l=f(_.params);let v=await e.onInit(_.params,l);h({kind:"notification",method:"ready",params:v});break}case"setRootPerson":{o&&(o={...o,rootPersonId:_.params.personId}),l&&e.onRootPersonChange&&await e.onRootPersonChange(_.params.personId,l);break}case"setSelectedPerson":{o&&(o={...o,selectedPersonId:_.params.personId}),l&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(_.params.personId,l);break}case"setSettings":{o&&(o={...o,settings:_.params.settings}),l&&e.onSettingsChange&&await e.onSettingsChange(_.params.settings,l);break}case"setLocale":{o&&(o={...o,locale:_.params.locale}),l&&e.onLocaleChange&&await e.onLocaleChange(_.params.locale,l);break}case"setTheme":{o&&(o={...o,theme:_.params.theme}),l&&e.onThemeChange&&await e.onThemeChange(_.params.theme,l);break}case"cancelRequest":break}}catch(v){let y=v instanceof Error?v.message:String(v),b=v instanceof Error?v.stack:void 0;h({kind:"notification",method:"fatalError",params:{message:y,stack:b}})}}},g=m=>{n||i||(n=m,n.onmessage=_=>{p(_)},n.start(),h({kind:"notification",method:"booted"}))};if(t?.port)g(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)g(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(g),c=m=>{if(m.source!==window.parent)return;let _=m.data;!_||_.type!=="oaks:bootstrap"||_.protocolVersion!=="1"||!m.ports?.[0]||(c&&(window.removeEventListener("message",c),c=null),g(m.ports[0]))},window.addEventListener("message",c);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!i){i=!0,c&&typeof window<"u"&&(window.removeEventListener("message",c),c=null);for(let[,m]of a)m.cleanupAbort?.(),m.reject(new _e({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let m of s){Tt.delete(m);try{URL.revokeObjectURL(m)}catch{}}if(s.clear(),n){try{n.close()}catch{}n=null}e.onDestroy?.()}}}}var Fa={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},Ha={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},qa=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function ct(e){return e.replace(/[&<>"']/g,t=>Fa[t]??t)}function It(e){return e.replace(qa,"").replace(/[&<>"']/g,t=>Ha[t]??t)}function Cn(e,t){if(t){let i=document.getElementById(t);if(i&&i.tagName.toLowerCase()==="style")return i.textContent=e,i}let n=document.createElement("style");return t&&(n.id=t),n.textContent=e,(document.head??document.documentElement).appendChild(n),n}var Hi={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}};function Ui(e){let t=e.toLowerCase().split(/[-_]/)[0]??"en";return Hi[t]??Hi.en}function Ba(e,t,n,i){if(!t||t==="exact")return n?`${e}\u2013${n}`:e;switch(t){case"about":return`${i.about}${e}`;case"before":return`${i.before}${e}`;case"after":return`${i.after}${e}`;case"calculated":return`${i.calculated}${e}`;case"estimated":return`${i.estimated}${e}`;case"between":return n?`${i.betweenPrefix}${e}${i.betweenJoin}${n}`:`${i.betweenPrefix}${e}`;case"from_to":return n?`${i.fromPrefix}${e}${i.fromJoin}${n}`:e}}function $t(e,t={}){if(!e)return"";if(e.year===void 0)return e.raw?.trim()??"";let n=t.locale??"en",i=t.includeQualifier??!0,r=String(e.year),o=e.end?.year!==void 0?String(e.end.year):"";return i?Ba(r,e.qualifier,o,Ui(n)):o?`${r}\u2013${o}`:r}function qi(e){if(e)return"date"in e||"place"in e||"type"in e||"description"in e?e.date:e}function Gi(e,t,n={}){let i=$t(qi(e),n),r=$t(qi(t),n);if(i&&r)return`${i}\u2013${r}`;let o=Ui(n.locale??"en");return i?`${o.born}${i}`:r?`${o.died}${r}`:""}function Rt(e,t){let n=new Map;for(let r of e.individuals)n.set(r.id,r);for(let r of t.individuals){let o=n.get(r.id);o?n.set(r.id,{...o,...r,famc:[...new Set([...o.famc,...r.famc])],fams:[...new Set([...o.fams,...r.fams])],mediaIds:[...new Set([...o.mediaIds,...r.mediaIds])]}):n.set(r.id,r)}let i=new Map;for(let r of e.families)i.set(r.id,r);for(let r of t.families){let o=i.get(r.id);o?i.set(r.id,{...o,...r,husb:r.husb??o.husb,wife:r.wife??o.wife,children:[...new Set([...o.children,...r.children])]}):i.set(r.id,r)}return{individuals:[...n.values()],families:[...i.values()]}}function ji(e){let t=new Map;for(let r of e.individuals)t.set(r.id,r);let n=new Map;for(let r of e.families)n.set(r.id,r);let i=(r,o)=>{let a=new Set,s=[];for(let c of r){if(!c||c===o||a.has(c))continue;a.add(c);let u=t.get(c);u&&s.push(u)}return s};return{peopleById:t,familiesById:n,getPerson:r=>r?t.get(r):void 0,getFamily:r=>r?n.get(r):void 0,getParents(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(c.husb,c.wife)}return i(a,r)},getSpouses(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&(c.husb&&c.husb!==r&&a.push(c.husb),c.wife&&c.wife!==r&&a.push(c.wife))}return i(a,r)},getChildren(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&a.push(...c.children)}return i(a,r)},getSiblings(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(...c.children)}return i(a,r)},hasUnfetchedParents(r){let o=t.get(r);if(!o)return!1;for(let a of o.famc){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0}return!1},hasUnfetchedSpouseFamilies(r){let o=t.get(r);if(!o)return!1;for(let a of o.fams){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0;for(let c of s.children)if(!t.has(c))return!0}return!1}}}function Wi(e,t={}){let n=new Map,i=new Map,r=0,o=(a,s)=>{let c=s?.maxWidth??t.maxWidth??"",u=s?.maxHeight??t.maxHeight??"";return`${a}@${c}x${u}`};return{peek(a,s){return n.get(o(a,s))},async get(a,s){let c=o(a,s);if(n.has(c))return n.get(c)??null;let u=i.get(c);if(u)return u;let h=r,d=e.getMediaObjectUrl(a,{maxWidth:s?.maxWidth??t.maxWidth,maxHeight:s?.maxHeight??t.maxHeight,signal:s?.signal}).then(f=>h!==r?(e.revokeMediaObjectUrl(f),null):(n.set(c,f),f)).catch(f=>(h===r&&!Xi(f)&&n.set(c,null),null)).finally(()=>{i.get(c)===d&&i.delete(c)});return i.set(c,d),d},clear(){r+=1;for(let a of n.values())a&&e.revokeMediaObjectUrl(a);n.clear(),i.clear()}}}function Xi(e){return!!(e instanceof _e&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function Yi(){let e=0,t=null,n=()=>{e+=1,t?.abort(),t=null},i=()=>{t?.abort();let r=++e,o=new AbortController;return t=o,{seq:r,signal:o.signal,isCurrent:()=>r===e&&!o.signal.aborted}};return{begin:i,cancel:n,async run(r){let o=i();try{let a=await r(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||Xi(a))return;throw a}}}}function Bi(e){return new Promise((t,n)=>{let i=new FileReader;i.onload=()=>{typeof i.result=="string"?t(i.result):n(new Error("Failed to encode blob as data URL"))},i.onerror=()=>n(i.error??new Error("FileReader error")),i.readAsDataURL(e)})}function Va(e){return new Promise((t,n)=>{let i=new Image;i.onload=()=>{let r=i.naturalWidth||i.width,o=i.naturalHeight||i.height;if(r<=0||o<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=r,a.height=o;let s=a.getContext("2d");if(!s){n(new Error("Could not obtain 2D canvas context"));return}s.drawImage(i,0,0);try{t(a.toDataURL("image/png"))}catch(c){n(c instanceof Error?c:new Error(String(c)))}},i.onerror=()=>n(new Error("Failed to load blob image")),i.src=e})}async function Ua(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let t=zi(e);if(t)return Bi(t);if(typeof Image<"u"&&typeof document<"u")return Va(e);let n=await fetch(e);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Bi(await n.blob())}async function Ga(e){let t=e.cloneNode(!0),n=new Map,i=a=>{let s=n.get(a);return s||(s=Ua(a),n.set(a,s)),s},r=Array.from(t.querySelectorAll("image")),o=Array.from(t.querySelectorAll("foreignObject img, img"));return await Promise.all([...r.map(async a=>{let s=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(s.startsWith("blob:"))try{let c=await i(s);a.setAttribute("href",c),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",c)}catch{}}),...o.map(async a=>{let s=a.getAttribute("src")??"";if(s.startsWith("blob:"))try{let c=await i(s);a.setAttribute("src",c)}catch{}})]),t}async function Dt(e,t={}){let i=t.inlineBlobImages??!0?await Ga(e):e.cloneNode(!0);for(let r of t.stripSelectors??[])i.querySelectorAll(r).forEach(o=>o.remove());if(t.css){let r=document.createElementNS("http://www.w3.org/2000/svg","style");r.textContent=t.css,i.insertBefore(r,i.firstChild)}return t.width!==void 0&&Number.isFinite(t.width)&&t.width>0&&i.setAttribute("width",String(Math.round(t.width))),t.height!==void 0&&Number.isFinite(t.height)&&t.height>0&&i.setAttribute("height",String(Math.round(t.height))),i.getAttribute("xmlns")||i.setAttribute("xmlns","http://www.w3.org/2000/svg"),i.getAttribute("xmlns:xlink")||i.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(i)}function Vi(e){if(!e)return;let t=e.trim();if(!t||t.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(t);if(!n)return;let i=Number(n[1]);return Number.isFinite(i)&&i>0?i:void 0}function ja(e){let t=e.viewBox?.baseVal;if(t&&t.width>0&&t.height>0)return{width:t.width,height:t.height};let n=Vi(e.getAttribute("width")),i=Vi(e.getAttribute("height"));if(n!==void 0&&i!==void 0)return{width:n,height:i};let r=e.getBoundingClientRect();return{width:Math.max(1,Math.round(r.width||800)),height:Math.max(1,Math.round(r.height||600))}}async function Zi(e,t={}){let n=ja(e),i=t.width??n.width,r=t.height??n.height,o=t.scale??2;if(!Number.isFinite(i)||!Number.isFinite(r)||i<=0||r<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(o)||o<=0)throw new Error("PNG export scale must be a positive finite number");let a=Math.max(1,Math.round(i)),s=Math.max(1,Math.round(r)),c=Math.max(.25,o),u=t.maxCanvasPixels??64e6;a*c*(s*c)>u&&(c=Math.sqrt(u/(a*s)));let d=await Dt(e,{inlineBlobImages:t.inlineBlobImages??!0,css:t.css,stripSelectors:t.stripSelectors,width:a,height:s}),f=new Blob([d],{type:"image/svg+xml;charset=utf-8"}),l=URL.createObjectURL(f);try{let p=await new Promise((v,y)=>{let b=new Image;b.onload=()=>v(b),b.onerror=()=>y(new Error("Failed to load serialized SVG into Image")),b.src=l}),g=document.createElement("canvas");g.width=Math.max(1,Math.round(a*c)),g.height=Math.max(1,Math.round(s*c));let m=g.getContext("2d");if(!m)throw new Error("Could not obtain 2D canvas context");return t.backgroundColor&&(m.fillStyle=t.backgroundColor,m.fillRect(0,0,g.width,g.height)),m.scale(c,c),m.drawImage(p,0,0,a,s),await(await new Promise((v,y)=>{g.toBlob(b=>b?v(b):y(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}finally{URL.revokeObjectURL(l)}}function Nt(e,t){return e==null||t==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function Wa(e,t){return e==null||t==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function Ki(e){let t,n,i;e.length!==2?(t=Nt,n=(s,c)=>Nt(e(s),c),i=(s,c)=>e(s)-c):(t=e===Nt||e===Wa?e:Xa,n=e,i=e);function r(s,c,u=0,h=s.length){if(u<h){if(t(c,c)!==0)return h;do{let d=u+h>>>1;n(s[d],c)<0?u=d+1:h=d}while(u<h)}return u}function o(s,c,u=0,h=s.length){if(u<h){if(t(c,c)!==0)return h;do{let d=u+h>>>1;n(s[d],c)<=0?u=d+1:h=d}while(u<h)}return u}function a(s,c,u=0,h=s.length){let d=r(s,c,u,h-1);return d>u&&i(s[d-1],c)>-i(s[d],c)?d-1:d}return{left:r,center:a,right:o}}function Xa(){return 0}function Ya(e){return e===null?NaN:+e}var Ji=Ki(Nt),dh=Ji.right,hh=Ji.left,ph=Ki(Ya).center;var gh=Qi(er),mh=Qi(Za);function Qi(e){return function(t,n,i=n){if(!((n=+n)>=0))throw new RangeError("invalid rx");if(!((i=+i)>=0))throw new RangeError("invalid ry");let{data:r,width:o,height:a}=t;if(!((o=Math.floor(o))>=0))throw new RangeError("invalid width");if(!((a=Math.floor(a!==void 0?a:r.length/o))>=0))throw new RangeError("invalid height");if(!o||!a||!n&&!i)return t;let s=n&&e(n),c=i&&e(i),u=r.slice();return s&&c?(Ge(s,u,r,o,a),Ge(s,r,u,o,a),Ge(s,u,r,o,a),je(c,r,u,o,a),je(c,u,r,o,a),je(c,r,u,o,a)):s?(Ge(s,r,u,o,a),Ge(s,u,r,o,a),Ge(s,r,u,o,a)):c&&(je(c,r,u,o,a),je(c,u,r,o,a),je(c,r,u,o,a)),t}}function Ge(e,t,n,i,r){for(let o=0,a=i*r;o<a;)e(t,n,o,o+=i,1)}function je(e,t,n,i,r){for(let o=0,a=i*r;o<i;++o)e(t,n,o,o+a,i)}function Za(e){let t=er(e);return(n,i,r,o,a)=>{r<<=2,o<<=2,a<<=2,t(n,i,r+0,o+0,a),t(n,i,r+1,o+1,a),t(n,i,r+2,o+2,a),t(n,i,r+3,o+3,a)}}function er(e){let t=Math.floor(e);if(t===e)return Ka(e);let n=e-t,i=2*e+1;return(r,o,a,s,c)=>{if(!((s-=c)>=a))return;let u=t*o[a],h=c*t,d=h+c;for(let f=a,l=a+h;f<l;f+=c)u+=o[Math.min(s,f)];for(let f=a,l=s;f<=l;f+=c)u+=o[Math.min(s,f+h)],r[f]=(u+n*(o[Math.max(a,f-d)]+o[Math.min(s,f+d)]))/i,u-=o[Math.max(a,f-h)]}}function Ka(e){let t=2*e+1;return(n,i,r,o,a)=>{if(!((o-=a)>=r))return;let s=e*i[r],c=a*e;for(let u=r,h=r+c;u<h;u+=a)s+=i[Math.min(o,u)];for(let u=r,h=o;u<=h;u+=a)s+=i[Math.min(o,u+c)],n[u]=s/t,s-=i[Math.max(r,u-c)]}}function Pt(e,t){let n,i;if(t===void 0)for(let r of e)r!=null&&(n===void 0?r>=r&&(n=i=r):(n>r&&(n=r),i<r&&(i=r)));else{let r=-1;for(let o of e)(o=t(o,++r,e))!=null&&(n===void 0?o>=o&&(n=i=o):(n>o&&(n=o),i<o&&(i=o)))}return[n,i]}var Ja=Array.prototype,_h=Ja.slice;var yh=Math.sqrt(50),vh=Math.sqrt(10),xh=Math.sqrt(2);var bh=Qa(Math.random);function Qa(e){return function(n,i=0,r=n.length){let o=r-(i=+i);for(;o;){let a=e()*o--|0,s=n[o+i];n[o+i]=n[a+i],n[a+i]=s}return n}}var es={value:()=>{}};function ut(){for(var e=0,t=arguments.length,n={},i;e<t;++e){if(!(i=arguments[e]+"")||i in n||/[\s.]/.test(i))throw new Error("illegal type: "+i);n[i]=[]}return new Ot(n)}function Ot(e){this._=e}function ts(e,t){return e.trim().split(/^|\s+/).map(function(n){var i="",r=n.indexOf(".");if(r>=0&&(i=n.slice(r+1),n=n.slice(0,r)),n&&!t.hasOwnProperty(n))throw new Error("unknown type: "+n);return{type:n,name:i}})}Ot.prototype=ut.prototype={constructor:Ot,on:function(e,t){var n=this._,i=ts(e+"",n),r,o=-1,a=i.length;if(arguments.length<2){for(;++o<a;)if((r=(e=i[o]).type)&&(r=ns(n[r],e.name)))return r;return}if(t!=null&&typeof t!="function")throw new Error("invalid callback: "+t);for(;++o<a;)if(r=(e=i[o]).type)n[r]=tr(n[r],e.name,t);else if(t==null)for(r in n)n[r]=tr(n[r],e.name,null);return this},copy:function(){var e={},t=this._;for(var n in t)e[n]=t[n].slice();return new Ot(e)},call:function(e,t){if((r=arguments.length-2)>0)for(var n=new Array(r),i=0,r,o;i<r;++i)n[i]=arguments[i+2];if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(o=this._[e],i=0,r=o.length;i<r;++i)o[i].value.apply(t,n)},apply:function(e,t,n){if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(var i=this._[e],r=0,o=i.length;r<o;++r)i[r].value.apply(t,n)}};function ns(e,t){for(var n=0,i=e.length,r;n<i;++n)if((r=e[n]).name===t)return r.value}function tr(e,t,n){for(var i=0,r=e.length;i<r;++i)if(e[i].name===t){e[i]=es,e=e.slice(0,i).concat(e.slice(i+1));break}return n!=null&&e.push({name:t,value:n}),e}var Sn="http://www.w3.org/1999/xhtml",nr={svg:"http://www.w3.org/2000/svg",xhtml:Sn,xlink:"http://www.w3.org/1999/xlink",xml:"http://www.w3.org/XML/1998/namespace",xmlns:"http://www.w3.org/2000/xmlns/"};function ft(e){var t=e+="",n=t.indexOf(":");return n>=0&&(t=e.slice(0,n))!=="xmlns"&&(e=e.slice(n+1)),nr.hasOwnProperty(t)?{space:nr[t],local:e}:e}function is(e){return function(){var t=this.ownerDocument,n=this.namespaceURI;return n===Sn&&t.documentElement.namespaceURI===Sn?t.createElement(e):t.createElementNS(n,e)}}function rs(e){return function(){return this.ownerDocument.createElementNS(e.space,e.local)}}function Mn(e){var t=ft(e);return(t.local?rs:is)(t)}function os(){}function zt(e){return e==null?os:function(){return this.querySelector(e)}}function as(e){typeof e!="function"&&(e=zt(e));for(var t=this._groups,n=t.length,i=new Array(n),r=0;r<n;++r)for(var o=t[r],a=o.length,s=i[r]=new Array(a),c,u,h=0;h<a;++h)(c=o[h])&&(u=e.call(c,c.__data__,h,o))&&("__data__"in c&&(u.__data__=c.__data__),s[h]=u);return new Q(i,this._parents)}function ss(e){return e==null?[]:Array.isArray(e)?e:Array.from(e)}function ls(){return[]}function An(e){return e==null?ls:function(){return this.querySelectorAll(e)}}function cs(e){return function(){return ss(e.apply(this,arguments))}}function us(e){typeof e=="function"?e=cs(e):e=An(e);for(var t=this._groups,n=t.length,i=[],r=[],o=0;o<n;++o)for(var a=t[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&(i.push(e.call(c,c.__data__,u,a)),r.push(c));return new Q(i,r)}function Tn(e){return function(){return this.matches(e)}}function ir(e){return function(t){return t.matches(e)}}var fs=Array.prototype.find;function ds(e){return function(){return fs.call(this.children,e)}}function hs(){return this.firstElementChild}function ps(e){return this.select(e==null?hs:ds(typeof e=="function"?e:ir(e)))}var gs=Array.prototype.filter;function ms(){return Array.from(this.children)}function _s(e){return function(){return gs.call(this.children,e)}}function ys(e){return this.selectAll(e==null?ms:_s(typeof e=="function"?e:ir(e)))}function vs(e){typeof e!="function"&&(e=Tn(e));for(var t=this._groups,n=t.length,i=new Array(n),r=0;r<n;++r)for(var o=t[r],a=o.length,s=i[r]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new Q(i,this._parents)}function rr(e){return new Array(e.length)}function xs(){return new Q(this._enter||this._groups.map(rr),this._parents)}function Lt(e,t){this.ownerDocument=e.ownerDocument,this.namespaceURI=e.namespaceURI,this._next=null,this._parent=e,this.__data__=t}Lt.prototype={constructor:Lt,appendChild:function(e){return this._parent.insertBefore(e,this._next)},insertBefore:function(e,t){return this._parent.insertBefore(e,t)},querySelector:function(e){return this._parent.querySelector(e)},querySelectorAll:function(e){return this._parent.querySelectorAll(e)}};function bs(e){return function(){return e}}function ws(e,t,n,i,r,o){for(var a=0,s,c=t.length,u=o.length;a<u;++a)(s=t[a])?(s.__data__=o[a],i[a]=s):n[a]=new Lt(e,o[a]);for(;a<c;++a)(s=t[a])&&(r[a]=s)}function ks(e,t,n,i,r,o,a){var s,c,u=new Map,h=t.length,d=o.length,f=new Array(h),l;for(s=0;s<h;++s)(c=t[s])&&(f[s]=l=a.call(c,c.__data__,s,t)+"",u.has(l)?r[s]=c:u.set(l,c));for(s=0;s<d;++s)l=a.call(e,o[s],s,o)+"",(c=u.get(l))?(i[s]=c,c.__data__=o[s],u.delete(l)):n[s]=new Lt(e,o[s]);for(s=0;s<h;++s)(c=t[s])&&u.get(f[s])===c&&(r[s]=c)}function Cs(e){return e.__data__}function Ss(e,t){if(!arguments.length)return Array.from(this,Cs);var n=t?ks:ws,i=this._parents,r=this._groups;typeof e!="function"&&(e=bs(e));for(var o=r.length,a=new Array(o),s=new Array(o),c=new Array(o),u=0;u<o;++u){var h=i[u],d=r[u],f=d.length,l=Es(e.call(h,h&&h.__data__,u,i)),p=l.length,g=s[u]=new Array(p),m=a[u]=new Array(p),_=c[u]=new Array(f);n(h,d,g,m,_,l,t);for(var v=0,y=0,b,R;v<p;++v)if(b=g[v]){for(v>=y&&(y=v+1);!(R=m[y])&&++y<p;);b._next=R||null}}return a=new Q(a,i),a._enter=s,a._exit=c,a}function Es(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function Ms(){return new Q(this._exit||this._groups.map(rr),this._parents)}function As(e,t,n){var i=this.enter(),r=this,o=this.exit();return typeof e=="function"?(i=e(i),i&&(i=i.selection())):i=i.append(e+""),t!=null&&(r=t(r),r&&(r=r.selection())),n==null?o.remove():n(o),i&&r?i.merge(r).order():r}function Ts(e){for(var t=e.selection?e.selection():e,n=this._groups,i=t._groups,r=n.length,o=i.length,a=Math.min(r,o),s=new Array(r),c=0;c<a;++c)for(var u=n[c],h=i[c],d=u.length,f=s[c]=new Array(d),l,p=0;p<d;++p)(l=u[p]||h[p])&&(f[p]=l);for(;c<r;++c)s[c]=n[c];return new Q(s,this._parents)}function $s(){for(var e=this._groups,t=-1,n=e.length;++t<n;)for(var i=e[t],r=i.length-1,o=i[r],a;--r>=0;)(a=i[r])&&(o&&a.compareDocumentPosition(o)^4&&o.parentNode.insertBefore(a,o),o=a);return this}function Is(e){e||(e=Rs);function t(d,f){return d&&f?e(d.__data__,f.__data__):!d-!f}for(var n=this._groups,i=n.length,r=new Array(i),o=0;o<i;++o){for(var a=n[o],s=a.length,c=r[o]=new Array(s),u,h=0;h<s;++h)(u=a[h])&&(c[h]=u);c.sort(t)}return new Q(r,this._parents).order()}function Rs(e,t){return e<t?-1:e>t?1:e>=t?0:NaN}function Ds(){var e=arguments[0];return arguments[0]=this,e.apply(null,arguments),this}function Ns(){return Array.from(this)}function Ps(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var i=e[t],r=0,o=i.length;r<o;++r){var a=i[r];if(a)return a}return null}function Os(){let e=0;for(let t of this)++e;return e}function Ls(){return!this.node()}function zs(e){for(var t=this._groups,n=0,i=t.length;n<i;++n)for(var r=t[n],o=0,a=r.length,s;o<a;++o)(s=r[o])&&e.call(s,s.__data__,o,r);return this}function Fs(e){return function(){this.removeAttribute(e)}}function Hs(e){return function(){this.removeAttributeNS(e.space,e.local)}}function qs(e,t){return function(){this.setAttribute(e,t)}}function Bs(e,t){return function(){this.setAttributeNS(e.space,e.local,t)}}function Vs(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttribute(e):this.setAttribute(e,n)}}function Us(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttributeNS(e.space,e.local):this.setAttributeNS(e.space,e.local,n)}}function Gs(e,t){var n=ft(e);if(arguments.length<2){var i=this.node();return n.local?i.getAttributeNS(n.space,n.local):i.getAttribute(n)}return this.each((t==null?n.local?Hs:Fs:typeof t=="function"?n.local?Us:Vs:n.local?Bs:qs)(n,t))}function or(e){return e.ownerDocument&&e.ownerDocument.defaultView||e.document&&e||e.defaultView}function js(e){return function(){this.style.removeProperty(e)}}function Ws(e,t,n){return function(){this.style.setProperty(e,t,n)}}function Xs(e,t,n){return function(){var i=t.apply(this,arguments);i==null?this.style.removeProperty(e):this.style.setProperty(e,i,n)}}function Ys(e,t,n){return arguments.length>1?this.each((t==null?js:typeof t=="function"?Xs:Ws)(e,t,n??"")):Te(this.node(),e)}function Te(e,t){return e.style.getPropertyValue(t)||or(e).getComputedStyle(e,null).getPropertyValue(t)}function Zs(e){return function(){delete this[e]}}function Ks(e,t){return function(){this[e]=t}}function Js(e,t){return function(){var n=t.apply(this,arguments);n==null?delete this[e]:this[e]=n}}function Qs(e,t){return arguments.length>1?this.each((t==null?Zs:typeof t=="function"?Js:Ks)(e,t)):this.node()[e]}function ar(e){return e.trim().split(/^|\s+/)}function $n(e){return e.classList||new sr(e)}function sr(e){this._node=e,this._names=ar(e.getAttribute("class")||"")}sr.prototype={add:function(e){var t=this._names.indexOf(e);t<0&&(this._names.push(e),this._node.setAttribute("class",this._names.join(" ")))},remove:function(e){var t=this._names.indexOf(e);t>=0&&(this._names.splice(t,1),this._node.setAttribute("class",this._names.join(" ")))},contains:function(e){return this._names.indexOf(e)>=0}};function lr(e,t){for(var n=$n(e),i=-1,r=t.length;++i<r;)n.add(t[i])}function cr(e,t){for(var n=$n(e),i=-1,r=t.length;++i<r;)n.remove(t[i])}function el(e){return function(){lr(this,e)}}function tl(e){return function(){cr(this,e)}}function nl(e,t){return function(){(t.apply(this,arguments)?lr:cr)(this,e)}}function il(e,t){var n=ar(e+"");if(arguments.length<2){for(var i=$n(this.node()),r=-1,o=n.length;++r<o;)if(!i.contains(n[r]))return!1;return!0}return this.each((typeof t=="function"?nl:t?el:tl)(n,t))}function rl(){this.textContent=""}function ol(e){return function(){this.textContent=e}}function al(e){return function(){var t=e.apply(this,arguments);this.textContent=t??""}}function sl(e){return arguments.length?this.each(e==null?rl:(typeof e=="function"?al:ol)(e)):this.node().textContent}function ll(){this.innerHTML=""}function cl(e){return function(){this.innerHTML=e}}function ul(e){return function(){var t=e.apply(this,arguments);this.innerHTML=t??""}}function fl(e){return arguments.length?this.each(e==null?ll:(typeof e=="function"?ul:cl)(e)):this.node().innerHTML}function dl(){this.nextSibling&&this.parentNode.appendChild(this)}function hl(){return this.each(dl)}function pl(){this.previousSibling&&this.parentNode.insertBefore(this,this.parentNode.firstChild)}function gl(){return this.each(pl)}function ml(e){var t=typeof e=="function"?e:Mn(e);return this.select(function(){return this.appendChild(t.apply(this,arguments))})}function _l(){return null}function yl(e,t){var n=typeof e=="function"?e:Mn(e),i=t==null?_l:typeof t=="function"?t:zt(t);return this.select(function(){return this.insertBefore(n.apply(this,arguments),i.apply(this,arguments)||null)})}function vl(){var e=this.parentNode;e&&e.removeChild(this)}function xl(){return this.each(vl)}function bl(){var e=this.cloneNode(!1),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function wl(){var e=this.cloneNode(!0),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function kl(e){return this.select(e?wl:bl)}function Cl(e){return arguments.length?this.property("__data__",e):this.node().__data__}function Sl(e){return function(t){e.call(this,t,this.__data__)}}function El(e){return e.trim().split(/^|\s+/).map(function(t){var n="",i=t.indexOf(".");return i>=0&&(n=t.slice(i+1),t=t.slice(0,i)),{type:t,name:n}})}function Ml(e){return function(){var t=this.__on;if(t){for(var n=0,i=-1,r=t.length,o;n<r;++n)o=t[n],(!e.type||o.type===e.type)&&o.name===e.name?this.removeEventListener(o.type,o.listener,o.options):t[++i]=o;++i?t.length=i:delete this.__on}}}function Al(e,t,n){return function(){var i=this.__on,r,o=Sl(t);if(i){for(var a=0,s=i.length;a<s;++a)if((r=i[a]).type===e.type&&r.name===e.name){this.removeEventListener(r.type,r.listener,r.options),this.addEventListener(r.type,r.listener=o,r.options=n),r.value=t;return}}this.addEventListener(e.type,o,n),r={type:e.type,name:e.name,value:t,listener:o,options:n},i?i.push(r):this.__on=[r]}}function Tl(e,t,n){var i=El(e+""),r,o=i.length,a;if(arguments.length<2){var s=this.node().__on;if(s){for(var c=0,u=s.length,h;c<u;++c)for(r=0,h=s[c];r<o;++r)if((a=i[r]).type===h.type&&a.name===h.name)return h.value}return}for(s=t?Al:Ml,r=0;r<o;++r)this.each(s(i[r],t,n));return this}function ur(e,t,n){var i=or(e),r=i.CustomEvent;typeof r=="function"?r=new r(t,n):(r=i.document.createEvent("Event"),n?(r.initEvent(t,n.bubbles,n.cancelable),r.detail=n.detail):r.initEvent(t,!1,!1)),e.dispatchEvent(r)}function $l(e,t){return function(){return ur(this,e,t)}}function Il(e,t){return function(){return ur(this,e,t.apply(this,arguments))}}function Rl(e,t){return this.each((typeof t=="function"?Il:$l)(e,t))}function*Dl(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var i=e[t],r=0,o=i.length,a;r<o;++r)(a=i[r])&&(yield a)}var fr=[null];function Q(e,t){this._groups=e,this._parents=t}function $e(){return new Q([[document.documentElement]],fr)}function Nl(){return this}Q.prototype=$e.prototype={constructor:Q,select:as,selectAll:us,selectChild:ps,selectChildren:ys,filter:vs,data:Ss,enter:xs,exit:Ms,join:As,merge:Ts,selection:Nl,order:$s,sort:Is,call:Ds,nodes:Ns,node:Ps,size:Os,empty:Ls,each:zs,attr:Gs,style:Ys,property:Qs,classed:il,text:sl,html:fl,raise:hl,lower:gl,append:ml,insert:yl,remove:xl,clone:kl,datum:Cl,on:Tl,dispatch:Rl,[Symbol.iterator]:Dl};function S(e){return typeof e=="string"?new Q([[document.querySelector(e)]],[document.documentElement]):new Q([[e]],fr)}function Ce(e){return S(Mn(e).call(document.documentElement))}var Pl=0;function Ol(){return new En}function En(){this._="@"+(++Pl).toString(36)}En.prototype=Ol.prototype={constructor:En,get:function(e){for(var t=this._;!(t in e);)if(!(e=e.parentNode))return;return e[t]},set:function(e,t){return e[this._]=t},remove:function(e){return this._ in e&&delete e[this._]},toString:function(){return this._}};function Ll(e){let t;for(;t=e.sourceEvent;)e=t;return e}function ye(e,t){if(e=Ll(e),t===void 0&&(t=e.currentTarget),t){var n=t.ownerSVGElement||t;if(n.createSVGPoint){var i=n.createSVGPoint();return i.x=e.clientX,i.y=e.clientY,i=i.matrixTransform(t.getScreenCTM().inverse()),[i.x,i.y]}if(t.getBoundingClientRect){var r=t.getBoundingClientRect();return[e.clientX-r.left-t.clientLeft,e.clientY-r.top-t.clientTop]}}return[e.pageX,e.pageY]}var In={capture:!0,passive:!1};function Rn(e){e.preventDefault(),e.stopImmediatePropagation()}function dr(e){var t=e.document.documentElement,n=S(e).on("dragstart.drag",Rn,In);"onselectstart"in t?n.on("selectstart.drag",Rn,In):(t.__noselect=t.style.MozUserSelect,t.style.MozUserSelect="none")}function hr(e,t){var n=e.document.documentElement,i=S(e).on("dragstart.drag",null);t&&(i.on("click.drag",Rn,In),setTimeout(function(){i.on("click.drag",null)},0)),"onselectstart"in n?i.on("selectstart.drag",null):(n.style.MozUserSelect=n.__noselect,delete n.__noselect)}function zl(e,{sourceEvent:t,subject:n,target:i,identifier:r,active:o,x:a,y:s,dx:c,dy:u,dispatch:h}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},subject:{value:n,enumerable:!0,configurable:!0},target:{value:i,enumerable:!0,configurable:!0},identifier:{value:r,enumerable:!0,configurable:!0},active:{value:o,enumerable:!0,configurable:!0},x:{value:a,enumerable:!0,configurable:!0},y:{value:s,enumerable:!0,configurable:!0},dx:{value:c,enumerable:!0,configurable:!0},dy:{value:u,enumerable:!0,configurable:!0},_:{value:h}})}zl.prototype.on=function(){var e=this._.on.apply(this._,arguments);return e===this._?this:e};function Ze(e,t,n){e.prototype=t.prototype=n,n.constructor=e}function pt(e,t){var n=Object.create(e.prototype);for(var i in t)n[i]=t[i];return n}function Se(){}var Ne=.7,Ye=1/Ne,We="\\s*([+-]?\\d+)\\s*",dt="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*",ce="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*",Fl=/^#([0-9a-f]{3,8})$/,Hl=new RegExp(`^rgb\\(${We},${We},${We}\\)$`),ql=new RegExp(`^rgb\\(${ce},${ce},${ce}\\)$`),Bl=new RegExp(`^rgba\\(${We},${We},${We},${dt}\\)$`),Vl=new RegExp(`^rgba\\(${ce},${ce},${ce},${dt}\\)$`),Ul=new RegExp(`^hsl\\(${dt},${ce},${ce}\\)$`),Gl=new RegExp(`^hsla\\(${dt},${ce},${ce},${dt}\\)$`),pr={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074};Ze(Se,Pe,{copy(e){return Object.assign(new this.constructor,this,e)},displayable(){return this.rgb().displayable()},hex:gr,formatHex:gr,formatHex8:jl,formatHsl:Wl,formatRgb:mr,toString:mr});function gr(){return this.rgb().formatHex()}function jl(){return this.rgb().formatHex8()}function Wl(){return Sr(this).formatHsl()}function mr(){return this.rgb().formatRgb()}function Pe(e){var t,n;return e=(e+"").trim().toLowerCase(),(t=Fl.exec(e))?(n=t[1].length,t=parseInt(t[1],16),n===6?_r(t):n===3?new j(t>>8&15|t>>4&240,t>>4&15|t&240,(t&15)<<4|t&15,1):n===8?Ft(t>>24&255,t>>16&255,t>>8&255,(t&255)/255):n===4?Ft(t>>12&15|t>>8&240,t>>8&15|t>>4&240,t>>4&15|t&240,((t&15)<<4|t&15)/255):null):(t=Hl.exec(e))?new j(t[1],t[2],t[3],1):(t=ql.exec(e))?new j(t[1]*255/100,t[2]*255/100,t[3]*255/100,1):(t=Bl.exec(e))?Ft(t[1],t[2],t[3],t[4]):(t=Vl.exec(e))?Ft(t[1]*255/100,t[2]*255/100,t[3]*255/100,t[4]):(t=Ul.exec(e))?xr(t[1],t[2]/100,t[3]/100,1):(t=Gl.exec(e))?xr(t[1],t[2]/100,t[3]/100,t[4]):pr.hasOwnProperty(e)?_r(pr[e]):e==="transparent"?new j(NaN,NaN,NaN,0):null}function _r(e){return new j(e>>16&255,e>>8&255,e&255,1)}function Ft(e,t,n,i){return i<=0&&(e=t=n=NaN),new j(e,t,n,i)}function zn(e){return e instanceof Se||(e=Pe(e)),e?(e=e.rgb(),new j(e.r,e.g,e.b,e.opacity)):new j}function gt(e,t,n,i){return arguments.length===1?zn(e):new j(e,t,n,i??1)}function j(e,t,n,i){this.r=+e,this.g=+t,this.b=+n,this.opacity=+i}Ze(j,gt,pt(Se,{brighter(e){return e=e==null?Ye:Math.pow(Ye,e),new j(this.r*e,this.g*e,this.b*e,this.opacity)},darker(e){return e=e==null?Ne:Math.pow(Ne,e),new j(this.r*e,this.g*e,this.b*e,this.opacity)},rgb(){return this},clamp(){return new j(Re(this.r),Re(this.g),Re(this.b),qt(this.opacity))},displayable(){return-.5<=this.r&&this.r<255.5&&-.5<=this.g&&this.g<255.5&&-.5<=this.b&&this.b<255.5&&0<=this.opacity&&this.opacity<=1},hex:yr,formatHex:yr,formatHex8:Xl,formatRgb:vr,toString:vr}));function yr(){return`#${Ie(this.r)}${Ie(this.g)}${Ie(this.b)}`}function Xl(){return`#${Ie(this.r)}${Ie(this.g)}${Ie(this.b)}${Ie((isNaN(this.opacity)?1:this.opacity)*255)}`}function vr(){let e=qt(this.opacity);return`${e===1?"rgb(":"rgba("}${Re(this.r)}, ${Re(this.g)}, ${Re(this.b)}${e===1?")":`, ${e})`}`}function qt(e){return isNaN(e)?1:Math.max(0,Math.min(1,e))}function Re(e){return Math.max(0,Math.min(255,Math.round(e)||0))}function Ie(e){return e=Re(e),(e<16?"0":"")+e.toString(16)}function xr(e,t,n,i){return i<=0?e=t=n=NaN:n<=0||n>=1?e=t=NaN:t<=0&&(e=NaN),new oe(e,t,n,i)}function Sr(e){if(e instanceof oe)return new oe(e.h,e.s,e.l,e.opacity);if(e instanceof Se||(e=Pe(e)),!e)return new oe;if(e instanceof oe)return e;e=e.rgb();var t=e.r/255,n=e.g/255,i=e.b/255,r=Math.min(t,n,i),o=Math.max(t,n,i),a=NaN,s=o-r,c=(o+r)/2;return s?(t===o?a=(n-i)/s+(n<i)*6:n===o?a=(i-t)/s+2:a=(t-n)/s+4,s/=c<.5?o+r:2-o-r,a*=60):s=c>0&&c<1?0:a,new oe(a,s,c,e.opacity)}function Vt(e,t,n,i){return arguments.length===1?Sr(e):new oe(e,t,n,i??1)}function oe(e,t,n,i){this.h=+e,this.s=+t,this.l=+n,this.opacity=+i}Ze(oe,Vt,pt(Se,{brighter(e){return e=e==null?Ye:Math.pow(Ye,e),new oe(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?Ne:Math.pow(Ne,e),new oe(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=this.h%360+(this.h<0)*360,t=isNaN(e)||isNaN(this.s)?0:this.s,n=this.l,i=n+(n<.5?n:1-n)*t,r=2*n-i;return new j(Dn(e>=240?e-240:e+120,r,i),Dn(e,r,i),Dn(e<120?e+240:e-120,r,i),this.opacity)},clamp(){return new oe(br(this.h),Ht(this.s),Ht(this.l),qt(this.opacity))},displayable(){return(0<=this.s&&this.s<=1||isNaN(this.s))&&0<=this.l&&this.l<=1&&0<=this.opacity&&this.opacity<=1},formatHsl(){let e=qt(this.opacity);return`${e===1?"hsl(":"hsla("}${br(this.h)}, ${Ht(this.s)*100}%, ${Ht(this.l)*100}%${e===1?")":`, ${e})`}`}}));function br(e){return e=(e||0)%360,e<0?e+360:e}function Ht(e){return Math.max(0,Math.min(1,e||0))}function Dn(e,t,n){return(e<60?t+(n-t)*e/60:e<180?n:e<240?t+(n-t)*(240-e)/60:t)*255}var Er=Math.PI/180,Mr=180/Math.PI,Bt=18,Ar=.96422,Tr=1,$r=.82521,Ir=4/29,Xe=6/29,Rr=3*Xe*Xe,Yl=Xe*Xe*Xe;function Dr(e){if(e instanceof ue)return new ue(e.l,e.a,e.b,e.opacity);if(e instanceof ve)return Pr(e);e instanceof j||(e=zn(e));var t=Ln(e.r),n=Ln(e.g),i=Ln(e.b),r=Nn((.2225045*t+.7168786*n+.0606169*i)/Tr),o,a;return t===n&&n===i?o=a=r:(o=Nn((.4360747*t+.3850649*n+.1430804*i)/Ar),a=Nn((.0139322*t+.0971045*n+.7141733*i)/$r)),new ue(116*r-16,500*(o-r),200*(r-a),e.opacity)}function Nr(e,t,n,i){return arguments.length===1?Dr(e):new ue(e,t,n,i??1)}function ue(e,t,n,i){this.l=+e,this.a=+t,this.b=+n,this.opacity=+i}Ze(ue,Nr,pt(Se,{brighter(e){return new ue(this.l+Bt*(e??1),this.a,this.b,this.opacity)},darker(e){return new ue(this.l-Bt*(e??1),this.a,this.b,this.opacity)},rgb(){var e=(this.l+16)/116,t=isNaN(this.a)?e:e+this.a/500,n=isNaN(this.b)?e:e-this.b/200;return t=Ar*Pn(t),e=Tr*Pn(e),n=$r*Pn(n),new j(On(3.1338561*t-1.6168667*e-.4906146*n),On(-.9787684*t+1.9161415*e+.033454*n),On(.0719453*t-.2289914*e+1.4052427*n),this.opacity)}}));function Nn(e){return e>Yl?Math.pow(e,1/3):e/Rr+Ir}function Pn(e){return e>Xe?e*e*e:Rr*(e-Ir)}function On(e){return 255*(e<=.0031308?12.92*e:1.055*Math.pow(e,1/2.4)-.055)}function Ln(e){return(e/=255)<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function Zl(e){if(e instanceof ve)return new ve(e.h,e.c,e.l,e.opacity);if(e instanceof ue||(e=Dr(e)),e.a===0&&e.b===0)return new ve(NaN,0<e.l&&e.l<100?0:NaN,e.l,e.opacity);var t=Math.atan2(e.b,e.a)*Mr;return new ve(t<0?t+360:t,Math.sqrt(e.a*e.a+e.b*e.b),e.l,e.opacity)}function Ut(e,t,n,i){return arguments.length===1?Zl(e):new ve(e,t,n,i??1)}function ve(e,t,n,i){this.h=+e,this.c=+t,this.l=+n,this.opacity=+i}function Pr(e){if(isNaN(e.h))return new ue(e.l,0,0,e.opacity);var t=e.h*Er;return new ue(e.l,Math.cos(t)*e.c,Math.sin(t)*e.c,e.opacity)}Ze(ve,Ut,pt(Se,{brighter(e){return new ve(this.h,this.c,this.l+Bt*(e??1),this.opacity)},darker(e){return new ve(this.h,this.c,this.l-Bt*(e??1),this.opacity)},rgb(){return Pr(this).rgb()}}));var Or=-.14861,Fn=1.78277,Hn=-.29227,Gt=-.90649,ht=1.97294,wr=ht*Gt,kr=ht*Fn,Cr=Fn*Hn-Gt*Or;function Kl(e){if(e instanceof De)return new De(e.h,e.s,e.l,e.opacity);e instanceof j||(e=zn(e));var t=e.r/255,n=e.g/255,i=e.b/255,r=(Cr*i+wr*t-kr*n)/(Cr+wr-kr),o=i-r,a=(ht*(n-r)-Hn*o)/Gt,s=Math.sqrt(a*a+o*o)/(ht*r*(1-r)),c=s?Math.atan2(a,o)*Mr-120:NaN;return new De(c<0?c+360:c,s,r,e.opacity)}function jt(e,t,n,i){return arguments.length===1?Kl(e):new De(e,t,n,i??1)}function De(e,t,n,i){this.h=+e,this.s=+t,this.l=+n,this.opacity=+i}Ze(De,jt,pt(Se,{brighter(e){return e=e==null?Ye:Math.pow(Ye,e),new De(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?Ne:Math.pow(Ne,e),new De(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=isNaN(this.h)?0:(this.h+120)*Er,t=+this.l,n=isNaN(this.s)?0:this.s*t*(1-t),i=Math.cos(e),r=Math.sin(e);return new j(255*(t+n*(Or*i+Fn*r)),255*(t+n*(Hn*i+Gt*r)),255*(t+n*(ht*i)),this.opacity)}}));function Fr(e,t,n,i,r){var o=e*e,a=o*e;return((1-3*e+3*o-a)*t+(4-6*o+3*a)*n+(1+3*e+3*o-3*a)*i+a*r)/6}function Jl(e){var t=e.length-1;return function(n){var i=n<=0?n=0:n>=1?(n=1,t-1):Math.floor(n*t),r=e[i],o=e[i+1],a=i>0?e[i-1]:2*r-o,s=i<t-1?e[i+2]:2*o-r;return Fr((n-i/t)*t,a,r,o,s)}}function Ql(e){var t=e.length;return function(n){var i=Math.floor(((n%=1)<0?++n:n)*t),r=e[(i+t-1)%t],o=e[i%t],a=e[(i+1)%t],s=e[(i+2)%t];return Fr((n-i/t)*t,r,o,a,s)}}var Un=e=>()=>e;function Hr(e,t){return function(n){return e+n*t}}function ec(e,t,n){return e=Math.pow(e,n),t=Math.pow(t,n)-e,n=1/n,function(i){return Math.pow(e+i*t,n)}}function Gn(e,t){var n=t-e;return n?Hr(e,n>180||n<-180?n-360*Math.round(n/360):n):Un(isNaN(e)?t:e)}function tc(e){return(e=+e)==1?K:function(t,n){return n-t?ec(t,n,e):Un(isNaN(t)?n:t)}}function K(e,t){var n=t-e;return n?Hr(e,n):Un(isNaN(e)?t:e)}var jn=(function e(t){var n=tc(t);function i(r,o){var a=n((r=gt(r)).r,(o=gt(o)).r),s=n(r.g,o.g),c=n(r.b,o.b),u=K(r.opacity,o.opacity);return function(h){return r.r=a(h),r.g=s(h),r.b=c(h),r.opacity=u(h),r+""}}return i.gamma=e,i})(1);function qr(e){return function(t){var n=t.length,i=new Array(n),r=new Array(n),o=new Array(n),a,s;for(a=0;a<n;++a)s=gt(t[a]),i[a]=s.r||0,r[a]=s.g||0,o[a]=s.b||0;return i=e(i),r=e(r),o=e(o),s.opacity=1,function(c){return s.r=i(c),s.g=r(c),s.b=o(c),s+""}}}var Th=qr(Jl),$h=qr(Ql);function xe(e,t){return e=+e,t=+t,function(n){return e*(1-n)+t*n}}var Bn=/[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,qn=new RegExp(Bn.source,"g");function nc(e){return function(){return e}}function ic(e){return function(t){return e(t)+""}}function Br(e,t){var n=Bn.lastIndex=qn.lastIndex=0,i,r,o,a=-1,s=[],c=[];for(e=e+"",t=t+"";(i=Bn.exec(e))&&(r=qn.exec(t));)(o=r.index)>n&&(o=t.slice(n,o),s[a]?s[a]+=o:s[++a]=o),(i=i[0])===(r=r[0])?s[a]?s[a]+=r:s[++a]=r:(s[++a]=null,c.push({i:a,x:xe(i,r)})),n=qn.lastIndex;return n<t.length&&(o=t.slice(n),s[a]?s[a]+=o:s[++a]=o),s.length<2?c[0]?ic(c[0].x):nc(t):(t=c.length,function(u){for(var h=0,d;h<t;++h)s[(d=c[h]).i]=d.x(u);return s.join("")})}var Lr=180/Math.PI,Vn={translateX:0,translateY:0,rotate:0,skewX:0,scaleX:1,scaleY:1};function Vr(e,t,n,i,r,o){var a,s,c;return(a=Math.sqrt(e*e+t*t))&&(e/=a,t/=a),(c=e*n+t*i)&&(n-=e*c,i-=t*c),(s=Math.sqrt(n*n+i*i))&&(n/=s,i/=s,c/=s),e*i<t*n&&(e=-e,t=-t,c=-c,a=-a),{translateX:r,translateY:o,rotate:Math.atan2(t,e)*Lr,skewX:Math.atan(c)*Lr,scaleX:a,scaleY:s}}var Wt;function rc(e){let t=new(typeof DOMMatrix=="function"?DOMMatrix:WebKitCSSMatrix)(e+"");return t.isIdentity?Vn:Vr(t.a,t.b,t.c,t.d,t.e,t.f)}function oc(e){return e==null||(Wt||(Wt=document.createElementNS("http://www.w3.org/2000/svg","g")),Wt.setAttribute("transform",e),!(e=Wt.transform.baseVal.consolidate()))?Vn:(e=e.matrix,Vr(e.a,e.b,e.c,e.d,e.e,e.f))}function Ur(e,t,n,i){function r(u){return u.length?u.pop()+" ":""}function o(u,h,d,f,l,p){if(u!==d||h!==f){var g=l.push("translate(",null,t,null,n);p.push({i:g-4,x:xe(u,d)},{i:g-2,x:xe(h,f)})}else(d||f)&&l.push("translate("+d+t+f+n)}function a(u,h,d,f){u!==h?(u-h>180?h+=360:h-u>180&&(u+=360),f.push({i:d.push(r(d)+"rotate(",null,i)-2,x:xe(u,h)})):h&&d.push(r(d)+"rotate("+h+i)}function s(u,h,d,f){u!==h?f.push({i:d.push(r(d)+"skewX(",null,i)-2,x:xe(u,h)}):h&&d.push(r(d)+"skewX("+h+i)}function c(u,h,d,f,l,p){if(u!==d||h!==f){var g=l.push(r(l)+"scale(",null,",",null,")");p.push({i:g-4,x:xe(u,d)},{i:g-2,x:xe(h,f)})}else(d!==1||f!==1)&&l.push(r(l)+"scale("+d+","+f+")")}return function(u,h){var d=[],f=[];return u=e(u),h=e(h),o(u.translateX,u.translateY,h.translateX,h.translateY,d,f),a(u.rotate,h.rotate,d,f),s(u.skewX,h.skewX,d,f),c(u.scaleX,u.scaleY,h.scaleX,h.scaleY,d,f),u=h=null,function(l){for(var p=-1,g=f.length,m;++p<g;)d[(m=f[p]).i]=m.x(l);return d.join("")}}}var Gr=Ur(rc,"px, ","px)","deg)"),jr=Ur(oc,", ",")",")"),ac=1e-12;function zr(e){return((e=Math.exp(e))+1/e)/2}function sc(e){return((e=Math.exp(e))-1/e)/2}function lc(e){return((e=Math.exp(2*e))-1)/(e+1)}var Wr=(function e(t,n,i){function r(o,a){var s=o[0],c=o[1],u=o[2],h=a[0],d=a[1],f=a[2],l=h-s,p=d-c,g=l*l+p*p,m,_;if(g<ac)_=Math.log(f/u)/t,m=function(I){return[s+I*l,c+I*p,u*Math.exp(t*I*_)]};else{var v=Math.sqrt(g),y=(f*f-u*u+i*g)/(2*u*n*v),b=(f*f-u*u-i*g)/(2*f*n*v),R=Math.log(Math.sqrt(y*y+1)-y),N=Math.log(Math.sqrt(b*b+1)-b);_=(N-R)/t,m=function(I){var P=I*_,q=zr(R),L=u/(n*v)*(q*lc(t*P+R)-sc(R));return[s+L*l,c+L*p,u*q/zr(t*P+R)]}}return m.duration=Math.abs(_)*1e3*t/Math.SQRT2,m}return r.rho=function(o){var a=Math.max(.001,+o),s=a*a,c=s*s;return e(a,s,c)},r})(Math.SQRT2,2,4);function Xr(e){return function(t,n){var i=e((t=Vt(t)).h,(n=Vt(n)).h),r=K(t.s,n.s),o=K(t.l,n.l),a=K(t.opacity,n.opacity);return function(s){return t.h=i(s),t.s=r(s),t.l=o(s),t.opacity=a(s),t+""}}}var Ih=Xr(Gn),Rh=Xr(K);function Yr(e){return function(t,n){var i=e((t=Ut(t)).h,(n=Ut(n)).h),r=K(t.c,n.c),o=K(t.l,n.l),a=K(t.opacity,n.opacity);return function(s){return t.h=i(s),t.c=r(s),t.l=o(s),t.opacity=a(s),t+""}}}var Dh=Yr(Gn),Nh=Yr(K);function Zr(e){return(function t(n){n=+n;function i(r,o){var a=e((r=jt(r)).h,(o=jt(o)).h),s=K(r.s,o.s),c=K(r.l,o.l),u=K(r.opacity,o.opacity);return function(h){return r.h=a(h),r.s=s(h),r.l=c(Math.pow(h,n)),r.opacity=u(h),r+""}}return i.gamma=t,i})(1)}var Ph=Zr(Gn),Oh=Zr(K);var Ke=0,_t=0,mt=0,Jr=1e3,Xt,yt,Yt=0,Oe=0,Kt=0,vt=typeof performance=="object"&&performance.now?performance:Date,Qr=typeof window=="object"&&window.requestAnimationFrame?window.requestAnimationFrame.bind(window):function(e){setTimeout(e,17)};function Jt(){return Oe||(Qr(cc),Oe=vt.now()+Kt)}function cc(){Oe=0}function Zt(){this._call=this._time=this._next=null}Zt.prototype=Xn.prototype={constructor:Zt,restart:function(e,t,n){if(typeof e!="function")throw new TypeError("callback is not a function");n=(n==null?Jt():+n)+(t==null?0:+t),!this._next&&yt!==this&&(yt?yt._next=this:Xt=this,yt=this),this._call=e,this._time=n,Wn()},stop:function(){this._call&&(this._call=null,this._time=1/0,Wn())}};function Xn(e,t,n){var i=new Zt;return i.restart(e,t,n),i}function uc(){Jt(),++Ke;for(var e=Xt,t;e;)(t=Oe-e._time)>=0&&e._call.call(void 0,t),e=e._next;--Ke}function Kr(){Oe=(Yt=vt.now())+Kt,Ke=_t=0;try{uc()}finally{Ke=0,dc(),Oe=0}}function fc(){var e=vt.now(),t=e-Yt;t>Jr&&(Kt-=t,Yt=e)}function dc(){for(var e,t=Xt,n,i=1/0;t;)t._call?(i>t._time&&(i=t._time),e=t,t=t._next):(n=t._next,t._next=null,t=e?e._next=n:Xt=n);yt=e,Wn(i)}function Wn(e){if(!Ke){_t&&(_t=clearTimeout(_t));var t=e-Oe;t>24?(e<1/0&&(_t=setTimeout(Kr,Math.ceil(e-vt.now()-Kt)+1)),mt&&(mt=clearInterval(mt))):(mt||(Yt=vt.now(),mt=setInterval(fc,Jr)),Ke=1,Qr(Kr))}}function Yn(e,t,n){var i=new Zt;return t=t==null?0:+t,i.restart(r=>{i.stop(),e(r+t)},t,n),i}function to(e){return((e*=2)<=1?e*e*e:(e-=2)*e*e+2)/2}var Zn=3,Fh=(function e(t){t=+t;function n(i){return Math.pow(i,t)}return n.exponent=e,n})(Zn),Hh=(function e(t){t=+t;function n(i){return 1-Math.pow(1-i,t)}return n.exponent=e,n})(Zn),qh=(function e(t){t=+t;function n(i){return((i*=2)<=1?Math.pow(i,t):2-Math.pow(2-i,t))/2}return n.exponent=e,n})(Zn),hc=Math.PI,Bh=hc/2;function Qt(e){return(Math.pow(2,-10*e)-.0009765625)*1.0009775171065494}var eo=4/11,Vh=6/11,Uh=8/11,Gh=3/4,jh=9/11,Wh=10/11,Xh=15/16,Yh=21/22,Zh=63/64,Kh=1/eo/eo;var Kn=1.70158,Jh=(function e(t){t=+t;function n(i){return(i=+i)*i*(t*(i-1)+i)}return n.overshoot=e,n})(Kn),Qh=(function e(t){t=+t;function n(i){return--i*i*((i+1)*t+i)+1}return n.overshoot=e,n})(Kn),ep=(function e(t){t=+t;function n(i){return((i*=2)<1?i*i*((t+1)*i-t):(i-=2)*i*((t+1)*i+t)+2)/2}return n.overshoot=e,n})(Kn),Je=2*Math.PI,Jn=1,Qn=.3,tp=(function e(t,n){var i=Math.asin(1/(t=Math.max(1,t)))*(n/=Je);function r(o){return t*Qt(- --o)*Math.sin((i-o)/n)}return r.amplitude=function(o){return e(o,n*Je)},r.period=function(o){return e(t,o)},r})(Jn,Qn),np=(function e(t,n){var i=Math.asin(1/(t=Math.max(1,t)))*(n/=Je);function r(o){return 1-t*Qt(o=+o)*Math.sin((o+i)/n)}return r.amplitude=function(o){return e(o,n*Je)},r.period=function(o){return e(t,o)},r})(Jn,Qn),ip=(function e(t,n){var i=Math.asin(1/(t=Math.max(1,t)))*(n/=Je);function r(o){return((o=o*2-1)<0?t*Qt(-o)*Math.sin((i-o)/n):2-t*Qt(o)*Math.sin((i+o)/n))/2}return r.amplitude=function(o){return e(o,n*Je)},r.period=function(o){return e(t,o)},r})(Jn,Qn);var pc=ut("start","end","cancel","interrupt"),gc=[],ro=0,no=1,ei=2,en=3,io=4,ti=5,tn=6;function nn(e,t,n,i,r,o){var a=e.__transition;if(!a)e.__transition={};else if(n in a)return;mc(e,n,{name:t,index:i,group:r,on:pc,tween:gc,time:o.time,delay:o.delay,duration:o.duration,ease:o.ease,timer:null,state:ro})}function ni(e,t){var n=ae(e,t);if(n.state>ro)throw new Error("too late; already scheduled");return n}function fe(e,t){var n=ae(e,t);if(n.state>en)throw new Error("too late; already running");return n}function ae(e,t){var n=e.__transition;if(!n||!(n=n[t]))throw new Error("transition not found");return n}function mc(e,t,n){var i=e.__transition,r;i[t]=n,n.timer=Xn(o,0,n.time);function o(u){n.state=no,n.timer.restart(a,n.delay,n.time),n.delay<=u&&a(u-n.delay)}function a(u){var h,d,f,l;if(n.state!==no)return c();for(h in i)if(l=i[h],l.name===n.name){if(l.state===en)return Yn(a);l.state===io?(l.state=tn,l.timer.stop(),l.on.call("interrupt",e,e.__data__,l.index,l.group),delete i[h]):+h<t&&(l.state=tn,l.timer.stop(),l.on.call("cancel",e,e.__data__,l.index,l.group),delete i[h])}if(Yn(function(){n.state===en&&(n.state=io,n.timer.restart(s,n.delay,n.time),s(u))}),n.state=ei,n.on.call("start",e,e.__data__,n.index,n.group),n.state===ei){for(n.state=en,r=new Array(f=n.tween.length),h=0,d=-1;h<f;++h)(l=n.tween[h].value.call(e,e.__data__,n.index,n.group))&&(r[++d]=l);r.length=d+1}}function s(u){for(var h=u<n.duration?n.ease.call(null,u/n.duration):(n.timer.restart(c),n.state=ti,1),d=-1,f=r.length;++d<f;)r[d].call(e,h);n.state===ti&&(n.on.call("end",e,e.__data__,n.index,n.group),c())}function c(){n.state=tn,n.timer.stop(),delete i[t];for(var u in i)return;delete e.__transition}}function xt(e,t){var n=e.__transition,i,r,o=!0,a;if(n){t=t==null?null:t+"";for(a in n){if((i=n[a]).name!==t){o=!1;continue}r=i.state>ei&&i.state<ti,i.state=tn,i.timer.stop(),i.on.call(r?"interrupt":"cancel",e,e.__data__,i.index,i.group),delete n[a]}o&&delete e.__transition}}function _c(e){return this.each(function(){xt(this,e)})}function yc(e,t){var n,i;return function(){var r=fe(this,e),o=r.tween;if(o!==n){i=n=o;for(var a=0,s=i.length;a<s;++a)if(i[a].name===t){i=i.slice(),i.splice(a,1);break}}r.tween=i}}function vc(e,t,n){var i,r;if(typeof n!="function")throw new Error;return function(){var o=fe(this,e),a=o.tween;if(a!==i){r=(i=a).slice();for(var s={name:t,value:n},c=0,u=r.length;c<u;++c)if(r[c].name===t){r[c]=s;break}c===u&&r.push(s)}o.tween=r}}function xc(e,t){var n=this._id;if(e+="",arguments.length<2){for(var i=ae(this.node(),n).tween,r=0,o=i.length,a;r<o;++r)if((a=i[r]).name===e)return a.value;return null}return this.each((t==null?yc:vc)(n,e,t))}function ii(e,t,n){var i=e._id;return e.each(function(){var r=fe(this,i);(r.value||(r.value={}))[t]=n.apply(this,arguments)}),function(r){return ae(r,i).value[t]}}function oo(e,t){var n;return(typeof t=="number"?xe:t instanceof Pe?jn:(n=Pe(t))?(t=n,jn):Br)(e,t)}function bc(e){return function(){this.removeAttribute(e)}}function wc(e){return function(){this.removeAttributeNS(e.space,e.local)}}function kc(e,t,n){var i,r=n+"",o;return function(){var a=this.getAttribute(e);return a===r?null:a===i?o:o=t(i=a,n)}}function Cc(e,t,n){var i,r=n+"",o;return function(){var a=this.getAttributeNS(e.space,e.local);return a===r?null:a===i?o:o=t(i=a,n)}}function Sc(e,t,n){var i,r,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttribute(e):(a=this.getAttribute(e),c=s+"",a===c?null:a===i&&c===r?o:(r=c,o=t(i=a,s)))}}function Ec(e,t,n){var i,r,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttributeNS(e.space,e.local):(a=this.getAttributeNS(e.space,e.local),c=s+"",a===c?null:a===i&&c===r?o:(r=c,o=t(i=a,s)))}}function Mc(e,t){var n=ft(e),i=n==="transform"?jr:oo;return this.attrTween(e,typeof t=="function"?(n.local?Ec:Sc)(n,i,ii(this,"attr."+e,t)):t==null?(n.local?wc:bc)(n):(n.local?Cc:kc)(n,i,t))}function Ac(e,t){return function(n){this.setAttribute(e,t.call(this,n))}}function Tc(e,t){return function(n){this.setAttributeNS(e.space,e.local,t.call(this,n))}}function $c(e,t){var n,i;function r(){var o=t.apply(this,arguments);return o!==i&&(n=(i=o)&&Tc(e,o)),n}return r._value=t,r}function Ic(e,t){var n,i;function r(){var o=t.apply(this,arguments);return o!==i&&(n=(i=o)&&Ac(e,o)),n}return r._value=t,r}function Rc(e,t){var n="attr."+e;if(arguments.length<2)return(n=this.tween(n))&&n._value;if(t==null)return this.tween(n,null);if(typeof t!="function")throw new Error;var i=ft(e);return this.tween(n,(i.local?$c:Ic)(i,t))}function Dc(e,t){return function(){ni(this,e).delay=+t.apply(this,arguments)}}function Nc(e,t){return t=+t,function(){ni(this,e).delay=t}}function Pc(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?Dc:Nc)(t,e)):ae(this.node(),t).delay}function Oc(e,t){return function(){fe(this,e).duration=+t.apply(this,arguments)}}function Lc(e,t){return t=+t,function(){fe(this,e).duration=t}}function zc(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?Oc:Lc)(t,e)):ae(this.node(),t).duration}function Fc(e,t){if(typeof t!="function")throw new Error;return function(){fe(this,e).ease=t}}function Hc(e){var t=this._id;return arguments.length?this.each(Fc(t,e)):ae(this.node(),t).ease}function qc(e,t){return function(){var n=t.apply(this,arguments);if(typeof n!="function")throw new Error;fe(this,e).ease=n}}function Bc(e){if(typeof e!="function")throw new Error;return this.each(qc(this._id,e))}function Vc(e){typeof e!="function"&&(e=Tn(e));for(var t=this._groups,n=t.length,i=new Array(n),r=0;r<n;++r)for(var o=t[r],a=o.length,s=i[r]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new we(i,this._parents,this._name,this._id)}function Uc(e){if(e._id!==this._id)throw new Error;for(var t=this._groups,n=e._groups,i=t.length,r=n.length,o=Math.min(i,r),a=new Array(i),s=0;s<o;++s)for(var c=t[s],u=n[s],h=c.length,d=a[s]=new Array(h),f,l=0;l<h;++l)(f=c[l]||u[l])&&(d[l]=f);for(;s<i;++s)a[s]=t[s];return new we(a,this._parents,this._name,this._id)}function Gc(e){return(e+"").trim().split(/^|\s+/).every(function(t){var n=t.indexOf(".");return n>=0&&(t=t.slice(0,n)),!t||t==="start"})}function jc(e,t,n){var i,r,o=Gc(t)?ni:fe;return function(){var a=o(this,e),s=a.on;s!==i&&(r=(i=s).copy()).on(t,n),a.on=r}}function Wc(e,t){var n=this._id;return arguments.length<2?ae(this.node(),n).on.on(e):this.each(jc(n,e,t))}function Xc(e){return function(){var t=this.parentNode;for(var n in this.__transition)if(+n!==e)return;t&&t.removeChild(this)}}function Yc(){return this.on("end.remove",Xc(this._id))}function Zc(e){var t=this._name,n=this._id;typeof e!="function"&&(e=zt(e));for(var i=this._groups,r=i.length,o=new Array(r),a=0;a<r;++a)for(var s=i[a],c=s.length,u=o[a]=new Array(c),h,d,f=0;f<c;++f)(h=s[f])&&(d=e.call(h,h.__data__,f,s))&&("__data__"in h&&(d.__data__=h.__data__),u[f]=d,nn(u[f],t,n,f,u,ae(h,n)));return new we(o,this._parents,t,n)}function Kc(e){var t=this._name,n=this._id;typeof e!="function"&&(e=An(e));for(var i=this._groups,r=i.length,o=[],a=[],s=0;s<r;++s)for(var c=i[s],u=c.length,h,d=0;d<u;++d)if(h=c[d]){for(var f=e.call(h,h.__data__,d,c),l,p=ae(h,n),g=0,m=f.length;g<m;++g)(l=f[g])&&nn(l,t,n,g,f,p);o.push(f),a.push(h)}return new we(o,a,t,n)}var Jc=$e.prototype.constructor;function Qc(){return new Jc(this._groups,this._parents)}function eu(e,t){var n,i,r;return function(){var o=Te(this,e),a=(this.style.removeProperty(e),Te(this,e));return o===a?null:o===n&&a===i?r:r=t(n=o,i=a)}}function ao(e){return function(){this.style.removeProperty(e)}}function tu(e,t,n){var i,r=n+"",o;return function(){var a=Te(this,e);return a===r?null:a===i?o:o=t(i=a,n)}}function nu(e,t,n){var i,r,o;return function(){var a=Te(this,e),s=n(this),c=s+"";return s==null&&(c=s=(this.style.removeProperty(e),Te(this,e))),a===c?null:a===i&&c===r?o:(r=c,o=t(i=a,s))}}function iu(e,t){var n,i,r,o="style."+t,a="end."+o,s;return function(){var c=fe(this,e),u=c.on,h=c.value[o]==null?s||(s=ao(t)):void 0;(u!==n||r!==h)&&(i=(n=u).copy()).on(a,r=h),c.on=i}}function ru(e,t,n){var i=(e+="")=="transform"?Gr:oo;return t==null?this.styleTween(e,eu(e,i)).on("end.style."+e,ao(e)):typeof t=="function"?this.styleTween(e,nu(e,i,ii(this,"style."+e,t))).each(iu(this._id,e)):this.styleTween(e,tu(e,i,t),n).on("end.style."+e,null)}function ou(e,t,n){return function(i){this.style.setProperty(e,t.call(this,i),n)}}function au(e,t,n){var i,r;function o(){var a=t.apply(this,arguments);return a!==r&&(i=(r=a)&&ou(e,a,n)),i}return o._value=t,o}function su(e,t,n){var i="style."+(e+="");if(arguments.length<2)return(i=this.tween(i))&&i._value;if(t==null)return this.tween(i,null);if(typeof t!="function")throw new Error;return this.tween(i,au(e,t,n??""))}function lu(e){return function(){this.textContent=e}}function cu(e){return function(){var t=e(this);this.textContent=t??""}}function uu(e){return this.tween("text",typeof e=="function"?cu(ii(this,"text",e)):lu(e==null?"":e+""))}function fu(e){return function(t){this.textContent=e.call(this,t)}}function du(e){var t,n;function i(){var r=e.apply(this,arguments);return r!==n&&(t=(n=r)&&fu(r)),t}return i._value=e,i}function hu(e){var t="text";if(arguments.length<1)return(t=this.tween(t))&&t._value;if(e==null)return this.tween(t,null);if(typeof e!="function")throw new Error;return this.tween(t,du(e))}function pu(){for(var e=this._name,t=this._id,n=so(),i=this._groups,r=i.length,o=0;o<r;++o)for(var a=i[o],s=a.length,c,u=0;u<s;++u)if(c=a[u]){var h=ae(c,t);nn(c,e,n,u,a,{time:h.time+h.delay+h.duration,delay:0,duration:h.duration,ease:h.ease})}return new we(i,this._parents,e,n)}function gu(){var e,t,n=this,i=n._id,r=n.size();return new Promise(function(o,a){var s={value:a},c={value:function(){--r===0&&o()}};n.each(function(){var u=fe(this,i),h=u.on;h!==e&&(t=(e=h).copy(),t._.cancel.push(s),t._.interrupt.push(s),t._.end.push(c)),u.on=t}),r===0&&o()})}var mu=0;function we(e,t,n,i){this._groups=e,this._parents=t,this._name=n,this._id=i}function _u(e){return $e().transition(e)}function so(){return++mu}var be=$e.prototype;we.prototype=_u.prototype={constructor:we,select:Zc,selectAll:Kc,selectChild:be.selectChild,selectChildren:be.selectChildren,filter:Vc,merge:Uc,selection:Qc,transition:pu,call:be.call,nodes:be.nodes,node:be.node,size:be.size,empty:be.empty,each:be.each,on:Wc,attr:Mc,attrTween:Rc,style:ru,styleTween:su,text:uu,textTween:hu,remove:Yc,tween:xc,delay:Pc,duration:zc,ease:Hc,easeVarying:Bc,end:gu,[Symbol.iterator]:be[Symbol.iterator]};var yu={time:null,delay:0,duration:250,ease:to};function vu(e,t){for(var n;!(n=e.__transition)||!(n=n[t]);)if(!(e=e.parentNode))throw new Error(`transition ${t} not found`);return n}function xu(e){var t,n;e instanceof we?(t=e._id,e=e._name):(t=so(),(n=yu).time=Jt(),e=e==null?null:e+"");for(var i=this._groups,r=i.length,o=0;o<r;++o)for(var a=i[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&nn(c,e,t,u,a,n||vu(c,t));return new we(i,this._parents,e,t)}$e.prototype.interrupt=_c;$e.prototype.transition=xu;var bt=Math.PI,ri=2*bt,Le=1e-6,bu=ri-Le;function lo(e){this._+=e[0];for(let t=1,n=e.length;t<n;++t)this._+=arguments[t]+e[t]}function wu(e){let t=Math.floor(e);if(!(t>=0))throw new Error(`invalid digits: ${e}`);if(t>15)return lo;let n=10**t;return function(i){this._+=i[0];for(let r=1,o=i.length;r<o;++r)this._+=Math.round(arguments[r]*n)/n+i[r]}}function co(e,t,n,i){return e===n&&t===i}function ku(e){let t=Math.floor(e);if(!(t<=15))return co;let n=10**t,i=function(r){return Math.round(r*n)};return function(r,o,a,s){return i(r)===i(a)&&i(o)===i(s)}}var Qe=class{constructor(t){this._x0=this._y0=this._x1=this._y1=null,this._="",this._append=t==null?lo:wu(t),this._equal=t==null?co:ku(t)}moveTo(t,n){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}`}closePath(){this._x1!==null&&(this._x1=this._x0,this._y1=this._y0,this._append`Z`)}lineTo(t,n){this._append`L${this._x1=+t},${this._y1=+n}`}quadraticCurveTo(t,n,i,r){this._append`Q${+t},${+n},${this._x1=+i},${this._y1=+r}`}bezierCurveTo(t,n,i,r,o,a){this._append`C${+t},${+n},${+i},${+r},${this._x1=+o},${this._y1=+a}`}arcTo(t,n,i,r,o){if(t=+t,n=+n,i=+i,r=+r,o=+o,o<0)throw new Error(`negative radius: ${o}`);let a=this._x1,s=this._y1,c=i-t,u=r-n,h=a-t,d=s-n,f=h*h+d*d;if(this._x1===null)this._append`M${this._x1=t},${this._y1=n}`;else if(f>Le)if(!(Math.abs(d*c-u*h)>Le)||!o)this._append`L${this._x1=t},${this._y1=n}`;else{let l=i-a,p=r-s,g=c*c+u*u,m=l*l+p*p,_=Math.sqrt(g),v=Math.sqrt(f),y=o*Math.tan((bt-Math.acos((g+f-m)/(2*_*v)))/2),b=y/v,R=y/_;Math.abs(b-1)>Le&&this._append`L${t+b*h},${n+b*d}`,this._append`A${o},${o},0,0,${+(d*l>h*p)},${this._x1=t+R*c},${this._y1=n+R*u}`}}arc(t,n,i,r,o,a){if(t=+t,n=+n,i=+i,a=!!a,i<0)throw new Error(`negative radius: ${i}`);let s=i*Math.cos(r),c=i*Math.sin(r),u=t+s,h=n+c,d=1^a,f=a?r-o:o-r;if(this._x1===null?this._append`M${u},${h}`:(Math.abs(this._x1-u)>Le||Math.abs(this._y1-h)>Le)&&this._append`L${u},${h}`,!!i){if(f<0&&(f=f%ri+ri),f>bu)this._append`A${i},${i},0,1,${d},${t-s},${n-c}A${i},${i},0,1,${d},${this._x1=u},${this._y1=h}`;else if(f>Le){let l=t+i*Math.cos(o),p=n+i*Math.sin(o);if(f>=bt&&this._equal(u,h,l,p)){f/=2;let g=r+f;this._append`A${i},${i},0,${+(f>=bt)},${d},${t+i*Math.cos(g)},${n+i*Math.sin(g)}`}this._append`A${i},${i},0,${+(f>=bt)},${d},${this._x1=l},${this._y1=p}`}}}rect(t,n,i,r){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}h${i=+i}v${+r}h${-i}Z`}toString(){return this._}};function Cu(){return new Qe}Cu.prototype=Qe.prototype;function Su(e){var t=0,n=e.children,i=n&&n.length;if(!i)t=1;else for(;--i>=0;)t+=n[i].value;e.value=t}function Eu(){return this.eachAfter(Su)}function Mu(e,t){let n=-1;for(let i of this)e.call(t,i,++n,this);return this}function Au(e,t){for(var n=this,i=[n],r,o,a=-1;n=i.pop();)if(e.call(t,n,++a,this),r=n.children)for(o=r.length-1;o>=0;--o)i.push(r[o]);return this}function Tu(e,t){for(var n=this,i=[n],r=[],o,a,s,c=-1;n=i.pop();)if(r.push(n),o=n.children)for(a=0,s=o.length;a<s;++a)i.push(o[a]);for(;n=r.pop();)e.call(t,n,++c,this);return this}function $u(e,t){let n=-1;for(let i of this)if(e.call(t,i,++n,this))return i}function Iu(e){return this.eachAfter(function(t){for(var n=+e(t.data)||0,i=t.children,r=i&&i.length;--r>=0;)n+=i[r].value;t.value=n})}function Ru(e){return this.eachBefore(function(t){t.children&&t.children.sort(e)})}function Du(e){for(var t=this,n=Nu(t,e),i=[t];t!==n;)t=t.parent,i.push(t);for(var r=i.length;e!==n;)i.splice(r,0,e),e=e.parent;return i}function Nu(e,t){if(e===t)return e;var n=e.ancestors(),i=t.ancestors(),r=null;for(e=n.pop(),t=i.pop();e===t;)r=e,e=n.pop(),t=i.pop();return r}function Pu(){for(var e=this,t=[e];e=e.parent;)t.push(e);return t}function Ou(){return Array.from(this)}function Lu(){var e=[];return this.eachBefore(function(t){t.children||e.push(t)}),e}function zu(){var e=this,t=[];return e.each(function(n){n!==e&&t.push({source:n.parent,target:n})}),t}function*Fu(){var e=this,t,n=[e],i,r,o;do for(t=n.reverse(),n=[];e=t.pop();)if(yield e,i=e.children)for(r=0,o=i.length;r<o;++r)n.push(i[r]);while(n.length)}function ze(e,t){e instanceof Map?(e=[void 0,e],t===void 0&&(t=Bu)):t===void 0&&(t=qu);for(var n=new wt(e),i,r=[n],o,a,s,c;i=r.pop();)if((a=t(i.data))&&(c=(a=Array.from(a)).length))for(i.children=a,s=c-1;s>=0;--s)r.push(o=a[s]=new wt(a[s])),o.parent=i,o.depth=i.depth+1;return n.eachBefore(Uu)}function Hu(){return ze(this).eachBefore(Vu)}function qu(e){return e.children}function Bu(e){return Array.isArray(e)?e[1]:null}function Vu(e){e.data.value!==void 0&&(e.value=e.data.value),e.data=e.data.data}function Uu(e){var t=0;do e.height=t;while((e=e.parent)&&e.height<++t)}function wt(e){this.data=e,this.depth=this.height=0,this.parent=null}wt.prototype=ze.prototype={constructor:wt,count:Eu,each:Mu,eachAfter:Tu,eachBefore:Au,find:$u,sum:Iu,sort:Ru,path:Du,ancestors:Pu,descendants:Ou,leaves:Lu,links:zu,copy:Hu,[Symbol.iterator]:Fu};function uo(e,t,n,i,r){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(i-t)/e.value;++s<c;)a=o[s],a.y0=n,a.y1=r,a.x0=t,a.x1=t+=a.value*u}function Gu(e,t){return e.parent===t.parent?1:2}function oi(e){var t=e.children;return t?t[0]:e.t}function ai(e){var t=e.children;return t?t[t.length-1]:e.t}function ju(e,t,n){var i=n/(t.i-e.i);t.c-=i,t.s+=n,e.c+=i,t.z+=n,t.m+=n}function Wu(e){for(var t=0,n=0,i=e.children,r=i.length,o;--r>=0;)o=i[r],o.z+=t,o.m+=t,t+=o.s+(n+=o.c)}function Xu(e,t,n){return e.a.parent===t.parent?e.a:n}function rn(e,t){this._=e,this.parent=null,this.children=null,this.A=null,this.a=this,this.z=0,this.m=0,this.c=0,this.s=0,this.t=null,this.i=t}rn.prototype=Object.create(wt.prototype);function Yu(e){for(var t=new rn(e,0),n,i=[t],r,o,a,s;n=i.pop();)if(o=n._.children)for(n.children=new Array(s=o.length),a=s-1;a>=0;--a)i.push(r=n.children[a]=new rn(o[a],a)),r.parent=n;return(t.parent=new rn(null,0)).children=[t],t}function fo(){var e=Gu,t=1,n=1,i=null;function r(u){var h=Yu(u);if(h.eachAfter(o),h.parent.m=-h.z,h.eachBefore(a),i)u.eachBefore(c);else{var d=u,f=u,l=u;u.eachBefore(function(v){v.x<d.x&&(d=v),v.x>f.x&&(f=v),v.depth>l.depth&&(l=v)});var p=d===f?1:e(d,f)/2,g=p-d.x,m=t/(f.x+p+g),_=n/(l.depth||1);u.eachBefore(function(v){v.x=(v.x+g)*m,v.y=v.depth*_})}return u}function o(u){var h=u.children,d=u.parent.children,f=u.i?d[u.i-1]:null;if(h){Wu(u);var l=(h[0].z+h[h.length-1].z)/2;f?(u.z=f.z+e(u._,f._),u.m=u.z-l):u.z=l}else f&&(u.z=f.z+e(u._,f._));u.parent.A=s(u,f,u.parent.A||d[0])}function a(u){u._.x=u.z+u.parent.m,u.m+=u.parent.m}function s(u,h,d){if(h){for(var f=u,l=u,p=h,g=f.parent.children[0],m=f.m,_=l.m,v=p.m,y=g.m,b;p=ai(p),f=oi(f),p&&f;)g=oi(g),l=ai(l),l.a=u,b=p.z+v-f.z-m+e(p._,f._),b>0&&(ju(Xu(p,u,d),u,b),m+=b,_+=b),v+=p.m,m+=f.m,y+=g.m,_+=l.m;p&&!ai(l)&&(l.t=p,l.m+=v-_),f&&!oi(g)&&(g.t=f,g.m+=m-y,d=u)}return d}function c(u){u.x*=t,u.y=u.depth*n}return r.separation=function(u){return arguments.length?(e=u,r):e},r.size=function(u){return arguments.length?(i=!1,t=+u[0],n=+u[1],r):i?null:[t,n]},r.nodeSize=function(u){return arguments.length?(i=!0,t=+u[0],n=+u[1],r):i?[t,n]:null},r}function ho(e,t,n,i,r){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(r-n)/e.value;++s<c;)a=o[s],a.x0=t,a.x1=i,a.y0=n,a.y1=n+=a.value*u}var po=(1+Math.sqrt(5))/2;function go(e,t,n,i,r,o){for(var a=[],s=t.children,c,u,h=0,d=0,f=s.length,l,p,g=t.value,m,_,v,y,b,R,N;h<f;){l=r-n,p=o-i;do m=s[d++].value;while(!m&&d<f);for(_=v=m,R=Math.max(p/l,l/p)/(g*e),N=m*m*R,b=Math.max(v/N,N/_);d<f;++d){if(m+=u=s[d].value,u<_&&(_=u),u>v&&(v=u),N=m*m*R,y=Math.max(v/N,N/_),y>b){m-=u;break}b=y}a.push(c={value:m,dice:l<p,children:s.slice(h,d)}),c.dice?uo(c,n,i,r,g?i+=p*m/g:o):ho(c,n,i,g?n+=l*m/g:r,o),g-=m,h=d}return a}var hp=(function e(t){function n(i,r,o,a,s){go(t,i,r,o,a,s)}return n.ratio=function(i){return e((i=+i)>1?i:1)},n})(po);var pp=(function e(t){function n(i,r,o,a,s){if((c=i._squarify)&&c.ratio===t)for(var c,u,h,d,f=-1,l,p=c.length,g=i.value;++f<p;){for(u=c[f],h=u.children,d=u.value=0,l=h.length;d<l;++d)u.value+=h[d].value;u.dice?uo(u,r,o,a,g?o+=(s-o)*u.value/g:s):ho(u,r,o,g?r+=(a-r)*u.value/g:a,s),g-=u.value}else i._squarify=c=go(t,i,r,o,a,s),c.ratio=t}return n.ratio=function(i){return e((i=+i)>1?i:1)},n})(po);function et(e){return function(){return e}}var Zu=Math.cos;var li=Math.sin,tt=Math.sqrt,mo=1e-12,on=Math.PI,_p=on/2,bo=2*on;function Ku(e){let t=3;return e.digits=function(n){if(!arguments.length)return t;if(n==null)t=null;else{let i=Math.floor(n);if(!(i>=0))throw new RangeError(`invalid digits: ${n}`);t=i}return e},()=>new Qe(t)}var yp=Array.prototype.slice;function Ju(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function wo(e){this._context=e}wo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:this._context.lineTo(e,t);break}}};function ko(e){return new wo(e)}function Qu(e){return e[0]}function ef(e){return e[1]}function ui(e,t){var n=et(!0),i=null,r=ko,o=null,a=Ku(s);e=typeof e=="function"?e:e===void 0?Qu:et(e),t=typeof t=="function"?t:t===void 0?ef:et(t);function s(c){var u,h=(c=Ju(c)).length,d,f=!1,l;for(i==null&&(o=r(l=a())),u=0;u<=h;++u)!(u<h&&n(d=c[u],u,c))===f&&((f=!f)?o.lineStart():o.lineEnd()),f&&o.point(+e(d,u,c),+t(d,u,c));if(l)return o=null,l+""||null}return s.x=function(c){return arguments.length?(e=typeof c=="function"?c:et(+c),s):e},s.y=function(c){return arguments.length?(t=typeof c=="function"?c:et(+c),s):t},s.defined=function(c){return arguments.length?(n=typeof c=="function"?c:et(!!c),s):n},s.curve=function(c){return arguments.length?(r=c,i!=null&&(o=r(i)),s):r},s.context=function(c){return arguments.length?(c==null?i=o=null:o=r(i=c),s):i},s}var vp=tf(ko);function Co(e){this._curve=e}Co.prototype={areaStart:function(){this._curve.areaStart()},areaEnd:function(){this._curve.areaEnd()},lineStart:function(){this._curve.lineStart()},lineEnd:function(){this._curve.lineEnd()},point:function(e,t){this._curve.point(t*Math.sin(e),t*-Math.cos(e))}};function tf(e){function t(n){return new Co(e(n))}return t._curve=e,t}var xp=tt(3);var nf=tt(1/3),bp=nf*2;var So=li(on/10)/li(7*on/10),wp=li(bo/10)*So,kp=-Zu(bo/10)*So;var Cp=tt(3);var Sp=tt(3);var Ep=tt(3)/2,rf=1/tt(12),Mp=(rf/2+1)*3;function Ee(){}function an(e,t,n){e._context.bezierCurveTo((2*e._x0+e._x1)/3,(2*e._y0+e._y1)/3,(e._x0+2*e._x1)/3,(e._y0+2*e._y1)/3,(e._x0+4*e._x1+t)/6,(e._y0+4*e._y1+n)/6)}function ln(e){this._context=e}ln.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){switch(this._point){case 3:an(this,this._x1,this._y1);case 2:this._context.lineTo(this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,this._context.lineTo((5*this._x0+this._x1)/6,(5*this._y0+this._y1)/6);default:an(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Eo(e){return new ln(e)}function of(e){this._context=e}of.prototype={areaStart:Ee,areaEnd:Ee,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._y0=this._y1=this._y2=this._y3=this._y4=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x2,this._y2),this._context.closePath();break}case 2:{this._context.moveTo((this._x2+2*this._x3)/3,(this._y2+2*this._y3)/3),this._context.lineTo((this._x3+2*this._x2)/3,(this._y3+2*this._y2)/3),this._context.closePath();break}case 3:{this.point(this._x2,this._y2),this.point(this._x3,this._y3),this.point(this._x4,this._y4);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x2=e,this._y2=t;break;case 1:this._point=2,this._x3=e,this._y3=t;break;case 2:this._point=3,this._x4=e,this._y4=t,this._context.moveTo((this._x0+4*this._x1+e)/6,(this._y0+4*this._y1+t)/6);break;default:an(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function af(e){this._context=e}af.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3;var n=(this._x0+4*this._x1+e)/6,i=(this._y0+4*this._y1+t)/6;this._line?this._context.lineTo(n,i):this._context.moveTo(n,i);break;case 3:this._point=4;default:an(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Mo(e,t){this._basis=new ln(e),this._beta=t}Mo.prototype={lineStart:function(){this._x=[],this._y=[],this._basis.lineStart()},lineEnd:function(){var e=this._x,t=this._y,n=e.length-1;if(n>0)for(var i=e[0],r=t[0],o=e[n]-i,a=t[n]-r,s=-1,c;++s<=n;)c=s/n,this._basis.point(this._beta*e[s]+(1-this._beta)*(i+c*o),this._beta*t[s]+(1-this._beta)*(r+c*a));this._x=this._y=null,this._basis.lineEnd()},point:function(e,t){this._x.push(+e),this._y.push(+t)}};var Ap=(function e(t){function n(i){return t===1?new ln(i):new Mo(i,t)}return n.beta=function(i){return e(+i)},n})(.85);function sn(e,t,n){e._context.bezierCurveTo(e._x1+e._k*(e._x2-e._x0),e._y1+e._k*(e._y2-e._y0),e._x2+e._k*(e._x1-t),e._y2+e._k*(e._y1-n),e._x2,e._y2)}function fi(e,t){this._context=e,this._k=(1-t)/6}fi.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:sn(this,this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2,this._x1=e,this._y1=t;break;case 2:this._point=3;default:sn(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Tp=(function e(t){function n(i){return new fi(i,t)}return n.tension=function(i){return e(+i)},n})(0);function di(e,t){this._context=e,this._k=(1-t)/6}di.prototype={areaStart:Ee,areaEnd:Ee,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:sn(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var $p=(function e(t){function n(i){return new di(i,t)}return n.tension=function(i){return e(+i)},n})(0);function hi(e,t){this._context=e,this._k=(1-t)/6}hi.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:sn(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Ip=(function e(t){function n(i){return new hi(i,t)}return n.tension=function(i){return e(+i)},n})(0);function pi(e,t,n){var i=e._x1,r=e._y1,o=e._x2,a=e._y2;if(e._l01_a>mo){var s=2*e._l01_2a+3*e._l01_a*e._l12_a+e._l12_2a,c=3*e._l01_a*(e._l01_a+e._l12_a);i=(i*s-e._x0*e._l12_2a+e._x2*e._l01_2a)/c,r=(r*s-e._y0*e._l12_2a+e._y2*e._l01_2a)/c}if(e._l23_a>mo){var u=2*e._l23_2a+3*e._l23_a*e._l12_a+e._l12_2a,h=3*e._l23_a*(e._l23_a+e._l12_a);o=(o*u+e._x1*e._l23_2a-t*e._l12_2a)/h,a=(a*u+e._y1*e._l23_2a-n*e._l12_2a)/h}e._context.bezierCurveTo(i,r,o,a,e._x2,e._y2)}function Ao(e,t){this._context=e,this._alpha=t}Ao.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:this.point(this._x2,this._y2);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,i=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+i*i,this._alpha))}switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3;default:pi(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Rp=(function e(t){function n(i){return t?new Ao(i,t):new fi(i,0)}return n.alpha=function(i){return e(+i)},n})(.5);function To(e,t){this._context=e,this._alpha=t}To.prototype={areaStart:Ee,areaEnd:Ee,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,i=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+i*i,this._alpha))}switch(this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:pi(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Dp=(function e(t){function n(i){return t?new To(i,t):new di(i,0)}return n.alpha=function(i){return e(+i)},n})(.5);function $o(e,t){this._context=e,this._alpha=t}$o.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,i=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+i*i,this._alpha))}switch(this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:pi(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Np=(function e(t){function n(i){return t?new $o(i,t):new hi(i,0)}return n.alpha=function(i){return e(+i)},n})(.5);function sf(e){this._context=e}sf.prototype={areaStart:Ee,areaEnd:Ee,lineStart:function(){this._point=0},lineEnd:function(){this._point&&this._context.closePath()},point:function(e,t){e=+e,t=+t,this._point?this._context.lineTo(e,t):(this._point=1,this._context.moveTo(e,t))}};function _o(e){return e<0?-1:1}function yo(e,t,n){var i=e._x1-e._x0,r=t-e._x1,o=(e._y1-e._y0)/(i||r<0&&-0),a=(n-e._y1)/(r||i<0&&-0),s=(o*r+a*i)/(i+r);return(_o(o)+_o(a))*Math.min(Math.abs(o),Math.abs(a),.5*Math.abs(s))||0}function vo(e,t){var n=e._x1-e._x0;return n?(3*(e._y1-e._y0)/n-t)/2:t}function si(e,t,n){var i=e._x0,r=e._y0,o=e._x1,a=e._y1,s=(o-i)/3;e._context.bezierCurveTo(i+s,r+s*t,o-s,a-s*n,o,a)}function ci(e){this._context=e}ci.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=this._t0=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x1,this._y1);break;case 3:si(this,this._t0,vo(this,this._t0));break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){var n=NaN;if(e=+e,t=+t,!(e===this._x1&&t===this._y1)){switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,si(this,vo(this,n=yo(this,e,t)),n);break;default:si(this,this._t0,n=yo(this,e,t));break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t,this._t0=n}}};function Io(e){this._context=new Ro(e)}(Io.prototype=Object.create(ci.prototype)).point=function(e,t){ci.prototype.point.call(this,t,e)};function Ro(e){this._context=e}Ro.prototype={moveTo:function(e,t){this._context.moveTo(t,e)},closePath:function(){this._context.closePath()},lineTo:function(e,t){this._context.lineTo(t,e)},bezierCurveTo:function(e,t,n,i,r,o){this._context.bezierCurveTo(t,e,i,n,o,r)}};function Do(e){return new Io(e)}function lf(e){this._context=e}lf.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=[],this._y=[]},lineEnd:function(){var e=this._x,t=this._y,n=e.length;if(n)if(this._line?this._context.lineTo(e[0],t[0]):this._context.moveTo(e[0],t[0]),n===2)this._context.lineTo(e[1],t[1]);else for(var i=xo(e),r=xo(t),o=0,a=1;a<n;++o,++a)this._context.bezierCurveTo(i[0][o],r[0][o],i[1][o],r[1][o],e[a],t[a]);(this._line||this._line!==0&&n===1)&&this._context.closePath(),this._line=1-this._line,this._x=this._y=null},point:function(e,t){this._x.push(+e),this._y.push(+t)}};function xo(e){var t,n=e.length-1,i,r=new Array(n),o=new Array(n),a=new Array(n);for(r[0]=0,o[0]=2,a[0]=e[0]+2*e[1],t=1;t<n-1;++t)r[t]=1,o[t]=4,a[t]=4*e[t]+2*e[t+1];for(r[n-1]=2,o[n-1]=7,a[n-1]=8*e[n-1]+e[n],t=1;t<n;++t)i=r[t]/o[t-1],o[t]-=i,a[t]-=i*a[t-1];for(r[n-1]=a[n-1]/o[n-1],t=n-2;t>=0;--t)r[t]=(a[t]-r[t+1])/o[t];for(o[n-1]=(e[n]+r[n-1])/2,t=0;t<n-1;++t)o[t]=2*e[t+1]-r[t+1];return[r,o]}function cf(e,t){this._context=e,this._t=t}cf.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=this._y=NaN,this._point=0},lineEnd:function(){0<this._t&&this._t<1&&this._point===2&&this._context.lineTo(this._x,this._y),(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line>=0&&(this._t=1-this._t,this._line=1-this._line)},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:{if(this._t<=0)this._context.lineTo(this._x,t),this._context.lineTo(e,t);else{var n=this._x*(1-this._t)+e*this._t;this._context.lineTo(n,this._y),this._context.lineTo(n,t)}break}}this._x=e,this._y=t}};var cn=e=>()=>e;function uf(e,{sourceEvent:t,target:n,transform:i,dispatch:r}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},target:{value:n,enumerable:!0,configurable:!0},transform:{value:i,enumerable:!0,configurable:!0},_:{value:r}})}function ke(e,t,n){this.k=e,this.x=t,this.y=n}ke.prototype={constructor:ke,scale:function(e){return e===1?this:new ke(this.k*e,this.x,this.y)},translate:function(e,t){return e===0&t===0?this:new ke(this.k,this.x+this.k*e,this.y+this.k*t)},apply:function(e){return[e[0]*this.k+this.x,e[1]*this.k+this.y]},applyX:function(e){return e*this.k+this.x},applyY:function(e){return e*this.k+this.y},invert:function(e){return[(e[0]-this.x)/this.k,(e[1]-this.y)/this.k]},invertX:function(e){return(e-this.x)/this.k},invertY:function(e){return(e-this.y)/this.k},rescaleX:function(e){return e.copy().domain(e.range().map(this.invertX,this).map(e.invert,e))},rescaleY:function(e){return e.copy().domain(e.range().map(this.invertY,this).map(e.invert,e))},toString:function(){return"translate("+this.x+","+this.y+") scale("+this.k+")"}};var Ct=new ke(1,0,0);un.prototype=ke.prototype;function un(e){for(;!e.__zoom;)if(!(e=e.parentNode))return Ct;return e.__zoom}function gi(e){e.stopImmediatePropagation()}function kt(e){e.preventDefault(),e.stopImmediatePropagation()}function ff(e){return(!e.ctrlKey||e.type==="wheel")&&!e.button}function df(){var e=this;return e instanceof SVGElement?(e=e.ownerSVGElement||e,e.hasAttribute("viewBox")?(e=e.viewBox.baseVal,[[e.x,e.y],[e.x+e.width,e.y+e.height]]):[[0,0],[e.width.baseVal.value,e.height.baseVal.value]]):[[0,0],[e.clientWidth,e.clientHeight]]}function No(){return this.__zoom||Ct}function hf(e){return-e.deltaY*(e.deltaMode===1?.05:e.deltaMode?1:.002)*(e.ctrlKey?10:1)}function pf(){return navigator.maxTouchPoints||"ontouchstart"in this}function gf(e,t,n){var i=e.invertX(t[0][0])-n[0][0],r=e.invertX(t[1][0])-n[1][0],o=e.invertY(t[0][1])-n[0][1],a=e.invertY(t[1][1])-n[1][1];return e.translate(r>i?(i+r)/2:Math.min(0,i)||Math.max(0,r),a>o?(o+a)/2:Math.min(0,o)||Math.max(0,a))}function Po(){var e=ff,t=df,n=gf,i=hf,r=pf,o=[0,1/0],a=[[-1/0,-1/0],[1/0,1/0]],s=250,c=Wr,u=ut("start","zoom","end"),h,d,f,l=500,p=150,g=0,m=10;function _(x){x.property("__zoom",No).on("wheel.zoom",P,{passive:!1}).on("mousedown.zoom",q).on("dblclick.zoom",L).filter(r).on("touchstart.zoom",D).on("touchmove.zoom",F).on("touchend.zoom touchcancel.zoom",U).style("-webkit-tap-highlight-color","rgba(0,0,0,0)")}_.transform=function(x,A,k,w){var C=x.selection?x.selection():x;C.property("__zoom",No),x!==C?R(x,A,k,w):C.interrupt().each(function(){N(this,arguments).event(w).start().zoom(null,typeof A=="function"?A.apply(this,arguments):A).end()})},_.scaleBy=function(x,A,k,w){_.scaleTo(x,function(){var C=this.__zoom.k,E=typeof A=="function"?A.apply(this,arguments):A;return C*E},k,w)},_.scaleTo=function(x,A,k,w){_.transform(x,function(){var C=t.apply(this,arguments),E=this.__zoom,M=k==null?b(C):typeof k=="function"?k.apply(this,arguments):k,$=E.invert(M),T=typeof A=="function"?A.apply(this,arguments):A;return n(y(v(E,T),M,$),C,a)},k,w)},_.translateBy=function(x,A,k,w){_.transform(x,function(){return n(this.__zoom.translate(typeof A=="function"?A.apply(this,arguments):A,typeof k=="function"?k.apply(this,arguments):k),t.apply(this,arguments),a)},null,w)},_.translateTo=function(x,A,k,w,C){_.transform(x,function(){var E=t.apply(this,arguments),M=this.__zoom,$=w==null?b(E):typeof w=="function"?w.apply(this,arguments):w;return n(Ct.translate($[0],$[1]).scale(M.k).translate(typeof A=="function"?-A.apply(this,arguments):-A,typeof k=="function"?-k.apply(this,arguments):-k),E,a)},w,C)};function v(x,A){return A=Math.max(o[0],Math.min(o[1],A)),A===x.k?x:new ke(A,x.x,x.y)}function y(x,A,k){var w=A[0]-k[0]*x.k,C=A[1]-k[1]*x.k;return w===x.x&&C===x.y?x:new ke(x.k,w,C)}function b(x){return[(+x[0][0]+ +x[1][0])/2,(+x[0][1]+ +x[1][1])/2]}function R(x,A,k,w){x.on("start.zoom",function(){N(this,arguments).event(w).start()}).on("interrupt.zoom end.zoom",function(){N(this,arguments).event(w).end()}).tween("zoom",function(){var C=this,E=arguments,M=N(C,E).event(w),$=t.apply(C,E),T=k==null?b($):typeof k=="function"?k.apply(C,E):k,O=Math.max($[1][0]-$[0][0],$[1][1]-$[0][1]),z=C.__zoom,H=typeof A=="function"?A.apply(C,E):A,W=c(z.invert(T).concat(O/z.k),H.invert(T).concat(O/H.k));return function(Y){if(Y===1)Y=H;else{var re=W(Y),lt=O/re[2];Y=new ke(lt,T[0]-re[0]*lt,T[1]-re[1]*lt)}M.zoom(null,Y)}})}function N(x,A,k){return!k&&x.__zooming||new I(x,A)}function I(x,A){this.that=x,this.args=A,this.active=0,this.sourceEvent=null,this.extent=t.apply(x,A),this.taps=0}I.prototype={event:function(x){return x&&(this.sourceEvent=x),this},start:function(){return++this.active===1&&(this.that.__zooming=this,this.emit("start")),this},zoom:function(x,A){return this.mouse&&x!=="mouse"&&(this.mouse[1]=A.invert(this.mouse[0])),this.touch0&&x!=="touch"&&(this.touch0[1]=A.invert(this.touch0[0])),this.touch1&&x!=="touch"&&(this.touch1[1]=A.invert(this.touch1[0])),this.that.__zoom=A,this.emit("zoom"),this},end:function(){return--this.active===0&&(delete this.that.__zooming,this.emit("end")),this},emit:function(x){var A=S(this.that).datum();u.call(x,this.that,new uf(x,{sourceEvent:this.sourceEvent,target:_,transform:this.that.__zoom,dispatch:u}),A)}};function P(x,...A){if(!e.apply(this,arguments))return;var k=N(this,A).event(x),w=this.__zoom,C=Math.max(o[0],Math.min(o[1],w.k*Math.pow(2,i.apply(this,arguments)))),E=ye(x);if(k.wheel)(k.mouse[0][0]!==E[0]||k.mouse[0][1]!==E[1])&&(k.mouse[1]=w.invert(k.mouse[0]=E)),clearTimeout(k.wheel);else{if(w.k===C)return;k.mouse=[E,w.invert(E)],xt(this),k.start()}kt(x),k.wheel=setTimeout(M,p),k.zoom("mouse",n(y(v(w,C),k.mouse[0],k.mouse[1]),k.extent,a));function M(){k.wheel=null,k.end()}}function q(x,...A){if(f||!e.apply(this,arguments))return;var k=x.currentTarget,w=N(this,A,!0).event(x),C=S(x.view).on("mousemove.zoom",T,!0).on("mouseup.zoom",O,!0),E=ye(x,k),M=x.clientX,$=x.clientY;dr(x.view),gi(x),w.mouse=[E,this.__zoom.invert(E)],xt(this),w.start();function T(z){if(kt(z),!w.moved){var H=z.clientX-M,W=z.clientY-$;w.moved=H*H+W*W>g}w.event(z).zoom("mouse",n(y(w.that.__zoom,w.mouse[0]=ye(z,k),w.mouse[1]),w.extent,a))}function O(z){C.on("mousemove.zoom mouseup.zoom",null),hr(z.view,w.moved),kt(z),w.event(z).end()}}function L(x,...A){if(e.apply(this,arguments)){var k=this.__zoom,w=ye(x.changedTouches?x.changedTouches[0]:x,this),C=k.invert(w),E=k.k*(x.shiftKey?.5:2),M=n(y(v(k,E),w,C),t.apply(this,A),a);kt(x),s>0?S(this).transition().duration(s).call(R,M,w,x):S(this).call(_.transform,M,w,x)}}function D(x,...A){if(e.apply(this,arguments)){var k=x.touches,w=k.length,C=N(this,A,x.changedTouches.length===w).event(x),E,M,$,T;for(gi(x),M=0;M<w;++M)$=k[M],T=ye($,this),T=[T,this.__zoom.invert(T),$.identifier],C.touch0?!C.touch1&&C.touch0[2]!==T[2]&&(C.touch1=T,C.taps=0):(C.touch0=T,E=!0,C.taps=1+!!h);h&&(h=clearTimeout(h)),E&&(C.taps<2&&(d=T[0],h=setTimeout(function(){h=null},l)),xt(this),C.start())}}function F(x,...A){if(this.__zooming){var k=N(this,A).event(x),w=x.changedTouches,C=w.length,E,M,$,T;for(kt(x),E=0;E<C;++E)M=w[E],$=ye(M,this),k.touch0&&k.touch0[2]===M.identifier?k.touch0[0]=$:k.touch1&&k.touch1[2]===M.identifier&&(k.touch1[0]=$);if(M=k.that.__zoom,k.touch1){var O=k.touch0[0],z=k.touch0[1],H=k.touch1[0],W=k.touch1[1],Y=(Y=H[0]-O[0])*Y+(Y=H[1]-O[1])*Y,re=(re=W[0]-z[0])*re+(re=W[1]-z[1])*re;M=v(M,Math.sqrt(Y/re)),$=[(O[0]+H[0])/2,(O[1]+H[1])/2],T=[(z[0]+W[0])/2,(z[1]+W[1])/2]}else if(k.touch0)$=k.touch0[0],T=k.touch0[1];else return;k.zoom("touch",n(y(M,$,T),k.extent,a))}}function U(x,...A){if(this.__zooming){var k=N(this,A).event(x),w=x.changedTouches,C=w.length,E,M;for(gi(x),f&&clearTimeout(f),f=setTimeout(function(){f=null},l),E=0;E<C;++E)M=w[E],k.touch0&&k.touch0[2]===M.identifier?delete k.touch0:k.touch1&&k.touch1[2]===M.identifier&&delete k.touch1;if(k.touch1&&!k.touch0&&(k.touch0=k.touch1,delete k.touch1),k.touch0)k.touch0[1]=this.__zoom.invert(k.touch0[0]);else if(k.end(),k.taps===2&&(M=ye(M,this),Math.hypot(d[0]-M[0],d[1]-M[1])<m)){var $=S(this).on("dblclick.zoom");$&&$.apply(this,arguments)}}}return _.wheelDelta=function(x){return arguments.length?(i=typeof x=="function"?x:cn(+x),_):i},_.filter=function(x){return arguments.length?(e=typeof x=="function"?x:cn(!!x),_):e},_.touchable=function(x){return arguments.length?(r=typeof x=="function"?x:cn(!!x),_):r},_.extent=function(x){return arguments.length?(t=typeof x=="function"?x:cn([[+x[0][0],+x[0][1]],[+x[1][0],+x[1][1]]]),_):t},_.scaleExtent=function(x){return arguments.length?(o[0]=+x[0],o[1]=+x[1],_):[o[0],o[1]]},_.translateExtent=function(x){return arguments.length?(a[0][0]=+x[0][0],a[1][0]=+x[1][0],a[0][1]=+x[0][1],a[1][1]=+x[1][1],_):[[a[0][0],a[0][1]],[a[1][0],a[1][1]]]},_.constrain=function(x){return arguments.length?(n=x,_):n},_.duration=function(x){return arguments.length?(s=+x,_):s},_.interpolate=function(x){return arguments.length?(c=x,_):c},_.on=function(){var x=u.on.apply(u,arguments);return x===u?_:x},_.clickDistance=function(x){return arguments.length?(g=(x=+x)*x,_):Math.sqrt(g)},_.tapDistance=function(x){return arguments.length?(m=+x,_):m},_}function mf(e,t,n){if(!t.rels.children)return;let i=t.rels.spouses||[];return e.sort((r,o)=>{let a=Oo(r,t,n),s=Oo(o,t,n),c=a?i.indexOf(a.id):-1,u=s?i.indexOf(s.id):-1;return t.data.gender==="M"?c-u:u-c})}function _f(e){return e.sort((t,n)=>{let i=t._new_rel_data,r=n._new_rel_data;return i&&!r?1:!i&&r?-1:0})}function Oo(e,t,n){return n.find(i=>i.id!==t.id&&e.rels.parents.includes(i.id))}function nt(e,t,n){if(e.exiting=n,t)if(e.depth===0&&!e.spouse)e._x=e.x,e._y=e.y;else if(e.spouse)e._x=e.spouse.x,e._y=e.spouse.y;else if(e.is_ancestry){if(!e.parent)throw new Error("no parent");e._x=e.parent.x,e._y=e.parent.y}else e._x=e.psx,e._y=e.psy;else if(n){let i=e.x>0?1:-1,r=e.y>0?1:-1;e._x=e.x+400*i,e._y=e.y+400*r}}function yf({tree:e,data_stash:t,node_separation:n,sortChildrenFunction:i}){let r=e.find(f=>f.data.main);if(!r)throw new Error("no main");let o=r.data.rels.parents[0],a=r.data.rels.parents[1],s=u(r);if(s.length>0&&!r.parents)throw new Error("no parents");let c=h(r);d(r);function u(f){return t.filter(l=>l.id===f.data.id?!1:!!(o&&l.rels.parents.includes(o)||a&&l.rels.parents.includes(a)))}function h(f){let l=[];for(let p=0;p<s.length;p++){let g={data:s[p],sibling:!0,x:0,y:f.y,depth:f.depth-1,parents:[]},m=f.parents.find(v=>v.data.id===g.data.rels.parents[0]),_=f.parents.find(v=>v.data.id===g.data.rels.parents[1]);m&&g.parents.push(m),_&&g.parents.push(_),e.push(g),l.push(g)}return l}function d(f){var l,p;let g=[f,...c];i&&g.sort((b,R)=>i(b.data,R.data)),g.sort((b,R)=>{let N=f.parents.find(L=>L.data.id===b.data.rels.parents[0]),I=f.parents.find(L=>L.data.id===b.data.rels.parents[1]),P=f.parents.find(L=>L.data.id===R.data.rels.parents[0]),q=f.parents.find(L=>L.data.id===R.data.rels.parents[1]);return!I&&q?-1:I&&!q||!N&&P?1:N&&!P?-1:0});let m=f.x,_=(f.spouses||[]).map(b=>b.x),v=Pt([m,..._]),y=g.findIndex(b=>b.data.id===f.data.id);for(let b=0;b<g.length;b++){if(b===y)continue;let R=g[b];b<y?R.x=((l=v[0])!==null&&l!==void 0?l:0)-n*(y-b):R.x=((p=v[1])!==null&&p!==void 0?p:0)+n*(b-y)}}}function vf({tree:e,data_stash:t,private_cards_config:n}){let i={},r=n.condition;if(!r)return console.error("private_cards_config.condition is not set");e.forEach(a=>{if(a.data._new_rel_data)return;let s=o(a.data.id);s&&(a.is_private=s)});function o(a){let s=[],c=!1;return u(a),i[a]=c,c;function u(h){if(c)return;if(i.hasOwnProperty(h))return c=i[h],c;let d=t.find(l=>l.id===h);if(!d)throw new Error("no d");if(d._new_rel_data)return;if(r(d))return c=!0,!0;let f=d.rels;[...f.parents,...f.spouses||[]].forEach(l=>{l&&(s.includes(l)||(s.push(l),u(l)))})}}}function xf(e,t){let n=t.find(s=>s.id===e);if(!n)throw new Error("no datum");let i=ze(n,s=>a(s)),r=ze(n,s=>o(s));return{ancestry:i.height,progeny:r.height};function o(s){return[...s.rels.children||[]].map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}function a(s){return s.rels.parents.filter(c=>c).map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}}function de({data:e,rels:t}){return{id:kf(),data:e||{},rels:Object.assign({parents:[],children:[],spouses:[]},t||{})}}function bf({data:e,rel_type:t,rel_datum:n}){let i=r(n,t);return e=Object.assign(e||{},{gender:i}),de({data:e});function r(o,a){return["daughter","mother"].includes(a)||a==="spouse"&&o.data.gender==="M"?"F":"M"}}function wf({data_stash:e,datum:t}){e.push(t)}function kf(){var e=new Date().getTime(),t=performance&&performance.now&&performance.now()*1e3||0;return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(n){var i=Math.random()*16;return e>0?(i=(e+i)%16|0,e=Math.floor(e/16)):(i=(t+i)%16|0,t=Math.floor(t/16)),(n==="x"?i:i&3|8).toString(16)})}function Vo(e,t){let n=e.data.rels;return[...n.parents,...n.spouses||[],...n.children||[]].filter(r=>r).every(r=>t.some(o=>o.data.id===r))}function it(e,t,n){let i=n*.4,r=Math.max(...e.data.map(a=>a.is_ancestry?a.depth:0)),o=t.depth*i;return(t.depth!==0||t.spouse)&&!t.is_ancestry&&(o+=r*i,t.spouse&&(o+=i),o+=t.depth*i),o}function Cf(e){e.forEach(t=>{if(!t.spouse)return;let n=t.spouse;if(t.duplicate&&n.data._tgdp_sp){let i=n.data.main?"main":n.parent.data.id;n.data._tgdp_sp[i]?.hasOwnProperty(t.data.id)&&(t._toggle=n.data._tgdp_sp[i][t.data.id])}})}function Sf(e,t,n=!0){let i=[];r(e),f(i);function r(l){if(!l.children)return;let p=l.data,g=(l.data.rels.spouses||[]).map(_=>t.find(v=>v.id===_)),m=d(l);g.forEach(_=>{if(i.some(y=>y.some(b=>h([p,_],[b.p1,b.p2]))))return;let v=u(l,p,_);if(v.length>0){let y=[{d:l,p1:p,p2:_},...v];i.push(y),o(y),a(y)}else{let y=e===l?"main":l.parent.data.id;s(l,y,_),(m[_.id]||[]).forEach(b=>{r(b)})}})}function o(l){if(l.forEach(({d:p,p1:g,p2:m},_)=>{p.data._tgdp_sp||(p.data._tgdp_sp={});let v=e===p?"main":p.parent.data.id;c(p,v,m),p.data._tgdp_sp[v]||(p.data._tgdp_sp[v]={});let y=1;p.data._tgdp_sp[v].hasOwnProperty(m.id)?y=p.data._tgdp_sp[v][m.id]:p.data._tgdp_sp[v][m.id]=y,l[_].val=y}),n){if(l.every(p=>p.val<0)){let p=l.sort((y,b)=>b.val-y.val)[0],{d:g,p1:m,p2:_}=p,v=e===g?"main":g.parent.data.id;g.data._tgdp_sp[v][_.id]=1}if(l.filter(p=>p.val>0).length>1){let p=l.sort((g,m)=>m.val-g.val)[0];l.forEach(g=>{if(g===p)return;let{d:m,p1:_,p2:v}=g,y=e===m?"main":m.parent.data.id;m.data._tgdp_sp[y][v.id]=-1})}}}function a(l){l.forEach(({d:p,p1:g,p2:m})=>{let _=e===p?"main":p.parent.data.id;if(p.data._tgdp_sp[_][m.id]<0){let v=d(p);v[m.id]&&(p.children=p.children.filter(y=>!v[m.id].includes(y)),p.children.length===0&&delete p.children)}})}function s(l,p,g){l.data._tgdp_sp&&l.data._tgdp_sp[p]&&l.data._tgdp_sp[p].hasOwnProperty(g.id)&&(l.data.__tgdp_sp||(l.data.__tgdp_sp={}),l.data.__tgdp_sp[p]||(l.data.__tgdp_sp[p]={}),l.data.__tgdp_sp[p][g.id]=l.data._tgdp_sp[p][g.id],delete l.data._tgdp_sp[p][g.id])}function c(l,p,g){l.data.__tgdp_sp&&l.data.__tgdp_sp[p]&&l.data.__tgdp_sp[p].hasOwnProperty(g.id)&&(l.data._tgdp_sp[p][g.id]=l.data.__tgdp_sp[p][g.id],delete l.data.__tgdp_sp[p][g.id])}function u(l,p,g){let m=[];return _(e),m;function _(v){if(v!==l&&v.children){let y=v.data,b=(v.data.rels.spouses||[]).map(N=>t.find(I=>I.id===N)),R=d(v);b.forEach(N=>{h([p,g],[y,N])?m.push({d:v,p1:y,p2:N}):(R[N.id]||[]).forEach(I=>{_(I)})})}}}function h(l,p){return l.every(g=>p.some(m=>g.id===m.id))}function d(l){let p={},g=l;return(l.children||[]).forEach(m=>{let _=m.data.rels,v=_.parents[0]===g.data.id?_.parents[1]:_.parents[0];p[v]||(p[v]=[]),p[v].push(m)}),p}function f(l){let p=0;l.forEach(g=>{p=p+1,g.forEach(m=>{m.d._toggle_id_sp||(m.d._toggle_id_sp={}),m.d._toggle_id_sp[m.p2.id]=p})})}}function Ef(e,t=!0){let n=[];i(e),c(n);function i(u){if(u.children){if(n.some(d=>d.includes(u)))return;let h=a(u.children);if(h.length>0){let d=[u,...h];n.push(d),r(d),o(d)}else u.children.forEach(d=>{i(d)})}}function r(u){if(u.forEach(h=>{h.data._tgdp||(h.data._tgdp={});let d=e===h?"main":h.parent.data.id;h.data._tgdp[d]||(h.data._tgdp[d]=-1),h._toggle=h.data._tgdp[d]}),t){if(u.every(h=>h._toggle<0)){let d=u.sort((l,p)=>p._toggle-l._toggle)[0],f=e===d?"main":d.parent.data.id;d.data._tgdp[f]=1}if(u.filter(h=>h._toggle>0).length>1){let h=u.sort((d,f)=>f._toggle-d._toggle)[0];u.forEach(d=>{if(d===h)return;let f=d,l=e===f?"main":f.parent.data.id;f.data._tgdp[l]=-1})}}}function o(u){u.forEach(h=>{let d=e===h?"main":h.parent.data.id;h.data._tgdp[d]<0&&delete h.children})}function a(u){let h=[];return d(e),h;function d(f){f.children&&(s(u,f.children)?h.push(f):f.children.forEach(l=>{d(l)}))}}function s(u,h){return u!==h&&u.every(d=>h.some(f=>d.data.id===f.data.id))}function c(u){let h=0;u.forEach(d=>{h=h+1,d.forEach(f=>{f._toggle_id=h})})}}function Lo(e){return e.forEach(n=>{n.rels.parents||(n.rels.parents=[]),n.rels.spouses||(n.rels.spouses=[]),n.rels.children||(n.rels.children=[]),t(n)}),e;function t(n){n.rels.parents||(n.rels.parents=[]),n.rels.father&&n.rels.parents.push(n.rels.father),n.rels.mother&&n.rels.parents.push(n.rels.mother),delete n.rels.father,delete n.rels.mother}}function Mf(e,t=!1){return e.forEach(n=>{var i;if(t){let r,o;(i=n.rels.parents)===null||i===void 0||i.forEach(a=>{let s=e.find(c=>c.id===a);if(!s)throw new Error("Parent not found");s.data.gender==="M"&&(r?o=s.id:r=s.id),s.data.gender==="F"&&(o?r=s.id:o=s.id)}),r&&(n.rels.father=r),o&&(n.rels.mother=o),delete n.rels.parents}n.rels.parents&&n.rels.parents.length===0&&delete n.rels.parents,n.rels.spouses&&n.rels.spouses.length===0&&delete n.rels.spouses,n.rels.children&&n.rels.children.length===0&&delete n.rels.children}),e}function Af(e,{main_id:t=null,node_separation:n=250,level_separation:i=150,single_parent_empty_card:r=!0,is_horizontal:o=!1,one_level_rels:a=!1,sortChildrenFunction:s=void 0,sortSpousesFunction:c=void 0,ancestry_depth:u=void 0,progeny_depth:h=void 0,show_siblings_of_main:d=!1,modifyTreeHierarchy:f=void 0,private_cards_config:l=void 0,duplicate_branch_toggle:p=!1,on_toggle_one_close_others:g=!0}){if(!e||!e.length)throw new Error("No data");o&&([n,i]=[i,n]);let m=r?x(e):e;(!t||!m.find(w=>w.id===t))&&(t=m[0].id);let _=m.find(w=>w.id===t);if(!_)throw new Error("Main not found");let v=N(_,"children",!1),y=N(_,"parents",!0);m.forEach(w=>w.main=w===_),I(y,v);let b=P(y,v);F(b),L(b,n),d&&!a&&yf({tree:b,data_stash:m,node_separation:n,sortChildrenFunction:s}),D(b),q(b),b.forEach(w=>w.all_rels_displayed=Vo(w,b)),l&&vf({tree:b,data_stash:m,private_cards_config:l}),Tf(b),p&&Cf(b);let R=U(b,n,i);return{data:b,data_stash:m,dim:R,main_id:_.id,is_horizontal:o};function N(w,C,E){let M=C==="children"?lt:Pa,$=fo().nodeSize([n,i]).separation(z),T=ze(w,M);A(T,E),p&&k(T,m,E),f&&f(T,E),$(T);let O=T.descendants();return O.forEach(B=>{B.x===void 0&&(B.x=0),B.y===void 0&&(B.y=0)}),O;function z(B,V){let Z=1;return E||(H(B,V)||(Z+=.25),a||re(B,V)&&(Z+=Oa(B,V)),H(B,V)&&!W(B,V)&&(Z+=.125)),Z}function H(B,V){return B.parent==V.parent}function W(B,V){let Z=[...B.data.rels.parents].sort(),te=[...V.data.rels.parents].sort();return Z.length===te.length&&Z.every((kn,La)=>kn===te[La])}function Y(B){return B.data.rels.spouses&&B.data.rels.spouses.length>0}function re(B,V){return Y(B)||Y(V)}function lt(B){let V=[...B.rels.children||[]].map(Z=>m.find(te=>te.id===Z)).filter(Z=>Z!==void 0);return s&&V.sort(s),_f(V),c&&c(B,m),mf(V,B,m),V}function Pa(B){let V=[...B.rels.parents],Z=m.find(te=>te.id===V[0]);return Z&&Z.data.gender==="F"&&V.reverse(),V.filter(te=>te).map(te=>m.find(kn=>kn.id===te)).filter(te=>te!==void 0)}function Oa(B,V){return((B.data.rels.spouses||[]).length+(V.data.rels.spouses||[]).length)*.5}}function I(w,C){let E=(w[0].x-C[0].x)/2;w.forEach(M=>M.x-=E),C.forEach(M=>M.x+=E)}function P(w,C){return w.forEach(E=>{E.is_ancestry=!0}),w.forEach(E=>E.depth===1?E.parent=C[0]:null),[...C,...w.slice(1)]}function q(w){w.forEach(C=>{if(C.y*=C.is_ancestry?-1:1,o){let E=C.x;C.x=C.y,C.y=E}})}function L(w,C){for(let E=w.length;E--;){let M=w[E];if(!M.is_ancestry){let $=M.data.rels.spouses||[];if(M._ignore_spouses&&($=$.filter(T=>!M._ignore_spouses.includes(T))),$.length>0){if(a&&M.depth>0)continue;let T=M.data.data.gender==="M"?-1:1;M.x+=$.length/2*C*T,$.forEach((O,z)=>{let H={data:m.find(W=>W.id===O),added:!0,depth:M.depth,spouse:M,x:M.x-C*(z+1)*T,y:M.y,tid:`${M.data.id}-spouse-${z}`};H.sx=z>0?H.x:H.x+C/2*T,H.sy=z>0?H.y:H.y+C/2*T,M.spouses||(M.spouses=[]),M.spouses.push(H),w.push(H)})}}if(M.parents&&M.parents.length===2){let $=M.parents[0],T=M.parents[1],O=$.x-($.x-T.x)/2,z=(H,W)=>O+C/2*(H.x<W.x?1:-1);T.x=z($,T),$.x=z(T,$)}}}function D(w){w.forEach(C=>{if(C.is_ancestry||C.depth===0||C.added||C.sibling)return;let E=C.parent,M=(E?.spouses||[]).find(T=>C.data.rels.parents.includes(T.data.id));if(E&&M){!E.added&&!M.added&&console.error("no added spouse",E,M);let T=E.added?E:M;$(C,T)}else if(E||M){let T=E||M;if(!T)throw new Error("no progeny parent");T.sx=T.x,T.sy=T.y,$(C,T)}function $(T,O){T.psx=o?O.y:O.sx,T.psy=o?O.sx:O.y}})}function F(w){w.forEach(C=>{if(delete C.children,w.forEach(E=>{E.parent===C&&(E.is_ancestry?(C.parents||(C.parents=[]),C.parents.push(E)):(C.children||(C.children=[]),C.children.push(E)))}),C.parents&&C.parents.length===2){let E=C.parents[0],M=C.parents[1];E.coparent=M,M.coparent=E}})}function U(w,C,E){o&&([C,E]=[E,C]);let M=Pt(w,T=>T.x),$=Pt(w,T=>T.y);if(M[0]===void 0||M[1]===void 0||$[0]===void 0||$[1]===void 0)throw new Error("No extent");return{width:M[1]-M[0]+C,height:$[1]-$[0]+E,x_off:-M[0]+C/2,y_off:-$[0]+E/2}}function x(w){let C=[];for(let $=0;$<w.length;$++){let T=w[$];if(T.rels.children&&T.rels.children.length>0){T.rels.spouses||(T.rels.spouses=[]);let O;T.rels.children.forEach(z=>{let H=w.find(W=>W.id===z);if(H.rels.parents.length!==2){if(O||(O=E(T)),O.rels.children||(O.rels.children=[]),O.rels.children.push(H.id),H.rels.parents.length!==1)throw new Error("child has more than 1 parent");H.rels.parents.push(O.id)}})}}return C.forEach($=>w.push($)),w;function E($){return($.rels.spouses||[]).map(O=>w.find(z=>z.id===O)).filter(O=>O!==void 0).find(O=>O.to_add)||M($)}function M($){let T=de({data:{gender:$.data.gender==="M"?"F":"M"},rels:{spouses:[$.id]}});return T.to_add=!0,C.push(T),$.rels.spouses||($.rels.spouses=[]),$.rels.spouses.push(T.id),T}}function A(w,C){let E=C?u:h;if(a&&(E=1),!E&&E!==0)return w;return M(w,0),w;function M($,T){T===E?$.children&&delete $.children:$.children&&$.children.forEach(O=>{M(O,T+1)})}}function k(w,C,E){E?Ef(w,g):Sf(w,C,g)}}function Tf(e){let t=[];e.forEach(n=>{if(t.includes(n.data.id)){let i=e.filter(r=>r.data.id===n.data.id);i.forEach((r,o)=>{r.tid=`${n.data.id}--x${o+1}`,r.duplicate=i.length,t.push(n.data.id)})}else n.tid=n.data.id,t.push(n.data.id)})}function $f(e){let t,n=Object.assign({transition_time:1e3},e);return n.main_id_history=[],n.data&&(f(n.data),Lo(n.data)),{state:n,updateTree:l=>{!n.data||n.data.length===0||(n.tree=r(),!n.main_id&&n.tree&&u(n.tree.main_id),t&&t(l))},updateData:l=>{f(l),Lo(l),n.data=l,h()},updateMainId:u,getMainId:()=>n.main_id,getData:()=>n.data,getTree:()=>n.tree,setOnUpdate:l=>t=l,getMainDatum:o,getDatum:a,getTreeMainDatum:s,getTreeDatum:c,getLastAvailableMainDatum:d,methods:{}};function r(){let l={main_id:n.main_id};return n.node_separation!==void 0&&(l.node_separation=n.node_separation),n.level_separation!==void 0&&(l.level_separation=n.level_separation),n.single_parent_empty_card!==void 0&&(l.single_parent_empty_card=n.single_parent_empty_card),n.is_horizontal!==void 0&&(l.is_horizontal=n.is_horizontal),n.one_level_rels!==void 0&&(l.one_level_rels=n.one_level_rels),n.modifyTreeHierarchy!==void 0&&(l.modifyTreeHierarchy=n.modifyTreeHierarchy),n.sortChildrenFunction!==void 0&&(l.sortChildrenFunction=n.sortChildrenFunction),n.sortSpousesFunction!==void 0&&(l.sortSpousesFunction=n.sortSpousesFunction),n.ancestry_depth!==void 0&&(l.ancestry_depth=n.ancestry_depth),n.progeny_depth!==void 0&&(l.progeny_depth=n.progeny_depth),n.show_siblings_of_main!==void 0&&(l.show_siblings_of_main=n.show_siblings_of_main),n.private_cards_config!==void 0&&(l.private_cards_config=n.private_cards_config),n.duplicate_branch_toggle!==void 0&&(l.duplicate_branch_toggle=n.duplicate_branch_toggle),Af(n.data,l)}function o(){let l=n.data.find(p=>p.id===n.main_id);if(!l)throw new Error("Main datum not found");return l}function a(l){let p=n.data.find(g=>g.id===l);if(p)return p}function s(){if(!n.tree)throw new Error("No tree");let l=n.tree.data.find(p=>p.data.id===n.main_id);if(!l)throw new Error("No tree main datum");return l}function c(l){if(!n.tree)throw new Error("No tree");let p=n.tree.data.find(g=>g.data.id===l);if(p)return p}function u(l){l!==n.main_id&&(n.main_id_history=n.main_id_history.filter(p=>p!==l).slice(-10),n.main_id_history.push(l),n.main_id=l)}function h(){n.main_id?!n.data.find(p=>p.id===n.main_id)&&n.data.length>0&&u(n.data[0].id):n.data.length>0&&u(n.data[0].id)}function d(){let l=n.main_id_history.slice(0).reverse().find(g=>a(g));if(!l&&n.data.length>0&&(l=n.data[0].id),!l)throw new Error("No main id");l!==n.main_id&&u(l);let p=a(l);if(!p)throw new Error("Main datum not found");return p}function f(l){if(n.legacy_format===void 0){for(let p of l)if(p.rels.father||p.rels.mother){n.legacy_format=!0;return}n.legacy_format=!1}}}function Uo({t:e,svg:t,transition_time:n=2e3}){let i=hn(t),r=i.__zoomObj;S(i).transition().duration(n||0).delay(n?100:0).call(r.transform,Ct.scale(e.k).translate(e.x,e.y))}function yi({svg:e,svg_dim:t,tree_dim:n,transition_time:i}){let r=Go(t,n);Uo({t:r,svg:e,transition_time:i})}function Go(e,t){let n=Math.min(e.width/t.width,e.height/t.height);n>1&&(n=1);let i=t.x_off+(e.width-t.width*n)/n/2,r=t.y_off+(e.height-t.height*n)/n/2;return{k:n,x:i,y:r}}function jo({datum:e,svg:t,svg_dim:n,scale:i,transition_time:r}){let o=i||1,a=n.width/2-e.x*o,s=n.height/2-e.y,c={k:o,x:a/o,y:s/o};Uo({t:c,svg:t,transition_time:r})}function Wo({amount:e,svg:t,transition_time:n=500}){let i=hn(t),r=i.__zoomObj;if(!r)throw new Error("Zoom object not found");S(i).transition().duration(n||0).delay(n?100:0).call(r.scaleBy,e)}function If(e){let t=hn(e);return un(t)}function Rf(e,t){let n=hn(e),i=un(n);Wo({amount:t/i.k,svg:e})}function hn(e){let t=e.__zoomObj?e:e.parentNode;if(!t.__zoomObj)throw new Error("Zoom object not found");return t}function Xo(e,t={}){if(e.__zoom){console.log("zoom already setup");return}let n=e.querySelector(".view"),i=Po().on("zoom",t.onZoom||r);S(e).call(i),e.__zoomObj=i,t.zoom_polite&&i.filter(o);function r(a){S(n).attr("transform",a.transform)}function o(a){return a.type==="wheel"&&!a.ctrlKey?!1:!(a.touches&&a.touches.length<2)}}function Df(e,t=!1){let n=[];return(e.spouses||e.coparent)&&o(e),i(e),r(e),n;function i(l){if(!l.parents)return;let p=l.parents[0],g=l.parents[1]||p,m={x:a(p,g,"x"),y:a(p,g,"y")};n.push({d:c(l,m),_d:()=>{let _={x:l.x,y:l.y},v={x:l.x,y:l.y};return c(_,v)},curve:!0,id:d(l,p,g),depth:l.depth+1,is_ancestry:!0,source:l,target:[p,g]})}function r(l){!l.children||l.children.length===0||l.children.forEach((p,g)=>{let m=f(p,l)||l,_=m.sx;if(typeof _!="number")throw new Error("sx is not a number");let v=t?{x:l.x,y:_}:{x:_,y:l.y};n.push({d:c(p,v),_d:()=>c(v,{x:s(v,"x"),y:s(v,"y")}),curve:!0,id:d(p,l,m),depth:l.depth+1,is_ancestry:!1,source:[l,m],target:p})})}function o(l){l.spouses?l.spouses.forEach(g=>n.push(p(l,g))):l.coparent&&n.push(p(l,l.coparent));function p(g,m){return{d:[[g.x,g.y],[m.x,m.y]],_d:()=>[g.is_ancestry?[s(g,"x")-1e-4,s(g,"y")]:[g.x,g.y],g.is_ancestry?[s(m,"x"),s(m,"y")]:[g.x-1e-4,g.y]],curve:!1,id:d(g,m),depth:g.depth,spouse:!0,is_ancestry:m.is_ancestry,source:g,target:m}}}function a(l,p,g,m=!1){return m?s(l,g)-(s(l,g)-s(p,g))/2:l[g]-(l[g]-p[g])/2}function s(l,p){let g=l.hasOwnProperty(`_${p}`)?l[`_${p}`]:l[p];if(typeof g!="number")throw new Error(`${p} is not a number`);return g}function c(l,p){return t?h(l,p):u(l,p)}function u(l,p){let g=l.y+(p.y-l.y)/2;return[[l.x,l.y],[l.x,g],[l.x,g],[p.x,g],[p.x,g],[p.x,p.y]]}function h(l,p){let g=l.x+(p.x-l.x)/2;return[[l.x,l.y],[g,l.y],[g,l.y],[g,p.y],[g,p.y],[p.x,p.y]]}function d(...l){return l.map(p=>p.tid).sort().join(", ")}function f(l,p){return(p.spouses||[]).find(m=>l.data.rels.parents.includes(m.data.id))}}function Nf(e,t,n={}){let i=t.data.reduce((f,l)=>(Df(l,t.is_horizontal).forEach(p=>f[p.id]=p),f),{}),r=Object.values(i),o=S(e).select(".links_view").selectAll("path.link").data(r,f=>f.id);if(n.transition_time===void 0)throw new Error("transition_time is undefined");let a=o.exit(),s=o.enter().append("path").attr("class","link"),c=s.merge(o);a.each(d),s.each(u),c.each(h);function u(f){S(this).attr("fill","none").attr("stroke","#fff").attr("stroke-width",1).style("opacity",0).attr("d",mi(f,!0))}function h(f){let l=S(this),p=n.initial?it(t,f,n.transition_time):0;l.transition("path").duration(n.transition_time).delay(p).attr("d",mi(f)).style("opacity",1)}function d(f){let l=S(this);l.transition("op").duration(800).style("opacity",0),l.transition("path").duration(n.transition_time).attr("d",mi(f,!0)).on("end",()=>l.remove())}}function mi(e,t=!1){let n=ui().curve(Do),i=ui().curve(Eo),r=t?e._d():e.d;return e.curve?i(r):n(r)}function Pf(e,t,n,i={}){let r=S(e).select(".cards_view").selectAll("g.card_cont").data(t.data,f=>f.data.id),o=r.exit(),a=r.enter().append("g").attr("class","card_cont"),s=a.merge(r);o.each(f=>nt(f,!1,!0)),a.each(f=>nt(f,!0,!1)),o.each(d),r.each(u),a.each(c),s.each(h);function c(f){S(this).attr("transform",`translate(${f._x}, ${f._y})`).style("opacity",0),n.call(this,f)}function u(f){}function h(f){n.call(this,f);let l=i.initial?it(t,f,i.transition_time):0;S(this).transition().duration(i.transition_time).delay(l).attr("transform",`translate(${f.x}, ${f.y})`).style("opacity",1)}function d(f){let l=f,p=l?[l._x,l._y]:[0,0],g=S(this);g.transition().duration(i.transition_time).style("opacity",0).attr("transform",`translate(${p[0]}, ${p[1]})`).on("end",()=>g.remove())}}function Of(e,t,n,i={}){let r=l(e),o=S(r).select(".cards_view").selectAll("div.card_cont").data(t.data,p=>p.tid),a=o.exit(),s=o.enter().append("div").attr("class","card_cont").style("pointer-events","none"),c=s.merge(o);a.each(p=>nt(p,!1,!0)),s.each(p=>nt(p,!0,!1)),a.each(f),o.each(h),s.each(u),c.each(d);function u(p){S(this).style("position","absolute").style("top","0").style("left","0").style("transform",`translate(${p._x}px, ${p._y}px)`).style("opacity",0),n.call(this,p)}function h(p){}function d(p){n.call(this,p);let g=i.initial?it(t,p,i.transition_time):0;S(this).transition().duration(i.transition_time).delay(g).style("transform",`translate(${p.x}px, ${p.y}px)`).style("opacity",1)}function f(p){let g=p,m=g?[g._x,g._y]:[0,0],_=S(this);_.transition().duration(i.transition_time).style("opacity",0).style("transform",`translate(${m[0]}px, ${m[1]}px)`).on("end",()=>_.remove())}function l(p){if(i.cardHtmlDiv)return i.cardHtmlDiv;let g=p.closest("#f3Canvas");if(!g)throw new Error("canvas not found");let m=g.querySelector("#htmlSvg");if(!m)throw new Error("htmlSvg not found");return m}}function Yo(e,t={}){let n=e.getBoundingClientRect(),i=`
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
  `,r=s(e),o=Ce("div").node();o.innerHTML=i;let a=o.querySelector("svg");return r.appendChild(a),e.appendChild(r),Xo(r,t),a;function s(c){let u=c.querySelector("#f3Canvas");return u||(u=Ce("div").attr("id","f3Canvas").attr("style","position: relative; overflow: hidden; width: 100%; height: 100%;").node()),u}}function Ei(e){return Yo(e,{onZoom:Mi(()=>e.querySelector("svg .view"),()=>e.querySelector("#htmlSvg .cards_view"))}),Zo(e),{svg:e.querySelector("svg.main_svg"),svgView:e.querySelector("svg .view"),htmlSvg:e.querySelector("#htmlSvg"),htmlView:e.querySelector("#htmlSvg .cards_view")}}function Zo(e){let n=S(e).select("#f3Canvas").append("div").attr("id","htmlSvg").attr("style","position: absolute; width: 100%; height: 100%; z-index: 2; top: 0; left: 0");return n.append("div").attr("class","cards_view").style("transform-origin","0 0"),n.node()}function Mi(e,t){return function(i){let r=i.transform;S(e()).style("transform",`translate(${r.x}px, ${r.y}px) scale(${r.k}) `),S(t()).style("transform",`translate(${r.x}px, ${r.y}px) scale(${r.k}) `)}}var Lf=Object.freeze({__proto__:null,createHtmlSvg:Zo,default:Ei,onZoomSetup:Mi});function zf(e){let t=()=>e.querySelector("svg .view"),n=()=>e.querySelector("#htmlSvg");return Yo(e,{onZoom:Mi(t,()=>e.querySelector("#htmlSvg .cards_view"))}),S(n()).append("div").attr("class","cards_view_fake").style("display","none"),Ko(n)}function Ko(e){let t=[];return function(o){let a=i(o,t);return t=[...o,...a],n(Jo(e),t),t};function n(r,o){let a=S(r).selectAll("div.card_cont_2fake").data(o,l=>l.data.id),s=a.exit(),c=a.enter().append("div").attr("class","card_cont_2fake").style("display","none").attr("data-id",()=>Math.random()),u=c.merge(a);s.each(f),c.each(h),u.each(d);function h(l){l.unique_id=S(this).attr("data-id")}function d(l){l.unique_id=S(this).attr("data-id")}function f(l){l&&(l.unique_id=S(this).attr("data-id"),S(this).remove())}}function i(r,o){return o.length>0?o.filter(a=>!r.find(s=>s.data.id===a.data.id)):[]}}function Jo(e){return S(e()).select("div.cards_view_fake").node()}function Ff(e){S(e()).append("div").attr("class","cards_view_fake").style("display","none")}var Hf=Ko;function qf(e){return e.unique_id}function Bf(e,t,n,i={}){let r=i.cardHtmlDiv?i.cardHtmlDiv:e.closest("#f3Canvas").querySelector("#htmlSvg"),o=S(Jo(()=>r)).selectAll("div.card_cont_fake").data(t.data,l=>l.data.id),a=o.exit(),s=o.enter().append("div").attr("class","card_cont_fake").style("display","none"),c=s.merge(o);a.each(l=>nt(l,!1,!0)),s.each(l=>nt(l,!0,!1)),a.each(f),o.each(h),s.each(u),c.each(d);function u(l){S(n(l)).style("position","absolute").style("top","0").style("left","0").style("opacity",0).style("transform",`translate(${l._x}px, ${l._y}px)`)}function h(l){}function d(l){let p=S(n(l)),g=i.initial?it(t,l,i.transition_time):0;p.transition().duration(i.transition_time).delay(g).style("transform",`translate(${l.x}px, ${l.y}px)`).style("opacity",1)}function f(l){let p=l,g=p?[p._x,p._y]:[0,0],m=S(n(l)),_=S(this);m.transition().duration(i.transition_time).style("opacity",0).style("transform",`translate(${g[0]}px, ${g[1]}px)`).on("end",()=>_.remove())}}function Vf(e,t,n,i={}){i.initial=i.hasOwnProperty("initial")?i.initial:!S(t.parentNode).select(".card_cont").node(),i.transition_time=i.hasOwnProperty("transition_time")?i.transition_time:1e3,i.cardComponent?Bf(t,e,n,i):i.cardHtml?Of(t,e,n,i):Pf(t,e,n,i),Nf(t,e,i);let r=i.tree_position||"fit";return i.initial?yi({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:0}):r==="fit"?yi({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:i.transition_time}):r==="main_to_middle"&&jo({datum:e.data[0],svg:t,svg_dim:t.getBoundingClientRect(),scale:i.scale,transition_time:i.transition_time}),!0}function Ai(e,{d:t}){return e.updateMainId(t.data.id),e.updateTree({}),!0}function Qo(e,t){let n=e.rels,i=[...n.parents,...n.spouses||[],...n.children||[]].filter(r=>!!r);for(let r of i){let o=t.find(a=>a.id===r);if(!Ti(o,t,[e.id]))return!1}return!0}function Ti(e,t,n=[]){let i=t[0];if(e.id===i.id)return!0;let r=[...n],o=!1;return a(e),o;function a(s){if(o)return;let c=s.rels;[...c.parents,...c.spouses||[],...c.children||[]].filter(h=>!!h).forEach(h=>{if(r.includes(h))return;r.push(h);let d=t.find(f=>f.id===h);d.id===i.id?o=!0:a(d)})}}function ea(e,t,n){n.forEach((i,r)=>e.data[r]=i),ta(e,t),e.to_add&&delete e.to_add,e.unknown&&delete e.unknown}function ta(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let i=n.split("__ref__")[1],r=t.find(a=>a.id===i);if(!r)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;r.data[o]=e.data[n]}})}function vi(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let i=n.split("__ref__")[1],r=t.find(a=>a.id===i);if(!r)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;delete r.data[o]}})}function Uf(e,t){return delete e.to_add,e}function na(e,t){return $i(e,t,!1),!1}function $i(e,t,n=!0){if(Qo(e,t))return i(),n&&pn(t),{success:!0};return r(),{success:!0};function i(){t.forEach(o=>{for(let a in o.rels){if(!o.rels.hasOwnProperty(a))continue;let s=a;Array.isArray(o.rels[s])&&o.rels[s].includes(e.id)&&o.rels[s].splice(o.rels[s].findIndex(c=>c===e.id),1)}}),vi(e,t),t.splice(t.findIndex(o=>o.id===e.id),1),t.length===0&&t.push(de({data:{gender:"M"}}))}function r(){vi(e,t),e.data={gender:e.data.gender},e.unknown=!0}}function ia(e){return pn(e),e.forEach(t=>{delete t.main,delete t._tgdp,delete t._tgdp_sp,delete t.__tgdp_sp}),e.forEach(t=>{Object.keys(t).forEach(n=>{n[0]==="_"&&console.error("key starts with _",n)})}),e}function pn(e){for(let t=e.length-1;t>=0;t--)e[t].to_add&&na(e[t],e)}function Gf(){return`
    <g data-icon="user-plus">
      ${se()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
    </g>
  `}function jf(){return`
    <g data-icon="user-plus-close">
      ${se()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
      <line x1="3" y1="3" x2="24" y2="24" stroke="currentColor" stroke-width="2" />
    </g>
  `}function ra(){return`
    <g data-icon="plus">
      ${se()}
      <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
    </g>
  `}function Wf(){return`
    <g data-icon="pencil">
      ${se()}
      <path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z" />
    </g>
  `}function Xf(){return`
    <g data-icon="pencil-off">
      ${se()}
      <path d="M18.66,2C18.4,2 18.16,2.09 17.97,2.28L16.13,4.13L19.88,7.88L21.72,6.03C22.11,5.64 22.11,5 21.72,4.63L19.38,2.28C19.18,2.09 18.91,2 18.66,2M3.28,4L2,5.28L8.5,11.75L4,16.25V20H7.75L12.25,15.5L18.72,22L20,20.72L13.5,14.25L9.75,10.5L3.28,4M15.06,5.19L11.03,9.22L14.78,12.97L18.81,8.94L15.06,5.19Z" />
    </g>
  `}function Yf(){return`
    <g data-icon="history-back">
      ${se()}
      <path d="M20 13.5C20 17.09 17.09 20 13.5 20H6V18H13.5C16 18 18 16 18 13.5S16 9 13.5 9H7.83L10.91 12.09L9.5 13.5L4 8L9.5 2.5L10.92 3.91L7.83 7H13.5C17.09 7 20 9.91 20 13.5Z" />
    </g>
  `}function Zf(){return`
    <g data-icon="history-forward">
      ${se()}
      <path d="M10.5 18H18V20H10.5C6.91 20 4 17.09 4 13.5S6.91 7 10.5 7H16.17L13.08 3.91L14.5 2.5L20 8L14.5 13.5L13.09 12.09L16.17 9H10.5C8 9 6 11 6 13.5S8 18 10.5 18Z" />
    </g>
  `}function Kf(){return`
    <g data-icon="person">
      <path d="M256 288c79.5 0 144-64.5 144-144S335.5 0 256 0 112 
        64.5 112 144s64.5 144 144 144zm128 32h-55.1c-22.2 10.2-46.9 16-72.9 16s-50.6-5.8-72.9-16H128C57.3 320 0 377.3 
        0 448v16c0 26.5 21.5 48 48 48h416c26.5 0 48-21.5 48-48v-16c0-70.7-57.3-128-128-128z" />
    </g>
  `}function Jf(){return`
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
  `}function Qf(){return`
    <g data-icon="toggle-on">
      ${se()}
      <circle class="f3-small-circle" r="4" cx="18" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M17,15A3,3 0 0,1 14,12A3,3 0 0,1 17,9A3,3 0 0,1 20,12A3,3 0 0,1 17,15Z" />
    </g>
  `}function ed(){return`
    <g data-icon="toggle-off">
      ${se()}
      <circle class="f3-small-circle" r="4" cx="6" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M7,15A3,3 0 0,1 4,12A3,3 0 0,1 7,9A3,3 0 0,1 10,12A3,3 0 0,1 7,15Z" />
    </g>
  `}function td(){return`
    <g data-icon="chevron-down">
      ${se()}
      <path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z" />
    </g>
  `}function nd(){return`
    <g data-icon="link-off">
      ${se()}
      <path d="M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.43 19.12,14.63 17.79,15L19.25,16.44C20.88,15.61 22,13.95 
      22,12A5,5 0 0,0 17,7M16,11H13.81L15.81,13H16V11M2,4.27L5.11,7.38C3.29,8.12 2,9.91 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 
      3.9,13.71 3.9,12C3.9,10.41 5.11,9.1 6.66,8.93L8.73,11H8V13H10.73L13,15.27V17H14.73L18.74,21L20,19.74L3.27,3L2,4.27Z" />
    </g>
  `}function id(){return ee(Gf())}function rd(){return ee(jf())}function od(){return ee(ra())}function ad(){return ee(Wf())}function sd(){return ee(Xf())}function ld(){return ee(Yf())}function cd(){return ee(Zf())}function oa(){return ee(Kf(),"0 0 512 512")}function aa(){return ee(Jf(),"0 0 72 25")}function ud(){return ee(Qf())}function fd(){return ee(ed())}function dd(){return ee(td())}function hd(){return ee(nd())}function ee(e,t="0 0 24 24"){let n=e.match(/data-icon="([^"]+)"/),i=n?`data-icon="${n[1]}"`:"";return`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${t}" style="fill: currentColor" ${i}>
      ${e}
    </svg>
  `}function se(){return`
    <circle r="12" cx="12" cy="12" style="fill: rgba(0,0,0,0)" />
  `}function pd(e){return` 
    <form id="familyForm" class="f3-form">
      ${ua()}
      <h3 class="f3-form-title">${e.title}</h3>
      ${sa(e)}

      ${la(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?ca(e):""}
    </form>
  `}function gd(e){return` 
    <form id="familyForm" class="f3-form ${e.editable?"":"non-editable"}">
      ${ua()}
      <div style="text-align: right; display: 'block'">
        ${e.no_edit?"":yd(e)}
        ${e.no_edit?xd():vd(e)}
      </div>

      ${sa(e)}

      ${la(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?ca(e):""}

      <hr>
      ${md(e)}

      ${_d(e)}
    </form>
  `}function md(e){return`
    <div>
      <button type="button" class="f3-delete-btn" ${e.can_delete?"":"disabled"}>
        Delete
      </button>
    </div>
  `}function _d(e){return`
    <div>
      <button type="button" class="f3-remove-relative-btn${e.removeRelativeActive?" active":""}">
        ${e.removeRelativeActive?"Cancel Remove Relation":"Remove Relation"}
      </button>
    </div>
  `}function yd(e){return`
    <span class="f3-add-relative-btn">
      ${e.addRelativeActive?rd():id()}
    </span>
  `}function vd(e){return`
    <span class="f3-edit-btn">
      ${e.editable?sd():ad()}
    </span>
  `}function sa(e){return e.editable?`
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
  `:""}function la(e){if(!e.editable)return n();let t="";return e.fields.forEach(i=>{if(i.type==="text")t+=`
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
        </div>`}),i}}function ca(e){let t=e.linkExistingRelative.hasOwnProperty("title")?e.linkExistingRelative.title:"Profile already exists?",n=e.linkExistingRelative.hasOwnProperty("select_placeholder")?e.linkExistingRelative.select_placeholder:"Select profile",i=e.linkExistingRelative.options;return`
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
  `}function ua(){return`
    <span class="f3-close-btn">
      \xD7
    </span>
  `}function xd(){return'<div style="height: 24px;"></div>'}function fa(e,t){return ha(e,t)}function da(e,t){return ha(e,t)}function ha(e,t){let n=o(e),i=document.createElement("div");return r(),i;function r(){let a=n?pd(e):gd(e);i.innerHTML=a,bd(i,e,t,r),n?wd(i,e):kd(i,e,r),e.onFormCreation&&e.onFormCreation({cont:i,form_creator:e})}function o(a){return"new_rel"in a}}function bd(e,t,n,i){let r=e.querySelector("form");r.addEventListener("submit",t.onSubmit),r.querySelector(".f3-cancel-btn").addEventListener("click",s),r.querySelector(".f3-close-btn").addEventListener("click",n);function s(){t.editable=!1,t.onCancel&&t.onCancel(),i()}}function wd(e,t){let i=e.querySelector("form").querySelector(".f3-link-existing-relative select");i&&i.addEventListener("change",t.linkExistingRelative.onSelect)}function kd(e,t,n){let i=e.querySelector("form"),r=i.querySelector(".f3-edit-btn");r&&r.addEventListener("click",u);let o=i.querySelector(".f3-delete-btn");o&&t.onDelete&&o.addEventListener("click",t.onDelete);let a=i.querySelector(".f3-add-relative-btn");a&&t.addRelative&&a.addEventListener("click",()=>{t.addRelativeActive?t.addRelativeCancel():t.addRelative(),t.addRelativeActive=!t.addRelativeActive,n()});let s=i.querySelector(".f3-remove-relative-btn");s&&t.removeRelative&&s.addEventListener("click",()=>{t.removeRelativeActive?t.removeRelativeCancel():t.removeRelative(),t.removeRelativeActive=!t.removeRelativeActive,n()});let c=i.querySelector(".f3-link-existing-relative select");c&&c.addEventListener("change",t.linkExistingRelative.onSelect);function u(){t.editable=!t.editable,n()}}function pa(e,t,n){let i=[],r=-1;return{changed:o,back:a,forward:s,canForward:c,canBack:u};function o(){r<i.length-1&&(i=i.slice(0,r+1));let d=t();d.main_id=e.getMainId(),i.push(d),r++}function a(){u()&&(r--,h(i[r]))}function s(){c()&&(r++,h(i[r]))}function c(){return r<i.length-1}function u(){return r>0}function h(d){let f=e.getMainId();d=JSON.parse(JSON.stringify(d)),d.find(l=>l.id===f)||e.updateMainId(d.main_id),e.updateData(d),n()}}function ga(e,t){let n=S(e).append("div").attr("class","f3-history-controls");e.insertBefore(n.node(),e.firstChild);let i=n.append("button").attr("class","f3-back-button").on("click",()=>{t.back(),o()}),r=n.append("button").attr("class","f3-forward-button").on("click",()=>{t.forward(),o()});return i.html(ld()),r.html(cd()),{back_btn:i.node(),forward_btn:r.node(),updateButtons:o,destroy:a};function o(){i.classed("disabled",!t.canBack()),r.classed("disabled",!t.canForward()),!t.canBack()&&!t.canForward()?n.style("opacity",0).style("pointer-events","none"):n.style("opacity",1).style("pointer-events","auto")}function a(){S(e).select(".f3-history-controls").remove()}}var ma=Object.freeze({__proto__:null,addNewPerson:wf,calculateDelay:it,calculateTreeFit:Go,cardChangeMain:Ai,cardComponentSetup:zf,cardToMiddle:jo,checkIfConnectedToFirstPerson:Ti,checkIfRelativesConnectedWithoutPerson:Qo,cleanupDataJson:ia,createFormEdit:da,createFormNew:fa,createHistory:pa,createHistoryControls:ga,createNewPerson:de,createNewPersonWithGenderFromRel:bf,deletePerson:$i,getCurrentZoom:If,htmlContSetup:Ei,isAllRelativeDisplayed:Vo,manualZoom:Wo,moveToAddToAdded:Uf,onDeleteSyncRelReference:vi,removeToAdd:na,removeToAddFromData:pn,setupZoom:Xo,submitFormData:ea,syncRelReference:ta,treeFit:yi,zoomTo:Rf});function _a({d:e,card_dim:t,card_display:n}){return{template:`
    <g class="card-body">
      <rect width="${t.w}" height="${t.h}" class="card-body-rect" />
      ${Sd({d:e,card_dim:t,card_display:n}).template}
    </g>
  `}}function Cd({d:e,card_dim:t,label:n}){return{template:`
    <g class="card-body">
      <rect class="card-body-rect" width="${t.w}" height="${t.h}" />
      <text transform="translate(${t.img_w+5}, ${t.h/2})">
        <tspan font-size="18" dy="8" pointer-events="none">${n}</tspan>
      </text>
    </g>
  `}}function Sd({d:e,card_dim:t,card_display:n}){return{template:`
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
  `}}function zo({d:e,card_dim:t,is_new:n}){return{template:`
    <rect width="${t.w}" height="${t.h}" rx="4" ry="4" class="card-outline ${e.data.main&&!n?"card-main-outline":""} ${n?"card-new-outline":""}" />
  `}}function Ed({d:e,card_dim:t}){return{template:`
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
  `}}function Md({d:e,image:t,card_dim:n,maleIcon:i,femaleIcon:r}){return{template:`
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
    `}}function fn(e,t,n){let i=document.createElementNS("http://www.w3.org/2000/svg","g");i.innerHTML=e,n?t.insertBefore(i,t.firstChild):t.appendChild(i)}var Fo={miniTree:Ad,cardBody:Td,cardImage:$d};function Ad(e,t){if(e.data.to_add)return;let n=t.card_dim;if(e.all_rels_displayed)return;let i=Ce("svg:g").html(Ed({d:e,card_dim:n}).template);return i.on("click",function(r){r.stopPropagation(),t.onMiniTreeClick?t.onMiniTreeClick.call(this,r,e):Ai(t.store,{d:e})}),i.node()}function Td(e,t){let n=t.card_dim,i=Ce("svg:g").html(_a({d:e,card_dim:n,card_display:t.card_display}).template);return i.on("click",function(r){r.stopPropagation(),t.onCardClick?t.onCardClick.call(this,r,e):Ai(t.store,{d:e})}),i.node()}function $d(e,t){if(e.data.to_add)return;let n=t.card_dim;return Ce("svg:g").html(Md({d:e,image:e.data.data.avatar||null,card_dim:n,maleIcon:void 0,femaleIcon:void 0}).template).node()}function Ho(e,t,n=!1){e&&(n?t.insertBefore(e,t.firstChild):t.appendChild(e))}function Id(e,t,n,i){if(!t.hasOwnProperty("_toggle"))return;let r=e.querySelector(".card"),o=r.querySelector(".card-inner"),a=e.querySelector(".card").offsetWidth;e.querySelector(".card").offsetHeight;let s,c,u={};if(t.spouse){let d=t.spouse,f=d.data.main?"main":d.parent.data.id;if(s=d.data._tgdp_sp[f][t.data.id]<0,u.top=60,u.left=t.sx-t.x-30+a/2,n&&(u.top=t.sy-t.x+4,u.left=a/2+4,Math.abs(t.sx-t.y)<10&&(u.left=a-4)),c=d._toggle_id_sp?d._toggle_id_sp[t.data.id]:-1,c===-1)return}else{let d=t.data.main?"main":t.parent.data.id;s=t.data._tgdp[d]<0,u.top=-65,u.left=-30+a/2,n&&(u.top=5,u.left=-55),c=t._toggle_id}if(o.style.zIndex=1,S(r).append("div").attr("class","f3-toggle-div").attr("style","cursor: pointer; width: 60px; height: 60px;position: absolute; z-index: -1;").style("top",u.top+"px").style("left",u.left+"px").on("click",d=>{if(d.stopPropagation(),t.spouse){let f=t.spouse,l=f.data.main?"main":f.parent.data.id;f.data._tgdp_sp[l].hasOwnProperty(t.data.id)||console.error("no toggle",t,f);let p=f.data._tgdp_sp[l][t.data.id];p<0?p=new Date().getTime():p=-new Date().getTime(),f.data._tgdp_sp[l][t.data.id]=p}else{let f=t.data.main?"main":t.parent.data.id,l=t.data._tgdp[f];l<0?l=new Date().getTime():l=-new Date().getTime(),t.data._tgdp[f]=l}i()}).append("div").html(s?fd():ud()).select("svg").classed("f3-toggle-icon",!0).style("color",s?"#585656":"#61bf52").style("padding","0"),S(r).select(".f3-toggle-icon .f3-small-circle").style("fill","#fff"),S(r).select(".f3-toggle-icon").append("text").attr("transform",s?"translate(10.6, 14.5)":"translate(4.1, 14.5)").attr("fill","#fff").attr("font-size","7px").text("C"+c),s){let d;t.is_ancestry?n?d="translate(5, -30)rotate(-90)":d="translate(0, -10)":n?d="translate(11, -22)rotate(90)":d="translate(-7, -32)rotate(180)",S(r).select(".f3-toggle-div").insert("div").html(aa()).select("svg").attr("style","position: absolute; z-index: -1;top: 0;left: 0;border-radius: 0;").style("width","66px").style("height","112px").attr("transform",d).attr("viewBox","0 0 72 125").select("line").attr("y1",t.is_ancestry?"62":"92")}}function Rd(e){let t=e.style==="default"?u:e.style==="imageCircleRect"?c:e.style==="imageCircle"?h:e.style==="imageRect"?d:e.style==="rect"?f:u;return function(y){if(this.innerHTML=`
    <div class="card ${l(y).join(" ")}" data-id="${y.tid}" style="transform: translate(-50%, -50%); pointer-events: auto;">
      ${e.mini_tree?s(y):""}
      ${e.cardInnerHtmlCreator&&!y.data._new_rel_data?e.cardInnerHtmlCreator(y):t(y)}
    </div>
    `,this.querySelector(".card").addEventListener("click",b=>e.onCardClick(b,y)),e.onCardUpdate&&e.onCardUpdate.call(this,y),e.onCardMouseenter&&S(this).select(".card").on("mouseenter",b=>e.onCardMouseenter(b,y)),e.onCardMouseleave&&S(this).select(".card").on("mouseleave",b=>e.onCardMouseleave(b,y)),y.duplicate&&v(this,y),e.duplicate_branch_toggle&&Id(this,y,e.store.state.is_horizontal,e.store.updateTree),location.origin.includes("localhost")&&(y.__node=this.querySelector(".card"),y.__label=y.data.data["first name"],y.data.to_add)){let b=y.spouse||y.coparent||null;b&&S(this).select(".card").attr("data-to-add",b.data.data["first name"])}};function n(y){return`
    <div class="card-inner card-image-circle" ${p()}>
      ${y.data.data[e.cardImageField]?`<img src="${y.data.data[e.cardImageField]}" ${g()}>`:m(y)}
      <div class="card-label">${o(y)}</div>
      ${y.duplicate?_(y):""}
    </div>
    `}function i(y){return`
    <div class="card-inner card-image-rect" ${p()}>
      ${y.data.data[e.cardImageField]?`<img src="${y.data.data[e.cardImageField]}" ${g()}>`:m(y)}
      <div class="card-label">${o(y)}</div>
      ${y.duplicate?_(y):""}
    </div>
    `}function r(y){return`
    <div class="card-inner card-rect" ${p()}>
      ${o(y)}
      ${y.duplicate?_(y):""}
    </div>
    `}function o(y){return y.data._new_rel_data?a(y):y.data.to_add?`<div>${e.empty_card_label||"ADD"}</div>`:y.data.unknown?`<div>${e.unknown_card_label||"UNKNOWN"}</div>`:`
      ${e.card_display.map(b=>`<div>${b(y.data)}</div>`).join("")}
    `}function a(y){let b=[];return b.push(`data-rel-type="${y.data._new_rel_data.rel_type}"`),["son","daughter"].includes(y.data._new_rel_data.rel_type)&&b.push(`data-other-parent-id="${y.data._new_rel_data.other_parent_id}"`),`<div ${b.join(" ")}>${y.data._new_rel_data.label}</div>`}function s(y){return!e.mini_tree||y.data.to_add||y.data._new_rel_data||y.all_rels_displayed?"":`<div class="mini-tree">${aa()}</div>`}function c(y){return y.data.data[e.cardImageField]?h(y):f(y)}function u(y){return i(y)}function h(y){return n(y)}function d(y){return i(y)}function f(y){return r(y)}function l(y){let b=[];return y.data.data.gender==="M"?b.push("card-male"):y.data.data.gender==="F"?b.push("card-female"):b.push("card-genderless"),b.push(`card-depth-${y.is_ancestry?-y.depth:y.depth}`),y.data.main&&b.push("card-main"),y.data._new_rel_data&&b.push("card-new-rel"),y.data.to_add&&b.push("card-to-add"),y.data.unknown&&b.push("card-unknown"),b}function p(){let y='style="';if(e.card_dim.w||e.card_dim.h)y+=`width: ${e.card_dim.w}px; min-height: ${e.card_dim.h}px;`,e.card_dim.height_auto?y+="height: auto;":y+=`height: ${e.card_dim.h}px;`;else return"";return y+='"',y}function g(){let y='style="position: relative;';if(e.card_dim.img_w||e.card_dim.img_h||e.card_dim.img_x||e.card_dim.img_y)y+=`width: ${e.card_dim.img_w}px; height: ${e.card_dim.img_h}px;`,y+=`left: ${e.card_dim.img_x}px; top: ${e.card_dim.img_y}px;`;else return"";return y+='"',y}function m(y){return y.data._new_rel_data?`<div class="person-icon" ${g()}>${od()}</div>`:`<div class="person-icon" ${g()}>${e.defaultPersonIcon?e.defaultPersonIcon(y):oa()}</div>`}function _(y){return`<div class="f3-card-duplicate-tag">x${y.duplicate}</div>`}function v(y,b){S(y).on("mouseenter",R=>{S(y.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",N=>N.data.id===b.data.id)}),S(y).on("mouseleave",R=>{S(y.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",!1)})}}function ya(e,t){if(e.querySelector("defs#f3CardDef"))return;e.insertAdjacentHTML("afterbegin",`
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
    `);function n(i,r,o){let{w:a,h:s}=i,c=r,u=o||[],h=g=>u.includes(g),d=h("lx")?"M0,0":`M0,${c} Q 0,0 5,0`,f=h("rx")?`H${a}`:`H${a-c} Q ${a},0 ${a},5`,l=h("ry")?`V${s}`:`V${s-c} Q ${a},${s} ${a-c},${s}`,p=h("ly")?"H0":`H${c} Q 0,${s} 0,${s-c}`;return`${d} ${f} ${l} ${p} z`}}function Dd(e,t){e.querySelector("defs#f3CardDef")&&e.querySelector("defs#f3CardDef").remove(),ya(e,t)}function Nd(e){return e=t(e),ya(e.svg,e.card_dim),function(n){let i=n.data.data.gender==="M"?"card-male":n.data.data.gender==="F"?"card-female":"card-genderless",r=e.card_dim,o=Ce("svg:g").attr("class",`card ${i}`).attr("transform",`translate(${[-r.w/2,-r.h/2]})`);o.append("g").attr("class","card-inner").attr("clip-path","url(#card_clip)"),this.innerHTML="",this.appendChild(o.node()),o.on("click",function(a){a.stopPropagation(),e.onCardClick.call(this,a,n)}),n.data._new_rel_data?(fn(zo({d:n,card_dim:r,is_new:n.data.to_add}).template,o.node(),!0),fn(Cd({d:n,card_dim:r,label:n.data._new_rel_data.label}).template,this.querySelector(".card-inner"),!0),S(this.querySelector(".card-inner")).append("g").attr("class","card-edit-icon").attr("fill","currentColor").attr("transform",`translate(-1,2)scale(${r.img_h/22})`).html(ra())):(fn(zo({d:n,card_dim:r,is_new:n.data.to_add}).template,o.node(),!0),fn(_a({d:n,card_dim:r,card_display:e.card_display}).template,this.querySelector(".card-inner"),!1),e.img&&Ho(Fo.cardImage(n,e),this.querySelector(".card")),e.mini_tree&&Ho(Fo.miniTree(n,e),this.querySelector(".card"),!0)),e.onCardUpdate&&e.onCardUpdate.call(this,n)};function t(n){let i={img:!0,mini_tree:!0,link_break:!1,card_dim:{w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5}};n||(n={});for(let r in i)typeof n[r]>"u"&&(n[r]=i[r]);return n}}function Pd(e,t,n){let i=t.find(h=>h.id===e),r={};return o(i.id,"self",0),a(r),n.show_in_law&&s(r,t),c(r),r;function o(h,d,f,l=void 0){if(!h||r[h])return;d&&(r[h]=d);let g=t.find(m=>m.id===h).rels;if(d==="self")g.parents.forEach(m=>o(m,"parent",f-1,h)),(g.spouses||[]).forEach(m=>o(m,"spouse",f)),(g.children||[]).forEach(m=>o(m,"child",f+1));else if(d==="parent")g.parents.forEach(m=>o(m,"grandparent",f-1,h)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"sibling",f+1)});else if(d!=="spouse")if(d==="child")(g.children||[]).forEach(m=>o(m,"grandchild",f+1));else if(d==="sibling")(g.children||[]).forEach(m=>o(m,"nephew",f+1));else if(d==="grandparent")l||console.error(`${d} should have prev_rel_id`),g.parents.forEach(m=>o(m,"great-grandparent",f-1,h)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"uncle",f+1)});else if(d.includes("grandchild"))(g.children||[]).forEach(m=>o(m,dn(d,f+1),f+1));else if(d.includes("great-grandparent"))l||console.error(`${d} should have prev_rel_id`),g.parents.forEach(m=>o(m,dn(d,f-1),f-1,h)),(g.children||[]).forEach(m=>{if(l&&l===m)return;let _=xa(f+1);_===0?o(m,"granduncle",f+1):_>0?o(m,dn("granduncle",f+1),f+1):console.error(`${d} should have great_count > -1`)});else if(d==="nephew")(g.children||[]).forEach(m=>o(m,"grandnephew",f+1));else if(d.includes("grandnephew"))(g.children||[]).forEach(m=>o(m,dn(d,f+1),f+1));else if(d==="uncle")(g.children||[]).forEach(m=>o(m,"1st Cousin",f+1));else if(d==="granduncle")(g.children||[]).forEach(m=>o(m,"1st Cousin 1x removed",f+1));else if(d.includes("great-granduncle")){let m=f+1,_=Math.abs(m);(g.children||[]).forEach(v=>o(v,`1st Cousin ${_}x removed`,m))}else d.slice(4).startsWith("Cousin")?(g.children||[]).forEach(m=>{let _=f+1,v=Math.abs(_),y=+d[0];_===0?o(m,`${_i(y+1)} Cousin`,_):_<0?o(m,`${_i(y+1)} Cousin ${v}x removed`,_):_>0&&o(m,`${_i(y)} Cousin ${v}x removed`,_)}):console.error(`${d} not found`)}function a(h){let d=[];Object.keys(h).forEach(f=>{let l=h[f];if(l.includes("child")||l==="spouse")return;let p=va(i.id,f,t);if(!p)return console.error(`${t.find(g=>g.id===f).data} not found in main_ancestry`);p.is_half_kin&&d.push(f)}),d.forEach(f=>{h[f]=`Half ${h[f]}`})}function s(h,d){Object.keys(h).forEach(f=>{let l=h[f],p=d.find(g=>g.id===f);if(l==="spouse"){let g=[];p.rels.parents.forEach(m=>(u(m).rels.children||[]).forEach(_=>g.push(_))),g.forEach(m=>{h[m]||(h[m]="sibling-in-law")})}l==="sibling"&&(p.rels.spouses||[]).forEach(g=>{h[g]||(h[g]="sibling-in-law")}),l==="child"&&(p.rels.spouses||[]).forEach(g=>{h[g]||(h[g]="child-in-law")}),l==="uncle"&&(p.rels.spouses||[]).forEach(g=>{h[g]||(h[g]="uncle-in-law")}),l.includes("Cousin")&&(p.rels.spouses||[]).forEach(g=>{h[g]||(h[g]=`${l} in-law`)})})}function c(h){Object.keys(h).forEach(d=>{let f=h[d],p=t.find(g=>g.id===d).data.gender;if(f.includes("parent")){let m=p==="M"?"father":p==="F"?"mother":"parent";h[d]=h[d].replace("parent",m)}else if(f.includes("sibling")){let m=p==="M"?"brother":p==="F"?"sister":"sibling";h[d]=h[d].replace("sibling",m)}else if(f.includes("child")){let m=p==="M"?"son":p==="F"?"daughter":"child";h[d]=h[d].replace("child",m)}else if(f.includes("uncle")){let m=p==="M"?"uncle":p==="F"?"aunt":"aunt/uncle";h[d]=h[d].replace("uncle",m)}else if(f.includes("nephew")){let m=p==="M"?"nephew":p==="F"?"niece":"neice/nephew";h[d]=h[d].replace("nephew",m)}})}function u(h){return t.find(d=>d.id===h)}}function va(e,t,n){let i=c(e),r,o,a;if(h(t),d(t),s(t),!r)return null;return{found:r,is_ancestor:o,is_half_kin:a};function s(l){if(r)return;if(l===e){o=!0,r=l,a=!1;return}let g=n.find(v=>v.id===l).rels,m=u(g),_=i.find(v=>v[0]&&m[0]&&v[0]===m[0]||v[1]&&m[1]&&v[1]===m[1]);if(_){r=m.filter((v,y)=>v===_[y]),a=f(m,_);return}g.parents.forEach(v=>s(v))}function c(l){let p=[];return g(l),p;function g(m){let v=n.find(y=>y.id===m).rels;p.push(u(v)),v.parents.forEach(y=>g(y))}}function u(l){return l.parents}function h(l){let p=n.find(m=>m.id===l);i.find(m=>m[0]===p.id||m[1]===p.id)&&(o=!0,r=l,a=!1)}function d(l){(n.find(g=>g.id===e).rels.spouses||[]).includes(l)&&(r=[e,l])}function f(l,p){return l.some((g,m)=>g!==p[m])||p.some((g,m)=>g!==l[m])}}function _i(e){let t=["st","nd","rd"];return t[e-1]?e+t[e-1]:e+"th"}function xa(e){return Math.abs(e)-2}function dn(e,t){let n=xa(t);return e.includes("great-")&&(e=e.split("great-")[1]),n===1?`great-${e}`:n>1?`${n}x-great-${e}`:(console.error(`${e} should have great_count > 1`),e)}function Od(e,t,n,i){var r;let o,a=i[t].toLowerCase();if(a.includes("in-law")){o=t;let I=n.find(P=>P.id===o);a.includes("sister")||a.includes("brother")?t=e:t=(r=I.rels.spouses)===null||r===void 0?void 0:r.find(P=>i[P]&&!i[P].includes("in-law"))}let s=va(e,t,n);if(!s)return console.error(`${t} not found in main_ancestry`);let c=s.is_ancestor?s.found:s.found[0],u=n.find(I=>I.id===c),h=ze(u,m),d=h.descendants().map(I=>I.data.id),f=_(e,d),l=_(t,d);g(h);let p=h.descendants().map(I=>{let P={id:I.data.id,data:JSON.parse(JSON.stringify(I.data.data)),kinship:i[I.data.id],rels:{parents:[],spouses:[],children:[]}};return I.children&&I.children.length>0&&(P.rels.children=I.children.map(q=>q.data.id)),P});return p.length>0&&!s.is_ancestor&&!s.is_half_kin&&v(p),o&&y(p),p;function g(I){I.children=(I.children||[]).filter(P=>!!(f.includes(P.data.id)||l.includes(P.data.id))),I.children.forEach(P=>g(P)),I.children.length===0&&delete I.children}function m(I){return[...I.rels.children||[]].map(q=>n.find(L=>L.id===q)).filter(q=>q)}function _(I,P){let q=[I];return L(I),q;function L(D){n.find(x=>x.id===D).rels.parents.forEach(x=>{P.includes(x)&&(q.push(x),L(x))})}}function v(I){let P=I[0];if(!s)return console.error(`${t} not found in main_ancestry`);let q=c===s.found[0]?s.found[1]:s.found[0];P.rels.spouses=[q];let L=n.find(F=>F.id===q),D={id:L.id,data:JSON.parse(JSON.stringify(L.data)),kinship:i[L.id],rels:{spouses:[P.id],children:P.rels.children,parents:[]}};I.push(D),(P.rels.children||[]).forEach(F=>{let U=n.find(A=>A.id===F),x=I.find(A=>A.id===F);x.rels.parents=[...U.rels.parents]})}function y(I){a.includes("sister")||a.includes("brother")?R(I):b(I)}function b(I){let P=I.find(F=>F.id===t),q=o;P.rels.spouses=[q];let L=n.find(F=>F.id===q),D={id:L.id,data:JSON.parse(JSON.stringify(L.data)),kinship:i[L.id],rels:{spouses:[P.id],children:[],parents:[]}};I.push(D)}function R(I){var P;let q=I.find(A=>A.id===t),L=N(o);I.push({id:o,data:JSON.parse(JSON.stringify(L.data)),kinship:i[o],rels:{spouses:[],children:[],parents:[]}});let D=[];L.rels.parents.forEach(A=>(N(A).rels.children||[]).forEach(k=>D.push(k)));let F=(P=N(t).rels.spouses)===null||P===void 0?void 0:P.find(A=>D.includes(A));q.rels.spouses=[F];let U=N(F),x={id:U.id,data:JSON.parse(JSON.stringify(U.data)),kinship:i[U.id],rels:{spouses:[q.id],children:[],parents:[]}};I.push(x),L.rels.parents.forEach(A=>{let k=N(A),w=k.data.gender==="M"?"Father-in-law":k.data.gender==="F"?"Mother-in-law":"Parent-in-law",C={id:k.id,data:JSON.parse(JSON.stringify(k.data)),kinship:w,rels:{spouses:[],children:[F,o],parents:[]}},E=L.rels.parents.find(M=>M!==M);E&&C.rels.parents.push(E),I.unshift(C)})}function N(I){return n.find(P=>P.id===I)}}function ba(e,t,n){let i=e.id;n.forEach(a=>{a.rels.parents.includes(i)&&(a.rels.parents[a.rels.parents.indexOf(i)]=t),a.rels.spouses&&a.rels.spouses.includes(i)&&(a.rels.spouses=a.rels.spouses.filter(s=>s!==i),a.rels.spouses.includes(t)||a.rels.spouses.push(t)),a.rels.children&&a.rels.children.includes(i)&&(a.rels.children=a.rels.children.filter(s=>s!==i),a.rels.children.includes(t)||a.rels.children.push(t))});let r=n.find(a=>a.id===t),o=n.find(a=>a.id===i);if(!o)throw new Error("New rel not found");if(!r)throw new Error("Link rel not found");if((o.rels.children||[]).forEach(a=>{r.rels.children||(r.rels.children=[]),r.rels.children.includes(a)||r.rels.children.push(a)}),(o.rels.spouses||[]).forEach(a=>{r.rels.spouses||(r.rels.spouses=[]),r.rels.spouses.includes(a)||r.rels.spouses.push(a)}),r.rels.parents.length===0)r.rels.parents=[...o.rels.parents];else{let a=r.rels.parents.find(h=>{var d;return((d=n.find(f=>f.id===h))===null||d===void 0?void 0:d.data.gender)==="M"}),s=r.rels.parents.find(h=>{var d;return((d=n.find(f=>f.id===h))===null||d===void 0?void 0:d.data.gender)==="F"}),c=o.rels.parents.find(h=>{var d;return((d=n.find(f=>f.id===h))===null||d===void 0?void 0:d.data.gender)==="M"}),u=o.rels.parents.find(h=>{var d;return((d=n.find(f=>f.id===h))===null||d===void 0?void 0:d.data.gender)==="F"});c&&(a?(console.error("link rel already has father"),r.rels.parents[r.rels.parents.indexOf(a)]=c):r.rels.parents.push(c)),u&&(s?(console.error("link rel already has mother"),r.rels.parents[r.rels.parents.indexOf(s)]=u):r.rels.parents.push(u))}n.splice(n.findIndex(a=>a.id===i),1)}function Ld(e,t){let n=e._new_rel_data?t.find(s=>s.id===e._new_rel_data.rel_id):null,i=o(e,t),r=a(e,t);if(e._new_rel_data&&["son","daughter"].includes(e._new_rel_data.rel_type)){if(!n)throw new Error("Rel datum not found");r.push(...a(n,t))}return t.filter(s=>s.id!==e.id&&s.id!==n?.id&&!s._new_rel_data&&!s.to_add&&!s.unknown).filter(s=>!i.includes(s.id)).filter(s=>!r.includes(s.id)).filter(s=>!(s.rels.spouses||[]).includes(e.id));function o(s,c){let u=[];return h(s),u;function h(d){d.rels.parents.forEach(f=>{if(f){u.push(f);let l=c.find(p=>p.id===f);if(!l)throw new Error("Parent not found");h(l)}})}}function a(s,c){let u=[];return h(s),u;function h(d){(d.rels.children?[...d.rels.children]:[]).forEach(l=>{u.push(l);let p=c.find(g=>g.id===l);if(!p)throw new Error("Child not found");h(p)})}}}function zd({datum:e,store:t,fields:n,postSubmitHandler:i,addRelative:r,removeRelative:o,deletePerson:a,onCancel:s,editFirst:c,link_existing_rel_config:u,onFormCreation:h,no_edit:d,onSubmit:f,onDelete:l,canEdit:p,canDelete:g}){let m=g?g(e):!0;(p?p(e):!0)||(d=!0,m=!1);let v,y={datum_id:e.id,fields:[],onSubmit:P,onCancel:s,onFormCreation:h,no_edit:d,gender_field:b()};if(e._new_rel_data)v=Object.assign(Object.assign({},y),{title:e._new_rel_data.label,new_rel:!0,editable:!0});else{if(!r)throw new Error("addRelative is required");if(!o)throw new Error("removeRelative is required");v=Object.assign(Object.assign({},y),{onDelete:L,addRelative:()=>r.activate(e),addRelativeCancel:()=>r.onCancel(),addRelativeActive:r.is_active,removeRelative:()=>o.activate(e),removeRelativeCancel:()=>o.onCancel(),removeRelativeActive:o.is_active,editable:!1,can_delete:m})}return(e._new_rel_data||e.to_add||e.unknown)&&u&&(v.linkExistingRelative=I(e,t.getData(),u)),d?v.editable=!1:c&&(v.editable=!0),n.forEach(D=>{D.type==="rel_reference"?R(D):D.type==="select"?N(D):v.fields.push({id:D.id,type:D.type,label:D.label,initial_value:e.data[D.id]})}),v;function b(){return{id:"gender",type:"switch",label:"Gender",initial_value:e.data.gender,disabled:!1,options:[{value:"M",label:"Male"},{value:"F",label:"Female"}]}}function R(D){D.getRelLabel||console.error("getRelLabel is not set"),D.rel_type==="spouse"&&(e.rels.spouses||[]).forEach(F=>{let U=t.getDatum(F);if(!U)throw new Error("Spouse not found");let x=`${D.id}__ref__${F}`,A={id:x,type:"rel_reference",label:D.label,rel_id:F,rel_label:D.getRelLabel(U),initial_value:e.data[x],rel_type:D.rel_type};v.fields.push(A)})}function N(D){if(!D.options&&!D.optionCreator)return console.error("optionCreator or options is not set for field",D);let F={id:D.id,type:D.type,label:D.label,initial_value:e.data[D.id],placeholder:D.placeholder,options:D.options||D.optionCreator(e)};v.fields.push(F)}function I(D,F,U){if(!U)throw new Error("link_existing_rel_config is required");return{title:U.title,select_placeholder:U.select_placeholder,options:Ld(D,F).map(A=>({value:A.id,label:U.linkRelLabel(A)})).sort((A,k)=>typeof A.label=="string"&&typeof k.label=="string"?A.label.localeCompare(k.label):A.label<k.label?-1:1),onSelect:q}}function P(D){f?f(D,e,F,()=>i({})):(D.preventDefault(),F(),i({}));function F(){let U=new FormData(D.target);ea(e,t.getData(),U)}}function q(D){let F=D.target.value;i({link_rel_id:F})}function L(){l?l(e,()=>a(),()=>i({delete:!0})):(a(),i({delete:!0}))}}function Fd(e,t){t.forEach(n=>{let i=n._new_rel_data;i&&i.rel_type==="spouse"&&(n.data.gender=n.data.gender==="M"?"F":"M")})}function Hd(e){for(let t=e.length-1;t>=0;t--){let n=e[t];n._new_rel_data&&(e.forEach(i=>{i.rels.parents.includes(n.id)&&i.rels.parents.splice(i.rels.parents.indexOf(n.id),1),i.rels.children&&i.rels.children.includes(n.id)&&i.rels.children.splice(i.rels.children.indexOf(n.id),1),i.rels.spouses&&i.rels.spouses.includes(n.id)&&i.rels.spouses.splice(i.rels.spouses.indexOf(n.id),1)}),e.splice(t,1))}}function qd(e,t,n,i){let r={parent:!0,spouse:!0,child:!0};i&&(r=Object.assign(r,i(e))),e.rels.spouses||(e.rels.spouses=[]),e.rels.children||(e.rels.children=[]),r.parent&&o(),r.spouse&&(a(),s()),r.child&&c();function o(){let u=e.rels.parents,h=u.find(p=>{var g;return((g=t.find(m=>m.id===p))===null||g===void 0?void 0:g.data.gender)==="M"}),d=u.find(p=>{var g;return((g=t.find(m=>m.id===p))===null||g===void 0?void 0:g.data.gender)==="F"});if(u.length<2&&!h){let p=de({data:{gender:"M"},rels:{children:[e.id]}});p._new_rel_data={rel_type:"father",label:n.father,rel_id:e.id},e.rels.parents.push(p.id),t.push(p)}if(u.length<2&&!d){let p=de({data:{gender:"F"},rels:{children:[e.id]}});p._new_rel_data={rel_type:"mother",label:n.mother,rel_id:e.id},e.rels.parents.push(p.id),t.push(p)}let f=t.find(p=>p.id===e.rels.parents[0]),l=t.find(p=>p.id===e.rels.parents[1]);f.rels.spouses||(f.rels.spouses=[]),l.rels.spouses||(l.rels.spouses=[]),f.rels.spouses.includes(l.id)||f.rels.spouses.push(l.id),l.rels.spouses.includes(f.id)||l.rels.spouses.push(f.id),f.rels.children||(f.rels.children=[]),l.rels.children||(l.rels.children=[]),f.rels.children.includes(e.id)||f.rels.children.push(e.id),l.rels.children.includes(e.id)||l.rels.children.push(e.id)}function a(){if(e.rels.spouses||(e.rels.spouses=[]),e.rels.children){let u;e.rels.children.forEach(h=>{let d=t.find(f=>f.id===h);if(d.rels.parents.length===1){let l=t.find(p=>p.id===d.rels.parents[0]).data.gender==="M"?"F":"M";u||(u=de({data:{gender:l},rels:{spouses:[e.id]}})),u._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},u.rels.children.push(d.id),e.rels.spouses.push(u.id),d.rels.parents.push(u.id),t.push(u)}})}}function s(){e.rels.spouses||(e.rels.spouses=[]);let u=e.data.gender==="M"?"F":"M",h=de({data:{gender:u},rels:{spouses:[e.id]}});h._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},e.rels.spouses.push(h.id),t.push(h)}function c(){e.rels.children||(e.rels.children=[]),e.rels.spouses||(e.rels.spouses=[]),e.rels.spouses.forEach(u=>{let h=t.find(l=>l.id===u);h.rels.children||(h.rels.children=[]);let d=de({data:{gender:"M"},rels:{parents:[e.id,h.id]}});d._new_rel_data={rel_type:"son",label:n.son,other_parent_id:h.id,rel_id:e.id},h.rels.children.push(d.id),e.rels.children.push(d.id),t.push(d);let f=de({data:{gender:"F"},rels:{parents:[e.id,h.id]}});f._new_rel_data={rel_type:"daughter",label:n.daughter,other_parent_id:h.id,rel_id:e.id},h.rels.children.push(f.id),e.rels.children.push(f.id),t.push(f)})}return t}var Bd=(e,t,n)=>new xi(e,t,n),xi=class{constructor(t,n,i){return this.store=t,this.onActivate=n,this.cancelCallback=i,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this.addRelLabels=this.addRelLabelsDefault(),this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;this.datum=t;let i=this.datum.data.gender;qd(t,this.getStoreData(),this.addRelLabels,this.canAdd),n.updateTree({}),this.onChange=r,this.onCancel=()=>o(this);function r(a,s){a?._new_rel_data?s?.link_rel_id?ba(a,s.link_rel_id,n.getData()):delete a._new_rel_data:a.id===t.id?a.data.gender!==i&&(i=a.data.gender,Fd(a,n.getData())):console.error("Something went wrong")}function o(a){a.is_active&&(a.is_active=!1,a.store.state.one_level_rels=!1,a.cleanUp(),a.cancelCallback(a.datum),a.datum=null,a.onChange=null,a.onCancel=null)}}setAddRelLabels(t){if(typeof t!="object"){console.error("add_rel_labels must be an object");return}for(let n in t){let i=n;this.addRelLabels[i]=t[i]}return this}setCanAdd(t){return this.canAdd=t,this}addRelLabelsDefault(){return{father:"Add Father",mother:"Add Mother",spouse:"Add Spouse",son:"Add Son",daughter:"Add Daughter"}}getStoreData(){return this.store.getData()}cleanUp(t){return t||(t=this.store.getData()),Hd(t),t}},Vd=(e,t,n,i)=>new bi(e,t,n,i),bi=class{constructor(t,n,i,r){return this.store=t,this.onActivate=n,this.cancelCallback=i,this.modal=r,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;n.updateTree({}),this.datum=t,this.onChange=i.bind(this),this.onCancel=r.bind(this);function i(o,a){let s=f(o),c=t.rels;s==="parent"?u.call(this):s==="spouse"?h.call(this):s==="children"&&d.call(this);function u(){let l=o.data.id,p=n.getDatum(l);if(!p)throw new Error("Parent not found");if(!p.rels.children)throw new Error("Parent has no children");p.rels.children=p.rels.children.filter(g=>g!==t.id),c.parents=c.parents.filter(g=>g!==l),a()}function h(){let l=o.data;p()?g.call(this):m.call(this,!0);function p(){return(l.rels.children||[]).some(v=>{let y=n.getDatum(v);if(!y)throw new Error("Child not found");return!!y.rels.parents.includes(l.id)})}function g(){let _=t.data.gender==="M"?"f3-male-bg":t.data.gender==="F"?"f3-female-bg":null,v=l.data.gender==="M"?"f3-male-bg":l.data.gender==="F"?"f3-female-bg":null,y=Ce("div").html(`
            <p>You are removing a spouse relationship. Since there are shared children, please choose which parent should keep them in the family tree.</p>
            <div class="f3-modal-options">
              <button data-option="assign-to-current" class="f3-btn ${_}">Keep children with current person</button>
              <button data-option="assign-to-spouse" class="f3-btn ${v}">Keep children with spouse</button>
            </div>
          `);y.selectAll('[data-option="assign-to-current"]').on("click",()=>{m(!0),this.modal.close()}),y.selectAll('[data-option="assign-to-spouse"]').on("click",()=>{m(!1),this.modal.close()}),this.modal.activate(y.node())}function m(_){o.data.rels.spouses=o.data.rels.spouses.filter(b=>b!==t.id),c.spouses=c.spouses.filter(b=>b!==o.data.id);let v=_?t:o.data,y=_?o.data:t;(c.children||[]).forEach(b=>{let R=n.getDatum(b);if(!R)throw new Error("Child not found");R.rels.parents.includes(y.id)&&(R.rels.parents=R.rels.parents.filter(N=>N!==y.id))}),y.rels.children&&(y.rels.children=y.rels.children.filter(b=>!(v.rels.children||[]).includes(b))),a()}}function d(){if(!c.children)throw new Error("Children not found");c.children=c.children.filter(l=>l!==o.data.id),o.data.rels.parents=o.data.rels.parents.filter(l=>l!==t.id),a()}function f(l){if(l.is_ancestry){if(t.rels.parents.includes(l.data.id))return"parent"}else if(l.spouse){if(!t.rels.spouses)throw new Error("Spouses not found");if(t.rels.spouses.includes(l.data.id))return"spouse"}else{if(!t.rels.children)throw new Error("Children not found");if(t.rels.children.includes(l.data.id))return"children"}return null}}function r(){if(this.is_active){if(this.is_active=!1,this.store.state.one_level_rels=!1,!this.datum)throw new Error("Datum not found");this.cancelCallback(this.datum),this.datum=null,this.onChange=null,this.onCancel=null}}}};function Ud(e){return new wi(e)}var wi=class{constructor(t){this.cont=t,this.active=!1,this.onClose=null,this.modal_cont=S(this.cont).append("div").attr("class","f3-modal").node(),S(this.modal_cont).style("display","none"),this.create()}create(){let t=S(this.modal_cont);t.html(`
      <div class="f3-modal-content">
        <span class="f3-modal-close">&times;</span>
        <div class="f3-modal-content-inner"></div>
        <div class="f3-modal-content-bottom"></div>
      </div>
    `),t.select(".f3-modal-close").on("click",()=>{this.close()}),t.on("click",n=>{n.target==t.node()&&this.close()})}activate(t,{boolean:n,onAccept:i,onCancel:r}={}){this.reset();let o=S(this.modal_cont).select(".f3-modal-content-inner").node();if(typeof t=="string"?o.innerHTML=t:o.appendChild(t),n){if(!i)throw new Error("onAccept is required");if(!r)throw new Error("onCancel is required");S(this.modal_cont).select(".f3-modal-content-bottom").html(`
        <button class="f3-modal-accept f3-btn">Accept</button>
        <button class="f3-modal-cancel f3-btn">Cancel</button>
      `),S(this.modal_cont).select(".f3-modal-accept").on("click",()=>{i(),this.reset(),this.close()}),S(this.modal_cont).select(".f3-modal-cancel").on("click",()=>{this.close()}),this.onClose=r}this.open()}reset(){this.onClose=null,S(this.modal_cont).select(".f3-modal-content-inner").html(""),S(this.modal_cont).select(".f3-modal-content-bottom").html("")}open(){this.modal_cont.style.display="block",this.active=!0}close(){this.modal_cont.style.display="none",this.active=!1,this.onClose&&this.onClose()}},Gd=(e,t)=>new ki(e,t),ki=class{constructor(t,n){return this.cont=t,this.store=n,this.fields=[{type:"text",label:"first name",id:"first name"},{type:"text",label:"last name",id:"last name"},{type:"text",label:"birthday",id:"birthday"},{type:"text",label:"avatar",id:"avatar"}],this.is_fixed=!0,this.no_edit=!1,this.onChange=null,this.editFirst=!1,this.postSubmit=null,this.onFormCreation=null,this.createFormEdit=null,this.createFormNew=null,this.formCont=this.getFormContDefault(),this.modal=this.setupModal(),this.addRelativeInstance=this.setupAddRelative(),this.removeRelativeInstance=this.setupRemoveRelative(),this.history=this.createHistory(),this}open(t){t.rels||(t=t.data),this.addRelativeInstance.is_active?n(this):this.removeRelativeInstance.is_active?i(this,this.store.getTreeDatum(t.id)):this.cardEditForm(t);function n(r){t._new_rel_data?r.cardEditForm(t):(r.addRelativeInstance.onCancel(),r.cardEditForm(t),r.store.updateMainId(t.id),r.store.updateTree({}))}function i(r,o){if(!o)throw new Error("Tree datum not found");if(!r.removeRelativeInstance.datum)throw new Error("Remove relative datum not found");if(!r.removeRelativeInstance.onCancel)throw new Error("Remove relative onCancel not found");if(!r.removeRelativeInstance.onChange)throw new Error("Remove relative onChange not found");if(t.id===r.removeRelativeInstance.datum.id)r.removeRelativeInstance.onCancel(),r.cardEditForm(t);else{let a=function(){r.removeRelativeInstance.onCancel(),r.updateHistory(),r.store.updateTree({})};r.removeRelativeInstance.onChange(o,a.bind(r))}}}setupAddRelative(){return Bd(this.store,()=>t(this),i=>n(this,i));function t(i){i.removeRelativeInstance.is_active&&i.removeRelativeInstance.onCancel()}function n(i,r){i.store.updateMainId(r.id),i.store.updateTree({}),i.openFormWithId(r.id)}}setupRemoveRelative(){return Vd(this.store,t.bind(this),n.bind(this),this.modal);function t(){this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),i(this.cont,!0)}function n(r){i(this.cont,!1),this.store.updateMainId(r.id),this.store.updateTree({}),this.openFormWithId(r.id)}function i(r,o){S(r).select("#f3Canvas").classed("f3-remove-relative-active",o)}}createHistory(){let t=pa(this.store,this._getStoreDataCopy.bind(this),r.bind(this)),n=this.cont.querySelector(".f3-nav-cont");if(!n)throw new Error("Nav cont not found");let i=ga(n,t);return t.changed(),i.updateButtons(),Object.assign(Object.assign({},t),{controls:i});function r(){var o;console.log("historyUpdateTree"),this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),this.removeRelativeInstance.is_active&&this.removeRelativeInstance.onCancel(),this.store.updateTree({initial:!1}),this.history.controls.updateButtons(),this.openFormWithId((o=this.store.getMainDatum())===null||o===void 0?void 0:o.id),this.onChange&&this.onChange()}}openWithoutRelCancel(t){this.cardEditForm(t)}getFormContDefault(){let t=S(this.cont).select("div.f3-form-cont").node();return t||(t=S(this.cont).append("div").classed("f3-form-cont",!0).node()),{el:t,populate(n){t.innerHTML="",t.appendChild(n)},open(){S(t).classed("opened",!0)},close(){S(t).classed("opened",!1).html("")}}}setFormCont(t){return this.formCont=t,this}cardEditForm(t){let n={},i=t?._new_rel_data;i?n.onCancel=()=>this.addRelativeInstance.onCancel():(n.addRelative=this.addRelativeInstance,n.removeRelative=this.removeRelativeInstance,n.deletePerson=()=>{$i(t,this.store.getData()),this.openFormWithId(this.store.getLastAvailableMainDatum().id),this.store.updateTree({})});let r=zd(Object.assign({store:this.store,datum:t,postSubmitHandler:s=>a(this,s),fields:this.fields,onCancel:()=>{},editFirst:this.editFirst,no_edit:this.no_edit,link_existing_rel_config:this.link_existing_rel_config,onFormCreation:this.onFormCreation,onSubmit:this.onSubmit,onDelete:this.onDelete,canEdit:this.canEdit,canDelete:this.canDelete},n)),o=i?(this.createFormNew||fa)(r,this.closeForm.bind(this)):(this.createFormEdit||da)(r,this.closeForm.bind(this));this.formCont.populate(o),this.openForm();function a(s,c){if(s.addRelativeInstance.is_active){s.addRelativeInstance.onChange(t,c),s.postSubmit&&s.postSubmit(t,s.store.getData());let u=s.addRelativeInstance.datum;if(!u)throw new Error("Active datum not found");s.store.updateMainId(u.id),s.openWithoutRelCancel(u)}else(t.to_add||t.unknown)&&c?.link_rel_id?(ba(t,c.link_rel_id,s.store.getData()),s.store.updateMainId(c.link_rel_id),s.openFormWithId(c.link_rel_id)):c?.delete||(s.postSubmit&&s.postSubmit(t,s.store.getData()),s.openFormWithId(t.id));s.is_fixed||s.closeForm(),s.store.updateTree({}),s.updateHistory()}}openForm(){this.formCont.open()}closeForm(){this.formCont.close(),this.store.updateTree({})}fixed(){return this.is_fixed=!0,this.formCont.el&&S(this.formCont.el).style("position","relative"),this}absolute(){return this.is_fixed=!1,this.formCont.el&&S(this.formCont.el).style("position","absolute"),this}setCardClickOpen(t){return t.setOnCardClick((n,i)=>{this.isAddingRelative()?this.open(i.data):this.isRemovingRelative()?this.open(i.data):(this.open(i.data),t.onCardClickDefault(n,i))}),this}openFormWithId(t){if(t){let n=this.store.getDatum(t);if(!n)throw new Error("Datum not found");this.openWithoutRelCancel(n)}else{let n=this.store.getMainDatum();if(!n)throw new Error("Main datum not found");this.openWithoutRelCancel(n)}}setNoEdit(){return this.no_edit=!0,this}setEdit(){return this.no_edit=!1,this}setFields(t){let n=[];if(!Array.isArray(t))return console.error("fields must be an array"),this;for(let i of t)typeof i=="string"?n.push({type:"text",label:i,id:i}):typeof i=="object"?i.id?n.push(i):console.error("fields must be an array of objects with id property"):console.error("fields must be an array of strings or objects");return this.fields=n,this}setOnChange(t){return this.onChange=t,this}setCanEdit(t){return this.canEdit=t,this}setCanDelete(t){return this.canDelete=t,this}setCanAdd(t){return this.addRelativeInstance.setCanAdd(t),this}addRelative(t){return t||(t=this.store.getMainDatum()),this.addRelativeInstance.activate(t),this}setupModal(){return Ud(this.cont)}setEditFirst(t){return this.editFirst=t,this}isAddingRelative(){return this.addRelativeInstance.is_active}isRemovingRelative(){return this.removeRelativeInstance.is_active}setAddRelLabels(t){return this.addRelativeInstance.setAddRelLabels(t),this}setLinkExistingRelConfig(t){return this.link_existing_rel_config=t,this}setOnFormCreation(t){return this.onFormCreation=t,this}setCreateFormEdit(t){return this.createFormEdit=t,this}setCreateFormNew(t){return this.createFormNew=t,this}_getStoreDataCopy(){let t=JSON.parse(JSON.stringify(this.store.getData()));return this.addRelativeInstance.is_active&&(t=this.addRelativeInstance.cleanUp(t)),t=ia(t),t}getStoreDataCopy(){return this.exportData()}exportData(){let t=this._getStoreDataCopy();return t=Mf(t,this.store.state.legacy_format),t}getDataJson(){return JSON.stringify(this.exportData(),null,2)}updateHistory(){this.history&&(this.history.changed(),this.history.controls.updateButtons()),this.onChange&&this.onChange()}setPostSubmit(t){return this.postSubmit=t,this}setOnSubmit(t){return this.onSubmit=t,this}setOnDelete(t){return this.onDelete=t,this}destroy(){return this.history.controls.destroy(),this.history=null,this.formCont.el&&S(this.formCont.el).remove(),this.addRelativeInstance.onCancel&&this.addRelativeInstance.onCancel(),this.store.updateTree({}),this}};function jd(e,t,n){let i=[];t.data.forEach(f=>{f.coparent&&f.data.data.gender==="F"&&i.push({nodes:[f,f.coparent],id:`${f.data.id}--${f.coparent.data.id}`}),f.spouses&&f.spouses.forEach(l=>i.push({nodes:[l,f],id:`${l.data.id}--${f.data.id}`}))});let r=S(e).select(".links_view").selectAll("g.link-text").data(i,f=>f.id),o=r.exit(),a=r.enter().append("g").attr("class","link-text"),s=a.merge(r),c=(f,l)=>f.spouse&&f.data.data.gender==="F"?f.x-n.node_separation/2:l.spouse&&l.data.data.gender==="M"?l.x+n.node_separation/2:Math.min(f.x,l.x)+n.node_separation/2;o.each(d),a.each(u),s.each(h);function u(f){let[l,p]=f.nodes,g=S(this);g.attr("transform",`translate(${c(l,p)}, ${l.y-3})`).style("opacity",0),g.append("text").style("font-size","12px").style("fill","#fff").style("text-anchor","middle")}function h(f){let[l,p]=f.nodes,g=S(this),m=n.initial?it(t,l,n.transition_time):0;g.select("text").text(n.linkSpouseText(l,p)),g.transition("text").duration(n.transition_time).delay(m).attr("transform",`translate(${c(l,p)}, ${l.y-3})`),g.transition("text-op").duration(100).delay(m+n.transition_time).style("opacity",1)}function d(f){let l=S(this);l.transition("text").duration(100).style("opacity",0).on("end",()=>l.remove())}}function Wd(e,t,n={}){return new Ci(e,t,n)}var Ci=class{constructor(t,n,i={}){this.cont=t,this.options=[],this.onSelect=n,this.config=i,this.autocomplete_cont=S(this.cont).append("div").attr("class","f3-autocomplete-cont").node(),this.create()}create(){var t;let n=this;S(this.autocomplete_cont).html(`
      <div class="f3-autocomplete">
        <div class="f3-autocomplete-input-cont">
          <input type="text" placeholder="${((t=this.config)===null||t===void 0?void 0:t.placeholder)||"Search"}">
          <span class="f3-autocomplete-toggle">${dd()}</span>
        </div>
        <div class="f3-autocomplete-items" tabindex="0"></div>
      </div>
    `);let i=S(this.autocomplete_cont).select(".f3-autocomplete"),r=i.select("input"),o=i.select(".f3-autocomplete-items");i.on("focusout",()=>{setTimeout(()=>{i.node().contains(document.activeElement)||s()},200)}),r.on("focus",()=>{u(),a()}).on("input",a).on("keydown",h),o.on("wheel",d=>d.stopPropagation()),i.select(".f3-autocomplete-toggle").on("click",d=>{d.stopPropagation();let f=i.classed("active");i.classed("active",!f),f?s():(r.node().focus(),a())});function a(){i.classed("active",!0);let d=r.property("value"),f=n.options.filter(g=>g.label.toLowerCase().includes(d.toLowerCase()));f.forEach(l),f.sort(p),c(f);function l(g){let m=g.label.toLowerCase().indexOf(d.toLowerCase());m!==-1?g.label_html=_():g.label_html=g.label;function _(){return g.label.substring(0,m)+"<strong>"+g.label.substring(m,m+d.length)+"</strong>"+g.label.substring(m+d.length)}}function p(g,m){return g.label<m.label?-1:g.label>m.label?1:0}}function s(){i.classed("active",!1),c([])}function c(d){o.selectAll("div.f3-autocomplete-item").data(d,l=>l?.value).join("div").attr("class","f3-autocomplete-item").on("click",(l,p)=>{n.onSelect(p.value)}).html(l=>l.optionHtml?l.optionHtml(l):f(l));function f(l){return`<div class="${l.class?l.class:""}">${l.label_html}</div>`}}function u(){n.options=n.getOptions()}function h(d){let f=o.selectAll("div.f3-autocomplete-item").nodes(),l=f.findIndex(g=>S(g).classed("f3-selected"));if(d.key==="ArrowDown"){d.preventDefault();let g=l<f.length-1?l+1:0;p(f,g)}else if(d.key==="ArrowUp"){d.preventDefault();let g=l>0?l-1:f.length-1;p(f,g)}else if(d.key==="Enter"&&l!==-1){d.preventDefault();let g=S(f[l]).datum();g&&n.onSelect(g.value)}function p(g,m){g.forEach(_=>S(_).classed("f3-selected",!1)),g[m]&&(S(g[m]).classed("f3-selected",!0),g[m].scrollIntoView({block:"nearest"}))}}}setOptionsGetter(t){return this.getOptions=t,this}setOptionsGetterPerson(t,n){return this.getOptions=()=>{let o=[];return t().forEach(s=>{s.to_add||s.unknown||s._new_rel_data||o.find(c=>c.value===s.id)||o.push({label:n(s),value:s.id,optionHtml:i(s)})}),o},this;function i(o){let a=!Ti(o,t());return s=>`
        <div>
          <span style="float: left; width: 10px; height: 10px; margin-right: 10px;" class="f3-${r(o)}-color">${oa()}</span>
          <span>${s.label_html}</span>
          ${a?`<span style="float: right; width: 10px; height: 10px; margin-left: 5px;" title="This profile is not connected to the main profile">${hd()}</span>`:""}
        </div>
      `}function r(o){return o.data.gender==="M"?"male":o.data.gender==="F"?"female":"genderless"}}destroy(){this.autocomplete_cont.remove()}};function wa(e){let t=[];return Array.isArray(e)?e.forEach(n=>{typeof n=="function"?t.push(n):typeof n=="string"?t.push(i=>i.data[n]):Array.isArray(n)&&t.push(i=>n.map(r=>i.data[r]).join(" "))}):typeof e=="function"?t.push(e):typeof e=="string"&&t.push(n=>n.data[e]),t}function Xd(e,t,n,i){let r=n.is_ancestry,o=t.data(),a=[],s=[];if(r){let d=[],f=n,l=0;for(;f!==i&&l<100;){l++;let g=o.find(m=>m.spouse===!0&&(m.source===f||m.target===f));if(g){let m=o.filter(v=>Array.isArray(v.target)&&v.target.includes(g.source)&&v.target.includes(g.target)),_=h(m,i);if(!_)break;d.push(g),d.push(_),f=_.source}else{let m=o.filter(v=>Array.isArray(v.target)&&v.target.includes(f)),_=h(m,i);if(!_)break;d.push(_),f=_.source}}t.each(function(g){d.includes(g)&&a.push({link:g,node:this})});let p=u(n,d);e.each(function(g){p.includes(g)&&s.push({card:g,node:this})})}else if(n.spouse&&n.spouse.data===i.data){t.each(function(f){f.target===n&&a.push({link:f,node:this})});let d=[i,n];e.each(function(f){d.includes(f)&&s.push({card:f,node:this})})}else if(n.sibling){t.each(function(f){if(!Array.isArray(n.parents))throw new Error("datum.parents is not an array");f.source===n&&a.push({link:f,node:this}),f.source===i&&Array.isArray(f.target)&&f.target.length===2&&a.push({link:f,node:this}),n.parents.includes(f.source)&&!Array.isArray(f.target)&&n.parents.includes(f.target)&&a.push({link:f,node:this})});let d=[i,n,...n.parents||[]];e.each(function(f){d.includes(f)&&s.push({card:f,node:this})})}else{let d=[],f=n,l=0;for(;f!==i&&l<100;){l++;let g=o.find(m=>m.target===f&&Array.isArray(m.source));if(g){let m=o.find(_=>_.spouse===!0&&c([_.source,_.target],g.source));d.push(g),d.push(m),m?f=m.source:f=g.source[0]}else{let m=o.find(_=>_.target===f&&!Array.isArray(_.source));if(!m)break;d.push(m),f=m.source}}t.each(function(g){d.includes(g)&&a.push({link:g,node:this})});let p=u(i,d);e.each(function(g){p.includes(g)&&s.push({card:g,node:this})})}return{cards_node_to_main:s,links_node_to_main:a};function c(d,f){return d.every(l=>f.some(p=>l===p))}function u(d,f){let l=f.filter(m=>m).reduce((m,_)=>(Array.isArray(_.target)?m.push(..._.target):m.push(_.target),Array.isArray(_.source)?m.push(..._.source):m.push(_.source),m),[]),p=[i,n];return g(d),p;function g(m){m.data.rels.children&&m.data.rels.children.forEach(_=>{let v=l.find(y=>y.data.id===_);v&&(p.push(v),g(v))})}}function h(d,f){return d.length===0?null:d.length===1?d[0]:d.find(l=>l.source===f)}}function qo(e,t){return new Yd(e,t)}var Yd=class{constructor(t,n){return this.cont=t,this.svg=this.cont.querySelector("svg.main_svg"),this.store=n,this.card_display=[i=>`${i.data["first name"]} ${i.data["last name"]}`],this.cardImageField="avatar",this.onCardClick=this.onCardClickDefault,this.style="default",this.mini_tree=!1,this.card_dim={},this}getCard(){return Rd({store:this.store,card_display:this.card_display,cardImageField:this.cardImageField,defaultPersonIcon:this.defaultPersonIcon,onCardClick:this.onCardClick,style:this.style,mini_tree:this.mini_tree,onCardUpdate:this.onCardUpdate,card_dim:this.card_dim,empty_card_label:this.store.state.single_parent_empty_card_label||"",unknown_card_label:this.store.state.unknown_card_label||"",cardInnerHtmlCreator:this.cardInnerHtmlCreator,duplicate_branch_toggle:this.store.state.duplicate_branch_toggle,onCardMouseenter:this.onCardMouseenter?this.onCardMouseenter.bind(this):void 0,onCardMouseleave:this.onCardMouseleave?this.onCardMouseleave.bind(this):void 0})}setCardDisplay(t){return this.card_display=wa(t),this}setCardImageField(t){return this.cardImageField=t,this}setDefaultPersonIcon(t){return this.defaultPersonIcon=t,this}setOnCardClick(t){return this.onCardClick=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setStyle(t){return this.style=t,this}setMiniTree(t){return this.mini_tree=t,this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let i=t[n];if(typeof i!="number"&&typeof i!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=i}return this}resetCardDim(){return this.card_dim={},this}setCardInnerHtmlCreator(t){return this.cardInnerHtmlCreator=t,this}setOnHoverPathToMain(){return this.onCardMouseenter=this.onEnterPathToMain.bind(this),this.onCardMouseleave=this.onLeavePathToMain.bind(this),this}unsetOnHoverPathToMain(){return this.onCardMouseenter=void 0,this.onCardMouseleave=void 0,this}onEnterPathToMain(t,n){this.to_transition=n.data.id;let i=this.store.getTreeMainDatum(),r=S(this.cont).select("div.cards_view").selectAll(".card_cont"),o=S(this.cont).select("svg.main_svg .links_view").selectAll(".link"),{cards_node_to_main:a,links_node_to_main:s}=Xd(r,o,n,i);return a.forEach(c=>{let u=Math.abs(n.depth-c.card.depth)*200;S(c.node.querySelector("div.card-inner")).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&S(c.node.querySelector("div.card-inner")).classed("f3-path-to-main",!0))}),s.forEach(c=>{let u=Math.abs(n.depth-c.link.depth)*200;S(c.node).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&S(c.node).classed("f3-path-to-main",!0))}),this}onLeavePathToMain(t,n){return this.to_transition=!1,S(this.cont).select("div.cards_view").selectAll("div.card-inner").classed("f3-path-to-main",!1),S(this.cont).select("svg.main_svg .links_view").selectAll(".link").classed("f3-path-to-main",!1),this}};function Bo(e,t){return new Zd(e,t)}var Zd=class{constructor(t,n){return this.cont=t,this.store=n,this.svg=this.cont.querySelector("svg.main_svg"),this.card_dim={w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5},this.card_display=[],this.mini_tree=!0,this.link_break=!1,this.onCardClick=this.onCardClickDefault.bind(this),this}getCard(){return Nd({store:this.store,svg:this.svg,card_dim:this.card_dim,card_display:this.card_display,mini_tree:this.mini_tree,link_break:this.link_break,onCardClick:this.onCardClick,onCardUpdate:this.onCardUpdate})}setCardDisplay(t){return this.card_display=wa(t),this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let i=t[n];if(typeof i!="number"&&typeof i!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=i}return Dd(this.svg,this.card_dim),this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setMiniTree(t){return this.mini_tree=t,this}setLinkBreak(t){return this.link_break=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setOnCardClick(t){return this.onCardClick=t,this}};function gn(e,t){return new Si(e,t)}var Si=class{constructor(t,n){this.getCard=null,this.transition_time=2e3,this.linkSpouseText=null,this.personSearch=null,this.is_card_html=!1,this.beforeUpdate=null,this.afterUpdate=null,this.cont=Kd(t);let{svg:i}=Ei(this.cont);this.svg=i,Jd(this.cont);let r=n&&n.length>0?n[0].id:"";return this.store=this.createStore(n,r),this.setOnUpdate(),this.editTreeInstance=null,this}createStore(t,n){return $f({data:t,main_id:n,node_separation:250,level_separation:150,single_parent_empty_card:!0,is_horizontal:!1})}setOnUpdate(){this.store.setOnUpdate(t=>{this.beforeUpdate&&this.beforeUpdate(t),t=Object.assign({transition_time:this.store.state.transition_time},t||{}),this.is_card_html&&(t=Object.assign({},t||{},{cardHtml:!0})),Vf(this.store.getTree(),this.svg,this.getCard(),t||{}),this.linkSpouseText&&jd(this.svg,this.store.getTree(),Object.assign({},t||{},{linkSpouseText:this.linkSpouseText,node_separation:this.store.state.node_separation})),this.afterUpdate&&this.afterUpdate(t)})}updateTree(t={initial:!1}){return this.store.updateTree(t),this}updateData(t){return this.store.updateData(t),this}setCardYSpacing(t){return typeof t!="number"?(console.error("card_y_spacing must be a number"),this):(this.store.state.level_separation=t,this)}setCardXSpacing(t){return typeof t!="number"?(console.error("card_x_spacing must be a number"),this):(this.store.state.node_separation=t,this)}setOrientationVertical(){return this.store.state.is_horizontal=!1,this}setOrientationHorizontal(){return this.store.state.is_horizontal=!0,this}setShowSiblingsOfMain(t){return this.store.state.show_siblings_of_main=t,this}setModifyTreeHierarchy(t){return this.store.state.modifyTreeHierarchy=t,this}setPrivateCardsConfig(t){return this.store.state.private_cards_config=t,this}setLinkSpouseText(t){return this.linkSpouseText=t,this}setSingleParentEmptyCard(t,{label:n="Unknown"}={}){return this.store.state.single_parent_empty_card=t,this.store.state.single_parent_empty_card_label=n,this.editTreeInstance&&this.editTreeInstance.addRelativeInstance.is_active&&this.editTreeInstance.addRelativeInstance.onCancel(),pn(this.store.getData()||[]),this}setCard(t){if(t===qo)return this.setCardHtml();if(t===Bo)return this.setCardSvg();throw new Error("Card must be an instance of cardHtml or cardSvg")}setCardHtml(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!0,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="block";let n=qo(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setCardSvg(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!1,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="none";let n=Bo(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setTransitionTime(t){return this.store.state.transition_time=t,this}setSortChildrenFunction(t){return this.store.state.sortChildrenFunction=t,this}setSortSpousesFunction(t){return this.store.state.sortSpousesFunction=t,this}setAncestryDepth(t){return this.store.state.ancestry_depth=t,this}setProgenyDepth(t){return this.store.state.progeny_depth=t,this}getMaxDepth(t){return xf(t,this.store.getData())}calculateKinships(t,n={}){return Pd(t,this.store.getData(),n)}getKinshipsDataStash(t,n){return Od(t,n,this.store.getData(),this.calculateKinships(t))}setDuplicateBranchToggle(t){return this.store.state.duplicate_branch_toggle=t,this}editTree(){return this.editTreeInstance=Gd(this.cont,this.store)}updateMain(t){let n;return t.id?n=t.id:n=t.data.id,this.store.updateMainId(n),this.store.updateTree({}),this}updateMainId(t){return this.store.updateMainId(t),this}getMainDatum(){return this.store.getMainDatum()}setBeforeUpdate(t){return this.beforeUpdate=t,this}setAfterUpdate(t){return this.afterUpdate=t,this}setPersonDropdown(t,{cont:n=this.cont.querySelector(".f3-nav-cont"),onSelect:i,placeholder:r="Search"}={}){i||(i=o.bind(this)),this.personSearch=Wd(n,i,{placeholder:r}),this.personSearch.setOptionsGetterPerson(this.store.getData,t);function o(a){let s=this.store.getDatum(a);if(!s)throw new Error("Datum not found");this.editTreeInstance&&this.editTreeInstance.open(s),this.updateMainId(a),this.updateTree({initial:!1})}return this}unSetPersonSearch(){return this.personSearch.destroy(),this.personSearch=null,this}};function Kd(e){if(typeof e=="string"&&(e=document.querySelector(e)),!e)throw new Error("cont not found");return e}function Jd(e){S(e).append("div").attr("class","f3-nav-cont")}var Gp=Object.assign({},Lf,{setupHtmlSvg:Ff,setupReactiveTreeData:Hf,getUniqueId:qf});var Ca=`.f3 {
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
}`;function Ii(e,t){return e<t?`${e}|${t}`:`${t}|${e}`}function eh(e){let t=e.name.full?.trim()||e.id,n=e.name.given?.trim()??"",i=e.name.surname?.trim()??"";if(n||i)return{firstName:n,lastName:i,fullName:t};let r=t.split(/\s+/).filter(Boolean);return r.length<=1?{firstName:t,lastName:"",fullName:t}:{firstName:r.slice(0,-1).join(" "),lastName:r[r.length-1]??"",fullName:t}}function mn(e,t={}){let n=t.locale??"en",i=t.showDates??!0,r=t.showAvatars??!0,o=t.avatarsByPersonId,a=ji(e),s=new Map,c=new Map,u=new Map,h=new Map,d=(l,p)=>{let g=l.get(p);return g||(g=new Set,l.set(p,g)),g};for(let l of e.individuals)d(s,l.id),d(c,l.id),d(u,l.id);for(let l of e.families){let p=l.husb&&a.peopleById.has(l.husb)?l.husb:void 0,g=l.wife&&a.peopleById.has(l.wife)?l.wife:void 0;if(p&&g&&p!==g&&(d(c,p).add(g),d(c,g).add(p),l.marriage?.date)){let _=$t(l.marriage.date,{locale:n});if(_){let v=n.toLowerCase().startsWith("pl")?"\u015Bl. ":"m. ";h.set(Ii(p,g),`${v}${_}`)}}let m=[p,g].filter(_=>!!_);for(let _ of l.children)if(a.peopleById.has(_))for(let v of m)v!==_&&(d(s,_).add(v),d(u,v).add(_))}return{data:e.individuals.map(l=>{let{firstName:p,lastName:g,fullName:m}=eh(l),_=i?Gi(l.birth,l.death,{locale:n}):"",v=r?o?.get(l.id):void 0,y=v&&v.startsWith("blob:")?v:void 0,b=l.sex==="M"||l.sex==="F"?l.sex:"U";return{id:l.id,data:{gender:b,rawSex:l.sex,firstName:p,lastName:g,fullName:m,lifespan:_,birthPlace:l.birth?.place?.trim()??"",occupation:l.occupations?.[0]?.trim()??"",...y?{avatar:y}:{}},rels:{parents:[...s.get(l.id)??[]],spouses:[...c.get(l.id)??[]],children:[...u.get(l.id)??[]]}}}),marriageLabels:h}}var Sa={en:{layoutSection:"Tree layout",cardsSection:"Cards & details",orientation:"Orientation",vertical:"Vertical",horizontal:"Horizontal",cardStyle:"Card style",styleSvg:"Vector",styleCircleRect:"Card + avatar",styleCircle:"Avatar",styleRect:"Compact",ancestryDepth:"Ancestor generations",progenyDepth:"Descendant generations",showSiblings:"Show siblings of root",duplicateToggle:"Duplicate branch toggles",showDates:"Show birth/death years",showAvatars:"Show portraits",showMarriageYears:"Show marriage years",showMiniTree:"Show mini-tree icons",zoomOut:"Zoom out",fitBtn:"Fit",zoomIn:"Zoom in",centerBtn:"Center on root",setRoot:"Show chart for this person",dismissNotice:"Dismiss",noRoot:"Select a person to display the family chart.",empty:"No family members to display.",partialNotice:"Showing a bounded neighborhood from a remote data source."},pl:{layoutSection:"Uk\u0142ad drzewa",cardsSection:"Karty i szczeg\xF3\u0142y",orientation:"Orientacja",vertical:"Pionowo",horizontal:"Poziomo",cardStyle:"Styl kart",styleSvg:"Wektorowe",styleCircleRect:"Karta + zdj\u0119cie",styleCircle:"Zdj\u0119cie",styleRect:"Kompaktowe",ancestryDepth:"Pokolenia przodk\xF3w",progenyDepth:"Pokolenia potomk\xF3w",showSiblings:"Poka\u017C rodze\u0144stwo korzenia",duplicateToggle:"Prze\u0142\u0105czniki duplikat\xF3w",showDates:"Poka\u017C lata \u017Cycia",showAvatars:"Poka\u017C portrety",showMarriageYears:"Poka\u017C lata \u015Blub\xF3w",showMiniTree:"Poka\u017C ikony poddrzewa",zoomOut:"Pomniejsz",fitBtn:"Dopasuj",zoomIn:"Powi\u0119ksz",centerBtn:"Wy\u015Brodkuj na osobie g\u0142\xF3wnej",setRoot:"Ustaw jako osob\u0119 g\u0142\xF3wn\u0105",dismissNotice:"Zamknij",noRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 drzewo rodzinne.",empty:"Brak os\xF3b do wy\u015Bwietlenia.",partialNotice:"Wy\u015Bwietlanie ograniczonego otoczenia ze zdalnego \u017Ar\xF3d\u0142a danych."}};function Me(e){return e.toLowerCase().startsWith("pl")?Sa.pl:Sa.en}var _n={orientation:"vertical",cardStyle:"svg",ancestryDepth:4,progenyDepth:3,showSiblings:!0,duplicateToggle:!0,showDates:!0,showAvatars:!0,showMarriageYears:!0,showMiniTree:!0};function Ri(e){let t=Me(e);return{sections:[{id:"layout",title:t.layoutSection,fields:[{key:"orientation",type:"select",label:t.orientation,options:[{value:"vertical",label:t.vertical},{value:"horizontal",label:t.horizontal}],default:"vertical"},{key:"cardStyle",type:"select",label:t.cardStyle,options:[{value:"svg",label:t.styleSvg},{value:"imageCircleRect",label:t.styleCircleRect},{value:"imageCircle",label:t.styleCircle},{value:"rect",label:t.styleRect}],default:"svg"},{key:"ancestryDepth",type:"number",label:t.ancestryDepth,min:1,max:8,step:1,default:4},{key:"progenyDepth",type:"number",label:t.progenyDepth,min:1,max:8,step:1,default:3},{key:"showSiblings",type:"boolean",label:t.showSiblings,default:!0},{key:"duplicateToggle",type:"boolean",label:t.duplicateToggle,default:!0}]},{id:"cards",title:t.cardsSection,fields:[{key:"showDates",type:"boolean",label:t.showDates,default:!0},{key:"showAvatars",type:"boolean",label:t.showAvatars,default:!0},{key:"showMarriageYears",type:"boolean",label:t.showMarriageYears,default:!0},{key:"showMiniTree",type:"boolean",label:t.showMiniTree,default:!0}]}]}}function Ea(e){return e.orientation==="horizontal"?"horizontal":"vertical"}function Ma(e){let t=String(e.cardStyle??"svg");return t==="imageCircleRect"||t==="imageCircle"||t==="rect"?t:"svg"}function rt(e,t,n){let i=Number(e[t]??n);return Number.isFinite(i)?Math.max(1,Math.min(8,Math.round(i))):n}var th=450;function yn(e,t){let{style:n,settings:i,marriageLabels:r,interactive:o,onCardClick:a,isSelectedNonRoot:s}=t,c=Ea(i);c==="horizontal"?(e.setOrientationHorizontal(),e.setCardXSpacing(n==="svg"?295:260),e.setCardYSpacing(n==="svg"?125:155)):(e.setOrientationVertical(),e.setCardXSpacing(n==="svg"?295:260),e.setCardYSpacing(n==="svg"?145:170)),e.setAncestryDepth(rt(i,"ancestryDepth",4)),e.setProgenyDepth(rt(i,"progenyDepth",3)),e.setShowSiblingsOfMain(!!i.showSiblings),e.setDuplicateBranchToggle(!!i.duplicateToggle),e.setSingleParentEmptyCard(!1),e.setTransitionTime(o?th:0),i.showMarriageYears&&c==="vertical"?e.setLinkSpouseText((f,l)=>r.get(Ii(f.data.id,l.data.id))??""):e.setLinkSpouseText(null);let u=!!i.showDates,h=!!i.showMiniTree,d=(f,l)=>{let p=f.querySelector(".card");p&&(p.setAttribute("data-id",l.data.id),p.classList.toggle("oaks-selected",!!s?.(l.data.id)))};if(n==="svg"){let f=e.setCardSvg();f.setCardDim({w:248,h:74,text_x:74,text_y:19,img_w:60,img_h:60,img_x:7,img_y:7}),f.setMiniTree(h);let l=[p=>It(p.data.fullName||p.id)];u&&l.push(p=>It(p.data.lifespan||"")),l.push(p=>It(p.data.birthPlace||p.data.occupation||"")),f.setCardDisplay(l),o&&(a&&f.setOnCardClick(a),f.setOnCardUpdate(function(p){d(this,p)}))}else{let f=e.setCardHtml();f.setStyle(n),f.setMiniTree(h),f.setCardImageField("avatar");let l=[p=>ct(p.data.fullName||p.id)];u&&l.push(p=>ct(p.data.lifespan||"")),f.setCardDisplay(l),o&&(a&&f.setOnCardClick(a),f.setOnHoverPathToMain(),f.setOnCardUpdate(function(p){d(this,p)}))}}function nh(e,t){let n=e==="dark";return`
    svg { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; background: ${t??(n?"#0f172a":"#f8fafc")}; color: #ffffff; }
    text { fill: #ffffff; font-size: 13px; }
    g.link-text text { fill: ${n?"#f1f5f9":"#0f172a"} !important; font-size: 11px !important; font-weight: 500; }
    path.link { fill: none; stroke: ${n?"#64748b":"#94a3b8"}; stroke-width: 2px; }
    rect.card-male, .card-male .card-body-rect, .card-male .text-overflow-mask { fill: ${n?"#4a7c9b":"#3b6e8c"}; }
    rect.card-female, .card-female .card-body-rect, .card-female .text-overflow-mask { fill: ${n?"#b46474":"#a85b6d"}; }
    rect.card-genderless, .card-genderless .card-body-rect, .card-genderless .text-overflow-mask { fill: ${n?"#475569":"#64748b"}; }
    .card-outline { fill: none; }
    .card-main-outline { stroke: ${n?"#f8fafc":"#0f172a"}; stroke-width: 3px; }
  `}async function ih(e){let t=()=>new Promise(n=>{requestAnimationFrame(()=>n())});for(let n=0;n<20;n++){await t();let i=e.querySelectorAll("g.card_cont");if(i.length===0)continue;let r=!0;for(let o of i){let a=o.getAttribute("transform")??"";if(o.style.opacity!=="1"||a.includes("undefined")){r=!1;break}}if(r){await t();return}}}async function rh(e,t,n){if(!e.currentRootId||e.loadedData.individuals.length===0)throw new Error("Nothing to export");let i=n??e.currentTheme,r=null,o=null;if(e.mountedCardStyle==="svg"&&(r=e.chartContainer.querySelector("svg.main_svg")),!r){o=document.createElement("div"),o.className="fc-root fc-chart f3",o.dataset.theme=i,o.style.position="fixed",o.style.left="-99999px",o.style.top="0",o.style.width="1200px",o.style.height="800px",document.body.appendChild(o);let v=mn(e.loadedData,{locale:e.currentLocale,showDates:!!e.currentSettings.showDates,showAvatars:!!e.currentSettings.showAvatars,avatarsByPersonId:e.avatarsByPersonId}),y=gn(o,v.data);yn(y,{style:"svg",settings:e.currentSettings,marriageLabels:v.marriageLabels,interactive:!1});let b=e.loadedData.individuals.some(R=>R.id===e.currentRootId);y.updateMainId(b?e.currentRootId:e.loadedData.individuals[0].id),y.updateTree({initial:!0,tree_position:"fit",transition_time:0}),r=o.querySelector("svg.main_svg"),r&&await ih(r)}if(!r)throw o?.remove(),new Error("SVG canvas is not available");let a=r.querySelector("g.view"),s=a?a.getBBox():{x:0,y:0,width:900,height:600},c=s.width>0&&s.height>0?s:{x:0,y:0,width:900,height:600},u=40,h=Math.floor(c.x-u),d=Math.floor(c.y-u),f=Math.max(200,Math.ceil(c.width+u*2)),l=Math.max(150,Math.ceil(c.height+u*2)),p=r.cloneNode(!0);p.removeAttribute("style");let g=p.querySelector("g.view");g&&(g.removeAttribute("style"),g.removeAttribute("transform"),g.querySelectorAll("g.card_cont, path.link, g.link-text").forEach(v=>{v.style.opacity="1"})),p.setAttribute("viewBox",`${h} ${d} ${f} ${l}`),p.setAttribute("width",String(f)),p.setAttribute("height",String(l));let m=t??(i==="dark"?"#0f172a":"#f8fafc"),_=document.createElementNS("http://www.w3.org/2000/svg","rect");return _.setAttribute("x",String(h)),_.setAttribute("y",String(d)),_.setAttribute("width",String(f)),_.setAttribute("height",String(l)),_.setAttribute("fill",m),p.insertBefore(_,p.firstChild),{svg:p,cleanup:()=>{o?.remove()}}}async function Aa(e,t,n){let i=t==="print-html"?"light":e.currentTheme,r=t==="print-html"?"#ffffff":i==="dark"?"#0f172a":"#f8fafc",o=n?.backgroundColor??r,{svg:a,cleanup:s}=await rh(e,o,i),c=nh(i,o);try{if(t==="svg")return{mimeType:"image/svg+xml",data:await Dt(a,{inlineBlobImages:!0,css:c}),filename:"donatso-family-chart.svg"};if(t==="png")return{mimeType:"image/png",data:await Zi(a,{scale:n?.scale??2,backgroundColor:o,inlineBlobImages:!0,css:c}),filename:"donatso-family-chart.png"};if(t==="print-html"){let u=await Dt(a,{inlineBlobImages:!0,css:c});return{mimeType:"text/html",data:`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${ct(n?.title??"Donatso Family Chart")}</title>
<style>
  @page { margin: 12mm; size: landscape; }
  html, body { margin: 0; padding: 0; background: #ffffff; }
  svg { width: 100%; height: auto; max-height: 100vh; display: block; }
</style>
</head>
<body>${u}</body>
</html>`,filename:"donatso-family-chart.html"}}throw new Error(`Unsupported export format: ${t}`)}finally{s()}}var Ta=`:root {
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
  --oaks-info-bg: #eff6ff;
  --oaks-info-border: #bfdbfe;
  --oaks-info-text: #1e40af;
  --oaks-radius: 8px;

  --fc-bg: var(--oaks-canvas);
  --fc-fg: var(--oaks-text);
  --fc-link: #94a3b8;
  --fc-male: #3b6e8c;
  --fc-female: #a85b6d;
  --fc-unknown: #64748b;
  --fc-card-text: #ffffff;
  --fc-main-outline: #0f172a;
  --fc-selected-outline: var(--oaks-accent);
}

[data-theme='dark'] {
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
  --oaks-info-bg: #172554;
  --oaks-info-border: #1d4ed8;
  --oaks-info-text: #bfdbfe;

  --fc-link: #64748b;
  --fc-male: #4a7c9b;
  --fc-female: #b46474;
  --fc-unknown: #475569;
  --fc-main-outline: #f8fafc;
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

.fc-chart.f3 div.card.oaks-selected .card-inner {
  outline: 3px solid var(--fc-selected-outline);
  outline-offset: 2px;
}

.fc-chart.f3 .card_cont .card-inner {
  border-radius: 8px;
}

.fc-chart.f3 .card-label {
  color: var(--fc-card-text);
}

/* Standard OAKS Canvas Chrome */

.oaks-toolbar {
  position: absolute;
  right: 14px;
  bottom: 14px;
  z-index: 20;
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
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: min(380px, calc(100% - 190px));
  padding: 6px 10px;
  border-radius: var(--oaks-radius);
  background: var(--oaks-surface);
  border: 1px solid var(--oaks-border-strong);
  box-shadow: var(--oaks-shadow);
  color: var(--oaks-text);
  font-size: 12.5px;
}

.oaks-pill-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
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

.oaks-notice {
  position: absolute;
  top: 12px;
  left: 14px;
  z-index: 20;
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
  color: var(--oaks-text-muted);
  font-size: 14px;
  padding: 24px;
  text-align: center;
  pointer-events: none;
}
`;Cn(Ca,"oaks-family-chart-upstream-css");Cn(Ta,"oaks-family-chart-plugin-css");var ah=document.getElementById("app"),Li=document.createElement("div");Li.className="fc-root";var J=document.createElement("div");J.className="fc-chart f3";var Mt=document.createElement("div");Mt.className="oaks-toolbar";var qe=document.createElement("button");qe.type="button";qe.className="oaks-toolbar-btn";qe.textContent="\u2212";var Be=document.createElement("button");Be.type="button";Be.className="oaks-toolbar-btn";Be.textContent="\u2922";var Ve=document.createElement("button");Ve.type="button";Ve.className="oaks-toolbar-btn";Ve.textContent="+";var Ue=document.createElement("button");Ue.type="button";Ue.className="oaks-toolbar-btn";Ue.textContent="\u2316";Mt.append(qe,Be,Ve,Ue);var le=document.createElement("div");le.className="oaks-selection-pill";le.hidden=!0;var he=document.createElement("div");he.className="oaks-notice";he.setAttribute("role","status");he.hidden=!0;var Fe=document.createElement("div");Fe.className="oaks-empty";Fe.hidden=!0;Li.append(J,Mt,le,he,Fe);ah.replaceChildren(Li);var Ia=Yi(),pe="en",vn="light",ge={..._n},X=null,ie=null,xn=null,ne={individuals:[],families:[]},Ni=!1,Pi=!1,me=!1,G=null,Et=null,He=null,ot=null,at=new Map,Ae=null,St=null;function Ra(e){let t=e==="dark"?"dark":"light";document.documentElement.dataset.theme=t,document.documentElement.style.colorScheme=t}function $a(){let e=Me(pe);qe.title=e.zoomOut,qe.setAttribute("aria-label",e.zoomOut),Be.title=e.fitBtn,Be.setAttribute("aria-label",e.fitBtn),Ve.title=e.zoomIn,Ve.setAttribute("aria-label",e.zoomIn),Ue.title=e.centerBtn,Ue.setAttribute("aria-label",e.centerBtn),Ra(vn),bn(),st()}function bn(){let e=Me(pe);if(!Ni||Pi||!X||ne.individuals.length===0){he.hidden=!0;return}he.replaceChildren();let t=document.createElement("span");t.textContent=e.partialNotice;let n=document.createElement("button");n.type="button",n.className="oaks-notice-close",n.textContent="\xD7",n.title=e.dismissNotice,n.setAttribute("aria-label",e.dismissNotice),n.addEventListener("click",()=>{Pi=!0,he.hidden=!0}),he.append(t,n),he.hidden=!1}function st(){let e=Me(pe);if(!ie||ie===X){le.hidden=!0,le.replaceChildren();return}let t=ne.individuals.find(r=>r.id===ie);if(!t){le.hidden=!0,le.replaceChildren();return}le.replaceChildren();let n=document.createElement("span");n.className="oaks-pill-label",n.textContent=t.name.full?.trim()||t.id;let i=document.createElement("button");i.type="button",i.className="oaks-pill-btn",i.textContent=e.setRoot,i.addEventListener("click",()=>Da(t.id)),le.append(n,i),le.hidden=!1}function wn(e){e?(Fe.hidden=!1,Fe.textContent=e,J.style.visibility="hidden",Mt.hidden=!0,le.hidden=!0):(Fe.hidden=!0,Fe.textContent="",J.style.visibility="visible",Mt.hidden=!1)}function At(){J.querySelectorAll(".card.oaks-selected").forEach(e=>{e.classList.remove("oaks-selected")}),!(!ie||ie===X)&&J.querySelectorAll("[data-id]").forEach(e=>{e.getAttribute("data-id")===ie&&e.classList.add("oaks-selected")})}function Da(e){!Ae||e===X||(ie=e,X=e,me=!1,Ae.selectPerson(e),Ae.setRootPerson(e),Ae.init.sourceInfo.isEager&&G&&(He=e,G.updateMainId(e),G.updateTree({tree_position:"main_to_middle"})),At(),st())}function sh(e,t){let n=t.data.id;!n||!Ae||(ie=n,Ae.selectPerson(n),At(),st())}async function lh(e,t,n){if(!ge.showAvatars)return!1;ot||(ot=Wi(t,{maxWidth:160,maxHeight:160}));let i=e.individuals.filter(o=>o.primaryMediaId&&!at.has(o.id)).slice(0,60);if(i.length===0)return!1;let r=!1;return await Promise.all(i.map(async o=>{if(n.aborted||!o.primaryMediaId||!ot)return;let a=await ot.get(o.primaryMediaId,{signal:n});a&&!n.aborted&&(at.set(o.id,a),r=!0)})),r}function Oi(e,t="fit"){let n=Me(pe);if(!X){wn(n.noRoot),bn();return}if(ne.individuals.length===0){wn(n.empty),bn();return}let r=ne.individuals.some(s=>s.id===X)?X:ne.individuals[0].id;wn(null),bn();let o=Ma(ge);if(e==="focus"&&G&&Et===o){He!==r&&(He=r,G.updateMainId(r),G.updateTree({tree_position:t})),At(),st();return}let a=mn(ne,{locale:pe,showDates:!!ge.showDates,showAvatars:!!ge.showAvatars,avatarsByPersonId:at});e==="recreate"||!G||Et!==o?(J.replaceChildren(),G=gn(J,a.data),Et=o,yn(G,{style:o,settings:ge,marriageLabels:a.marriageLabels,interactive:!0,onCardClick:sh,isSelectedNonRoot:s=>!!(ie&&s===ie&&s!==X)}),He=r,G.updateMainId(r),G.updateTree({initial:!0,tree_position:t})):(G.updateData(a.data),He=r,G.updateMainId(r),G.updateTree({tree_position:t})),At(),st()}async function Di(e,t={}){await Ia.run(async n=>{let i=Me(pe);if(!X){wn(i.noRoot),he.hidden=!0;return}let r=e.init.sourceInfo.isEager,o=t.mode??"data";if(r){if(!xn){let s=await e.getAll({signal:n.signal});if(!n.isCurrent())return;xn=s.data,Ni=!!s.scope?.truncated}ne=xn}else{let s=rt(ge,"ancestryDepth",4),c=rt(ge,"progenyDepth",3),[u,h,d]=await Promise.all([e.getAncestors({personId:X,generations:s},{signal:n.signal}),e.getDescendants({personId:X,generations:c},{signal:n.signal}),e.getPeople({ids:[X],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n.signal})]);if(!n.isCurrent())return;let f=Rt(ne,u.data);f=Rt(f,h.data),f=Rt(f,d.data),ne=f,Ni=!0,o==="focus"&&(o="data")}Oi(o,t.position??"fit"),await lh(ne,e,n.signal)&&n.isCurrent()&&Oi("recreate",t.position??"fit")})}function Na(e){let t=J.querySelector("svg.main_svg");t&&(me=!0,ma.manualZoom({amount:e,svg:t,transition_time:180}))}qe.onclick=()=>Na(.8);Ve.onclick=()=>Na(1.25);Be.onclick=()=>{me=!1,G?.updateTree({tree_position:"fit"})};Ue.onclick=()=>{me=!1,G?.updateTree({tree_position:"main_to_middle"})};J.addEventListener("wheel",()=>{me=!0},{passive:!0});J.addEventListener("pointerdown",e=>{e.target?.closest(".card")||(me=!0)});J.addEventListener("dblclick",e=>{let n=e.target?.closest("[data-id]")?.getAttribute("data-id");n&&(e.stopPropagation(),window.getSelection()?.removeAllRanges(),Da(n))});Fi({async onInit(e,t){return Ae=t,pe=e.locale,vn=e.theme,X=e.rootPersonId,ie=e.selectedPersonId,ge={..._n,...e.settings},xn=null,ne={individuals:[],families:[]},He=null,Pi=!1,me=!1,at.clear(),St?.disconnect(),St=new ResizeObserver(()=>{!me&&G&&X&&G.updateTree({tree_position:"fit"})}),St.observe(J),$a(),await Di(t,{mode:"recreate",position:"fit"}),{settingsSchema:Ri(pe),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(e,t){X=e,me=!1,await Di(t,{mode:"focus",position:"main_to_middle"})},onSelectedPersonChange(e){ie=e,At(),st()},async onSettingsChange(e,t){ge={..._n,...e},me=!1,await Di(t,{mode:"recreate",position:"fit"})},async onLocaleChange(e,t){pe=e,$a(),t.setSettingsSchema(Ri(e)),Oi("recreate","main_to_middle")},onThemeChange(e){vn=e,Ra(e)},async onExport(e,t){return Aa({chartContainer:J,mountedCardStyle:Et,currentRootId:X,loadedData:ne,currentLocale:pe,currentTheme:vn,currentSettings:ge,avatarsByPersonId:at},e,t)},onDestroy(){Ia.cancel(),St?.disconnect(),St=null,ot?.clear(),ot=null,at.clear(),G=null,Et=null,He=null,Ae=null}});})();
/*!
 * donatso-family-chart-oaks — OAKS v1 visualization plugin (Apache-2.0)
 * Copyright 2026 Przemek Więch
 *
 * Bundles family-chart (https://github.com/donatso/family-chart)
 * MIT License — Copyright (c) 2021-2026 Donat Soric (donatso)
 * Bundles D3.js (https://d3js.org) — ISC License, Copyright Mike Bostock
 */
