"use strict";(()=>{var ue=class extends Error{code;retryable;constructor(t){super(t.message),this.name="OaksProtocolError",this.code=t.code,this.retryable=!!t.retryable}},wt=new Map;function bi(e){return wt.get(e)}function Ci(e,t){let n=null,i=!1,r=0,o=null,a=new Map,s=new Set,c=null,u=(m,_)=>{!n||i||(_&&_.length>0?n.postMessage(m,_):n.postMessage(m))},d=m=>u(m),h=(m,_,v)=>{if(i||!n)return Promise.reject(new ue({code:"CANCELLED",message:"Plugin session is not active"}));if(v?.aborted)return Promise.reject(new ue({code:"CANCELLED",message:"Request aborted"}));let y=`p_${++r}`;return new Promise((w,R)=>{let N;if(v){let I=()=>{a.get(y)&&(a.delete(y),d({kind:"notification",method:"cancelRequest",params:{requestId:y}}),R(new ue({code:"CANCELLED",message:"Request cancelled"})))};v.addEventListener("abort",I,{once:!0}),N=()=>v.removeEventListener("abort",I)}a.set(y,{resolve:w,reject:R,cleanupAbort:N}),u({kind:"request",requestId:y,method:m,params:_})})},f=m=>({get init(){return o??m},getPeople:(_,v)=>h("getPeople",_,v?.signal),getAncestors:(_,v)=>h("getAncestors",_,v?.signal),getDescendants:(_,v)=>h("getDescendants",_,v?.signal),getAll:_=>h("getAll",{},_?.signal),getMedia:(_,v)=>h("getMedia",_,v?.signal),async getMediaObjectUrl(_,v){let y=await h("getMedia",{mediaId:_,maxWidth:v?.maxWidth,maxHeight:v?.maxHeight},v?.signal),w=new Blob([y.data],{type:y.mimeType||"application/octet-stream"}),R=URL.createObjectURL(w);return s.add(R),wt.set(R,w),R},revokeMediaObjectUrl(_){if(s.delete(_)){wt.delete(_);try{URL.revokeObjectURL(_)}catch{}}},openPersonLink:(_,v)=>h("openPersonLink",{personId:_,url:v}),selectPerson:_=>d({kind:"notification",method:"selectPerson",params:{personId:_}}),setRootPerson:_=>d({kind:"notification",method:"requestRootPerson",params:{personId:_}}),setPluginState:_=>d({kind:"notification",method:"updatePluginState",params:{pluginState:_}}),setSettingsSchema:_=>d({kind:"notification",method:"updateSettingsSchema",params:{settingsSchema:_}}),reportFatalError:(_,v)=>d({kind:"notification",method:"fatalError",params:{message:_,stack:v}})}),l=null,p=async m=>{if(i)return;let _=m.data;if(!(!_||typeof _!="object")){if(_.kind==="response"){let v=a.get(_.requestId);if(!v)return;a.delete(_.requestId),v.cleanupAbort?.();let y=_.payload;y.ok?v.resolve(y.result):v.reject(new ue(y.error));return}if(_.kind==="request"&&_.method==="export"){if(!l||!e.onExport){u({kind:"response",requestId:_.requestId,payload:{ok:!1,error:{code:"UNSUPPORTED_FORMAT",message:`Export format "${_.params.format}" is not implemented`}}});return}try{let v=await e.onExport(_.params.format,_.params.options,l),y=v.data instanceof ArrayBuffer?[v.data]:[];u({kind:"response",requestId:_.requestId,payload:{ok:!0,result:v}},y)}catch(v){let y=v instanceof Error?v.message:String(v);u({kind:"response",requestId:_.requestId,payload:{ok:!1,error:{code:"INTERNAL_ERROR",message:y}}})}return}if(_.kind==="notification")try{switch(_.method){case"init":{o=_.params,l=f(_.params);let v=await e.onInit(_.params,l);d({kind:"notification",method:"ready",params:v});break}case"setRootPerson":{o&&(o={...o,rootPersonId:_.params.personId}),l&&e.onRootPersonChange&&await e.onRootPersonChange(_.params.personId,l);break}case"setSelectedPerson":{o&&(o={...o,selectedPersonId:_.params.personId}),l&&e.onSelectedPersonChange&&await e.onSelectedPersonChange(_.params.personId,l);break}case"setSettings":{o&&(o={...o,settings:_.params.settings}),l&&e.onSettingsChange&&await e.onSettingsChange(_.params.settings,l);break}case"setLocale":{o&&(o={...o,locale:_.params.locale}),l&&e.onLocaleChange&&await e.onLocaleChange(_.params.locale,l);break}case"setTheme":{o&&(o={...o,theme:_.params.theme}),l&&e.onThemeChange&&await e.onThemeChange(_.params.theme,l);break}case"cancelRequest":break}}catch(v){let y=v instanceof Error?v.message:String(v),w=v instanceof Error?v.stack:void 0;d({kind:"notification",method:"fatalError",params:{message:y,stack:w}})}}},g=m=>{n||i||(n=m,n.onmessage=_=>{p(_)},n.start(),d({kind:"notification",method:"booted"}))};if(t?.port)g(t.port);else if(typeof window<"u")if(window.__OAKS_PORT__)g(window.__OAKS_PORT__);else{window.__OAKS_PORT_CALLBACKS__=window.__OAKS_PORT_CALLBACKS__??[],window.__OAKS_PORT_CALLBACKS__.push(g),c=m=>{if(m.source!==window.parent)return;let _=m.data;!_||_.type!=="oaks:bootstrap"||_.protocolVersion!=="1"||!m.ports?.[0]||(c&&(window.removeEventListener("message",c),c=null),g(m.ports[0]))},window.addEventListener("message",c);try{window.parent&&window.parent!==window&&window.parent.postMessage({type:"oaks:dev-ready",protocolVersion:"1"},"*")}catch{}}return{destroy(){if(!i){i=!0,c&&typeof window<"u"&&(window.removeEventListener("message",c),c=null);for(let[,m]of a)m.cleanupAbort?.(),m.reject(new ue({code:"CANCELLED",message:"Plugin destroyed"}));a.clear();for(let m of s){wt.delete(m);try{URL.revokeObjectURL(m)}catch{}}if(s.clear(),n){try{n.close()}catch{}n=null}e.onDestroy?.()}}}}var ua={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},fa={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"},ha=/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;function tt(e){return e.replace(/[&<>"']/g,t=>ua[t]??t)}function Ct(e){return e.replace(ha,"").replace(/[&<>"']/g,t=>fa[t]??t)}function gn(e,t){if(t){let i=document.getElementById(t);if(i&&i.tagName.toLowerCase()==="style")return i.textContent=e,i}let n=document.createElement("style");return t&&(n.id=t),n.textContent=e,(document.head??document.documentElement).appendChild(n),n}var ki={en:{about:"c. ",before:"bef. ",after:"aft. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"bet. ",betweenJoin:"\u2013",fromPrefix:"",fromJoin:"\u2013",born:"b. ",died:"d. "},pl:{about:"ok. ",before:"przed ",after:"po ",calculated:"obl. ",estimated:"szac. ",betweenPrefix:"mi\u0119dzy ",betweenJoin:" a ",fromPrefix:"",fromJoin:"\u2013",born:"ur. ",died:"zm. "},de:{about:"ca. ",before:"vor ",after:"nach ",calculated:"ber. ",estimated:"gesch. ",betweenPrefix:"zw. ",betweenJoin:" u. ",fromPrefix:"",fromJoin:"\u2013",born:"* ",died:"\u2020 "},fr:{about:"v. ",before:"av. ",after:"ap. ",calculated:"calc. ",estimated:"est. ",betweenPrefix:"entre ",betweenJoin:" et ",fromPrefix:"",fromJoin:"\u2013",born:"n. ",died:"d. "}};function Ai(e){let t=e.toLowerCase().split(/[-_]/)[0]??"en";return ki[t]??ki.en}function da(e,t,n,i){if(!t||t==="exact")return n?`${e}\u2013${n}`:e;switch(t){case"about":return`${i.about}${e}`;case"before":return`${i.before}${e}`;case"after":return`${i.after}${e}`;case"calculated":return`${i.calculated}${e}`;case"estimated":return`${i.estimated}${e}`;case"between":return n?`${i.betweenPrefix}${e}${i.betweenJoin}${n}`:`${i.betweenPrefix}${e}`;case"from_to":return n?`${i.fromPrefix}${e}${i.fromJoin}${n}`:e}}function bt(e,t={}){if(!e)return"";if(e.year===void 0)return e.raw?.trim()??"";let n=t.locale??"en",i=t.includeQualifier??!0,r=String(e.year),o=e.end?.year!==void 0?String(e.end.year):"";return i?da(r,e.qualifier,o,Ai(n)):o?`${r}\u2013${o}`:r}function Si(e){if(e)return"date"in e||"place"in e||"type"in e||"description"in e?e.date:e}function Ti(e,t,n={}){let i=bt(Si(e),n),r=bt(Si(t),n);if(i&&r)return`${i}\u2013${r}`;let o=Ai(n.locale??"en");return i?`${o.born}${i}`:r?`${o.died}${r}`:""}function kt(e,t){let n=new Map;for(let r of e.individuals)n.set(r.id,r);for(let r of t.individuals){let o=n.get(r.id);o?n.set(r.id,{...o,...r,famc:[...new Set([...o.famc,...r.famc])],fams:[...new Set([...o.fams,...r.fams])],mediaIds:[...new Set([...o.mediaIds,...r.mediaIds])]}):n.set(r.id,r)}let i=new Map;for(let r of e.families)i.set(r.id,r);for(let r of t.families){let o=i.get(r.id);o?i.set(r.id,{...o,...r,husb:r.husb??o.husb,wife:r.wife??o.wife,children:[...new Set([...o.children,...r.children])]}):i.set(r.id,r)}return{individuals:[...n.values()],families:[...i.values()]}}function $i(e){let t=new Map;for(let r of e.individuals)t.set(r.id,r);let n=new Map;for(let r of e.families)n.set(r.id,r);let i=(r,o)=>{let a=new Set,s=[];for(let c of r){if(!c||c===o||a.has(c))continue;a.add(c);let u=t.get(c);u&&s.push(u)}return s};return{peopleById:t,familiesById:n,getPerson:r=>r?t.get(r):void 0,getFamily:r=>r?n.get(r):void 0,getParents(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(c.husb,c.wife)}return i(a,r)},getSpouses(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&(c.husb&&c.husb!==r&&a.push(c.husb),c.wife&&c.wife!==r&&a.push(c.wife))}return i(a,r)},getChildren(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.fams){let c=n.get(s);c&&a.push(...c.children)}return i(a,r)},getSiblings(r){let o=t.get(r);if(!o)return[];let a=[];for(let s of o.famc){let c=n.get(s);c&&a.push(...c.children)}return i(a,r)},hasUnfetchedParents(r){let o=t.get(r);if(!o)return!1;for(let a of o.famc){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0}return!1},hasUnfetchedSpouseFamilies(r){let o=t.get(r);if(!o)return!1;for(let a of o.fams){let s=n.get(a);if(!s||s.husb&&!t.has(s.husb)||s.wife&&!t.has(s.wife))return!0;for(let c of s.children)if(!t.has(c))return!0}return!1}}}function Ii(e,t={}){let n=new Map,i=new Map,r=0,o=(a,s)=>{let c=s?.maxWidth??t.maxWidth??"",u=s?.maxHeight??t.maxHeight??"";return`${a}@${c}x${u}`};return{peek(a,s){return n.get(o(a,s))},async get(a,s){let c=o(a,s);if(n.has(c))return n.get(c)??null;let u=i.get(c);if(u)return u;let d=r,h=e.getMediaObjectUrl(a,{maxWidth:s?.maxWidth??t.maxWidth,maxHeight:s?.maxHeight??t.maxHeight,signal:s?.signal}).then(f=>d!==r?(e.revokeMediaObjectUrl(f),null):(n.set(c,f),f)).catch(f=>(d===r&&!Ri(f)&&n.set(c,null),null)).finally(()=>{i.get(c)===h&&i.delete(c)});return i.set(c,h),h},clear(){r+=1;for(let a of n.values())a&&e.revokeMediaObjectUrl(a);n.clear(),i.clear()}}}function Ri(e){return!!(e instanceof ue&&e.code==="CANCELLED"||e&&typeof e=="object"&&("code"in e&&e.code==="CANCELLED"||"name"in e&&e.name==="AbortError"))}function Di(){let e=0,t=null,n=()=>{e+=1,t?.abort(),t=null},i=()=>{t?.abort();let r=++e,o=new AbortController;return t=o,{seq:r,signal:o.signal,isCurrent:()=>r===e&&!o.signal.aborted}};return{begin:i,cancel:n,async run(r){let o=i();try{let a=await r(o);return o.isCurrent()?a:void 0}catch(a){if(!o.isCurrent()||Ri(a))return;throw a}}}}function Mi(e){return new Promise((t,n)=>{let i=new FileReader;i.onload=()=>{typeof i.result=="string"?t(i.result):n(new Error("Failed to encode blob as data URL"))},i.onerror=()=>n(i.error??new Error("FileReader error")),i.readAsDataURL(e)})}function pa(e){return new Promise((t,n)=>{let i=new Image;i.onload=()=>{let r=i.naturalWidth||i.width,o=i.naturalHeight||i.height;if(r<=0||o<=0){n(new Error("Image has zero dimensions"));return}let a=document.createElement("canvas");a.width=r,a.height=o;let s=a.getContext("2d");if(!s){n(new Error("Could not obtain 2D canvas context"));return}s.drawImage(i,0,0);try{t(a.toDataURL("image/png"))}catch(c){n(c instanceof Error?c:new Error(String(c)))}},i.onerror=()=>n(new Error("Failed to load blob image")),i.src=e})}async function ga(e){if(!e.startsWith("blob:"))throw new Error("blobUrlToDataUrl only accepts local blob: URLs");let t=bi(e);if(t)return Mi(t);if(typeof Image<"u"&&typeof document<"u")return pa(e);let n=await fetch(e);if(!n.ok)throw new Error(`Failed to read blob URL (${n.status})`);return Mi(await n.blob())}async function ma(e){let t=e.cloneNode(!0),n=new Map,i=a=>{let s=n.get(a);return s||(s=ga(a),n.set(a,s)),s},r=Array.from(t.querySelectorAll("image")),o=Array.from(t.querySelectorAll("foreignObject img, img"));return await Promise.all([...r.map(async a=>{let s=a.getAttribute("href")??a.getAttributeNS("http://www.w3.org/1999/xlink","href")??"";if(s.startsWith("blob:"))try{let c=await i(s);a.setAttribute("href",c),a.hasAttributeNS("http://www.w3.org/1999/xlink","href")&&a.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",c)}catch{}}),...o.map(async a=>{let s=a.getAttribute("src")??"";if(s.startsWith("blob:"))try{let c=await i(s);a.setAttribute("src",c)}catch{}})]),t}async function St(e,t={}){let i=t.inlineBlobImages??!0?await ma(e):e.cloneNode(!0);for(let r of t.stripSelectors??[])i.querySelectorAll(r).forEach(o=>o.remove());if(t.css){let r=document.createElementNS("http://www.w3.org/2000/svg","style");r.textContent=t.css,i.insertBefore(r,i.firstChild)}return t.width!==void 0&&Number.isFinite(t.width)&&t.width>0&&i.setAttribute("width",String(Math.round(t.width))),t.height!==void 0&&Number.isFinite(t.height)&&t.height>0&&i.setAttribute("height",String(Math.round(t.height))),i.getAttribute("xmlns")||i.setAttribute("xmlns","http://www.w3.org/2000/svg"),i.getAttribute("xmlns:xlink")||i.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink"),new XMLSerializer().serializeToString(i)}function Ei(e){if(!e)return;let t=e.trim();if(!t||t.endsWith("%"))return;let n=/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/i.exec(t);if(!n)return;let i=Number(n[1]);return Number.isFinite(i)&&i>0?i:void 0}function _a(e){let t=e.viewBox?.baseVal;if(t&&t.width>0&&t.height>0)return{width:t.width,height:t.height};let n=Ei(e.getAttribute("width")),i=Ei(e.getAttribute("height"));if(n!==void 0&&i!==void 0)return{width:n,height:i};let r=e.getBoundingClientRect();return{width:Math.max(1,Math.round(r.width||800)),height:Math.max(1,Math.round(r.height||600))}}async function Ni(e,t={}){let n=_a(e),i=t.width??n.width,r=t.height??n.height,o=t.scale??2;if(!Number.isFinite(i)||!Number.isFinite(r)||i<=0||r<=0)throw new Error("SVG dimensions must be positive finite numbers");if(!Number.isFinite(o)||o<=0)throw new Error("PNG export scale must be a positive finite number");let a=Math.max(1,Math.round(i)),s=Math.max(1,Math.round(r)),c=Math.max(.25,o),u=t.maxCanvasPixels??64e6;a*c*(s*c)>u&&(c=Math.sqrt(u/(a*s)));let h=await St(e,{inlineBlobImages:t.inlineBlobImages??!0,css:t.css,stripSelectors:t.stripSelectors,width:a,height:s}),f=new Blob([h],{type:"image/svg+xml;charset=utf-8"}),l=URL.createObjectURL(f);try{let p=await new Promise((v,y)=>{let w=new Image;w.onload=()=>v(w),w.onerror=()=>y(new Error("Failed to load serialized SVG into Image")),w.src=l}),g=document.createElement("canvas");g.width=Math.max(1,Math.round(a*c)),g.height=Math.max(1,Math.round(s*c));let m=g.getContext("2d");if(!m)throw new Error("Could not obtain 2D canvas context");return t.backgroundColor&&(m.fillStyle=t.backgroundColor,m.fillRect(0,0,g.width,g.height)),m.scale(c,c),m.drawImage(p,0,0,a,s),await(await new Promise((v,y)=>{g.toBlob(w=>w?v(w):y(new Error("Canvas PNG encoding failed")),"image/png")})).arrayBuffer()}finally{URL.revokeObjectURL(l)}}function Mt(e,t){return e==null||t==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function ya(e,t){return e==null||t==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function Pi(e){let t,n,i;e.length!==2?(t=Mt,n=(s,c)=>Mt(e(s),c),i=(s,c)=>e(s)-c):(t=e===Mt||e===ya?e:va,n=e,i=e);function r(s,c,u=0,d=s.length){if(u<d){if(t(c,c)!==0)return d;do{let h=u+d>>>1;n(s[h],c)<0?u=h+1:d=h}while(u<d)}return u}function o(s,c,u=0,d=s.length){if(u<d){if(t(c,c)!==0)return d;do{let h=u+d>>>1;n(s[h],c)<=0?u=h+1:d=h}while(u<d)}return u}function a(s,c,u=0,d=s.length){let h=r(s,c,u,d-1);return h>u&&i(s[h-1],c)>-i(s[h],c)?h-1:h}return{left:r,center:a,right:o}}function va(){return 0}function xa(e){return e===null?NaN:+e}var Oi=Pi(Mt),Yh=Oi.right,Wh=Oi.left,Xh=Pi(xa).center;var jh=Li(Fi),Kh=Li(wa);function Li(e){return function(t,n,i=n){if(!((n=+n)>=0))throw new RangeError("invalid rx");if(!((i=+i)>=0))throw new RangeError("invalid ry");let{data:r,width:o,height:a}=t;if(!((o=Math.floor(o))>=0))throw new RangeError("invalid width");if(!((a=Math.floor(a!==void 0?a:r.length/o))>=0))throw new RangeError("invalid height");if(!o||!a||!n&&!i)return t;let s=n&&e(n),c=i&&e(i),u=r.slice();return s&&c?(Oe(s,u,r,o,a),Oe(s,r,u,o,a),Oe(s,u,r,o,a),Le(c,r,u,o,a),Le(c,u,r,o,a),Le(c,r,u,o,a)):s?(Oe(s,r,u,o,a),Oe(s,u,r,o,a),Oe(s,r,u,o,a)):c&&(Le(c,r,u,o,a),Le(c,u,r,o,a),Le(c,r,u,o,a)),t}}function Oe(e,t,n,i,r){for(let o=0,a=i*r;o<a;)e(t,n,o,o+=i,1)}function Le(e,t,n,i,r){for(let o=0,a=i*r;o<i;++o)e(t,n,o,o+a,i)}function wa(e){let t=Fi(e);return(n,i,r,o,a)=>{r<<=2,o<<=2,a<<=2,t(n,i,r+0,o+0,a),t(n,i,r+1,o+1,a),t(n,i,r+2,o+2,a),t(n,i,r+3,o+3,a)}}function Fi(e){let t=Math.floor(e);if(t===e)return ba(e);let n=e-t,i=2*e+1;return(r,o,a,s,c)=>{if(!((s-=c)>=a))return;let u=t*o[a],d=c*t,h=d+c;for(let f=a,l=a+d;f<l;f+=c)u+=o[Math.min(s,f)];for(let f=a,l=s;f<=l;f+=c)u+=o[Math.min(s,f+d)],r[f]=(u+n*(o[Math.max(a,f-h)]+o[Math.min(s,f+h)]))/i,u-=o[Math.max(a,f-d)]}}function ba(e){let t=2*e+1;return(n,i,r,o,a)=>{if(!((o-=a)>=r))return;let s=e*i[r],c=a*e;for(let u=r,d=r+c;u<d;u+=a)s+=i[Math.min(o,u)];for(let u=r,d=o;u<=d;u+=a)s+=i[Math.min(o,u+c)],n[u]=s/t,s-=i[Math.max(r,u-c)]}}function Et(e,t){let n,i;if(t===void 0)for(let r of e)r!=null&&(n===void 0?r>=r&&(n=i=r):(n>r&&(n=r),i<r&&(i=r)));else{let r=-1;for(let o of e)(o=t(o,++r,e))!=null&&(n===void 0?o>=o&&(n=i=o):(n>o&&(n=o),i<o&&(i=o)))}return[n,i]}var Ca=Array.prototype,Zh=Ca.slice;var Jh=Math.sqrt(50),Qh=Math.sqrt(10),ed=Math.sqrt(2);var td=ka(Math.random);function ka(e){return function(n,i=0,r=n.length){let o=r-(i=+i);for(;o;){let a=e()*o--|0,s=n[o+i];n[o+i]=n[a+i],n[a+i]=s}return n}}var Sa={value:()=>{}};function nt(){for(var e=0,t=arguments.length,n={},i;e<t;++e){if(!(i=arguments[e]+"")||i in n||/[\s.]/.test(i))throw new Error("illegal type: "+i);n[i]=[]}return new At(n)}function At(e){this._=e}function Ma(e,t){return e.trim().split(/^|\s+/).map(function(n){var i="",r=n.indexOf(".");if(r>=0&&(i=n.slice(r+1),n=n.slice(0,r)),n&&!t.hasOwnProperty(n))throw new Error("unknown type: "+n);return{type:n,name:i}})}At.prototype=nt.prototype={constructor:At,on:function(e,t){var n=this._,i=Ma(e+"",n),r,o=-1,a=i.length;if(arguments.length<2){for(;++o<a;)if((r=(e=i[o]).type)&&(r=Ea(n[r],e.name)))return r;return}if(t!=null&&typeof t!="function")throw new Error("invalid callback: "+t);for(;++o<a;)if(r=(e=i[o]).type)n[r]=zi(n[r],e.name,t);else if(t==null)for(r in n)n[r]=zi(n[r],e.name,null);return this},copy:function(){var e={},t=this._;for(var n in t)e[n]=t[n].slice();return new At(e)},call:function(e,t){if((r=arguments.length-2)>0)for(var n=new Array(r),i=0,r,o;i<r;++i)n[i]=arguments[i+2];if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(o=this._[e],i=0,r=o.length;i<r;++i)o[i].value.apply(t,n)},apply:function(e,t,n){if(!this._.hasOwnProperty(e))throw new Error("unknown type: "+e);for(var i=this._[e],r=0,o=i.length;r<o;++r)i[r].value.apply(t,n)}};function Ea(e,t){for(var n=0,i=e.length,r;n<i;++n)if((r=e[n]).name===t)return r.value}function zi(e,t,n){for(var i=0,r=e.length;i<r;++i)if(e[i].name===t){e[i]=Sa,e=e.slice(0,i).concat(e.slice(i+1));break}return n!=null&&e.push({name:t,value:n}),e}var mn="http://www.w3.org/1999/xhtml",Hi={svg:"http://www.w3.org/2000/svg",xhtml:mn,xlink:"http://www.w3.org/1999/xlink",xml:"http://www.w3.org/XML/1998/namespace",xmlns:"http://www.w3.org/2000/xmlns/"};function it(e){var t=e+="",n=t.indexOf(":");return n>=0&&(t=e.slice(0,n))!=="xmlns"&&(e=e.slice(n+1)),Hi.hasOwnProperty(t)?{space:Hi[t],local:e}:e}function Aa(e){return function(){var t=this.ownerDocument,n=this.namespaceURI;return n===mn&&t.documentElement.namespaceURI===mn?t.createElement(e):t.createElementNS(n,e)}}function Ta(e){return function(){return this.ownerDocument.createElementNS(e.space,e.local)}}function yn(e){var t=it(e);return(t.local?Ta:Aa)(t)}function $a(){}function $t(e){return e==null?$a:function(){return this.querySelector(e)}}function Ia(e){typeof e!="function"&&(e=$t(e));for(var t=this._groups,n=t.length,i=new Array(n),r=0;r<n;++r)for(var o=t[r],a=o.length,s=i[r]=new Array(a),c,u,d=0;d<a;++d)(c=o[d])&&(u=e.call(c,c.__data__,d,o))&&("__data__"in c&&(u.__data__=c.__data__),s[d]=u);return new J(i,this._parents)}function Ra(e){return e==null?[]:Array.isArray(e)?e:Array.from(e)}function Da(){return[]}function vn(e){return e==null?Da:function(){return this.querySelectorAll(e)}}function Na(e){return function(){return Ra(e.apply(this,arguments))}}function Pa(e){typeof e=="function"?e=Na(e):e=vn(e);for(var t=this._groups,n=t.length,i=[],r=[],o=0;o<n;++o)for(var a=t[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&(i.push(e.call(c,c.__data__,u,a)),r.push(c));return new J(i,r)}function xn(e){return function(){return this.matches(e)}}function qi(e){return function(t){return t.matches(e)}}var Oa=Array.prototype.find;function La(e){return function(){return Oa.call(this.children,e)}}function Fa(){return this.firstElementChild}function za(e){return this.select(e==null?Fa:La(typeof e=="function"?e:qi(e)))}var Ha=Array.prototype.filter;function qa(){return Array.from(this.children)}function Ba(e){return function(){return Ha.call(this.children,e)}}function Va(e){return this.selectAll(e==null?qa:Ba(typeof e=="function"?e:qi(e)))}function Ua(e){typeof e!="function"&&(e=xn(e));for(var t=this._groups,n=t.length,i=new Array(n),r=0;r<n;++r)for(var o=t[r],a=o.length,s=i[r]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new J(i,this._parents)}function Bi(e){return new Array(e.length)}function Ga(){return new J(this._enter||this._groups.map(Bi),this._parents)}function Tt(e,t){this.ownerDocument=e.ownerDocument,this.namespaceURI=e.namespaceURI,this._next=null,this._parent=e,this.__data__=t}Tt.prototype={constructor:Tt,appendChild:function(e){return this._parent.insertBefore(e,this._next)},insertBefore:function(e,t){return this._parent.insertBefore(e,t)},querySelector:function(e){return this._parent.querySelector(e)},querySelectorAll:function(e){return this._parent.querySelectorAll(e)}};function Ya(e){return function(){return e}}function Wa(e,t,n,i,r,o){for(var a=0,s,c=t.length,u=o.length;a<u;++a)(s=t[a])?(s.__data__=o[a],i[a]=s):n[a]=new Tt(e,o[a]);for(;a<c;++a)(s=t[a])&&(r[a]=s)}function Xa(e,t,n,i,r,o,a){var s,c,u=new Map,d=t.length,h=o.length,f=new Array(d),l;for(s=0;s<d;++s)(c=t[s])&&(f[s]=l=a.call(c,c.__data__,s,t)+"",u.has(l)?r[s]=c:u.set(l,c));for(s=0;s<h;++s)l=a.call(e,o[s],s,o)+"",(c=u.get(l))?(i[s]=c,c.__data__=o[s],u.delete(l)):n[s]=new Tt(e,o[s]);for(s=0;s<d;++s)(c=t[s])&&u.get(f[s])===c&&(r[s]=c)}function ja(e){return e.__data__}function Ka(e,t){if(!arguments.length)return Array.from(this,ja);var n=t?Xa:Wa,i=this._parents,r=this._groups;typeof e!="function"&&(e=Ya(e));for(var o=r.length,a=new Array(o),s=new Array(o),c=new Array(o),u=0;u<o;++u){var d=i[u],h=r[u],f=h.length,l=Za(e.call(d,d&&d.__data__,u,i)),p=l.length,g=s[u]=new Array(p),m=a[u]=new Array(p),_=c[u]=new Array(f);n(d,h,g,m,_,l,t);for(var v=0,y=0,w,R;v<p;++v)if(w=g[v]){for(v>=y&&(y=v+1);!(R=m[y])&&++y<p;);w._next=R||null}}return a=new J(a,i),a._enter=s,a._exit=c,a}function Za(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function Ja(){return new J(this._exit||this._groups.map(Bi),this._parents)}function Qa(e,t,n){var i=this.enter(),r=this,o=this.exit();return typeof e=="function"?(i=e(i),i&&(i=i.selection())):i=i.append(e+""),t!=null&&(r=t(r),r&&(r=r.selection())),n==null?o.remove():n(o),i&&r?i.merge(r).order():r}function es(e){for(var t=e.selection?e.selection():e,n=this._groups,i=t._groups,r=n.length,o=i.length,a=Math.min(r,o),s=new Array(r),c=0;c<a;++c)for(var u=n[c],d=i[c],h=u.length,f=s[c]=new Array(h),l,p=0;p<h;++p)(l=u[p]||d[p])&&(f[p]=l);for(;c<r;++c)s[c]=n[c];return new J(s,this._parents)}function ts(){for(var e=this._groups,t=-1,n=e.length;++t<n;)for(var i=e[t],r=i.length-1,o=i[r],a;--r>=0;)(a=i[r])&&(o&&a.compareDocumentPosition(o)^4&&o.parentNode.insertBefore(a,o),o=a);return this}function ns(e){e||(e=is);function t(h,f){return h&&f?e(h.__data__,f.__data__):!h-!f}for(var n=this._groups,i=n.length,r=new Array(i),o=0;o<i;++o){for(var a=n[o],s=a.length,c=r[o]=new Array(s),u,d=0;d<s;++d)(u=a[d])&&(c[d]=u);c.sort(t)}return new J(r,this._parents).order()}function is(e,t){return e<t?-1:e>t?1:e>=t?0:NaN}function rs(){var e=arguments[0];return arguments[0]=this,e.apply(null,arguments),this}function os(){return Array.from(this)}function as(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var i=e[t],r=0,o=i.length;r<o;++r){var a=i[r];if(a)return a}return null}function ss(){let e=0;for(let t of this)++e;return e}function ls(){return!this.node()}function cs(e){for(var t=this._groups,n=0,i=t.length;n<i;++n)for(var r=t[n],o=0,a=r.length,s;o<a;++o)(s=r[o])&&e.call(s,s.__data__,o,r);return this}function us(e){return function(){this.removeAttribute(e)}}function fs(e){return function(){this.removeAttributeNS(e.space,e.local)}}function hs(e,t){return function(){this.setAttribute(e,t)}}function ds(e,t){return function(){this.setAttributeNS(e.space,e.local,t)}}function ps(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttribute(e):this.setAttribute(e,n)}}function gs(e,t){return function(){var n=t.apply(this,arguments);n==null?this.removeAttributeNS(e.space,e.local):this.setAttributeNS(e.space,e.local,n)}}function ms(e,t){var n=it(e);if(arguments.length<2){var i=this.node();return n.local?i.getAttributeNS(n.space,n.local):i.getAttribute(n)}return this.each((t==null?n.local?fs:us:typeof t=="function"?n.local?gs:ps:n.local?ds:hs)(n,t))}function Vi(e){return e.ownerDocument&&e.ownerDocument.defaultView||e.document&&e||e.defaultView}function _s(e){return function(){this.style.removeProperty(e)}}function ys(e,t,n){return function(){this.style.setProperty(e,t,n)}}function vs(e,t,n){return function(){var i=t.apply(this,arguments);i==null?this.style.removeProperty(e):this.style.setProperty(e,i,n)}}function xs(e,t,n){return arguments.length>1?this.each((t==null?_s:typeof t=="function"?vs:ys)(e,t,n??"")):ke(this.node(),e)}function ke(e,t){return e.style.getPropertyValue(t)||Vi(e).getComputedStyle(e,null).getPropertyValue(t)}function ws(e){return function(){delete this[e]}}function bs(e,t){return function(){this[e]=t}}function Cs(e,t){return function(){var n=t.apply(this,arguments);n==null?delete this[e]:this[e]=n}}function ks(e,t){return arguments.length>1?this.each((t==null?ws:typeof t=="function"?Cs:bs)(e,t)):this.node()[e]}function Ui(e){return e.trim().split(/^|\s+/)}function wn(e){return e.classList||new Gi(e)}function Gi(e){this._node=e,this._names=Ui(e.getAttribute("class")||"")}Gi.prototype={add:function(e){var t=this._names.indexOf(e);t<0&&(this._names.push(e),this._node.setAttribute("class",this._names.join(" ")))},remove:function(e){var t=this._names.indexOf(e);t>=0&&(this._names.splice(t,1),this._node.setAttribute("class",this._names.join(" ")))},contains:function(e){return this._names.indexOf(e)>=0}};function Yi(e,t){for(var n=wn(e),i=-1,r=t.length;++i<r;)n.add(t[i])}function Wi(e,t){for(var n=wn(e),i=-1,r=t.length;++i<r;)n.remove(t[i])}function Ss(e){return function(){Yi(this,e)}}function Ms(e){return function(){Wi(this,e)}}function Es(e,t){return function(){(t.apply(this,arguments)?Yi:Wi)(this,e)}}function As(e,t){var n=Ui(e+"");if(arguments.length<2){for(var i=wn(this.node()),r=-1,o=n.length;++r<o;)if(!i.contains(n[r]))return!1;return!0}return this.each((typeof t=="function"?Es:t?Ss:Ms)(n,t))}function Ts(){this.textContent=""}function $s(e){return function(){this.textContent=e}}function Is(e){return function(){var t=e.apply(this,arguments);this.textContent=t??""}}function Rs(e){return arguments.length?this.each(e==null?Ts:(typeof e=="function"?Is:$s)(e)):this.node().textContent}function Ds(){this.innerHTML=""}function Ns(e){return function(){this.innerHTML=e}}function Ps(e){return function(){var t=e.apply(this,arguments);this.innerHTML=t??""}}function Os(e){return arguments.length?this.each(e==null?Ds:(typeof e=="function"?Ps:Ns)(e)):this.node().innerHTML}function Ls(){this.nextSibling&&this.parentNode.appendChild(this)}function Fs(){return this.each(Ls)}function zs(){this.previousSibling&&this.parentNode.insertBefore(this,this.parentNode.firstChild)}function Hs(){return this.each(zs)}function qs(e){var t=typeof e=="function"?e:yn(e);return this.select(function(){return this.appendChild(t.apply(this,arguments))})}function Bs(){return null}function Vs(e,t){var n=typeof e=="function"?e:yn(e),i=t==null?Bs:typeof t=="function"?t:$t(t);return this.select(function(){return this.insertBefore(n.apply(this,arguments),i.apply(this,arguments)||null)})}function Us(){var e=this.parentNode;e&&e.removeChild(this)}function Gs(){return this.each(Us)}function Ys(){var e=this.cloneNode(!1),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function Ws(){var e=this.cloneNode(!0),t=this.parentNode;return t?t.insertBefore(e,this.nextSibling):e}function Xs(e){return this.select(e?Ws:Ys)}function js(e){return arguments.length?this.property("__data__",e):this.node().__data__}function Ks(e){return function(t){e.call(this,t,this.__data__)}}function Zs(e){return e.trim().split(/^|\s+/).map(function(t){var n="",i=t.indexOf(".");return i>=0&&(n=t.slice(i+1),t=t.slice(0,i)),{type:t,name:n}})}function Js(e){return function(){var t=this.__on;if(t){for(var n=0,i=-1,r=t.length,o;n<r;++n)o=t[n],(!e.type||o.type===e.type)&&o.name===e.name?this.removeEventListener(o.type,o.listener,o.options):t[++i]=o;++i?t.length=i:delete this.__on}}}function Qs(e,t,n){return function(){var i=this.__on,r,o=Ks(t);if(i){for(var a=0,s=i.length;a<s;++a)if((r=i[a]).type===e.type&&r.name===e.name){this.removeEventListener(r.type,r.listener,r.options),this.addEventListener(r.type,r.listener=o,r.options=n),r.value=t;return}}this.addEventListener(e.type,o,n),r={type:e.type,name:e.name,value:t,listener:o,options:n},i?i.push(r):this.__on=[r]}}function el(e,t,n){var i=Zs(e+""),r,o=i.length,a;if(arguments.length<2){var s=this.node().__on;if(s){for(var c=0,u=s.length,d;c<u;++c)for(r=0,d=s[c];r<o;++r)if((a=i[r]).type===d.type&&a.name===d.name)return d.value}return}for(s=t?Qs:Js,r=0;r<o;++r)this.each(s(i[r],t,n));return this}function Xi(e,t,n){var i=Vi(e),r=i.CustomEvent;typeof r=="function"?r=new r(t,n):(r=i.document.createEvent("Event"),n?(r.initEvent(t,n.bubbles,n.cancelable),r.detail=n.detail):r.initEvent(t,!1,!1)),e.dispatchEvent(r)}function tl(e,t){return function(){return Xi(this,e,t)}}function nl(e,t){return function(){return Xi(this,e,t.apply(this,arguments))}}function il(e,t){return this.each((typeof t=="function"?nl:tl)(e,t))}function*rl(){for(var e=this._groups,t=0,n=e.length;t<n;++t)for(var i=e[t],r=0,o=i.length,a;r<o;++r)(a=i[r])&&(yield a)}var ji=[null];function J(e,t){this._groups=e,this._parents=t}function Se(){return new J([[document.documentElement]],ji)}function ol(){return this}J.prototype=Se.prototype={constructor:J,select:Ia,selectAll:Pa,selectChild:za,selectChildren:Va,filter:Ua,data:Ka,enter:Ga,exit:Ja,join:Qa,merge:es,selection:ol,order:ts,sort:ns,call:rs,nodes:os,node:as,size:ss,empty:ls,each:cs,attr:ms,style:xs,property:ks,classed:As,text:Rs,html:Os,raise:Fs,lower:Hs,append:qs,insert:Vs,remove:Gs,clone:Xs,datum:js,on:el,dispatch:il,[Symbol.iterator]:rl};function S(e){return typeof e=="string"?new J([[document.querySelector(e)]],[document.documentElement]):new J([[e]],ji)}function ye(e){return S(yn(e).call(document.documentElement))}var al=0;function sl(){return new _n}function _n(){this._="@"+(++al).toString(36)}_n.prototype=sl.prototype={constructor:_n,get:function(e){for(var t=this._;!(t in e);)if(!(e=e.parentNode))return;return e[t]},set:function(e,t){return e[this._]=t},remove:function(e){return this._ in e&&delete e[this._]},toString:function(){return this._}};function ll(e){let t;for(;t=e.sourceEvent;)e=t;return e}function fe(e,t){if(e=ll(e),t===void 0&&(t=e.currentTarget),t){var n=t.ownerSVGElement||t;if(n.createSVGPoint){var i=n.createSVGPoint();return i.x=e.clientX,i.y=e.clientY,i=i.matrixTransform(t.getScreenCTM().inverse()),[i.x,i.y]}if(t.getBoundingClientRect){var r=t.getBoundingClientRect();return[e.clientX-r.left-t.clientLeft,e.clientY-r.top-t.clientTop]}}return[e.pageX,e.pageY]}var bn={capture:!0,passive:!1};function Cn(e){e.preventDefault(),e.stopImmediatePropagation()}function Ki(e){var t=e.document.documentElement,n=S(e).on("dragstart.drag",Cn,bn);"onselectstart"in t?n.on("selectstart.drag",Cn,bn):(t.__noselect=t.style.MozUserSelect,t.style.MozUserSelect="none")}function Zi(e,t){var n=e.document.documentElement,i=S(e).on("dragstart.drag",null);t&&(i.on("click.drag",Cn,bn),setTimeout(function(){i.on("click.drag",null)},0)),"onselectstart"in n?i.on("selectstart.drag",null):(n.style.MozUserSelect=n.__noselect,delete n.__noselect)}function cl(e,{sourceEvent:t,subject:n,target:i,identifier:r,active:o,x:a,y:s,dx:c,dy:u,dispatch:d}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},subject:{value:n,enumerable:!0,configurable:!0},target:{value:i,enumerable:!0,configurable:!0},identifier:{value:r,enumerable:!0,configurable:!0},active:{value:o,enumerable:!0,configurable:!0},x:{value:a,enumerable:!0,configurable:!0},y:{value:s,enumerable:!0,configurable:!0},dx:{value:c,enumerable:!0,configurable:!0},dy:{value:u,enumerable:!0,configurable:!0},_:{value:d}})}cl.prototype.on=function(){var e=this._.on.apply(this._,arguments);return e===this._?this:e};function qe(e,t,n){e.prototype=t.prototype=n,n.constructor=e}function at(e,t){var n=Object.create(e.prototype);for(var i in t)n[i]=t[i];return n}function ve(){}var Te=.7,He=1/Te,Fe="\\s*([+-]?\\d+)\\s*",rt="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*",oe="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*",ul=/^#([0-9a-f]{3,8})$/,fl=new RegExp(`^rgb\\(${Fe},${Fe},${Fe}\\)$`),hl=new RegExp(`^rgb\\(${oe},${oe},${oe}\\)$`),dl=new RegExp(`^rgba\\(${Fe},${Fe},${Fe},${rt}\\)$`),pl=new RegExp(`^rgba\\(${oe},${oe},${oe},${rt}\\)$`),gl=new RegExp(`^hsl\\(${rt},${oe},${oe}\\)$`),ml=new RegExp(`^hsla\\(${rt},${oe},${oe},${rt}\\)$`),Ji={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074};qe(ve,$e,{copy(e){return Object.assign(new this.constructor,this,e)},displayable(){return this.rgb().displayable()},hex:Qi,formatHex:Qi,formatHex8:_l,formatHsl:yl,formatRgb:er,toString:er});function Qi(){return this.rgb().formatHex()}function _l(){return this.rgb().formatHex8()}function yl(){return cr(this).formatHsl()}function er(){return this.rgb().formatRgb()}function $e(e){var t,n;return e=(e+"").trim().toLowerCase(),(t=ul.exec(e))?(n=t[1].length,t=parseInt(t[1],16),n===6?tr(t):n===3?new G(t>>8&15|t>>4&240,t>>4&15|t&240,(t&15)<<4|t&15,1):n===8?It(t>>24&255,t>>16&255,t>>8&255,(t&255)/255):n===4?It(t>>12&15|t>>8&240,t>>8&15|t>>4&240,t>>4&15|t&240,((t&15)<<4|t&15)/255):null):(t=fl.exec(e))?new G(t[1],t[2],t[3],1):(t=hl.exec(e))?new G(t[1]*255/100,t[2]*255/100,t[3]*255/100,1):(t=dl.exec(e))?It(t[1],t[2],t[3],t[4]):(t=pl.exec(e))?It(t[1]*255/100,t[2]*255/100,t[3]*255/100,t[4]):(t=gl.exec(e))?rr(t[1],t[2]/100,t[3]/100,1):(t=ml.exec(e))?rr(t[1],t[2]/100,t[3]/100,t[4]):Ji.hasOwnProperty(e)?tr(Ji[e]):e==="transparent"?new G(NaN,NaN,NaN,0):null}function tr(e){return new G(e>>16&255,e>>8&255,e&255,1)}function It(e,t,n,i){return i<=0&&(e=t=n=NaN),new G(e,t,n,i)}function Tn(e){return e instanceof ve||(e=$e(e)),e?(e=e.rgb(),new G(e.r,e.g,e.b,e.opacity)):new G}function st(e,t,n,i){return arguments.length===1?Tn(e):new G(e,t,n,i??1)}function G(e,t,n,i){this.r=+e,this.g=+t,this.b=+n,this.opacity=+i}qe(G,st,at(ve,{brighter(e){return e=e==null?He:Math.pow(He,e),new G(this.r*e,this.g*e,this.b*e,this.opacity)},darker(e){return e=e==null?Te:Math.pow(Te,e),new G(this.r*e,this.g*e,this.b*e,this.opacity)},rgb(){return this},clamp(){return new G(Ee(this.r),Ee(this.g),Ee(this.b),Dt(this.opacity))},displayable(){return-.5<=this.r&&this.r<255.5&&-.5<=this.g&&this.g<255.5&&-.5<=this.b&&this.b<255.5&&0<=this.opacity&&this.opacity<=1},hex:nr,formatHex:nr,formatHex8:vl,formatRgb:ir,toString:ir}));function nr(){return`#${Me(this.r)}${Me(this.g)}${Me(this.b)}`}function vl(){return`#${Me(this.r)}${Me(this.g)}${Me(this.b)}${Me((isNaN(this.opacity)?1:this.opacity)*255)}`}function ir(){let e=Dt(this.opacity);return`${e===1?"rgb(":"rgba("}${Ee(this.r)}, ${Ee(this.g)}, ${Ee(this.b)}${e===1?")":`, ${e})`}`}function Dt(e){return isNaN(e)?1:Math.max(0,Math.min(1,e))}function Ee(e){return Math.max(0,Math.min(255,Math.round(e)||0))}function Me(e){return e=Ee(e),(e<16?"0":"")+e.toString(16)}function rr(e,t,n,i){return i<=0?e=t=n=NaN:n<=0||n>=1?e=t=NaN:t<=0&&(e=NaN),new ne(e,t,n,i)}function cr(e){if(e instanceof ne)return new ne(e.h,e.s,e.l,e.opacity);if(e instanceof ve||(e=$e(e)),!e)return new ne;if(e instanceof ne)return e;e=e.rgb();var t=e.r/255,n=e.g/255,i=e.b/255,r=Math.min(t,n,i),o=Math.max(t,n,i),a=NaN,s=o-r,c=(o+r)/2;return s?(t===o?a=(n-i)/s+(n<i)*6:n===o?a=(i-t)/s+2:a=(t-n)/s+4,s/=c<.5?o+r:2-o-r,a*=60):s=c>0&&c<1?0:a,new ne(a,s,c,e.opacity)}function Pt(e,t,n,i){return arguments.length===1?cr(e):new ne(e,t,n,i??1)}function ne(e,t,n,i){this.h=+e,this.s=+t,this.l=+n,this.opacity=+i}qe(ne,Pt,at(ve,{brighter(e){return e=e==null?He:Math.pow(He,e),new ne(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?Te:Math.pow(Te,e),new ne(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=this.h%360+(this.h<0)*360,t=isNaN(e)||isNaN(this.s)?0:this.s,n=this.l,i=n+(n<.5?n:1-n)*t,r=2*n-i;return new G(kn(e>=240?e-240:e+120,r,i),kn(e,r,i),kn(e<120?e+240:e-120,r,i),this.opacity)},clamp(){return new ne(or(this.h),Rt(this.s),Rt(this.l),Dt(this.opacity))},displayable(){return(0<=this.s&&this.s<=1||isNaN(this.s))&&0<=this.l&&this.l<=1&&0<=this.opacity&&this.opacity<=1},formatHsl(){let e=Dt(this.opacity);return`${e===1?"hsl(":"hsla("}${or(this.h)}, ${Rt(this.s)*100}%, ${Rt(this.l)*100}%${e===1?")":`, ${e})`}`}}));function or(e){return e=(e||0)%360,e<0?e+360:e}function Rt(e){return Math.max(0,Math.min(1,e||0))}function kn(e,t,n){return(e<60?t+(n-t)*e/60:e<180?n:e<240?t+(n-t)*(240-e)/60:t)*255}var ur=Math.PI/180,fr=180/Math.PI,Nt=18,hr=.96422,dr=1,pr=.82521,gr=4/29,ze=6/29,mr=3*ze*ze,xl=ze*ze*ze;function _r(e){if(e instanceof ae)return new ae(e.l,e.a,e.b,e.opacity);if(e instanceof he)return vr(e);e instanceof G||(e=Tn(e));var t=An(e.r),n=An(e.g),i=An(e.b),r=Sn((.2225045*t+.7168786*n+.0606169*i)/dr),o,a;return t===n&&n===i?o=a=r:(o=Sn((.4360747*t+.3850649*n+.1430804*i)/hr),a=Sn((.0139322*t+.0971045*n+.7141733*i)/pr)),new ae(116*r-16,500*(o-r),200*(r-a),e.opacity)}function yr(e,t,n,i){return arguments.length===1?_r(e):new ae(e,t,n,i??1)}function ae(e,t,n,i){this.l=+e,this.a=+t,this.b=+n,this.opacity=+i}qe(ae,yr,at(ve,{brighter(e){return new ae(this.l+Nt*(e??1),this.a,this.b,this.opacity)},darker(e){return new ae(this.l-Nt*(e??1),this.a,this.b,this.opacity)},rgb(){var e=(this.l+16)/116,t=isNaN(this.a)?e:e+this.a/500,n=isNaN(this.b)?e:e-this.b/200;return t=hr*Mn(t),e=dr*Mn(e),n=pr*Mn(n),new G(En(3.1338561*t-1.6168667*e-.4906146*n),En(-.9787684*t+1.9161415*e+.033454*n),En(.0719453*t-.2289914*e+1.4052427*n),this.opacity)}}));function Sn(e){return e>xl?Math.pow(e,1/3):e/mr+gr}function Mn(e){return e>ze?e*e*e:mr*(e-gr)}function En(e){return 255*(e<=.0031308?12.92*e:1.055*Math.pow(e,1/2.4)-.055)}function An(e){return(e/=255)<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function wl(e){if(e instanceof he)return new he(e.h,e.c,e.l,e.opacity);if(e instanceof ae||(e=_r(e)),e.a===0&&e.b===0)return new he(NaN,0<e.l&&e.l<100?0:NaN,e.l,e.opacity);var t=Math.atan2(e.b,e.a)*fr;return new he(t<0?t+360:t,Math.sqrt(e.a*e.a+e.b*e.b),e.l,e.opacity)}function Ot(e,t,n,i){return arguments.length===1?wl(e):new he(e,t,n,i??1)}function he(e,t,n,i){this.h=+e,this.c=+t,this.l=+n,this.opacity=+i}function vr(e){if(isNaN(e.h))return new ae(e.l,0,0,e.opacity);var t=e.h*ur;return new ae(e.l,Math.cos(t)*e.c,Math.sin(t)*e.c,e.opacity)}qe(he,Ot,at(ve,{brighter(e){return new he(this.h,this.c,this.l+Nt*(e??1),this.opacity)},darker(e){return new he(this.h,this.c,this.l-Nt*(e??1),this.opacity)},rgb(){return vr(this).rgb()}}));var xr=-.14861,$n=1.78277,In=-.29227,Lt=-.90649,ot=1.97294,ar=ot*Lt,sr=ot*$n,lr=$n*In-Lt*xr;function bl(e){if(e instanceof Ae)return new Ae(e.h,e.s,e.l,e.opacity);e instanceof G||(e=Tn(e));var t=e.r/255,n=e.g/255,i=e.b/255,r=(lr*i+ar*t-sr*n)/(lr+ar-sr),o=i-r,a=(ot*(n-r)-In*o)/Lt,s=Math.sqrt(a*a+o*o)/(ot*r*(1-r)),c=s?Math.atan2(a,o)*fr-120:NaN;return new Ae(c<0?c+360:c,s,r,e.opacity)}function Ft(e,t,n,i){return arguments.length===1?bl(e):new Ae(e,t,n,i??1)}function Ae(e,t,n,i){this.h=+e,this.s=+t,this.l=+n,this.opacity=+i}qe(Ae,Ft,at(ve,{brighter(e){return e=e==null?He:Math.pow(He,e),new Ae(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?Te:Math.pow(Te,e),new Ae(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=isNaN(this.h)?0:(this.h+120)*ur,t=+this.l,n=isNaN(this.s)?0:this.s*t*(1-t),i=Math.cos(e),r=Math.sin(e);return new G(255*(t+n*(xr*i+$n*r)),255*(t+n*(In*i+Lt*r)),255*(t+n*(ot*i)),this.opacity)}}));function Cr(e,t,n,i,r){var o=e*e,a=o*e;return((1-3*e+3*o-a)*t+(4-6*o+3*a)*n+(1+3*e+3*o-3*a)*i+a*r)/6}function Cl(e){var t=e.length-1;return function(n){var i=n<=0?n=0:n>=1?(n=1,t-1):Math.floor(n*t),r=e[i],o=e[i+1],a=i>0?e[i-1]:2*r-o,s=i<t-1?e[i+2]:2*o-r;return Cr((n-i/t)*t,a,r,o,s)}}function kl(e){var t=e.length;return function(n){var i=Math.floor(((n%=1)<0?++n:n)*t),r=e[(i+t-1)%t],o=e[i%t],a=e[(i+1)%t],s=e[(i+2)%t];return Cr((n-i/t)*t,r,o,a,s)}}var Pn=e=>()=>e;function kr(e,t){return function(n){return e+n*t}}function Sl(e,t,n){return e=Math.pow(e,n),t=Math.pow(t,n)-e,n=1/n,function(i){return Math.pow(e+i*t,n)}}function On(e,t){var n=t-e;return n?kr(e,n>180||n<-180?n-360*Math.round(n/360):n):Pn(isNaN(e)?t:e)}function Ml(e){return(e=+e)==1?K:function(t,n){return n-t?Sl(t,n,e):Pn(isNaN(t)?n:t)}}function K(e,t){var n=t-e;return n?kr(e,n):Pn(isNaN(e)?t:e)}var Ln=(function e(t){var n=Ml(t);function i(r,o){var a=n((r=st(r)).r,(o=st(o)).r),s=n(r.g,o.g),c=n(r.b,o.b),u=K(r.opacity,o.opacity);return function(d){return r.r=a(d),r.g=s(d),r.b=c(d),r.opacity=u(d),r+""}}return i.gamma=e,i})(1);function Sr(e){return function(t){var n=t.length,i=new Array(n),r=new Array(n),o=new Array(n),a,s;for(a=0;a<n;++a)s=st(t[a]),i[a]=s.r||0,r[a]=s.g||0,o[a]=s.b||0;return i=e(i),r=e(r),o=e(o),s.opacity=1,function(c){return s.r=i(c),s.g=r(c),s.b=o(c),s+""}}}var cd=Sr(Cl),ud=Sr(kl);function de(e,t){return e=+e,t=+t,function(n){return e*(1-n)+t*n}}var Dn=/[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,Rn=new RegExp(Dn.source,"g");function El(e){return function(){return e}}function Al(e){return function(t){return e(t)+""}}function Mr(e,t){var n=Dn.lastIndex=Rn.lastIndex=0,i,r,o,a=-1,s=[],c=[];for(e=e+"",t=t+"";(i=Dn.exec(e))&&(r=Rn.exec(t));)(o=r.index)>n&&(o=t.slice(n,o),s[a]?s[a]+=o:s[++a]=o),(i=i[0])===(r=r[0])?s[a]?s[a]+=r:s[++a]=r:(s[++a]=null,c.push({i:a,x:de(i,r)})),n=Rn.lastIndex;return n<t.length&&(o=t.slice(n),s[a]?s[a]+=o:s[++a]=o),s.length<2?c[0]?Al(c[0].x):El(t):(t=c.length,function(u){for(var d=0,h;d<t;++d)s[(h=c[d]).i]=h.x(u);return s.join("")})}var wr=180/Math.PI,Nn={translateX:0,translateY:0,rotate:0,skewX:0,scaleX:1,scaleY:1};function Er(e,t,n,i,r,o){var a,s,c;return(a=Math.sqrt(e*e+t*t))&&(e/=a,t/=a),(c=e*n+t*i)&&(n-=e*c,i-=t*c),(s=Math.sqrt(n*n+i*i))&&(n/=s,i/=s,c/=s),e*i<t*n&&(e=-e,t=-t,c=-c,a=-a),{translateX:r,translateY:o,rotate:Math.atan2(t,e)*wr,skewX:Math.atan(c)*wr,scaleX:a,scaleY:s}}var zt;function Tl(e){let t=new(typeof DOMMatrix=="function"?DOMMatrix:WebKitCSSMatrix)(e+"");return t.isIdentity?Nn:Er(t.a,t.b,t.c,t.d,t.e,t.f)}function $l(e){return e==null||(zt||(zt=document.createElementNS("http://www.w3.org/2000/svg","g")),zt.setAttribute("transform",e),!(e=zt.transform.baseVal.consolidate()))?Nn:(e=e.matrix,Er(e.a,e.b,e.c,e.d,e.e,e.f))}function Ar(e,t,n,i){function r(u){return u.length?u.pop()+" ":""}function o(u,d,h,f,l,p){if(u!==h||d!==f){var g=l.push("translate(",null,t,null,n);p.push({i:g-4,x:de(u,h)},{i:g-2,x:de(d,f)})}else(h||f)&&l.push("translate("+h+t+f+n)}function a(u,d,h,f){u!==d?(u-d>180?d+=360:d-u>180&&(u+=360),f.push({i:h.push(r(h)+"rotate(",null,i)-2,x:de(u,d)})):d&&h.push(r(h)+"rotate("+d+i)}function s(u,d,h,f){u!==d?f.push({i:h.push(r(h)+"skewX(",null,i)-2,x:de(u,d)}):d&&h.push(r(h)+"skewX("+d+i)}function c(u,d,h,f,l,p){if(u!==h||d!==f){var g=l.push(r(l)+"scale(",null,",",null,")");p.push({i:g-4,x:de(u,h)},{i:g-2,x:de(d,f)})}else(h!==1||f!==1)&&l.push(r(l)+"scale("+h+","+f+")")}return function(u,d){var h=[],f=[];return u=e(u),d=e(d),o(u.translateX,u.translateY,d.translateX,d.translateY,h,f),a(u.rotate,d.rotate,h,f),s(u.skewX,d.skewX,h,f),c(u.scaleX,u.scaleY,d.scaleX,d.scaleY,h,f),u=d=null,function(l){for(var p=-1,g=f.length,m;++p<g;)h[(m=f[p]).i]=m.x(l);return h.join("")}}}var Tr=Ar(Tl,"px, ","px)","deg)"),$r=Ar($l,", ",")",")"),Il=1e-12;function br(e){return((e=Math.exp(e))+1/e)/2}function Rl(e){return((e=Math.exp(e))-1/e)/2}function Dl(e){return((e=Math.exp(2*e))-1)/(e+1)}var Ir=(function e(t,n,i){function r(o,a){var s=o[0],c=o[1],u=o[2],d=a[0],h=a[1],f=a[2],l=d-s,p=h-c,g=l*l+p*p,m,_;if(g<Il)_=Math.log(f/u)/t,m=function(I){return[s+I*l,c+I*p,u*Math.exp(t*I*_)]};else{var v=Math.sqrt(g),y=(f*f-u*u+i*g)/(2*u*n*v),w=(f*f-u*u-i*g)/(2*f*n*v),R=Math.log(Math.sqrt(y*y+1)-y),N=Math.log(Math.sqrt(w*w+1)-w);_=(N-R)/t,m=function(I){var P=I*_,q=br(R),L=u/(n*v)*(q*Dl(t*P+R)-Rl(R));return[s+L*l,c+L*p,u*q/br(t*P+R)]}}return m.duration=Math.abs(_)*1e3*t/Math.SQRT2,m}return r.rho=function(o){var a=Math.max(.001,+o),s=a*a,c=s*s;return e(a,s,c)},r})(Math.SQRT2,2,4);function Rr(e){return function(t,n){var i=e((t=Pt(t)).h,(n=Pt(n)).h),r=K(t.s,n.s),o=K(t.l,n.l),a=K(t.opacity,n.opacity);return function(s){return t.h=i(s),t.s=r(s),t.l=o(s),t.opacity=a(s),t+""}}}var fd=Rr(On),hd=Rr(K);function Dr(e){return function(t,n){var i=e((t=Ot(t)).h,(n=Ot(n)).h),r=K(t.c,n.c),o=K(t.l,n.l),a=K(t.opacity,n.opacity);return function(s){return t.h=i(s),t.c=r(s),t.l=o(s),t.opacity=a(s),t+""}}}var dd=Dr(On),pd=Dr(K);function Nr(e){return(function t(n){n=+n;function i(r,o){var a=e((r=Ft(r)).h,(o=Ft(o)).h),s=K(r.s,o.s),c=K(r.l,o.l),u=K(r.opacity,o.opacity);return function(d){return r.h=a(d),r.s=s(d),r.l=c(Math.pow(d,n)),r.opacity=u(d),r+""}}return i.gamma=t,i})(1)}var gd=Nr(On),md=Nr(K);var Be=0,ct=0,lt=0,Or=1e3,Ht,ut,qt=0,Ie=0,Vt=0,ft=typeof performance=="object"&&performance.now?performance:Date,Lr=typeof window=="object"&&window.requestAnimationFrame?window.requestAnimationFrame.bind(window):function(e){setTimeout(e,17)};function Ut(){return Ie||(Lr(Nl),Ie=ft.now()+Vt)}function Nl(){Ie=0}function Bt(){this._call=this._time=this._next=null}Bt.prototype=zn.prototype={constructor:Bt,restart:function(e,t,n){if(typeof e!="function")throw new TypeError("callback is not a function");n=(n==null?Ut():+n)+(t==null?0:+t),!this._next&&ut!==this&&(ut?ut._next=this:Ht=this,ut=this),this._call=e,this._time=n,Fn()},stop:function(){this._call&&(this._call=null,this._time=1/0,Fn())}};function zn(e,t,n){var i=new Bt;return i.restart(e,t,n),i}function Pl(){Ut(),++Be;for(var e=Ht,t;e;)(t=Ie-e._time)>=0&&e._call.call(void 0,t),e=e._next;--Be}function Pr(){Ie=(qt=ft.now())+Vt,Be=ct=0;try{Pl()}finally{Be=0,Ll(),Ie=0}}function Ol(){var e=ft.now(),t=e-qt;t>Or&&(Vt-=t,qt=e)}function Ll(){for(var e,t=Ht,n,i=1/0;t;)t._call?(i>t._time&&(i=t._time),e=t,t=t._next):(n=t._next,t._next=null,t=e?e._next=n:Ht=n);ut=e,Fn(i)}function Fn(e){if(!Be){ct&&(ct=clearTimeout(ct));var t=e-Ie;t>24?(e<1/0&&(ct=setTimeout(Pr,Math.ceil(e-ft.now()-Vt)+1)),lt&&(lt=clearInterval(lt))):(lt||(qt=ft.now(),lt=setInterval(Ol,Or)),Be=1,Lr(Pr))}}function Hn(e,t,n){var i=new Bt;return t=t==null?0:+t,i.restart(r=>{i.stop(),e(r+t)},t,n),i}function zr(e){return((e*=2)<=1?e*e*e:(e-=2)*e*e+2)/2}var qn=3,vd=(function e(t){t=+t;function n(i){return Math.pow(i,t)}return n.exponent=e,n})(qn),xd=(function e(t){t=+t;function n(i){return 1-Math.pow(1-i,t)}return n.exponent=e,n})(qn),wd=(function e(t){t=+t;function n(i){return((i*=2)<=1?Math.pow(i,t):2-Math.pow(2-i,t))/2}return n.exponent=e,n})(qn),Fl=Math.PI,bd=Fl/2;function Gt(e){return(Math.pow(2,-10*e)-.0009765625)*1.0009775171065494}var Fr=4/11,Cd=6/11,kd=8/11,Sd=3/4,Md=9/11,Ed=10/11,Ad=15/16,Td=21/22,$d=63/64,Id=1/Fr/Fr;var Bn=1.70158,Rd=(function e(t){t=+t;function n(i){return(i=+i)*i*(t*(i-1)+i)}return n.overshoot=e,n})(Bn),Dd=(function e(t){t=+t;function n(i){return--i*i*((i+1)*t+i)+1}return n.overshoot=e,n})(Bn),Nd=(function e(t){t=+t;function n(i){return((i*=2)<1?i*i*((t+1)*i-t):(i-=2)*i*((t+1)*i+t)+2)/2}return n.overshoot=e,n})(Bn),Ve=2*Math.PI,Vn=1,Un=.3,Pd=(function e(t,n){var i=Math.asin(1/(t=Math.max(1,t)))*(n/=Ve);function r(o){return t*Gt(- --o)*Math.sin((i-o)/n)}return r.amplitude=function(o){return e(o,n*Ve)},r.period=function(o){return e(t,o)},r})(Vn,Un),Od=(function e(t,n){var i=Math.asin(1/(t=Math.max(1,t)))*(n/=Ve);function r(o){return 1-t*Gt(o=+o)*Math.sin((o+i)/n)}return r.amplitude=function(o){return e(o,n*Ve)},r.period=function(o){return e(t,o)},r})(Vn,Un),Ld=(function e(t,n){var i=Math.asin(1/(t=Math.max(1,t)))*(n/=Ve);function r(o){return((o=o*2-1)<0?t*Gt(-o)*Math.sin((i-o)/n):2-t*Gt(o)*Math.sin((i+o)/n))/2}return r.amplitude=function(o){return e(o,n*Ve)},r.period=function(o){return e(t,o)},r})(Vn,Un);var zl=nt("start","end","cancel","interrupt"),Hl=[],Br=0,Hr=1,Gn=2,Yt=3,qr=4,Yn=5,Wt=6;function Xt(e,t,n,i,r,o){var a=e.__transition;if(!a)e.__transition={};else if(n in a)return;ql(e,n,{name:t,index:i,group:r,on:zl,tween:Hl,time:o.time,delay:o.delay,duration:o.duration,ease:o.ease,timer:null,state:Br})}function Wn(e,t){var n=ie(e,t);if(n.state>Br)throw new Error("too late; already scheduled");return n}function se(e,t){var n=ie(e,t);if(n.state>Yt)throw new Error("too late; already running");return n}function ie(e,t){var n=e.__transition;if(!n||!(n=n[t]))throw new Error("transition not found");return n}function ql(e,t,n){var i=e.__transition,r;i[t]=n,n.timer=zn(o,0,n.time);function o(u){n.state=Hr,n.timer.restart(a,n.delay,n.time),n.delay<=u&&a(u-n.delay)}function a(u){var d,h,f,l;if(n.state!==Hr)return c();for(d in i)if(l=i[d],l.name===n.name){if(l.state===Yt)return Hn(a);l.state===qr?(l.state=Wt,l.timer.stop(),l.on.call("interrupt",e,e.__data__,l.index,l.group),delete i[d]):+d<t&&(l.state=Wt,l.timer.stop(),l.on.call("cancel",e,e.__data__,l.index,l.group),delete i[d])}if(Hn(function(){n.state===Yt&&(n.state=qr,n.timer.restart(s,n.delay,n.time),s(u))}),n.state=Gn,n.on.call("start",e,e.__data__,n.index,n.group),n.state===Gn){for(n.state=Yt,r=new Array(f=n.tween.length),d=0,h=-1;d<f;++d)(l=n.tween[d].value.call(e,e.__data__,n.index,n.group))&&(r[++h]=l);r.length=h+1}}function s(u){for(var d=u<n.duration?n.ease.call(null,u/n.duration):(n.timer.restart(c),n.state=Yn,1),h=-1,f=r.length;++h<f;)r[h].call(e,d);n.state===Yn&&(n.on.call("end",e,e.__data__,n.index,n.group),c())}function c(){n.state=Wt,n.timer.stop(),delete i[t];for(var u in i)return;delete e.__transition}}function ht(e,t){var n=e.__transition,i,r,o=!0,a;if(n){t=t==null?null:t+"";for(a in n){if((i=n[a]).name!==t){o=!1;continue}r=i.state>Gn&&i.state<Yn,i.state=Wt,i.timer.stop(),i.on.call(r?"interrupt":"cancel",e,e.__data__,i.index,i.group),delete n[a]}o&&delete e.__transition}}function Bl(e){return this.each(function(){ht(this,e)})}function Vl(e,t){var n,i;return function(){var r=se(this,e),o=r.tween;if(o!==n){i=n=o;for(var a=0,s=i.length;a<s;++a)if(i[a].name===t){i=i.slice(),i.splice(a,1);break}}r.tween=i}}function Ul(e,t,n){var i,r;if(typeof n!="function")throw new Error;return function(){var o=se(this,e),a=o.tween;if(a!==i){r=(i=a).slice();for(var s={name:t,value:n},c=0,u=r.length;c<u;++c)if(r[c].name===t){r[c]=s;break}c===u&&r.push(s)}o.tween=r}}function Gl(e,t){var n=this._id;if(e+="",arguments.length<2){for(var i=ie(this.node(),n).tween,r=0,o=i.length,a;r<o;++r)if((a=i[r]).name===e)return a.value;return null}return this.each((t==null?Vl:Ul)(n,e,t))}function Xn(e,t,n){var i=e._id;return e.each(function(){var r=se(this,i);(r.value||(r.value={}))[t]=n.apply(this,arguments)}),function(r){return ie(r,i).value[t]}}function Vr(e,t){var n;return(typeof t=="number"?de:t instanceof $e?Ln:(n=$e(t))?(t=n,Ln):Mr)(e,t)}function Yl(e){return function(){this.removeAttribute(e)}}function Wl(e){return function(){this.removeAttributeNS(e.space,e.local)}}function Xl(e,t,n){var i,r=n+"",o;return function(){var a=this.getAttribute(e);return a===r?null:a===i?o:o=t(i=a,n)}}function jl(e,t,n){var i,r=n+"",o;return function(){var a=this.getAttributeNS(e.space,e.local);return a===r?null:a===i?o:o=t(i=a,n)}}function Kl(e,t,n){var i,r,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttribute(e):(a=this.getAttribute(e),c=s+"",a===c?null:a===i&&c===r?o:(r=c,o=t(i=a,s)))}}function Zl(e,t,n){var i,r,o;return function(){var a,s=n(this),c;return s==null?void this.removeAttributeNS(e.space,e.local):(a=this.getAttributeNS(e.space,e.local),c=s+"",a===c?null:a===i&&c===r?o:(r=c,o=t(i=a,s)))}}function Jl(e,t){var n=it(e),i=n==="transform"?$r:Vr;return this.attrTween(e,typeof t=="function"?(n.local?Zl:Kl)(n,i,Xn(this,"attr."+e,t)):t==null?(n.local?Wl:Yl)(n):(n.local?jl:Xl)(n,i,t))}function Ql(e,t){return function(n){this.setAttribute(e,t.call(this,n))}}function ec(e,t){return function(n){this.setAttributeNS(e.space,e.local,t.call(this,n))}}function tc(e,t){var n,i;function r(){var o=t.apply(this,arguments);return o!==i&&(n=(i=o)&&ec(e,o)),n}return r._value=t,r}function nc(e,t){var n,i;function r(){var o=t.apply(this,arguments);return o!==i&&(n=(i=o)&&Ql(e,o)),n}return r._value=t,r}function ic(e,t){var n="attr."+e;if(arguments.length<2)return(n=this.tween(n))&&n._value;if(t==null)return this.tween(n,null);if(typeof t!="function")throw new Error;var i=it(e);return this.tween(n,(i.local?tc:nc)(i,t))}function rc(e,t){return function(){Wn(this,e).delay=+t.apply(this,arguments)}}function oc(e,t){return t=+t,function(){Wn(this,e).delay=t}}function ac(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?rc:oc)(t,e)):ie(this.node(),t).delay}function sc(e,t){return function(){se(this,e).duration=+t.apply(this,arguments)}}function lc(e,t){return t=+t,function(){se(this,e).duration=t}}function cc(e){var t=this._id;return arguments.length?this.each((typeof e=="function"?sc:lc)(t,e)):ie(this.node(),t).duration}function uc(e,t){if(typeof t!="function")throw new Error;return function(){se(this,e).ease=t}}function fc(e){var t=this._id;return arguments.length?this.each(uc(t,e)):ie(this.node(),t).ease}function hc(e,t){return function(){var n=t.apply(this,arguments);if(typeof n!="function")throw new Error;se(this,e).ease=n}}function dc(e){if(typeof e!="function")throw new Error;return this.each(hc(this._id,e))}function pc(e){typeof e!="function"&&(e=xn(e));for(var t=this._groups,n=t.length,i=new Array(n),r=0;r<n;++r)for(var o=t[r],a=o.length,s=i[r]=[],c,u=0;u<a;++u)(c=o[u])&&e.call(c,c.__data__,u,o)&&s.push(c);return new ge(i,this._parents,this._name,this._id)}function gc(e){if(e._id!==this._id)throw new Error;for(var t=this._groups,n=e._groups,i=t.length,r=n.length,o=Math.min(i,r),a=new Array(i),s=0;s<o;++s)for(var c=t[s],u=n[s],d=c.length,h=a[s]=new Array(d),f,l=0;l<d;++l)(f=c[l]||u[l])&&(h[l]=f);for(;s<i;++s)a[s]=t[s];return new ge(a,this._parents,this._name,this._id)}function mc(e){return(e+"").trim().split(/^|\s+/).every(function(t){var n=t.indexOf(".");return n>=0&&(t=t.slice(0,n)),!t||t==="start"})}function _c(e,t,n){var i,r,o=mc(t)?Wn:se;return function(){var a=o(this,e),s=a.on;s!==i&&(r=(i=s).copy()).on(t,n),a.on=r}}function yc(e,t){var n=this._id;return arguments.length<2?ie(this.node(),n).on.on(e):this.each(_c(n,e,t))}function vc(e){return function(){var t=this.parentNode;for(var n in this.__transition)if(+n!==e)return;t&&t.removeChild(this)}}function xc(){return this.on("end.remove",vc(this._id))}function wc(e){var t=this._name,n=this._id;typeof e!="function"&&(e=$t(e));for(var i=this._groups,r=i.length,o=new Array(r),a=0;a<r;++a)for(var s=i[a],c=s.length,u=o[a]=new Array(c),d,h,f=0;f<c;++f)(d=s[f])&&(h=e.call(d,d.__data__,f,s))&&("__data__"in d&&(h.__data__=d.__data__),u[f]=h,Xt(u[f],t,n,f,u,ie(d,n)));return new ge(o,this._parents,t,n)}function bc(e){var t=this._name,n=this._id;typeof e!="function"&&(e=vn(e));for(var i=this._groups,r=i.length,o=[],a=[],s=0;s<r;++s)for(var c=i[s],u=c.length,d,h=0;h<u;++h)if(d=c[h]){for(var f=e.call(d,d.__data__,h,c),l,p=ie(d,n),g=0,m=f.length;g<m;++g)(l=f[g])&&Xt(l,t,n,g,f,p);o.push(f),a.push(d)}return new ge(o,a,t,n)}var Cc=Se.prototype.constructor;function kc(){return new Cc(this._groups,this._parents)}function Sc(e,t){var n,i,r;return function(){var o=ke(this,e),a=(this.style.removeProperty(e),ke(this,e));return o===a?null:o===n&&a===i?r:r=t(n=o,i=a)}}function Ur(e){return function(){this.style.removeProperty(e)}}function Mc(e,t,n){var i,r=n+"",o;return function(){var a=ke(this,e);return a===r?null:a===i?o:o=t(i=a,n)}}function Ec(e,t,n){var i,r,o;return function(){var a=ke(this,e),s=n(this),c=s+"";return s==null&&(c=s=(this.style.removeProperty(e),ke(this,e))),a===c?null:a===i&&c===r?o:(r=c,o=t(i=a,s))}}function Ac(e,t){var n,i,r,o="style."+t,a="end."+o,s;return function(){var c=se(this,e),u=c.on,d=c.value[o]==null?s||(s=Ur(t)):void 0;(u!==n||r!==d)&&(i=(n=u).copy()).on(a,r=d),c.on=i}}function Tc(e,t,n){var i=(e+="")=="transform"?Tr:Vr;return t==null?this.styleTween(e,Sc(e,i)).on("end.style."+e,Ur(e)):typeof t=="function"?this.styleTween(e,Ec(e,i,Xn(this,"style."+e,t))).each(Ac(this._id,e)):this.styleTween(e,Mc(e,i,t),n).on("end.style."+e,null)}function $c(e,t,n){return function(i){this.style.setProperty(e,t.call(this,i),n)}}function Ic(e,t,n){var i,r;function o(){var a=t.apply(this,arguments);return a!==r&&(i=(r=a)&&$c(e,a,n)),i}return o._value=t,o}function Rc(e,t,n){var i="style."+(e+="");if(arguments.length<2)return(i=this.tween(i))&&i._value;if(t==null)return this.tween(i,null);if(typeof t!="function")throw new Error;return this.tween(i,Ic(e,t,n??""))}function Dc(e){return function(){this.textContent=e}}function Nc(e){return function(){var t=e(this);this.textContent=t??""}}function Pc(e){return this.tween("text",typeof e=="function"?Nc(Xn(this,"text",e)):Dc(e==null?"":e+""))}function Oc(e){return function(t){this.textContent=e.call(this,t)}}function Lc(e){var t,n;function i(){var r=e.apply(this,arguments);return r!==n&&(t=(n=r)&&Oc(r)),t}return i._value=e,i}function Fc(e){var t="text";if(arguments.length<1)return(t=this.tween(t))&&t._value;if(e==null)return this.tween(t,null);if(typeof e!="function")throw new Error;return this.tween(t,Lc(e))}function zc(){for(var e=this._name,t=this._id,n=Gr(),i=this._groups,r=i.length,o=0;o<r;++o)for(var a=i[o],s=a.length,c,u=0;u<s;++u)if(c=a[u]){var d=ie(c,t);Xt(c,e,n,u,a,{time:d.time+d.delay+d.duration,delay:0,duration:d.duration,ease:d.ease})}return new ge(i,this._parents,e,n)}function Hc(){var e,t,n=this,i=n._id,r=n.size();return new Promise(function(o,a){var s={value:a},c={value:function(){--r===0&&o()}};n.each(function(){var u=se(this,i),d=u.on;d!==e&&(t=(e=d).copy(),t._.cancel.push(s),t._.interrupt.push(s),t._.end.push(c)),u.on=t}),r===0&&o()})}var qc=0;function ge(e,t,n,i){this._groups=e,this._parents=t,this._name=n,this._id=i}function Bc(e){return Se().transition(e)}function Gr(){return++qc}var pe=Se.prototype;ge.prototype=Bc.prototype={constructor:ge,select:wc,selectAll:bc,selectChild:pe.selectChild,selectChildren:pe.selectChildren,filter:pc,merge:gc,selection:kc,transition:zc,call:pe.call,nodes:pe.nodes,node:pe.node,size:pe.size,empty:pe.empty,each:pe.each,on:yc,attr:Jl,attrTween:ic,style:Tc,styleTween:Rc,text:Pc,textTween:Fc,remove:xc,tween:Gl,delay:ac,duration:cc,ease:fc,easeVarying:dc,end:Hc,[Symbol.iterator]:pe[Symbol.iterator]};var Vc={time:null,delay:0,duration:250,ease:zr};function Uc(e,t){for(var n;!(n=e.__transition)||!(n=n[t]);)if(!(e=e.parentNode))throw new Error(`transition ${t} not found`);return n}function Gc(e){var t,n;e instanceof ge?(t=e._id,e=e._name):(t=Gr(),(n=Vc).time=Ut(),e=e==null?null:e+"");for(var i=this._groups,r=i.length,o=0;o<r;++o)for(var a=i[o],s=a.length,c,u=0;u<s;++u)(c=a[u])&&Xt(c,e,t,u,a,n||Uc(c,t));return new ge(i,this._parents,e,t)}Se.prototype.interrupt=Bl;Se.prototype.transition=Gc;var dt=Math.PI,jn=2*dt,Re=1e-6,Yc=jn-Re;function Yr(e){this._+=e[0];for(let t=1,n=e.length;t<n;++t)this._+=arguments[t]+e[t]}function Wc(e){let t=Math.floor(e);if(!(t>=0))throw new Error(`invalid digits: ${e}`);if(t>15)return Yr;let n=10**t;return function(i){this._+=i[0];for(let r=1,o=i.length;r<o;++r)this._+=Math.round(arguments[r]*n)/n+i[r]}}function Wr(e,t,n,i){return e===n&&t===i}function Xc(e){let t=Math.floor(e);if(!(t<=15))return Wr;let n=10**t,i=function(r){return Math.round(r*n)};return function(r,o,a,s){return i(r)===i(a)&&i(o)===i(s)}}var Ue=class{constructor(t){this._x0=this._y0=this._x1=this._y1=null,this._="",this._append=t==null?Yr:Wc(t),this._equal=t==null?Wr:Xc(t)}moveTo(t,n){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}`}closePath(){this._x1!==null&&(this._x1=this._x0,this._y1=this._y0,this._append`Z`)}lineTo(t,n){this._append`L${this._x1=+t},${this._y1=+n}`}quadraticCurveTo(t,n,i,r){this._append`Q${+t},${+n},${this._x1=+i},${this._y1=+r}`}bezierCurveTo(t,n,i,r,o,a){this._append`C${+t},${+n},${+i},${+r},${this._x1=+o},${this._y1=+a}`}arcTo(t,n,i,r,o){if(t=+t,n=+n,i=+i,r=+r,o=+o,o<0)throw new Error(`negative radius: ${o}`);let a=this._x1,s=this._y1,c=i-t,u=r-n,d=a-t,h=s-n,f=d*d+h*h;if(this._x1===null)this._append`M${this._x1=t},${this._y1=n}`;else if(f>Re)if(!(Math.abs(h*c-u*d)>Re)||!o)this._append`L${this._x1=t},${this._y1=n}`;else{let l=i-a,p=r-s,g=c*c+u*u,m=l*l+p*p,_=Math.sqrt(g),v=Math.sqrt(f),y=o*Math.tan((dt-Math.acos((g+f-m)/(2*_*v)))/2),w=y/v,R=y/_;Math.abs(w-1)>Re&&this._append`L${t+w*d},${n+w*h}`,this._append`A${o},${o},0,0,${+(h*l>d*p)},${this._x1=t+R*c},${this._y1=n+R*u}`}}arc(t,n,i,r,o,a){if(t=+t,n=+n,i=+i,a=!!a,i<0)throw new Error(`negative radius: ${i}`);let s=i*Math.cos(r),c=i*Math.sin(r),u=t+s,d=n+c,h=1^a,f=a?r-o:o-r;if(this._x1===null?this._append`M${u},${d}`:(Math.abs(this._x1-u)>Re||Math.abs(this._y1-d)>Re)&&this._append`L${u},${d}`,!!i){if(f<0&&(f=f%jn+jn),f>Yc)this._append`A${i},${i},0,1,${h},${t-s},${n-c}A${i},${i},0,1,${h},${this._x1=u},${this._y1=d}`;else if(f>Re){let l=t+i*Math.cos(o),p=n+i*Math.sin(o);if(f>=dt&&this._equal(u,d,l,p)){f/=2;let g=r+f;this._append`A${i},${i},0,${+(f>=dt)},${h},${t+i*Math.cos(g)},${n+i*Math.sin(g)}`}this._append`A${i},${i},0,${+(f>=dt)},${h},${this._x1=l},${this._y1=p}`}}}rect(t,n,i,r){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+n}h${i=+i}v${+r}h${-i}Z`}toString(){return this._}};function jc(){return new Ue}jc.prototype=Ue.prototype;function Kc(e){var t=0,n=e.children,i=n&&n.length;if(!i)t=1;else for(;--i>=0;)t+=n[i].value;e.value=t}function Zc(){return this.eachAfter(Kc)}function Jc(e,t){let n=-1;for(let i of this)e.call(t,i,++n,this);return this}function Qc(e,t){for(var n=this,i=[n],r,o,a=-1;n=i.pop();)if(e.call(t,n,++a,this),r=n.children)for(o=r.length-1;o>=0;--o)i.push(r[o]);return this}function eu(e,t){for(var n=this,i=[n],r=[],o,a,s,c=-1;n=i.pop();)if(r.push(n),o=n.children)for(a=0,s=o.length;a<s;++a)i.push(o[a]);for(;n=r.pop();)e.call(t,n,++c,this);return this}function tu(e,t){let n=-1;for(let i of this)if(e.call(t,i,++n,this))return i}function nu(e){return this.eachAfter(function(t){for(var n=+e(t.data)||0,i=t.children,r=i&&i.length;--r>=0;)n+=i[r].value;t.value=n})}function iu(e){return this.eachBefore(function(t){t.children&&t.children.sort(e)})}function ru(e){for(var t=this,n=ou(t,e),i=[t];t!==n;)t=t.parent,i.push(t);for(var r=i.length;e!==n;)i.splice(r,0,e),e=e.parent;return i}function ou(e,t){if(e===t)return e;var n=e.ancestors(),i=t.ancestors(),r=null;for(e=n.pop(),t=i.pop();e===t;)r=e,e=n.pop(),t=i.pop();return r}function au(){for(var e=this,t=[e];e=e.parent;)t.push(e);return t}function su(){return Array.from(this)}function lu(){var e=[];return this.eachBefore(function(t){t.children||e.push(t)}),e}function cu(){var e=this,t=[];return e.each(function(n){n!==e&&t.push({source:n.parent,target:n})}),t}function*uu(){var e=this,t,n=[e],i,r,o;do for(t=n.reverse(),n=[];e=t.pop();)if(yield e,i=e.children)for(r=0,o=i.length;r<o;++r)n.push(i[r]);while(n.length)}function De(e,t){e instanceof Map?(e=[void 0,e],t===void 0&&(t=du)):t===void 0&&(t=hu);for(var n=new pt(e),i,r=[n],o,a,s,c;i=r.pop();)if((a=t(i.data))&&(c=(a=Array.from(a)).length))for(i.children=a,s=c-1;s>=0;--s)r.push(o=a[s]=new pt(a[s])),o.parent=i,o.depth=i.depth+1;return n.eachBefore(gu)}function fu(){return De(this).eachBefore(pu)}function hu(e){return e.children}function du(e){return Array.isArray(e)?e[1]:null}function pu(e){e.data.value!==void 0&&(e.value=e.data.value),e.data=e.data.data}function gu(e){var t=0;do e.height=t;while((e=e.parent)&&e.height<++t)}function pt(e){this.data=e,this.depth=this.height=0,this.parent=null}pt.prototype=De.prototype={constructor:pt,count:Zc,each:Jc,eachAfter:eu,eachBefore:Qc,find:tu,sum:nu,sort:iu,path:ru,ancestors:au,descendants:su,leaves:lu,links:cu,copy:fu,[Symbol.iterator]:uu};function Xr(e,t,n,i,r){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(i-t)/e.value;++s<c;)a=o[s],a.y0=n,a.y1=r,a.x0=t,a.x1=t+=a.value*u}function mu(e,t){return e.parent===t.parent?1:2}function Kn(e){var t=e.children;return t?t[0]:e.t}function Zn(e){var t=e.children;return t?t[t.length-1]:e.t}function _u(e,t,n){var i=n/(t.i-e.i);t.c-=i,t.s+=n,e.c+=i,t.z+=n,t.m+=n}function yu(e){for(var t=0,n=0,i=e.children,r=i.length,o;--r>=0;)o=i[r],o.z+=t,o.m+=t,t+=o.s+(n+=o.c)}function vu(e,t,n){return e.a.parent===t.parent?e.a:n}function jt(e,t){this._=e,this.parent=null,this.children=null,this.A=null,this.a=this,this.z=0,this.m=0,this.c=0,this.s=0,this.t=null,this.i=t}jt.prototype=Object.create(pt.prototype);function xu(e){for(var t=new jt(e,0),n,i=[t],r,o,a,s;n=i.pop();)if(o=n._.children)for(n.children=new Array(s=o.length),a=s-1;a>=0;--a)i.push(r=n.children[a]=new jt(o[a],a)),r.parent=n;return(t.parent=new jt(null,0)).children=[t],t}function jr(){var e=mu,t=1,n=1,i=null;function r(u){var d=xu(u);if(d.eachAfter(o),d.parent.m=-d.z,d.eachBefore(a),i)u.eachBefore(c);else{var h=u,f=u,l=u;u.eachBefore(function(v){v.x<h.x&&(h=v),v.x>f.x&&(f=v),v.depth>l.depth&&(l=v)});var p=h===f?1:e(h,f)/2,g=p-h.x,m=t/(f.x+p+g),_=n/(l.depth||1);u.eachBefore(function(v){v.x=(v.x+g)*m,v.y=v.depth*_})}return u}function o(u){var d=u.children,h=u.parent.children,f=u.i?h[u.i-1]:null;if(d){yu(u);var l=(d[0].z+d[d.length-1].z)/2;f?(u.z=f.z+e(u._,f._),u.m=u.z-l):u.z=l}else f&&(u.z=f.z+e(u._,f._));u.parent.A=s(u,f,u.parent.A||h[0])}function a(u){u._.x=u.z+u.parent.m,u.m+=u.parent.m}function s(u,d,h){if(d){for(var f=u,l=u,p=d,g=f.parent.children[0],m=f.m,_=l.m,v=p.m,y=g.m,w;p=Zn(p),f=Kn(f),p&&f;)g=Kn(g),l=Zn(l),l.a=u,w=p.z+v-f.z-m+e(p._,f._),w>0&&(_u(vu(p,u,h),u,w),m+=w,_+=w),v+=p.m,m+=f.m,y+=g.m,_+=l.m;p&&!Zn(l)&&(l.t=p,l.m+=v-_),f&&!Kn(g)&&(g.t=f,g.m+=m-y,h=u)}return h}function c(u){u.x*=t,u.y=u.depth*n}return r.separation=function(u){return arguments.length?(e=u,r):e},r.size=function(u){return arguments.length?(i=!1,t=+u[0],n=+u[1],r):i?null:[t,n]},r.nodeSize=function(u){return arguments.length?(i=!0,t=+u[0],n=+u[1],r):i?[t,n]:null},r}function Kr(e,t,n,i,r){for(var o=e.children,a,s=-1,c=o.length,u=e.value&&(r-n)/e.value;++s<c;)a=o[s],a.x0=t,a.x1=i,a.y0=n,a.y1=n+=a.value*u}var Zr=(1+Math.sqrt(5))/2;function Jr(e,t,n,i,r,o){for(var a=[],s=t.children,c,u,d=0,h=0,f=s.length,l,p,g=t.value,m,_,v,y,w,R,N;d<f;){l=r-n,p=o-i;do m=s[h++].value;while(!m&&h<f);for(_=v=m,R=Math.max(p/l,l/p)/(g*e),N=m*m*R,w=Math.max(v/N,N/_);h<f;++h){if(m+=u=s[h].value,u<_&&(_=u),u>v&&(v=u),N=m*m*R,y=Math.max(v/N,N/_),y>w){m-=u;break}w=y}a.push(c={value:m,dice:l<p,children:s.slice(d,h)}),c.dice?Xr(c,n,i,r,g?i+=p*m/g:o):Kr(c,n,i,g?n+=l*m/g:r,o),g-=m,d=h}return a}var Wd=(function e(t){function n(i,r,o,a,s){Jr(t,i,r,o,a,s)}return n.ratio=function(i){return e((i=+i)>1?i:1)},n})(Zr);var Xd=(function e(t){function n(i,r,o,a,s){if((c=i._squarify)&&c.ratio===t)for(var c,u,d,h,f=-1,l,p=c.length,g=i.value;++f<p;){for(u=c[f],d=u.children,h=u.value=0,l=d.length;h<l;++h)u.value+=d[h].value;u.dice?Xr(u,r,o,a,g?o+=(s-o)*u.value/g:s):Kr(u,r,o,g?r+=(a-r)*u.value/g:a,s),g-=u.value}else i._squarify=c=Jr(t,i,r,o,a,s),c.ratio=t}return n.ratio=function(i){return e((i=+i)>1?i:1)},n})(Zr);function Ge(e){return function(){return e}}var wu=Math.cos;var Qn=Math.sin,Ye=Math.sqrt,Qr=1e-12,Kt=Math.PI,Zd=Kt/2,ro=2*Kt;function bu(e){let t=3;return e.digits=function(n){if(!arguments.length)return t;if(n==null)t=null;else{let i=Math.floor(n);if(!(i>=0))throw new RangeError(`invalid digits: ${n}`);t=i}return e},()=>new Ue(t)}var Jd=Array.prototype.slice;function Cu(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function oo(e){this._context=e}oo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:this._context.lineTo(e,t);break}}};function ao(e){return new oo(e)}function ku(e){return e[0]}function Su(e){return e[1]}function ti(e,t){var n=Ge(!0),i=null,r=ao,o=null,a=bu(s);e=typeof e=="function"?e:e===void 0?ku:Ge(e),t=typeof t=="function"?t:t===void 0?Su:Ge(t);function s(c){var u,d=(c=Cu(c)).length,h,f=!1,l;for(i==null&&(o=r(l=a())),u=0;u<=d;++u)!(u<d&&n(h=c[u],u,c))===f&&((f=!f)?o.lineStart():o.lineEnd()),f&&o.point(+e(h,u,c),+t(h,u,c));if(l)return o=null,l+""||null}return s.x=function(c){return arguments.length?(e=typeof c=="function"?c:Ge(+c),s):e},s.y=function(c){return arguments.length?(t=typeof c=="function"?c:Ge(+c),s):t},s.defined=function(c){return arguments.length?(n=typeof c=="function"?c:Ge(!!c),s):n},s.curve=function(c){return arguments.length?(r=c,i!=null&&(o=r(i)),s):r},s.context=function(c){return arguments.length?(c==null?i=o=null:o=r(i=c),s):i},s}var Qd=Mu(ao);function so(e){this._curve=e}so.prototype={areaStart:function(){this._curve.areaStart()},areaEnd:function(){this._curve.areaEnd()},lineStart:function(){this._curve.lineStart()},lineEnd:function(){this._curve.lineEnd()},point:function(e,t){this._curve.point(t*Math.sin(e),t*-Math.cos(e))}};function Mu(e){function t(n){return new so(e(n))}return t._curve=e,t}var ep=Ye(3);var Eu=Ye(1/3),tp=Eu*2;var lo=Qn(Kt/10)/Qn(7*Kt/10),np=Qn(ro/10)*lo,ip=-wu(ro/10)*lo;var rp=Ye(3);var op=Ye(3);var ap=Ye(3)/2,Au=1/Ye(12),sp=(Au/2+1)*3;function xe(){}function Zt(e,t,n){e._context.bezierCurveTo((2*e._x0+e._x1)/3,(2*e._y0+e._y1)/3,(e._x0+2*e._x1)/3,(e._y0+2*e._y1)/3,(e._x0+4*e._x1+t)/6,(e._y0+4*e._y1+n)/6)}function Qt(e){this._context=e}Qt.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){switch(this._point){case 3:Zt(this,this._x1,this._y1);case 2:this._context.lineTo(this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,this._context.lineTo((5*this._x0+this._x1)/6,(5*this._y0+this._y1)/6);default:Zt(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function co(e){return new Qt(e)}function Tu(e){this._context=e}Tu.prototype={areaStart:xe,areaEnd:xe,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._y0=this._y1=this._y2=this._y3=this._y4=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x2,this._y2),this._context.closePath();break}case 2:{this._context.moveTo((this._x2+2*this._x3)/3,(this._y2+2*this._y3)/3),this._context.lineTo((this._x3+2*this._x2)/3,(this._y3+2*this._y2)/3),this._context.closePath();break}case 3:{this.point(this._x2,this._y2),this.point(this._x3,this._y3),this.point(this._x4,this._y4);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x2=e,this._y2=t;break;case 1:this._point=2,this._x3=e,this._y3=t;break;case 2:this._point=3,this._x4=e,this._y4=t,this._context.moveTo((this._x0+4*this._x1+e)/6,(this._y0+4*this._y1+t)/6);break;default:Zt(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function $u(e){this._context=e}$u.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3;var n=(this._x0+4*this._x1+e)/6,i=(this._y0+4*this._y1+t)/6;this._line?this._context.lineTo(n,i):this._context.moveTo(n,i);break;case 3:this._point=4;default:Zt(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function uo(e,t){this._basis=new Qt(e),this._beta=t}uo.prototype={lineStart:function(){this._x=[],this._y=[],this._basis.lineStart()},lineEnd:function(){var e=this._x,t=this._y,n=e.length-1;if(n>0)for(var i=e[0],r=t[0],o=e[n]-i,a=t[n]-r,s=-1,c;++s<=n;)c=s/n,this._basis.point(this._beta*e[s]+(1-this._beta)*(i+c*o),this._beta*t[s]+(1-this._beta)*(r+c*a));this._x=this._y=null,this._basis.lineEnd()},point:function(e,t){this._x.push(+e),this._y.push(+t)}};var lp=(function e(t){function n(i){return t===1?new Qt(i):new uo(i,t)}return n.beta=function(i){return e(+i)},n})(.85);function Jt(e,t,n){e._context.bezierCurveTo(e._x1+e._k*(e._x2-e._x0),e._y1+e._k*(e._y2-e._y0),e._x2+e._k*(e._x1-t),e._y2+e._k*(e._y1-n),e._x2,e._y2)}function ni(e,t){this._context=e,this._k=(1-t)/6}ni.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:Jt(this,this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2,this._x1=e,this._y1=t;break;case 2:this._point=3;default:Jt(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var cp=(function e(t){function n(i){return new ni(i,t)}return n.tension=function(i){return e(+i)},n})(0);function ii(e,t){this._context=e,this._k=(1-t)/6}ii.prototype={areaStart:xe,areaEnd:xe,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:Jt(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var up=(function e(t){function n(i){return new ii(i,t)}return n.tension=function(i){return e(+i)},n})(0);function ri(e,t){this._context=e,this._k=(1-t)/6}ri.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:Jt(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var fp=(function e(t){function n(i){return new ri(i,t)}return n.tension=function(i){return e(+i)},n})(0);function oi(e,t,n){var i=e._x1,r=e._y1,o=e._x2,a=e._y2;if(e._l01_a>Qr){var s=2*e._l01_2a+3*e._l01_a*e._l12_a+e._l12_2a,c=3*e._l01_a*(e._l01_a+e._l12_a);i=(i*s-e._x0*e._l12_2a+e._x2*e._l01_2a)/c,r=(r*s-e._y0*e._l12_2a+e._y2*e._l01_2a)/c}if(e._l23_a>Qr){var u=2*e._l23_2a+3*e._l23_a*e._l12_a+e._l12_2a,d=3*e._l23_a*(e._l23_a+e._l12_a);o=(o*u+e._x1*e._l23_2a-t*e._l12_2a)/d,a=(a*u+e._y1*e._l23_2a-n*e._l12_2a)/d}e._context.bezierCurveTo(i,r,o,a,e._x2,e._y2)}function fo(e,t){this._context=e,this._alpha=t}fo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:this.point(this._x2,this._y2);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,i=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+i*i,this._alpha))}switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3;default:oi(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var hp=(function e(t){function n(i){return t?new fo(i,t):new ni(i,0)}return n.alpha=function(i){return e(+i)},n})(.5);function ho(e,t){this._context=e,this._alpha=t}ho.prototype={areaStart:xe,areaEnd:xe,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,i=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+i*i,this._alpha))}switch(this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:oi(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var dp=(function e(t){function n(i){return t?new ho(i,t):new ii(i,0)}return n.alpha=function(i){return e(+i)},n})(.5);function po(e,t){this._context=e,this._alpha=t}po.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var n=this._x2-e,i=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(n*n+i*i,this._alpha))}switch(this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:oi(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var pp=(function e(t){function n(i){return t?new po(i,t):new ri(i,0)}return n.alpha=function(i){return e(+i)},n})(.5);function Iu(e){this._context=e}Iu.prototype={areaStart:xe,areaEnd:xe,lineStart:function(){this._point=0},lineEnd:function(){this._point&&this._context.closePath()},point:function(e,t){e=+e,t=+t,this._point?this._context.lineTo(e,t):(this._point=1,this._context.moveTo(e,t))}};function eo(e){return e<0?-1:1}function to(e,t,n){var i=e._x1-e._x0,r=t-e._x1,o=(e._y1-e._y0)/(i||r<0&&-0),a=(n-e._y1)/(r||i<0&&-0),s=(o*r+a*i)/(i+r);return(eo(o)+eo(a))*Math.min(Math.abs(o),Math.abs(a),.5*Math.abs(s))||0}function no(e,t){var n=e._x1-e._x0;return n?(3*(e._y1-e._y0)/n-t)/2:t}function Jn(e,t,n){var i=e._x0,r=e._y0,o=e._x1,a=e._y1,s=(o-i)/3;e._context.bezierCurveTo(i+s,r+s*t,o-s,a-s*n,o,a)}function ei(e){this._context=e}ei.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=this._t0=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x1,this._y1);break;case 3:Jn(this,this._t0,no(this,this._t0));break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){var n=NaN;if(e=+e,t=+t,!(e===this._x1&&t===this._y1)){switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,Jn(this,no(this,n=to(this,e,t)),n);break;default:Jn(this,this._t0,n=to(this,e,t));break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t,this._t0=n}}};function go(e){this._context=new mo(e)}(go.prototype=Object.create(ei.prototype)).point=function(e,t){ei.prototype.point.call(this,t,e)};function mo(e){this._context=e}mo.prototype={moveTo:function(e,t){this._context.moveTo(t,e)},closePath:function(){this._context.closePath()},lineTo:function(e,t){this._context.lineTo(t,e)},bezierCurveTo:function(e,t,n,i,r,o){this._context.bezierCurveTo(t,e,i,n,o,r)}};function _o(e){return new go(e)}function Ru(e){this._context=e}Ru.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=[],this._y=[]},lineEnd:function(){var e=this._x,t=this._y,n=e.length;if(n)if(this._line?this._context.lineTo(e[0],t[0]):this._context.moveTo(e[0],t[0]),n===2)this._context.lineTo(e[1],t[1]);else for(var i=io(e),r=io(t),o=0,a=1;a<n;++o,++a)this._context.bezierCurveTo(i[0][o],r[0][o],i[1][o],r[1][o],e[a],t[a]);(this._line||this._line!==0&&n===1)&&this._context.closePath(),this._line=1-this._line,this._x=this._y=null},point:function(e,t){this._x.push(+e),this._y.push(+t)}};function io(e){var t,n=e.length-1,i,r=new Array(n),o=new Array(n),a=new Array(n);for(r[0]=0,o[0]=2,a[0]=e[0]+2*e[1],t=1;t<n-1;++t)r[t]=1,o[t]=4,a[t]=4*e[t]+2*e[t+1];for(r[n-1]=2,o[n-1]=7,a[n-1]=8*e[n-1]+e[n],t=1;t<n;++t)i=r[t]/o[t-1],o[t]-=i,a[t]-=i*a[t-1];for(r[n-1]=a[n-1]/o[n-1],t=n-2;t>=0;--t)r[t]=(a[t]-r[t+1])/o[t];for(o[n-1]=(e[n]+r[n-1])/2,t=0;t<n-1;++t)o[t]=2*e[t+1]-r[t+1];return[r,o]}function Du(e,t){this._context=e,this._t=t}Du.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=this._y=NaN,this._point=0},lineEnd:function(){0<this._t&&this._t<1&&this._point===2&&this._context.lineTo(this._x,this._y),(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line>=0&&(this._t=1-this._t,this._line=1-this._line)},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:{if(this._t<=0)this._context.lineTo(this._x,t),this._context.lineTo(e,t);else{var n=this._x*(1-this._t)+e*this._t;this._context.lineTo(n,this._y),this._context.lineTo(n,t)}break}}this._x=e,this._y=t}};var en=e=>()=>e;function Nu(e,{sourceEvent:t,target:n,transform:i,dispatch:r}){Object.defineProperties(this,{type:{value:e,enumerable:!0,configurable:!0},sourceEvent:{value:t,enumerable:!0,configurable:!0},target:{value:n,enumerable:!0,configurable:!0},transform:{value:i,enumerable:!0,configurable:!0},_:{value:r}})}function me(e,t,n){this.k=e,this.x=t,this.y=n}me.prototype={constructor:me,scale:function(e){return e===1?this:new me(this.k*e,this.x,this.y)},translate:function(e,t){return e===0&t===0?this:new me(this.k,this.x+this.k*e,this.y+this.k*t)},apply:function(e){return[e[0]*this.k+this.x,e[1]*this.k+this.y]},applyX:function(e){return e*this.k+this.x},applyY:function(e){return e*this.k+this.y},invert:function(e){return[(e[0]-this.x)/this.k,(e[1]-this.y)/this.k]},invertX:function(e){return(e-this.x)/this.k},invertY:function(e){return(e-this.y)/this.k},rescaleX:function(e){return e.copy().domain(e.range().map(this.invertX,this).map(e.invert,e))},rescaleY:function(e){return e.copy().domain(e.range().map(this.invertY,this).map(e.invert,e))},toString:function(){return"translate("+this.x+","+this.y+") scale("+this.k+")"}};var mt=new me(1,0,0);vo.prototype=me.prototype;function vo(e){for(;!e.__zoom;)if(!(e=e.parentNode))return mt;return e.__zoom}function ai(e){e.stopImmediatePropagation()}function gt(e){e.preventDefault(),e.stopImmediatePropagation()}function Pu(e){return(!e.ctrlKey||e.type==="wheel")&&!e.button}function Ou(){var e=this;return e instanceof SVGElement?(e=e.ownerSVGElement||e,e.hasAttribute("viewBox")?(e=e.viewBox.baseVal,[[e.x,e.y],[e.x+e.width,e.y+e.height]]):[[0,0],[e.width.baseVal.value,e.height.baseVal.value]]):[[0,0],[e.clientWidth,e.clientHeight]]}function yo(){return this.__zoom||mt}function Lu(e){return-e.deltaY*(e.deltaMode===1?.05:e.deltaMode?1:.002)*(e.ctrlKey?10:1)}function Fu(){return navigator.maxTouchPoints||"ontouchstart"in this}function zu(e,t,n){var i=e.invertX(t[0][0])-n[0][0],r=e.invertX(t[1][0])-n[1][0],o=e.invertY(t[0][1])-n[0][1],a=e.invertY(t[1][1])-n[1][1];return e.translate(r>i?(i+r)/2:Math.min(0,i)||Math.max(0,r),a>o?(o+a)/2:Math.min(0,o)||Math.max(0,a))}function xo(){var e=Pu,t=Ou,n=zu,i=Lu,r=Fu,o=[0,1/0],a=[[-1/0,-1/0],[1/0,1/0]],s=250,c=Ir,u=nt("start","zoom","end"),d,h,f,l=500,p=150,g=0,m=10;function _(x){x.property("__zoom",yo).on("wheel.zoom",P,{passive:!1}).on("mousedown.zoom",q).on("dblclick.zoom",L).filter(r).on("touchstart.zoom",D).on("touchmove.zoom",z).on("touchend.zoom touchcancel.zoom",U).style("-webkit-tap-highlight-color","rgba(0,0,0,0)")}_.transform=function(x,A,C,b){var k=x.selection?x.selection():x;k.property("__zoom",yo),x!==k?R(x,A,C,b):k.interrupt().each(function(){N(this,arguments).event(b).start().zoom(null,typeof A=="function"?A.apply(this,arguments):A).end()})},_.scaleBy=function(x,A,C,b){_.scaleTo(x,function(){var k=this.__zoom.k,M=typeof A=="function"?A.apply(this,arguments):A;return k*M},C,b)},_.scaleTo=function(x,A,C,b){_.transform(x,function(){var k=t.apply(this,arguments),M=this.__zoom,E=C==null?w(k):typeof C=="function"?C.apply(this,arguments):C,$=M.invert(E),T=typeof A=="function"?A.apply(this,arguments):A;return n(y(v(M,T),E,$),k,a)},C,b)},_.translateBy=function(x,A,C,b){_.transform(x,function(){return n(this.__zoom.translate(typeof A=="function"?A.apply(this,arguments):A,typeof C=="function"?C.apply(this,arguments):C),t.apply(this,arguments),a)},null,b)},_.translateTo=function(x,A,C,b,k){_.transform(x,function(){var M=t.apply(this,arguments),E=this.__zoom,$=b==null?w(M):typeof b=="function"?b.apply(this,arguments):b;return n(mt.translate($[0],$[1]).scale(E.k).translate(typeof A=="function"?-A.apply(this,arguments):-A,typeof C=="function"?-C.apply(this,arguments):-C),M,a)},b,k)};function v(x,A){return A=Math.max(o[0],Math.min(o[1],A)),A===x.k?x:new me(A,x.x,x.y)}function y(x,A,C){var b=A[0]-C[0]*x.k,k=A[1]-C[1]*x.k;return b===x.x&&k===x.y?x:new me(x.k,b,k)}function w(x){return[(+x[0][0]+ +x[1][0])/2,(+x[0][1]+ +x[1][1])/2]}function R(x,A,C,b){x.on("start.zoom",function(){N(this,arguments).event(b).start()}).on("interrupt.zoom end.zoom",function(){N(this,arguments).event(b).end()}).tween("zoom",function(){var k=this,M=arguments,E=N(k,M).event(b),$=t.apply(k,M),T=C==null?w($):typeof C=="function"?C.apply(k,M):C,O=Math.max($[1][0]-$[0][0],$[1][1]-$[0][1]),F=k.__zoom,H=typeof A=="function"?A.apply(k,M):A,Y=c(F.invert(T).concat(O/F.k),H.invert(T).concat(O/H.k));return function(X){if(X===1)X=H;else{var te=Y(X),et=O/te[2];X=new me(et,T[0]-te[0]*et,T[1]-te[1]*et)}E.zoom(null,X)}})}function N(x,A,C){return!C&&x.__zooming||new I(x,A)}function I(x,A){this.that=x,this.args=A,this.active=0,this.sourceEvent=null,this.extent=t.apply(x,A),this.taps=0}I.prototype={event:function(x){return x&&(this.sourceEvent=x),this},start:function(){return++this.active===1&&(this.that.__zooming=this,this.emit("start")),this},zoom:function(x,A){return this.mouse&&x!=="mouse"&&(this.mouse[1]=A.invert(this.mouse[0])),this.touch0&&x!=="touch"&&(this.touch0[1]=A.invert(this.touch0[0])),this.touch1&&x!=="touch"&&(this.touch1[1]=A.invert(this.touch1[0])),this.that.__zoom=A,this.emit("zoom"),this},end:function(){return--this.active===0&&(delete this.that.__zooming,this.emit("end")),this},emit:function(x){var A=S(this.that).datum();u.call(x,this.that,new Nu(x,{sourceEvent:this.sourceEvent,target:_,transform:this.that.__zoom,dispatch:u}),A)}};function P(x,...A){if(!e.apply(this,arguments))return;var C=N(this,A).event(x),b=this.__zoom,k=Math.max(o[0],Math.min(o[1],b.k*Math.pow(2,i.apply(this,arguments)))),M=fe(x);if(C.wheel)(C.mouse[0][0]!==M[0]||C.mouse[0][1]!==M[1])&&(C.mouse[1]=b.invert(C.mouse[0]=M)),clearTimeout(C.wheel);else{if(b.k===k)return;C.mouse=[M,b.invert(M)],ht(this),C.start()}gt(x),C.wheel=setTimeout(E,p),C.zoom("mouse",n(y(v(b,k),C.mouse[0],C.mouse[1]),C.extent,a));function E(){C.wheel=null,C.end()}}function q(x,...A){if(f||!e.apply(this,arguments))return;var C=x.currentTarget,b=N(this,A,!0).event(x),k=S(x.view).on("mousemove.zoom",T,!0).on("mouseup.zoom",O,!0),M=fe(x,C),E=x.clientX,$=x.clientY;Ki(x.view),ai(x),b.mouse=[M,this.__zoom.invert(M)],ht(this),b.start();function T(F){if(gt(F),!b.moved){var H=F.clientX-E,Y=F.clientY-$;b.moved=H*H+Y*Y>g}b.event(F).zoom("mouse",n(y(b.that.__zoom,b.mouse[0]=fe(F,C),b.mouse[1]),b.extent,a))}function O(F){k.on("mousemove.zoom mouseup.zoom",null),Zi(F.view,b.moved),gt(F),b.event(F).end()}}function L(x,...A){if(e.apply(this,arguments)){var C=this.__zoom,b=fe(x.changedTouches?x.changedTouches[0]:x,this),k=C.invert(b),M=C.k*(x.shiftKey?.5:2),E=n(y(v(C,M),b,k),t.apply(this,A),a);gt(x),s>0?S(this).transition().duration(s).call(R,E,b,x):S(this).call(_.transform,E,b,x)}}function D(x,...A){if(e.apply(this,arguments)){var C=x.touches,b=C.length,k=N(this,A,x.changedTouches.length===b).event(x),M,E,$,T;for(ai(x),E=0;E<b;++E)$=C[E],T=fe($,this),T=[T,this.__zoom.invert(T),$.identifier],k.touch0?!k.touch1&&k.touch0[2]!==T[2]&&(k.touch1=T,k.taps=0):(k.touch0=T,M=!0,k.taps=1+!!d);d&&(d=clearTimeout(d)),M&&(k.taps<2&&(h=T[0],d=setTimeout(function(){d=null},l)),ht(this),k.start())}}function z(x,...A){if(this.__zooming){var C=N(this,A).event(x),b=x.changedTouches,k=b.length,M,E,$,T;for(gt(x),M=0;M<k;++M)E=b[M],$=fe(E,this),C.touch0&&C.touch0[2]===E.identifier?C.touch0[0]=$:C.touch1&&C.touch1[2]===E.identifier&&(C.touch1[0]=$);if(E=C.that.__zoom,C.touch1){var O=C.touch0[0],F=C.touch0[1],H=C.touch1[0],Y=C.touch1[1],X=(X=H[0]-O[0])*X+(X=H[1]-O[1])*X,te=(te=Y[0]-F[0])*te+(te=Y[1]-F[1])*te;E=v(E,Math.sqrt(X/te)),$=[(O[0]+H[0])/2,(O[1]+H[1])/2],T=[(F[0]+Y[0])/2,(F[1]+Y[1])/2]}else if(C.touch0)$=C.touch0[0],T=C.touch0[1];else return;C.zoom("touch",n(y(E,$,T),C.extent,a))}}function U(x,...A){if(this.__zooming){var C=N(this,A).event(x),b=x.changedTouches,k=b.length,M,E;for(ai(x),f&&clearTimeout(f),f=setTimeout(function(){f=null},l),M=0;M<k;++M)E=b[M],C.touch0&&C.touch0[2]===E.identifier?delete C.touch0:C.touch1&&C.touch1[2]===E.identifier&&delete C.touch1;if(C.touch1&&!C.touch0&&(C.touch0=C.touch1,delete C.touch1),C.touch0)C.touch0[1]=this.__zoom.invert(C.touch0[0]);else if(C.end(),C.taps===2&&(E=fe(E,this),Math.hypot(h[0]-E[0],h[1]-E[1])<m)){var $=S(this).on("dblclick.zoom");$&&$.apply(this,arguments)}}}return _.wheelDelta=function(x){return arguments.length?(i=typeof x=="function"?x:en(+x),_):i},_.filter=function(x){return arguments.length?(e=typeof x=="function"?x:en(!!x),_):e},_.touchable=function(x){return arguments.length?(r=typeof x=="function"?x:en(!!x),_):r},_.extent=function(x){return arguments.length?(t=typeof x=="function"?x:en([[+x[0][0],+x[0][1]],[+x[1][0],+x[1][1]]]),_):t},_.scaleExtent=function(x){return arguments.length?(o[0]=+x[0],o[1]=+x[1],_):[o[0],o[1]]},_.translateExtent=function(x){return arguments.length?(a[0][0]=+x[0][0],a[1][0]=+x[1][0],a[0][1]=+x[0][1],a[1][1]=+x[1][1],_):[[a[0][0],a[0][1]],[a[1][0],a[1][1]]]},_.constrain=function(x){return arguments.length?(n=x,_):n},_.duration=function(x){return arguments.length?(s=+x,_):s},_.interpolate=function(x){return arguments.length?(c=x,_):c},_.on=function(){var x=u.on.apply(u,arguments);return x===u?_:x},_.clickDistance=function(x){return arguments.length?(g=(x=+x)*x,_):Math.sqrt(g)},_.tapDistance=function(x){return arguments.length?(m=+x,_):m},_}function Hu(e,t,n){if(!t.rels.children)return;let i=t.rels.spouses||[];return e.sort((r,o)=>{let a=wo(r,t,n),s=wo(o,t,n),c=a?i.indexOf(a.id):-1,u=s?i.indexOf(s.id):-1;return t.data.gender==="M"?c-u:u-c})}function qu(e){return e.sort((t,n)=>{let i=t._new_rel_data,r=n._new_rel_data;return i&&!r?1:!i&&r?-1:0})}function wo(e,t,n){return n.find(i=>i.id!==t.id&&e.rels.parents.includes(i.id))}function We(e,t,n){if(e.exiting=n,t)if(e.depth===0&&!e.spouse)e._x=e.x,e._y=e.y;else if(e.spouse)e._x=e.spouse.x,e._y=e.spouse.y;else if(e.is_ancestry){if(!e.parent)throw new Error("no parent");e._x=e.parent.x,e._y=e.parent.y}else e._x=e.psx,e._y=e.psy;else if(n){let i=e.x>0?1:-1,r=e.y>0?1:-1;e._x=e.x+400*i,e._y=e.y+400*r}}function Bu({tree:e,data_stash:t,node_separation:n,sortChildrenFunction:i}){let r=e.find(f=>f.data.main);if(!r)throw new Error("no main");let o=r.data.rels.parents[0],a=r.data.rels.parents[1],s=u(r);if(s.length>0&&!r.parents)throw new Error("no parents");let c=d(r);h(r);function u(f){return t.filter(l=>l.id===f.data.id?!1:!!(o&&l.rels.parents.includes(o)||a&&l.rels.parents.includes(a)))}function d(f){let l=[];for(let p=0;p<s.length;p++){let g={data:s[p],sibling:!0,x:0,y:f.y,depth:f.depth-1,parents:[]},m=f.parents.find(v=>v.data.id===g.data.rels.parents[0]),_=f.parents.find(v=>v.data.id===g.data.rels.parents[1]);m&&g.parents.push(m),_&&g.parents.push(_),e.push(g),l.push(g)}return l}function h(f){var l,p;let g=[f,...c];i&&g.sort((w,R)=>i(w.data,R.data)),g.sort((w,R)=>{let N=f.parents.find(L=>L.data.id===w.data.rels.parents[0]),I=f.parents.find(L=>L.data.id===w.data.rels.parents[1]),P=f.parents.find(L=>L.data.id===R.data.rels.parents[0]),q=f.parents.find(L=>L.data.id===R.data.rels.parents[1]);return!I&&q?-1:I&&!q||!N&&P?1:N&&!P?-1:0});let m=f.x,_=(f.spouses||[]).map(w=>w.x),v=Et([m,..._]),y=g.findIndex(w=>w.data.id===f.data.id);for(let w=0;w<g.length;w++){if(w===y)continue;let R=g[w];w<y?R.x=((l=v[0])!==null&&l!==void 0?l:0)-n*(y-w):R.x=((p=v[1])!==null&&p!==void 0?p:0)+n*(w-y)}}}function Vu({tree:e,data_stash:t,private_cards_config:n}){let i={},r=n.condition;if(!r)return console.error("private_cards_config.condition is not set");e.forEach(a=>{if(a.data._new_rel_data)return;let s=o(a.data.id);s&&(a.is_private=s)});function o(a){let s=[],c=!1;return u(a),i[a]=c,c;function u(d){if(c)return;if(i.hasOwnProperty(d))return c=i[d],c;let h=t.find(l=>l.id===d);if(!h)throw new Error("no d");if(h._new_rel_data)return;if(r(h))return c=!0,!0;let f=h.rels;[...f.parents,...f.spouses||[]].forEach(l=>{l&&(s.includes(l)||(s.push(l),u(l)))})}}}function Uu(e,t){let n=t.find(s=>s.id===e);if(!n)throw new Error("no datum");let i=De(n,s=>a(s)),r=De(n,s=>o(s));return{ancestry:i.height,progeny:r.height};function o(s){return[...s.rels.children||[]].map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}function a(s){return s.rels.parents.filter(c=>c).map(c=>t.find(u=>u.id===c)).filter(c=>c&&!c._new_rel_data&&!c.to_add)}}function we({data:e,rels:t}){return{id:Gu(),data:e||{},rels:Object.assign({parents:[],children:[],spouses:[]},t||{})}}function Gu(){var e=new Date().getTime(),t=performance&&performance.now&&performance.now()*1e3||0;return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(n){var i=Math.random()*16;return e>0?(i=(e+i)%16|0,e=Math.floor(e/16)):(i=(t+i)%16|0,t=Math.floor(t/16)),(n==="x"?i:i&3|8).toString(16)})}function Yu(e,t){let n=e.data.rels;return[...n.parents,...n.spouses||[],...n.children||[]].filter(r=>r).every(r=>t.some(o=>o.data.id===r))}function _t(e,t,n){let i=n*.4,r=Math.max(...e.data.map(a=>a.is_ancestry?a.depth:0)),o=t.depth*i;return(t.depth!==0||t.spouse)&&!t.is_ancestry&&(o+=r*i,t.spouse&&(o+=i),o+=t.depth*i),o}function Wu(e){e.forEach(t=>{if(!t.spouse)return;let n=t.spouse;if(t.duplicate&&n.data._tgdp_sp){let i=n.data.main?"main":n.parent.data.id;n.data._tgdp_sp[i]?.hasOwnProperty(t.data.id)&&(t._toggle=n.data._tgdp_sp[i][t.data.id])}})}function Xu(e,t,n=!0){let i=[];r(e),f(i);function r(l){if(!l.children)return;let p=l.data,g=(l.data.rels.spouses||[]).map(_=>t.find(v=>v.id===_)),m=h(l);g.forEach(_=>{if(i.some(y=>y.some(w=>d([p,_],[w.p1,w.p2]))))return;let v=u(l,p,_);if(v.length>0){let y=[{d:l,p1:p,p2:_},...v];i.push(y),o(y),a(y)}else{let y=e===l?"main":l.parent.data.id;s(l,y,_),(m[_.id]||[]).forEach(w=>{r(w)})}})}function o(l){if(l.forEach(({d:p,p1:g,p2:m},_)=>{p.data._tgdp_sp||(p.data._tgdp_sp={});let v=e===p?"main":p.parent.data.id;c(p,v,m),p.data._tgdp_sp[v]||(p.data._tgdp_sp[v]={});let y=1;p.data._tgdp_sp[v].hasOwnProperty(m.id)?y=p.data._tgdp_sp[v][m.id]:p.data._tgdp_sp[v][m.id]=y,l[_].val=y}),n){if(l.every(p=>p.val<0)){let p=l.sort((y,w)=>w.val-y.val)[0],{d:g,p1:m,p2:_}=p,v=e===g?"main":g.parent.data.id;g.data._tgdp_sp[v][_.id]=1}if(l.filter(p=>p.val>0).length>1){let p=l.sort((g,m)=>m.val-g.val)[0];l.forEach(g=>{if(g===p)return;let{d:m,p1:_,p2:v}=g,y=e===m?"main":m.parent.data.id;m.data._tgdp_sp[y][v.id]=-1})}}}function a(l){l.forEach(({d:p,p1:g,p2:m})=>{let _=e===p?"main":p.parent.data.id;if(p.data._tgdp_sp[_][m.id]<0){let v=h(p);v[m.id]&&(p.children=p.children.filter(y=>!v[m.id].includes(y)),p.children.length===0&&delete p.children)}})}function s(l,p,g){l.data._tgdp_sp&&l.data._tgdp_sp[p]&&l.data._tgdp_sp[p].hasOwnProperty(g.id)&&(l.data.__tgdp_sp||(l.data.__tgdp_sp={}),l.data.__tgdp_sp[p]||(l.data.__tgdp_sp[p]={}),l.data.__tgdp_sp[p][g.id]=l.data._tgdp_sp[p][g.id],delete l.data._tgdp_sp[p][g.id])}function c(l,p,g){l.data.__tgdp_sp&&l.data.__tgdp_sp[p]&&l.data.__tgdp_sp[p].hasOwnProperty(g.id)&&(l.data._tgdp_sp[p][g.id]=l.data.__tgdp_sp[p][g.id],delete l.data.__tgdp_sp[p][g.id])}function u(l,p,g){let m=[];return _(e),m;function _(v){if(v!==l&&v.children){let y=v.data,w=(v.data.rels.spouses||[]).map(N=>t.find(I=>I.id===N)),R=h(v);w.forEach(N=>{d([p,g],[y,N])?m.push({d:v,p1:y,p2:N}):(R[N.id]||[]).forEach(I=>{_(I)})})}}}function d(l,p){return l.every(g=>p.some(m=>g.id===m.id))}function h(l){let p={},g=l;return(l.children||[]).forEach(m=>{let _=m.data.rels,v=_.parents[0]===g.data.id?_.parents[1]:_.parents[0];p[v]||(p[v]=[]),p[v].push(m)}),p}function f(l){let p=0;l.forEach(g=>{p=p+1,g.forEach(m=>{m.d._toggle_id_sp||(m.d._toggle_id_sp={}),m.d._toggle_id_sp[m.p2.id]=p})})}}function ju(e,t=!0){let n=[];i(e),c(n);function i(u){if(u.children){if(n.some(h=>h.includes(u)))return;let d=a(u.children);if(d.length>0){let h=[u,...d];n.push(h),r(h),o(h)}else u.children.forEach(h=>{i(h)})}}function r(u){if(u.forEach(d=>{d.data._tgdp||(d.data._tgdp={});let h=e===d?"main":d.parent.data.id;d.data._tgdp[h]||(d.data._tgdp[h]=-1),d._toggle=d.data._tgdp[h]}),t){if(u.every(d=>d._toggle<0)){let h=u.sort((l,p)=>p._toggle-l._toggle)[0],f=e===h?"main":h.parent.data.id;h.data._tgdp[f]=1}if(u.filter(d=>d._toggle>0).length>1){let d=u.sort((h,f)=>f._toggle-h._toggle)[0];u.forEach(h=>{if(h===d)return;let f=h,l=e===f?"main":f.parent.data.id;f.data._tgdp[l]=-1})}}}function o(u){u.forEach(d=>{let h=e===d?"main":d.parent.data.id;d.data._tgdp[h]<0&&delete d.children})}function a(u){let d=[];return h(e),d;function h(f){f.children&&(s(u,f.children)?d.push(f):f.children.forEach(l=>{h(l)}))}}function s(u,d){return u!==d&&u.every(h=>d.some(f=>h.data.id===f.data.id))}function c(u){let d=0;u.forEach(h=>{d=d+1,h.forEach(f=>{f._toggle_id=d})})}}function bo(e){return e.forEach(n=>{n.rels.parents||(n.rels.parents=[]),n.rels.spouses||(n.rels.spouses=[]),n.rels.children||(n.rels.children=[]),t(n)}),e;function t(n){n.rels.parents||(n.rels.parents=[]),n.rels.father&&n.rels.parents.push(n.rels.father),n.rels.mother&&n.rels.parents.push(n.rels.mother),delete n.rels.father,delete n.rels.mother}}function Ku(e,t=!1){return e.forEach(n=>{var i;if(t){let r,o;(i=n.rels.parents)===null||i===void 0||i.forEach(a=>{let s=e.find(c=>c.id===a);if(!s)throw new Error("Parent not found");s.data.gender==="M"&&(r?o=s.id:r=s.id),s.data.gender==="F"&&(o?r=s.id:o=s.id)}),r&&(n.rels.father=r),o&&(n.rels.mother=o),delete n.rels.parents}n.rels.parents&&n.rels.parents.length===0&&delete n.rels.parents,n.rels.spouses&&n.rels.spouses.length===0&&delete n.rels.spouses,n.rels.children&&n.rels.children.length===0&&delete n.rels.children}),e}function Zu(e,{main_id:t=null,node_separation:n=250,level_separation:i=150,single_parent_empty_card:r=!0,is_horizontal:o=!1,one_level_rels:a=!1,sortChildrenFunction:s=void 0,sortSpousesFunction:c=void 0,ancestry_depth:u=void 0,progeny_depth:d=void 0,show_siblings_of_main:h=!1,modifyTreeHierarchy:f=void 0,private_cards_config:l=void 0,duplicate_branch_toggle:p=!1,on_toggle_one_close_others:g=!0}){if(!e||!e.length)throw new Error("No data");o&&([n,i]=[i,n]);let m=r?x(e):e;(!t||!m.find(b=>b.id===t))&&(t=m[0].id);let _=m.find(b=>b.id===t);if(!_)throw new Error("Main not found");let v=N(_,"children",!1),y=N(_,"parents",!0);m.forEach(b=>b.main=b===_),I(y,v);let w=P(y,v);z(w),L(w,n),h&&!a&&Bu({tree:w,data_stash:m,node_separation:n,sortChildrenFunction:s}),D(w),q(w),w.forEach(b=>b.all_rels_displayed=Yu(b,w)),l&&Vu({tree:w,data_stash:m,private_cards_config:l}),Ju(w),p&&Wu(w);let R=U(w,n,i);return{data:w,data_stash:m,dim:R,main_id:_.id,is_horizontal:o};function N(b,k,M){let E=k==="children"?et:aa,$=jr().nodeSize([n,i]).separation(F),T=De(b,E);A(T,M),p&&C(T,m,M),f&&f(T,M),$(T);let O=T.descendants();return O.forEach(B=>{B.x===void 0&&(B.x=0),B.y===void 0&&(B.y=0)}),O;function F(B,V){let j=1;return M||(H(B,V)||(j+=.25),a||te(B,V)&&(j+=sa(B,V)),H(B,V)&&!Y(B,V)&&(j+=.125)),j}function H(B,V){return B.parent==V.parent}function Y(B,V){let j=[...B.data.rels.parents].sort(),ee=[...V.data.rels.parents].sort();return j.length===ee.length&&j.every((pn,la)=>pn===ee[la])}function X(B){return B.data.rels.spouses&&B.data.rels.spouses.length>0}function te(B,V){return X(B)||X(V)}function et(B){let V=[...B.rels.children||[]].map(j=>m.find(ee=>ee.id===j)).filter(j=>j!==void 0);return s&&V.sort(s),qu(V),c&&c(B,m),Hu(V,B,m),V}function aa(B){let V=[...B.rels.parents],j=m.find(ee=>ee.id===V[0]);return j&&j.data.gender==="F"&&V.reverse(),V.filter(ee=>ee).map(ee=>m.find(pn=>pn.id===ee)).filter(ee=>ee!==void 0)}function sa(B,V){return((B.data.rels.spouses||[]).length+(V.data.rels.spouses||[]).length)*.5}}function I(b,k){let M=(b[0].x-k[0].x)/2;b.forEach(E=>E.x-=M),k.forEach(E=>E.x+=M)}function P(b,k){return b.forEach(M=>{M.is_ancestry=!0}),b.forEach(M=>M.depth===1?M.parent=k[0]:null),[...k,...b.slice(1)]}function q(b){b.forEach(k=>{if(k.y*=k.is_ancestry?-1:1,o){let M=k.x;k.x=k.y,k.y=M}})}function L(b,k){for(let M=b.length;M--;){let E=b[M];if(!E.is_ancestry){let $=E.data.rels.spouses||[];if(E._ignore_spouses&&($=$.filter(T=>!E._ignore_spouses.includes(T))),$.length>0){if(a&&E.depth>0)continue;let T=E.data.data.gender==="M"?-1:1;E.x+=$.length/2*k*T,$.forEach((O,F)=>{let H={data:m.find(Y=>Y.id===O),added:!0,depth:E.depth,spouse:E,x:E.x-k*(F+1)*T,y:E.y,tid:`${E.data.id}-spouse-${F}`};H.sx=F>0?H.x:H.x+k/2*T,H.sy=F>0?H.y:H.y+k/2*T,E.spouses||(E.spouses=[]),E.spouses.push(H),b.push(H)})}}if(E.parents&&E.parents.length===2){let $=E.parents[0],T=E.parents[1],O=$.x-($.x-T.x)/2,F=(H,Y)=>O+k/2*(H.x<Y.x?1:-1);T.x=F($,T),$.x=F(T,$)}}}function D(b){b.forEach(k=>{if(k.is_ancestry||k.depth===0||k.added||k.sibling)return;let M=k.parent,E=(M?.spouses||[]).find(T=>k.data.rels.parents.includes(T.data.id));if(M&&E){!M.added&&!E.added&&console.error("no added spouse",M,E);let T=M.added?M:E;$(k,T)}else if(M||E){let T=M||E;if(!T)throw new Error("no progeny parent");T.sx=T.x,T.sy=T.y,$(k,T)}function $(T,O){T.psx=o?O.y:O.sx,T.psy=o?O.sx:O.y}})}function z(b){b.forEach(k=>{if(delete k.children,b.forEach(M=>{M.parent===k&&(M.is_ancestry?(k.parents||(k.parents=[]),k.parents.push(M)):(k.children||(k.children=[]),k.children.push(M)))}),k.parents&&k.parents.length===2){let M=k.parents[0],E=k.parents[1];M.coparent=E,E.coparent=M}})}function U(b,k,M){o&&([k,M]=[M,k]);let E=Et(b,T=>T.x),$=Et(b,T=>T.y);if(E[0]===void 0||E[1]===void 0||$[0]===void 0||$[1]===void 0)throw new Error("No extent");return{width:E[1]-E[0]+k,height:$[1]-$[0]+M,x_off:-E[0]+k/2,y_off:-$[0]+M/2}}function x(b){let k=[];for(let $=0;$<b.length;$++){let T=b[$];if(T.rels.children&&T.rels.children.length>0){T.rels.spouses||(T.rels.spouses=[]);let O;T.rels.children.forEach(F=>{let H=b.find(Y=>Y.id===F);if(H.rels.parents.length!==2){if(O||(O=M(T)),O.rels.children||(O.rels.children=[]),O.rels.children.push(H.id),H.rels.parents.length!==1)throw new Error("child has more than 1 parent");H.rels.parents.push(O.id)}})}}return k.forEach($=>b.push($)),b;function M($){return($.rels.spouses||[]).map(O=>b.find(F=>F.id===O)).filter(O=>O!==void 0).find(O=>O.to_add)||E($)}function E($){let T=we({data:{gender:$.data.gender==="M"?"F":"M"},rels:{spouses:[$.id]}});return T.to_add=!0,k.push(T),$.rels.spouses||($.rels.spouses=[]),$.rels.spouses.push(T.id),T}}function A(b,k){let M=k?u:d;if(a&&(M=1),!M&&M!==0)return b;return E(b,0),b;function E($,T){T===M?$.children&&delete $.children:$.children&&$.children.forEach(O=>{E(O,T+1)})}}function C(b,k,M){M?ju(b,g):Xu(b,k,g)}}function Ju(e){let t=[];e.forEach(n=>{if(t.includes(n.data.id)){let i=e.filter(r=>r.data.id===n.data.id);i.forEach((r,o)=>{r.tid=`${n.data.id}--x${o+1}`,r.duplicate=i.length,t.push(n.data.id)})}else n.tid=n.data.id,t.push(n.data.id)})}function Qu(e){let t,n=Object.assign({transition_time:1e3},e);return n.main_id_history=[],n.data&&(f(n.data),bo(n.data)),{state:n,updateTree:l=>{!n.data||n.data.length===0||(n.tree=r(),!n.main_id&&n.tree&&u(n.tree.main_id),t&&t(l))},updateData:l=>{f(l),bo(l),n.data=l,d()},updateMainId:u,getMainId:()=>n.main_id,getData:()=>n.data,getTree:()=>n.tree,setOnUpdate:l=>t=l,getMainDatum:o,getDatum:a,getTreeMainDatum:s,getTreeDatum:c,getLastAvailableMainDatum:h,methods:{}};function r(){let l={main_id:n.main_id};return n.node_separation!==void 0&&(l.node_separation=n.node_separation),n.level_separation!==void 0&&(l.level_separation=n.level_separation),n.single_parent_empty_card!==void 0&&(l.single_parent_empty_card=n.single_parent_empty_card),n.is_horizontal!==void 0&&(l.is_horizontal=n.is_horizontal),n.one_level_rels!==void 0&&(l.one_level_rels=n.one_level_rels),n.modifyTreeHierarchy!==void 0&&(l.modifyTreeHierarchy=n.modifyTreeHierarchy),n.sortChildrenFunction!==void 0&&(l.sortChildrenFunction=n.sortChildrenFunction),n.sortSpousesFunction!==void 0&&(l.sortSpousesFunction=n.sortSpousesFunction),n.ancestry_depth!==void 0&&(l.ancestry_depth=n.ancestry_depth),n.progeny_depth!==void 0&&(l.progeny_depth=n.progeny_depth),n.show_siblings_of_main!==void 0&&(l.show_siblings_of_main=n.show_siblings_of_main),n.private_cards_config!==void 0&&(l.private_cards_config=n.private_cards_config),n.duplicate_branch_toggle!==void 0&&(l.duplicate_branch_toggle=n.duplicate_branch_toggle),Zu(n.data,l)}function o(){let l=n.data.find(p=>p.id===n.main_id);if(!l)throw new Error("Main datum not found");return l}function a(l){let p=n.data.find(g=>g.id===l);if(p)return p}function s(){if(!n.tree)throw new Error("No tree");let l=n.tree.data.find(p=>p.data.id===n.main_id);if(!l)throw new Error("No tree main datum");return l}function c(l){if(!n.tree)throw new Error("No tree");let p=n.tree.data.find(g=>g.data.id===l);if(p)return p}function u(l){l!==n.main_id&&(n.main_id_history=n.main_id_history.filter(p=>p!==l).slice(-10),n.main_id_history.push(l),n.main_id=l)}function d(){n.main_id?!n.data.find(p=>p.id===n.main_id)&&n.data.length>0&&u(n.data[0].id):n.data.length>0&&u(n.data[0].id)}function h(){let l=n.main_id_history.slice(0).reverse().find(g=>a(g));if(!l&&n.data.length>0&&(l=n.data[0].id),!l)throw new Error("No main id");l!==n.main_id&&u(l);let p=a(l);if(!p)throw new Error("Main datum not found");return p}function f(l){if(n.legacy_format===void 0){for(let p of l)if(p.rels.father||p.rels.mother){n.legacy_format=!0;return}n.legacy_format=!1}}}function $o({t:e,svg:t,transition_time:n=2e3}){let i=nf(t),r=i.__zoomObj;S(i).transition().duration(n||0).delay(n?100:0).call(r.transform,mt.scale(e.k).translate(e.x,e.y))}function Co({svg:e,svg_dim:t,tree_dim:n,transition_time:i}){let r=ef(t,n);$o({t:r,svg:e,transition_time:i})}function ef(e,t){let n=Math.min(e.width/t.width,e.height/t.height);n>1&&(n=1);let i=t.x_off+(e.width-t.width*n)/n/2,r=t.y_off+(e.height-t.height*n)/n/2;return{k:n,x:i,y:r}}function tf({datum:e,svg:t,svg_dim:n,scale:i,transition_time:r}){let o=i||1,a=n.width/2-e.x*o,s=n.height/2-e.y,c={k:o,x:a/o,y:s/o};$o({t:c,svg:t,transition_time:r})}function nf(e){let t=e.__zoomObj?e:e.parentNode;if(!t.__zoomObj)throw new Error("Zoom object not found");return t}function rf(e,t={}){if(e.__zoom){console.log("zoom already setup");return}let n=e.querySelector(".view"),i=xo().on("zoom",t.onZoom||r);S(e).call(i),e.__zoomObj=i,t.zoom_polite&&i.filter(o);function r(a){S(n).attr("transform",a.transform)}function o(a){return a.type==="wheel"&&!a.ctrlKey?!1:!(a.touches&&a.touches.length<2)}}function of(e,t=!1){let n=[];return(e.spouses||e.coparent)&&o(e),i(e),r(e),n;function i(l){if(!l.parents)return;let p=l.parents[0],g=l.parents[1]||p,m={x:a(p,g,"x"),y:a(p,g,"y")};n.push({d:c(l,m),_d:()=>{let _={x:l.x,y:l.y},v={x:l.x,y:l.y};return c(_,v)},curve:!0,id:h(l,p,g),depth:l.depth+1,is_ancestry:!0,source:l,target:[p,g]})}function r(l){!l.children||l.children.length===0||l.children.forEach((p,g)=>{let m=f(p,l)||l,_=m.sx;if(typeof _!="number")throw new Error("sx is not a number");let v=t?{x:l.x,y:_}:{x:_,y:l.y};n.push({d:c(p,v),_d:()=>c(v,{x:s(v,"x"),y:s(v,"y")}),curve:!0,id:h(p,l,m),depth:l.depth+1,is_ancestry:!1,source:[l,m],target:p})})}function o(l){l.spouses?l.spouses.forEach(g=>n.push(p(l,g))):l.coparent&&n.push(p(l,l.coparent));function p(g,m){return{d:[[g.x,g.y],[m.x,m.y]],_d:()=>[g.is_ancestry?[s(g,"x")-1e-4,s(g,"y")]:[g.x,g.y],g.is_ancestry?[s(m,"x"),s(m,"y")]:[g.x-1e-4,g.y]],curve:!1,id:h(g,m),depth:g.depth,spouse:!0,is_ancestry:m.is_ancestry,source:g,target:m}}}function a(l,p,g,m=!1){return m?s(l,g)-(s(l,g)-s(p,g))/2:l[g]-(l[g]-p[g])/2}function s(l,p){let g=l.hasOwnProperty(`_${p}`)?l[`_${p}`]:l[p];if(typeof g!="number")throw new Error(`${p} is not a number`);return g}function c(l,p){return t?d(l,p):u(l,p)}function u(l,p){let g=l.y+(p.y-l.y)/2;return[[l.x,l.y],[l.x,g],[l.x,g],[p.x,g],[p.x,g],[p.x,p.y]]}function d(l,p){let g=l.x+(p.x-l.x)/2;return[[l.x,l.y],[g,l.y],[g,l.y],[g,p.y],[g,p.y],[p.x,p.y]]}function h(...l){return l.map(p=>p.tid).sort().join(", ")}function f(l,p){return(p.spouses||[]).find(m=>l.data.rels.parents.includes(m.data.id))}}function af(e,t,n={}){let i=t.data.reduce((f,l)=>(of(l,t.is_horizontal).forEach(p=>f[p.id]=p),f),{}),r=Object.values(i),o=S(e).select(".links_view").selectAll("path.link").data(r,f=>f.id);if(n.transition_time===void 0)throw new Error("transition_time is undefined");let a=o.exit(),s=o.enter().append("path").attr("class","link"),c=s.merge(o);a.each(h),s.each(u),c.each(d);function u(f){S(this).attr("fill","none").attr("stroke","#fff").attr("stroke-width",1).style("opacity",0).attr("d",si(f,!0))}function d(f){let l=S(this),p=n.initial?_t(t,f,n.transition_time):0;l.transition("path").duration(n.transition_time).delay(p).attr("d",si(f)).style("opacity",1)}function h(f){let l=S(this);l.transition("op").duration(800).style("opacity",0),l.transition("path").duration(n.transition_time).attr("d",si(f,!0)).on("end",()=>l.remove())}}function si(e,t=!1){let n=ti().curve(_o),i=ti().curve(co),r=t?e._d():e.d;return e.curve?i(r):n(r)}function sf(e,t,n,i={}){let r=S(e).select(".cards_view").selectAll("g.card_cont").data(t.data,f=>f.data.id),o=r.exit(),a=r.enter().append("g").attr("class","card_cont"),s=a.merge(r);o.each(f=>We(f,!1,!0)),a.each(f=>We(f,!0,!1)),o.each(h),r.each(u),a.each(c),s.each(d);function c(f){S(this).attr("transform",`translate(${f._x}, ${f._y})`).style("opacity",0),n.call(this,f)}function u(f){}function d(f){n.call(this,f);let l=i.initial?_t(t,f,i.transition_time):0;S(this).transition().duration(i.transition_time).delay(l).attr("transform",`translate(${f.x}, ${f.y})`).style("opacity",1)}function h(f){let l=f,p=l?[l._x,l._y]:[0,0],g=S(this);g.transition().duration(i.transition_time).style("opacity",0).attr("transform",`translate(${p[0]}, ${p[1]})`).on("end",()=>g.remove())}}function lf(e,t,n,i={}){let r=l(e),o=S(r).select(".cards_view").selectAll("div.card_cont").data(t.data,p=>p.tid),a=o.exit(),s=o.enter().append("div").attr("class","card_cont").style("pointer-events","none"),c=s.merge(o);a.each(p=>We(p,!1,!0)),s.each(p=>We(p,!0,!1)),a.each(f),o.each(d),s.each(u),c.each(h);function u(p){S(this).style("position","absolute").style("top","0").style("left","0").style("transform",`translate(${p._x}px, ${p._y}px)`).style("opacity",0),n.call(this,p)}function d(p){}function h(p){n.call(this,p);let g=i.initial?_t(t,p,i.transition_time):0;S(this).transition().duration(i.transition_time).delay(g).style("transform",`translate(${p.x}px, ${p.y}px)`).style("opacity",1)}function f(p){let g=p,m=g?[g._x,g._y]:[0,0],_=S(this);_.transition().duration(i.transition_time).style("opacity",0).style("transform",`translate(${m[0]}px, ${m[1]}px)`).on("end",()=>_.remove())}function l(p){if(i.cardHtmlDiv)return i.cardHtmlDiv;let g=p.closest("#f3Canvas");if(!g)throw new Error("canvas not found");let m=g.querySelector("#htmlSvg");if(!m)throw new Error("htmlSvg not found");return m}}function cf(e,t={}){let n=e.getBoundingClientRect(),i=`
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
  `,r=s(e),o=ye("div").node();o.innerHTML=i;let a=o.querySelector("svg");return r.appendChild(a),e.appendChild(r),rf(r,t),a;function s(c){let u=c.querySelector("#f3Canvas");return u||(u=ye("div").attr("id","f3Canvas").attr("style","position: relative; overflow: hidden; width: 100%; height: 100%;").node()),u}}function Io(e){return cf(e,{onZoom:Do(()=>e.querySelector("svg .view"),()=>e.querySelector("#htmlSvg .cards_view"))}),Ro(e),{svg:e.querySelector("svg.main_svg"),svgView:e.querySelector("svg .view"),htmlSvg:e.querySelector("#htmlSvg"),htmlView:e.querySelector("#htmlSvg .cards_view")}}function Ro(e){let n=S(e).select("#f3Canvas").append("div").attr("id","htmlSvg").attr("style","position: absolute; width: 100%; height: 100%; z-index: 2; top: 0; left: 0");return n.append("div").attr("class","cards_view").style("transform-origin","0 0"),n.node()}function Do(e,t){return function(i){let r=i.transform;S(e()).style("transform",`translate(${r.x}px, ${r.y}px) scale(${r.k}) `),S(t()).style("transform",`translate(${r.x}px, ${r.y}px) scale(${r.k}) `)}}var uf=Object.freeze({__proto__:null,createHtmlSvg:Ro,default:Io,onZoomSetup:Do});function ff(e){let t=[];return function(o){let a=i(o,t);return t=[...o,...a],n(No(e),t),t};function n(r,o){let a=S(r).selectAll("div.card_cont_2fake").data(o,l=>l.data.id),s=a.exit(),c=a.enter().append("div").attr("class","card_cont_2fake").style("display","none").attr("data-id",()=>Math.random()),u=c.merge(a);s.each(f),c.each(d),u.each(h);function d(l){l.unique_id=S(this).attr("data-id")}function h(l){l.unique_id=S(this).attr("data-id")}function f(l){l&&(l.unique_id=S(this).attr("data-id"),S(this).remove())}}function i(r,o){return o.length>0?o.filter(a=>!r.find(s=>s.data.id===a.data.id)):[]}}function No(e){return S(e()).select("div.cards_view_fake").node()}function hf(e){S(e()).append("div").attr("class","cards_view_fake").style("display","none")}var df=ff;function pf(e){return e.unique_id}function gf(e,t,n,i={}){let r=i.cardHtmlDiv?i.cardHtmlDiv:e.closest("#f3Canvas").querySelector("#htmlSvg"),o=S(No(()=>r)).selectAll("div.card_cont_fake").data(t.data,l=>l.data.id),a=o.exit(),s=o.enter().append("div").attr("class","card_cont_fake").style("display","none"),c=s.merge(o);a.each(l=>We(l,!1,!0)),s.each(l=>We(l,!0,!1)),a.each(f),o.each(d),s.each(u),c.each(h);function u(l){S(n(l)).style("position","absolute").style("top","0").style("left","0").style("opacity",0).style("transform",`translate(${l._x}px, ${l._y}px)`)}function d(l){}function h(l){let p=S(n(l)),g=i.initial?_t(t,l,i.transition_time):0;p.transition().duration(i.transition_time).delay(g).style("transform",`translate(${l.x}px, ${l.y}px)`).style("opacity",1)}function f(l){let p=l,g=p?[p._x,p._y]:[0,0],m=S(n(l)),_=S(this);m.transition().duration(i.transition_time).style("opacity",0).style("transform",`translate(${g[0]}px, ${g[1]}px)`).on("end",()=>_.remove())}}function mf(e,t,n,i={}){i.initial=i.hasOwnProperty("initial")?i.initial:!S(t.parentNode).select(".card_cont").node(),i.transition_time=i.hasOwnProperty("transition_time")?i.transition_time:1e3,i.cardComponent?gf(t,e,n,i):i.cardHtml?lf(t,e,n,i):sf(t,e,n,i),af(t,e,i);let r=i.tree_position||"fit";return i.initial?Co({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:0}):r==="fit"?Co({svg:t,svg_dim:t.getBoundingClientRect(),tree_dim:e.dim,transition_time:i.transition_time}):r==="main_to_middle"&&tf({datum:e.data[0],svg:t,svg_dim:t.getBoundingClientRect(),scale:i.scale,transition_time:i.transition_time}),!0}function Po(e,{d:t}){return e.updateMainId(t.data.id),e.updateTree({}),!0}function _f(e,t){let n=e.rels,i=[...n.parents,...n.spouses||[],...n.children||[]].filter(r=>!!r);for(let r of i){let o=t.find(a=>a.id===r);if(!Oo(o,t,[e.id]))return!1}return!0}function Oo(e,t,n=[]){let i=t[0];if(e.id===i.id)return!0;let r=[...n],o=!1;return a(e),o;function a(s){if(o)return;let c=s.rels;[...c.parents,...c.spouses||[],...c.children||[]].filter(d=>!!d).forEach(d=>{if(r.includes(d))return;r.push(d);let h=t.find(f=>f.id===d);h.id===i.id?o=!0:a(h)})}}function yf(e,t,n){n.forEach((i,r)=>e.data[r]=i),vf(e,t),e.to_add&&delete e.to_add,e.unknown&&delete e.unknown}function vf(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let i=n.split("__ref__")[1],r=t.find(a=>a.id===i);if(!r)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;r.data[o]=e.data[n]}})}function ko(e,t){Object.keys(e.data).forEach(n=>{if(n.includes("__ref__")){let i=n.split("__ref__")[1],r=t.find(a=>a.id===i);if(!r)return;let o=n.split("__ref__")[0]+"__ref__"+e.id;delete r.data[o]}})}function xf(e,t){return Lo(e,t,!1),!1}function Lo(e,t,n=!0){if(_f(e,t))return i(),n&&gi(t),{success:!0};return r(),{success:!0};function i(){t.forEach(o=>{for(let a in o.rels){if(!o.rels.hasOwnProperty(a))continue;let s=a;Array.isArray(o.rels[s])&&o.rels[s].includes(e.id)&&o.rels[s].splice(o.rels[s].findIndex(c=>c===e.id),1)}}),ko(e,t),t.splice(t.findIndex(o=>o.id===e.id),1),t.length===0&&t.push(we({data:{gender:"M"}}))}function r(){ko(e,t),e.data={gender:e.data.gender},e.unknown=!0}}function wf(e){return gi(e),e.forEach(t=>{delete t.main,delete t._tgdp,delete t._tgdp_sp,delete t.__tgdp_sp}),e.forEach(t=>{Object.keys(t).forEach(n=>{n[0]==="_"&&console.error("key starts with _",n)})}),e}function gi(e){for(let t=e.length-1;t>=0;t--)e[t].to_add&&xf(e[t],e)}function bf(){return`
    <g data-icon="user-plus">
      ${re()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
    </g>
  `}function Cf(){return`
    <g data-icon="user-plus-close">
      ${re()}
      <path d="M15,14C12.33,14 7,15.33 7,18V20H23V18C23,15.33 17.67,14 15,14M6,10V7H4V10H1V12H4V15H6V12H9V10M15,12A4,4 0 0,0 19,8A4,4 0 0,0 15,4A4,4 0 0,0 11,8A4,4 0 0,0 15,12Z" />
      <line x1="3" y1="3" x2="24" y2="24" stroke="currentColor" stroke-width="2" />
    </g>
  `}function Fo(){return`
    <g data-icon="plus">
      ${re()}
      <path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z" />
    </g>
  `}function kf(){return`
    <g data-icon="pencil">
      ${re()}
      <path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z" />
    </g>
  `}function Sf(){return`
    <g data-icon="pencil-off">
      ${re()}
      <path d="M18.66,2C18.4,2 18.16,2.09 17.97,2.28L16.13,4.13L19.88,7.88L21.72,6.03C22.11,5.64 22.11,5 21.72,4.63L19.38,2.28C19.18,2.09 18.91,2 18.66,2M3.28,4L2,5.28L8.5,11.75L4,16.25V20H7.75L12.25,15.5L18.72,22L20,20.72L13.5,14.25L9.75,10.5L3.28,4M15.06,5.19L11.03,9.22L14.78,12.97L18.81,8.94L15.06,5.19Z" />
    </g>
  `}function Mf(){return`
    <g data-icon="history-back">
      ${re()}
      <path d="M20 13.5C20 17.09 17.09 20 13.5 20H6V18H13.5C16 18 18 16 18 13.5S16 9 13.5 9H7.83L10.91 12.09L9.5 13.5L4 8L9.5 2.5L10.92 3.91L7.83 7H13.5C17.09 7 20 9.91 20 13.5Z" />
    </g>
  `}function Ef(){return`
    <g data-icon="history-forward">
      ${re()}
      <path d="M10.5 18H18V20H10.5C6.91 20 4 17.09 4 13.5S6.91 7 10.5 7H16.17L13.08 3.91L14.5 2.5L20 8L14.5 13.5L13.09 12.09L16.17 9H10.5C8 9 6 11 6 13.5S8 18 10.5 18Z" />
    </g>
  `}function Af(){return`
    <g data-icon="person">
      <path d="M256 288c79.5 0 144-64.5 144-144S335.5 0 256 0 112 
        64.5 112 144s64.5 144 144 144zm128 32h-55.1c-22.2 10.2-46.9 16-72.9 16s-50.6-5.8-72.9-16H128C57.3 320 0 377.3 
        0 448v16c0 26.5 21.5 48 48 48h416c26.5 0 48-21.5 48-48v-16c0-70.7-57.3-128-128-128z" />
    </g>
  `}function Tf(){return`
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
  `}function $f(){return`
    <g data-icon="toggle-on">
      ${re()}
      <circle class="f3-small-circle" r="4" cx="18" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M17,15A3,3 0 0,1 14,12A3,3 0 0,1 17,9A3,3 0 0,1 20,12A3,3 0 0,1 17,15Z" />
    </g>
  `}function If(){return`
    <g data-icon="toggle-off">
      ${re()}
      <circle class="f3-small-circle" r="4" cx="6" cy="12" />
      <path d="M17,7H7A5,5 0 0,0 2,12A5,5 0 0,0 7,17H17A5,5 0 0,0 22,12A5,5 0 0,0 17,7M7,15A3,3 0 0,1 4,12A3,3 0 0,1 7,9A3,3 0 0,1 10,12A3,3 0 0,1 7,15Z" />
    </g>
  `}function Rf(){return`
    <g data-icon="chevron-down">
      ${re()}
      <path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z" />
    </g>
  `}function Df(){return`
    <g data-icon="link-off">
      ${re()}
      <path d="M17,7H13V8.9H17C18.71,8.9 20.1,10.29 20.1,12C20.1,13.43 19.12,14.63 17.79,15L19.25,16.44C20.88,15.61 22,13.95 
      22,12A5,5 0 0,0 17,7M16,11H13.81L15.81,13H16V11M2,4.27L5.11,7.38C3.29,8.12 2,9.91 2,12A5,5 0 0,0 7,17H11V15.1H7C5.29,15.1 
      3.9,13.71 3.9,12C3.9,10.41 5.11,9.1 6.66,8.93L8.73,11H8V13H10.73L13,15.27V17H14.73L18.74,21L20,19.74L3.27,3L2,4.27Z" />
    </g>
  `}function Nf(){return Q(bf())}function Pf(){return Q(Cf())}function Of(){return Q(Fo())}function Lf(){return Q(kf())}function Ff(){return Q(Sf())}function zf(){return Q(Mf())}function Hf(){return Q(Ef())}function zo(){return Q(Af(),"0 0 512 512")}function Ho(){return Q(Tf(),"0 0 72 25")}function qf(){return Q($f())}function Bf(){return Q(If())}function Vf(){return Q(Rf())}function Uf(){return Q(Df())}function Q(e,t="0 0 24 24"){let n=e.match(/data-icon="([^"]+)"/),i=n?`data-icon="${n[1]}"`:"";return`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${t}" style="fill: currentColor" ${i}>
      ${e}
    </svg>
  `}function re(){return`
    <circle r="12" cx="12" cy="12" style="fill: rgba(0,0,0,0)" />
  `}function Gf(e){return` 
    <form id="familyForm" class="f3-form">
      ${Uo()}
      <h3 class="f3-form-title">${e.title}</h3>
      ${qo(e)}

      ${Bo(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?Vo(e):""}
    </form>
  `}function Yf(e){return` 
    <form id="familyForm" class="f3-form ${e.editable?"":"non-editable"}">
      ${Uo()}
      <div style="text-align: right; display: 'block'">
        ${e.no_edit?"":jf(e)}
        ${e.no_edit?Zf():Kf(e)}
      </div>

      ${qo(e)}

      ${Bo(e)}
      
      <div class="f3-form-buttons">
        <button type="button" class="f3-cancel-btn">Cancel</button>
        <button type="submit">Submit</button>
      </div>

      ${e.linkExistingRelative?Vo(e):""}

      <hr>
      ${Wf(e)}

      ${Xf(e)}
    </form>
  `}function Wf(e){return`
    <div>
      <button type="button" class="f3-delete-btn" ${e.can_delete?"":"disabled"}>
        Delete
      </button>
    </div>
  `}function Xf(e){return`
    <div>
      <button type="button" class="f3-remove-relative-btn${e.removeRelativeActive?" active":""}">
        ${e.removeRelativeActive?"Cancel Remove Relation":"Remove Relation"}
      </button>
    </div>
  `}function jf(e){return`
    <span class="f3-add-relative-btn">
      ${e.addRelativeActive?Pf():Nf()}
    </span>
  `}function Kf(e){return`
    <span class="f3-edit-btn">
      ${e.editable?Ff():Lf()}
    </span>
  `}function qo(e){return e.editable?`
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
  `:""}function Bo(e){if(!e.editable)return n();let t="";return e.fields.forEach(i=>{if(i.type==="text")t+=`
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
        </div>`}),i}}function Vo(e){let t=e.linkExistingRelative.hasOwnProperty("title")?e.linkExistingRelative.title:"Profile already exists?",n=e.linkExistingRelative.hasOwnProperty("select_placeholder")?e.linkExistingRelative.select_placeholder:"Select profile",i=e.linkExistingRelative.options;return`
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
  `}function Uo(){return`
    <span class="f3-close-btn">
      \xD7
    </span>
  `}function Zf(){return'<div style="height: 24px;"></div>'}function Jf(e,t){return Go(e,t)}function Qf(e,t){return Go(e,t)}function Go(e,t){let n=o(e),i=document.createElement("div");return r(),i;function r(){let a=n?Gf(e):Yf(e);i.innerHTML=a,eh(i,e,t,r),n?th(i,e):nh(i,e,r),e.onFormCreation&&e.onFormCreation({cont:i,form_creator:e})}function o(a){return"new_rel"in a}}function eh(e,t,n,i){let r=e.querySelector("form");r.addEventListener("submit",t.onSubmit),r.querySelector(".f3-cancel-btn").addEventListener("click",s),r.querySelector(".f3-close-btn").addEventListener("click",n);function s(){t.editable=!1,t.onCancel&&t.onCancel(),i()}}function th(e,t){let i=e.querySelector("form").querySelector(".f3-link-existing-relative select");i&&i.addEventListener("change",t.linkExistingRelative.onSelect)}function nh(e,t,n){let i=e.querySelector("form"),r=i.querySelector(".f3-edit-btn");r&&r.addEventListener("click",u);let o=i.querySelector(".f3-delete-btn");o&&t.onDelete&&o.addEventListener("click",t.onDelete);let a=i.querySelector(".f3-add-relative-btn");a&&t.addRelative&&a.addEventListener("click",()=>{t.addRelativeActive?t.addRelativeCancel():t.addRelative(),t.addRelativeActive=!t.addRelativeActive,n()});let s=i.querySelector(".f3-remove-relative-btn");s&&t.removeRelative&&s.addEventListener("click",()=>{t.removeRelativeActive?t.removeRelativeCancel():t.removeRelative(),t.removeRelativeActive=!t.removeRelativeActive,n()});let c=i.querySelector(".f3-link-existing-relative select");c&&c.addEventListener("change",t.linkExistingRelative.onSelect);function u(){t.editable=!t.editable,n()}}function ih(e,t,n){let i=[],r=-1;return{changed:o,back:a,forward:s,canForward:c,canBack:u};function o(){r<i.length-1&&(i=i.slice(0,r+1));let h=t();h.main_id=e.getMainId(),i.push(h),r++}function a(){u()&&(r--,d(i[r]))}function s(){c()&&(r++,d(i[r]))}function c(){return r<i.length-1}function u(){return r>0}function d(h){let f=e.getMainId();h=JSON.parse(JSON.stringify(h)),h.find(l=>l.id===f)||e.updateMainId(h.main_id),e.updateData(h),n()}}function rh(e,t){let n=S(e).append("div").attr("class","f3-history-controls");e.insertBefore(n.node(),e.firstChild);let i=n.append("button").attr("class","f3-back-button").on("click",()=>{t.back(),o()}),r=n.append("button").attr("class","f3-forward-button").on("click",()=>{t.forward(),o()});return i.html(zf()),r.html(Hf()),{back_btn:i.node(),forward_btn:r.node(),updateButtons:o,destroy:a};function o(){i.classed("disabled",!t.canBack()),r.classed("disabled",!t.canForward()),!t.canBack()&&!t.canForward()?n.style("opacity",0).style("pointer-events","none"):n.style("opacity",1).style("pointer-events","auto")}function a(){S(e).select(".f3-history-controls").remove()}}function Yo({d:e,card_dim:t,card_display:n}){return{template:`
    <g class="card-body">
      <rect width="${t.w}" height="${t.h}" class="card-body-rect" />
      ${ah({d:e,card_dim:t,card_display:n}).template}
    </g>
  `}}function oh({d:e,card_dim:t,label:n}){return{template:`
    <g class="card-body">
      <rect class="card-body-rect" width="${t.w}" height="${t.h}" />
      <text transform="translate(${t.img_w+5}, ${t.h/2})">
        <tspan font-size="18" dy="8" pointer-events="none">${n}</tspan>
      </text>
    </g>
  `}}function ah({d:e,card_dim:t,card_display:n}){return{template:`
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
  `}}function So({d:e,card_dim:t,is_new:n}){return{template:`
    <rect width="${t.w}" height="${t.h}" rx="4" ry="4" class="card-outline ${e.data.main&&!n?"card-main-outline":""} ${n?"card-new-outline":""}" />
  `}}function sh({d:e,card_dim:t}){return{template:`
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
  `}}function lh({d:e,image:t,card_dim:n,maleIcon:i,femaleIcon:r}){return{template:`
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
    `}}function tn(e,t,n){let i=document.createElementNS("http://www.w3.org/2000/svg","g");i.innerHTML=e,n?t.insertBefore(i,t.firstChild):t.appendChild(i)}var Mo={miniTree:ch,cardBody:uh,cardImage:fh};function ch(e,t){if(e.data.to_add)return;let n=t.card_dim;if(e.all_rels_displayed)return;let i=ye("svg:g").html(sh({d:e,card_dim:n}).template);return i.on("click",function(r){r.stopPropagation(),t.onMiniTreeClick?t.onMiniTreeClick.call(this,r,e):Po(t.store,{d:e})}),i.node()}function uh(e,t){let n=t.card_dim,i=ye("svg:g").html(Yo({d:e,card_dim:n,card_display:t.card_display}).template);return i.on("click",function(r){r.stopPropagation(),t.onCardClick?t.onCardClick.call(this,r,e):Po(t.store,{d:e})}),i.node()}function fh(e,t){if(e.data.to_add)return;let n=t.card_dim;return ye("svg:g").html(lh({d:e,image:e.data.data.avatar||null,card_dim:n,maleIcon:void 0,femaleIcon:void 0}).template).node()}function Eo(e,t,n=!1){e&&(n?t.insertBefore(e,t.firstChild):t.appendChild(e))}function hh(e,t,n,i){if(!t.hasOwnProperty("_toggle"))return;let r=e.querySelector(".card"),o=r.querySelector(".card-inner"),a=e.querySelector(".card").offsetWidth;e.querySelector(".card").offsetHeight;let s,c,u={};if(t.spouse){let h=t.spouse,f=h.data.main?"main":h.parent.data.id;if(s=h.data._tgdp_sp[f][t.data.id]<0,u.top=60,u.left=t.sx-t.x-30+a/2,n&&(u.top=t.sy-t.x+4,u.left=a/2+4,Math.abs(t.sx-t.y)<10&&(u.left=a-4)),c=h._toggle_id_sp?h._toggle_id_sp[t.data.id]:-1,c===-1)return}else{let h=t.data.main?"main":t.parent.data.id;s=t.data._tgdp[h]<0,u.top=-65,u.left=-30+a/2,n&&(u.top=5,u.left=-55),c=t._toggle_id}if(o.style.zIndex=1,S(r).append("div").attr("class","f3-toggle-div").attr("style","cursor: pointer; width: 60px; height: 60px;position: absolute; z-index: -1;").style("top",u.top+"px").style("left",u.left+"px").on("click",h=>{if(h.stopPropagation(),t.spouse){let f=t.spouse,l=f.data.main?"main":f.parent.data.id;f.data._tgdp_sp[l].hasOwnProperty(t.data.id)||console.error("no toggle",t,f);let p=f.data._tgdp_sp[l][t.data.id];p<0?p=new Date().getTime():p=-new Date().getTime(),f.data._tgdp_sp[l][t.data.id]=p}else{let f=t.data.main?"main":t.parent.data.id,l=t.data._tgdp[f];l<0?l=new Date().getTime():l=-new Date().getTime(),t.data._tgdp[f]=l}i()}).append("div").html(s?Bf():qf()).select("svg").classed("f3-toggle-icon",!0).style("color",s?"#585656":"#61bf52").style("padding","0"),S(r).select(".f3-toggle-icon .f3-small-circle").style("fill","#fff"),S(r).select(".f3-toggle-icon").append("text").attr("transform",s?"translate(10.6, 14.5)":"translate(4.1, 14.5)").attr("fill","#fff").attr("font-size","7px").text("C"+c),s){let h;t.is_ancestry?n?h="translate(5, -30)rotate(-90)":h="translate(0, -10)":n?h="translate(11, -22)rotate(90)":h="translate(-7, -32)rotate(180)",S(r).select(".f3-toggle-div").insert("div").html(Ho()).select("svg").attr("style","position: absolute; z-index: -1;top: 0;left: 0;border-radius: 0;").style("width","66px").style("height","112px").attr("transform",h).attr("viewBox","0 0 72 125").select("line").attr("y1",t.is_ancestry?"62":"92")}}function dh(e){let t=e.style==="default"?u:e.style==="imageCircleRect"?c:e.style==="imageCircle"?d:e.style==="imageRect"?h:e.style==="rect"?f:u;return function(y){if(this.innerHTML=`
    <div class="card ${l(y).join(" ")}" data-id="${y.tid}" style="transform: translate(-50%, -50%); pointer-events: auto;">
      ${e.mini_tree?s(y):""}
      ${e.cardInnerHtmlCreator&&!y.data._new_rel_data?e.cardInnerHtmlCreator(y):t(y)}
    </div>
    `,this.querySelector(".card").addEventListener("click",w=>e.onCardClick(w,y)),e.onCardUpdate&&e.onCardUpdate.call(this,y),e.onCardMouseenter&&S(this).select(".card").on("mouseenter",w=>e.onCardMouseenter(w,y)),e.onCardMouseleave&&S(this).select(".card").on("mouseleave",w=>e.onCardMouseleave(w,y)),y.duplicate&&v(this,y),e.duplicate_branch_toggle&&hh(this,y,e.store.state.is_horizontal,e.store.updateTree),location.origin.includes("localhost")&&(y.__node=this.querySelector(".card"),y.__label=y.data.data["first name"],y.data.to_add)){let w=y.spouse||y.coparent||null;w&&S(this).select(".card").attr("data-to-add",w.data.data["first name"])}};function n(y){return`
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
      ${e.card_display.map(w=>`<div>${w(y.data)}</div>`).join("")}
    `}function a(y){let w=[];return w.push(`data-rel-type="${y.data._new_rel_data.rel_type}"`),["son","daughter"].includes(y.data._new_rel_data.rel_type)&&w.push(`data-other-parent-id="${y.data._new_rel_data.other_parent_id}"`),`<div ${w.join(" ")}>${y.data._new_rel_data.label}</div>`}function s(y){return!e.mini_tree||y.data.to_add||y.data._new_rel_data||y.all_rels_displayed?"":`<div class="mini-tree">${Ho()}</div>`}function c(y){return y.data.data[e.cardImageField]?d(y):f(y)}function u(y){return i(y)}function d(y){return n(y)}function h(y){return i(y)}function f(y){return r(y)}function l(y){let w=[];return y.data.data.gender==="M"?w.push("card-male"):y.data.data.gender==="F"?w.push("card-female"):w.push("card-genderless"),w.push(`card-depth-${y.is_ancestry?-y.depth:y.depth}`),y.data.main&&w.push("card-main"),y.data._new_rel_data&&w.push("card-new-rel"),y.data.to_add&&w.push("card-to-add"),y.data.unknown&&w.push("card-unknown"),w}function p(){let y='style="';if(e.card_dim.w||e.card_dim.h)y+=`width: ${e.card_dim.w}px; min-height: ${e.card_dim.h}px;`,e.card_dim.height_auto?y+="height: auto;":y+=`height: ${e.card_dim.h}px;`;else return"";return y+='"',y}function g(){let y='style="position: relative;';if(e.card_dim.img_w||e.card_dim.img_h||e.card_dim.img_x||e.card_dim.img_y)y+=`width: ${e.card_dim.img_w}px; height: ${e.card_dim.img_h}px;`,y+=`left: ${e.card_dim.img_x}px; top: ${e.card_dim.img_y}px;`;else return"";return y+='"',y}function m(y){return y.data._new_rel_data?`<div class="person-icon" ${g()}>${Of()}</div>`:`<div class="person-icon" ${g()}>${e.defaultPersonIcon?e.defaultPersonIcon(y):zo()}</div>`}function _(y){return`<div class="f3-card-duplicate-tag">x${y.duplicate}</div>`}function v(y,w){S(y).on("mouseenter",R=>{S(y.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",N=>N.data.id===w.data.id)}),S(y).on("mouseleave",R=>{S(y.closest(".cards_view")).selectAll(".card_cont").select(".card").classed("f3-card-duplicate-hover",!1)})}}function Wo(e,t){if(e.querySelector("defs#f3CardDef"))return;e.insertAdjacentHTML("afterbegin",`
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
    `);function n(i,r,o){let{w:a,h:s}=i,c=r,u=o||[],d=g=>u.includes(g),h=d("lx")?"M0,0":`M0,${c} Q 0,0 5,0`,f=d("rx")?`H${a}`:`H${a-c} Q ${a},0 ${a},5`,l=d("ry")?`V${s}`:`V${s-c} Q ${a},${s} ${a-c},${s}`,p=d("ly")?"H0":`H${c} Q 0,${s} 0,${s-c}`;return`${h} ${f} ${l} ${p} z`}}function ph(e,t){e.querySelector("defs#f3CardDef")&&e.querySelector("defs#f3CardDef").remove(),Wo(e,t)}function gh(e){return e=t(e),Wo(e.svg,e.card_dim),function(n){let i=n.data.data.gender==="M"?"card-male":n.data.data.gender==="F"?"card-female":"card-genderless",r=e.card_dim,o=ye("svg:g").attr("class",`card ${i}`).attr("transform",`translate(${[-r.w/2,-r.h/2]})`);o.append("g").attr("class","card-inner").attr("clip-path","url(#card_clip)"),this.innerHTML="",this.appendChild(o.node()),o.on("click",function(a){a.stopPropagation(),e.onCardClick.call(this,a,n)}),n.data._new_rel_data?(tn(So({d:n,card_dim:r,is_new:n.data.to_add}).template,o.node(),!0),tn(oh({d:n,card_dim:r,label:n.data._new_rel_data.label}).template,this.querySelector(".card-inner"),!0),S(this.querySelector(".card-inner")).append("g").attr("class","card-edit-icon").attr("fill","currentColor").attr("transform",`translate(-1,2)scale(${r.img_h/22})`).html(Fo())):(tn(So({d:n,card_dim:r,is_new:n.data.to_add}).template,o.node(),!0),tn(Yo({d:n,card_dim:r,card_display:e.card_display}).template,this.querySelector(".card-inner"),!1),e.img&&Eo(Mo.cardImage(n,e),this.querySelector(".card")),e.mini_tree&&Eo(Mo.miniTree(n,e),this.querySelector(".card"),!0)),e.onCardUpdate&&e.onCardUpdate.call(this,n)};function t(n){let i={img:!0,mini_tree:!0,link_break:!1,card_dim:{w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5}};n||(n={});for(let r in i)typeof n[r]>"u"&&(n[r]=i[r]);return n}}function mh(e,t,n){let i=t.find(d=>d.id===e),r={};return o(i.id,"self",0),a(r),n.show_in_law&&s(r,t),c(r),r;function o(d,h,f,l=void 0){if(!d||r[d])return;h&&(r[d]=h);let g=t.find(m=>m.id===d).rels;if(h==="self")g.parents.forEach(m=>o(m,"parent",f-1,d)),(g.spouses||[]).forEach(m=>o(m,"spouse",f)),(g.children||[]).forEach(m=>o(m,"child",f+1));else if(h==="parent")g.parents.forEach(m=>o(m,"grandparent",f-1,d)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"sibling",f+1)});else if(h!=="spouse")if(h==="child")(g.children||[]).forEach(m=>o(m,"grandchild",f+1));else if(h==="sibling")(g.children||[]).forEach(m=>o(m,"nephew",f+1));else if(h==="grandparent")l||console.error(`${h} should have prev_rel_id`),g.parents.forEach(m=>o(m,"great-grandparent",f-1,d)),(g.children||[]).forEach(m=>{l&&l===m||o(m,"uncle",f+1)});else if(h.includes("grandchild"))(g.children||[]).forEach(m=>o(m,nn(h,f+1),f+1));else if(h.includes("great-grandparent"))l||console.error(`${h} should have prev_rel_id`),g.parents.forEach(m=>o(m,nn(h,f-1),f-1,d)),(g.children||[]).forEach(m=>{if(l&&l===m)return;let _=jo(f+1);_===0?o(m,"granduncle",f+1):_>0?o(m,nn("granduncle",f+1),f+1):console.error(`${h} should have great_count > -1`)});else if(h==="nephew")(g.children||[]).forEach(m=>o(m,"grandnephew",f+1));else if(h.includes("grandnephew"))(g.children||[]).forEach(m=>o(m,nn(h,f+1),f+1));else if(h==="uncle")(g.children||[]).forEach(m=>o(m,"1st Cousin",f+1));else if(h==="granduncle")(g.children||[]).forEach(m=>o(m,"1st Cousin 1x removed",f+1));else if(h.includes("great-granduncle")){let m=f+1,_=Math.abs(m);(g.children||[]).forEach(v=>o(v,`1st Cousin ${_}x removed`,m))}else h.slice(4).startsWith("Cousin")?(g.children||[]).forEach(m=>{let _=f+1,v=Math.abs(_),y=+h[0];_===0?o(m,`${li(y+1)} Cousin`,_):_<0?o(m,`${li(y+1)} Cousin ${v}x removed`,_):_>0&&o(m,`${li(y)} Cousin ${v}x removed`,_)}):console.error(`${h} not found`)}function a(d){let h=[];Object.keys(d).forEach(f=>{let l=d[f];if(l.includes("child")||l==="spouse")return;let p=Xo(i.id,f,t);if(!p)return console.error(`${t.find(g=>g.id===f).data} not found in main_ancestry`);p.is_half_kin&&h.push(f)}),h.forEach(f=>{d[f]=`Half ${d[f]}`})}function s(d,h){Object.keys(d).forEach(f=>{let l=d[f],p=h.find(g=>g.id===f);if(l==="spouse"){let g=[];p.rels.parents.forEach(m=>(u(m).rels.children||[]).forEach(_=>g.push(_))),g.forEach(m=>{d[m]||(d[m]="sibling-in-law")})}l==="sibling"&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]="sibling-in-law")}),l==="child"&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]="child-in-law")}),l==="uncle"&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]="uncle-in-law")}),l.includes("Cousin")&&(p.rels.spouses||[]).forEach(g=>{d[g]||(d[g]=`${l} in-law`)})})}function c(d){Object.keys(d).forEach(h=>{let f=d[h],p=t.find(g=>g.id===h).data.gender;if(f.includes("parent")){let m=p==="M"?"father":p==="F"?"mother":"parent";d[h]=d[h].replace("parent",m)}else if(f.includes("sibling")){let m=p==="M"?"brother":p==="F"?"sister":"sibling";d[h]=d[h].replace("sibling",m)}else if(f.includes("child")){let m=p==="M"?"son":p==="F"?"daughter":"child";d[h]=d[h].replace("child",m)}else if(f.includes("uncle")){let m=p==="M"?"uncle":p==="F"?"aunt":"aunt/uncle";d[h]=d[h].replace("uncle",m)}else if(f.includes("nephew")){let m=p==="M"?"nephew":p==="F"?"niece":"neice/nephew";d[h]=d[h].replace("nephew",m)}})}function u(d){return t.find(h=>h.id===d)}}function Xo(e,t,n){let i=c(e),r,o,a;if(d(t),h(t),s(t),!r)return null;return{found:r,is_ancestor:o,is_half_kin:a};function s(l){if(r)return;if(l===e){o=!0,r=l,a=!1;return}let g=n.find(v=>v.id===l).rels,m=u(g),_=i.find(v=>v[0]&&m[0]&&v[0]===m[0]||v[1]&&m[1]&&v[1]===m[1]);if(_){r=m.filter((v,y)=>v===_[y]),a=f(m,_);return}g.parents.forEach(v=>s(v))}function c(l){let p=[];return g(l),p;function g(m){let v=n.find(y=>y.id===m).rels;p.push(u(v)),v.parents.forEach(y=>g(y))}}function u(l){return l.parents}function d(l){let p=n.find(m=>m.id===l);i.find(m=>m[0]===p.id||m[1]===p.id)&&(o=!0,r=l,a=!1)}function h(l){(n.find(g=>g.id===e).rels.spouses||[]).includes(l)&&(r=[e,l])}function f(l,p){return l.some((g,m)=>g!==p[m])||p.some((g,m)=>g!==l[m])}}function li(e){let t=["st","nd","rd"];return t[e-1]?e+t[e-1]:e+"th"}function jo(e){return Math.abs(e)-2}function nn(e,t){let n=jo(t);return e.includes("great-")&&(e=e.split("great-")[1]),n===1?`great-${e}`:n>1?`${n}x-great-${e}`:(console.error(`${e} should have great_count > 1`),e)}function _h(e,t,n,i){var r;let o,a=i[t].toLowerCase();if(a.includes("in-law")){o=t;let I=n.find(P=>P.id===o);a.includes("sister")||a.includes("brother")?t=e:t=(r=I.rels.spouses)===null||r===void 0?void 0:r.find(P=>i[P]&&!i[P].includes("in-law"))}let s=Xo(e,t,n);if(!s)return console.error(`${t} not found in main_ancestry`);let c=s.is_ancestor?s.found:s.found[0],u=n.find(I=>I.id===c),d=De(u,m),h=d.descendants().map(I=>I.data.id),f=_(e,h),l=_(t,h);g(d);let p=d.descendants().map(I=>{let P={id:I.data.id,data:JSON.parse(JSON.stringify(I.data.data)),kinship:i[I.data.id],rels:{parents:[],spouses:[],children:[]}};return I.children&&I.children.length>0&&(P.rels.children=I.children.map(q=>q.data.id)),P});return p.length>0&&!s.is_ancestor&&!s.is_half_kin&&v(p),o&&y(p),p;function g(I){I.children=(I.children||[]).filter(P=>!!(f.includes(P.data.id)||l.includes(P.data.id))),I.children.forEach(P=>g(P)),I.children.length===0&&delete I.children}function m(I){return[...I.rels.children||[]].map(q=>n.find(L=>L.id===q)).filter(q=>q)}function _(I,P){let q=[I];return L(I),q;function L(D){n.find(x=>x.id===D).rels.parents.forEach(x=>{P.includes(x)&&(q.push(x),L(x))})}}function v(I){let P=I[0];if(!s)return console.error(`${t} not found in main_ancestry`);let q=c===s.found[0]?s.found[1]:s.found[0];P.rels.spouses=[q];let L=n.find(z=>z.id===q),D={id:L.id,data:JSON.parse(JSON.stringify(L.data)),kinship:i[L.id],rels:{spouses:[P.id],children:P.rels.children,parents:[]}};I.push(D),(P.rels.children||[]).forEach(z=>{let U=n.find(A=>A.id===z),x=I.find(A=>A.id===z);x.rels.parents=[...U.rels.parents]})}function y(I){a.includes("sister")||a.includes("brother")?R(I):w(I)}function w(I){let P=I.find(z=>z.id===t),q=o;P.rels.spouses=[q];let L=n.find(z=>z.id===q),D={id:L.id,data:JSON.parse(JSON.stringify(L.data)),kinship:i[L.id],rels:{spouses:[P.id],children:[],parents:[]}};I.push(D)}function R(I){var P;let q=I.find(A=>A.id===t),L=N(o);I.push({id:o,data:JSON.parse(JSON.stringify(L.data)),kinship:i[o],rels:{spouses:[],children:[],parents:[]}});let D=[];L.rels.parents.forEach(A=>(N(A).rels.children||[]).forEach(C=>D.push(C)));let z=(P=N(t).rels.spouses)===null||P===void 0?void 0:P.find(A=>D.includes(A));q.rels.spouses=[z];let U=N(z),x={id:U.id,data:JSON.parse(JSON.stringify(U.data)),kinship:i[U.id],rels:{spouses:[q.id],children:[],parents:[]}};I.push(x),L.rels.parents.forEach(A=>{let C=N(A),b=C.data.gender==="M"?"Father-in-law":C.data.gender==="F"?"Mother-in-law":"Parent-in-law",k={id:C.id,data:JSON.parse(JSON.stringify(C.data)),kinship:b,rels:{spouses:[],children:[z,o],parents:[]}},M=L.rels.parents.find(E=>E!==E);M&&k.rels.parents.push(M),I.unshift(k)})}function N(I){return n.find(P=>P.id===I)}}function Ko(e,t,n){let i=e.id;n.forEach(a=>{a.rels.parents.includes(i)&&(a.rels.parents[a.rels.parents.indexOf(i)]=t),a.rels.spouses&&a.rels.spouses.includes(i)&&(a.rels.spouses=a.rels.spouses.filter(s=>s!==i),a.rels.spouses.includes(t)||a.rels.spouses.push(t)),a.rels.children&&a.rels.children.includes(i)&&(a.rels.children=a.rels.children.filter(s=>s!==i),a.rels.children.includes(t)||a.rels.children.push(t))});let r=n.find(a=>a.id===t),o=n.find(a=>a.id===i);if(!o)throw new Error("New rel not found");if(!r)throw new Error("Link rel not found");if((o.rels.children||[]).forEach(a=>{r.rels.children||(r.rels.children=[]),r.rels.children.includes(a)||r.rels.children.push(a)}),(o.rels.spouses||[]).forEach(a=>{r.rels.spouses||(r.rels.spouses=[]),r.rels.spouses.includes(a)||r.rels.spouses.push(a)}),r.rels.parents.length===0)r.rels.parents=[...o.rels.parents];else{let a=r.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="M"}),s=r.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="F"}),c=o.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="M"}),u=o.rels.parents.find(d=>{var h;return((h=n.find(f=>f.id===d))===null||h===void 0?void 0:h.data.gender)==="F"});c&&(a?(console.error("link rel already has father"),r.rels.parents[r.rels.parents.indexOf(a)]=c):r.rels.parents.push(c)),u&&(s?(console.error("link rel already has mother"),r.rels.parents[r.rels.parents.indexOf(s)]=u):r.rels.parents.push(u))}n.splice(n.findIndex(a=>a.id===i),1)}function yh(e,t){let n=e._new_rel_data?t.find(s=>s.id===e._new_rel_data.rel_id):null,i=o(e,t),r=a(e,t);if(e._new_rel_data&&["son","daughter"].includes(e._new_rel_data.rel_type)){if(!n)throw new Error("Rel datum not found");r.push(...a(n,t))}return t.filter(s=>s.id!==e.id&&s.id!==n?.id&&!s._new_rel_data&&!s.to_add&&!s.unknown).filter(s=>!i.includes(s.id)).filter(s=>!r.includes(s.id)).filter(s=>!(s.rels.spouses||[]).includes(e.id));function o(s,c){let u=[];return d(s),u;function d(h){h.rels.parents.forEach(f=>{if(f){u.push(f);let l=c.find(p=>p.id===f);if(!l)throw new Error("Parent not found");d(l)}})}}function a(s,c){let u=[];return d(s),u;function d(h){(h.rels.children?[...h.rels.children]:[]).forEach(l=>{u.push(l);let p=c.find(g=>g.id===l);if(!p)throw new Error("Child not found");d(p)})}}}function vh({datum:e,store:t,fields:n,postSubmitHandler:i,addRelative:r,removeRelative:o,deletePerson:a,onCancel:s,editFirst:c,link_existing_rel_config:u,onFormCreation:d,no_edit:h,onSubmit:f,onDelete:l,canEdit:p,canDelete:g}){let m=g?g(e):!0;(p?p(e):!0)||(h=!0,m=!1);let v,y={datum_id:e.id,fields:[],onSubmit:P,onCancel:s,onFormCreation:d,no_edit:h,gender_field:w()};if(e._new_rel_data)v=Object.assign(Object.assign({},y),{title:e._new_rel_data.label,new_rel:!0,editable:!0});else{if(!r)throw new Error("addRelative is required");if(!o)throw new Error("removeRelative is required");v=Object.assign(Object.assign({},y),{onDelete:L,addRelative:()=>r.activate(e),addRelativeCancel:()=>r.onCancel(),addRelativeActive:r.is_active,removeRelative:()=>o.activate(e),removeRelativeCancel:()=>o.onCancel(),removeRelativeActive:o.is_active,editable:!1,can_delete:m})}return(e._new_rel_data||e.to_add||e.unknown)&&u&&(v.linkExistingRelative=I(e,t.getData(),u)),h?v.editable=!1:c&&(v.editable=!0),n.forEach(D=>{D.type==="rel_reference"?R(D):D.type==="select"?N(D):v.fields.push({id:D.id,type:D.type,label:D.label,initial_value:e.data[D.id]})}),v;function w(){return{id:"gender",type:"switch",label:"Gender",initial_value:e.data.gender,disabled:!1,options:[{value:"M",label:"Male"},{value:"F",label:"Female"}]}}function R(D){D.getRelLabel||console.error("getRelLabel is not set"),D.rel_type==="spouse"&&(e.rels.spouses||[]).forEach(z=>{let U=t.getDatum(z);if(!U)throw new Error("Spouse not found");let x=`${D.id}__ref__${z}`,A={id:x,type:"rel_reference",label:D.label,rel_id:z,rel_label:D.getRelLabel(U),initial_value:e.data[x],rel_type:D.rel_type};v.fields.push(A)})}function N(D){if(!D.options&&!D.optionCreator)return console.error("optionCreator or options is not set for field",D);let z={id:D.id,type:D.type,label:D.label,initial_value:e.data[D.id],placeholder:D.placeholder,options:D.options||D.optionCreator(e)};v.fields.push(z)}function I(D,z,U){if(!U)throw new Error("link_existing_rel_config is required");return{title:U.title,select_placeholder:U.select_placeholder,options:yh(D,z).map(A=>({value:A.id,label:U.linkRelLabel(A)})).sort((A,C)=>typeof A.label=="string"&&typeof C.label=="string"?A.label.localeCompare(C.label):A.label<C.label?-1:1),onSelect:q}}function P(D){f?f(D,e,z,()=>i({})):(D.preventDefault(),z(),i({}));function z(){let U=new FormData(D.target);yf(e,t.getData(),U)}}function q(D){let z=D.target.value;i({link_rel_id:z})}function L(){l?l(e,()=>a(),()=>i({delete:!0})):(a(),i({delete:!0}))}}function xh(e,t){t.forEach(n=>{let i=n._new_rel_data;i&&i.rel_type==="spouse"&&(n.data.gender=n.data.gender==="M"?"F":"M")})}function wh(e){for(let t=e.length-1;t>=0;t--){let n=e[t];n._new_rel_data&&(e.forEach(i=>{i.rels.parents.includes(n.id)&&i.rels.parents.splice(i.rels.parents.indexOf(n.id),1),i.rels.children&&i.rels.children.includes(n.id)&&i.rels.children.splice(i.rels.children.indexOf(n.id),1),i.rels.spouses&&i.rels.spouses.includes(n.id)&&i.rels.spouses.splice(i.rels.spouses.indexOf(n.id),1)}),e.splice(t,1))}}function bh(e,t,n,i){let r={parent:!0,spouse:!0,child:!0};i&&(r=Object.assign(r,i(e))),e.rels.spouses||(e.rels.spouses=[]),e.rels.children||(e.rels.children=[]),r.parent&&o(),r.spouse&&(a(),s()),r.child&&c();function o(){let u=e.rels.parents,d=u.find(p=>{var g;return((g=t.find(m=>m.id===p))===null||g===void 0?void 0:g.data.gender)==="M"}),h=u.find(p=>{var g;return((g=t.find(m=>m.id===p))===null||g===void 0?void 0:g.data.gender)==="F"});if(u.length<2&&!d){let p=we({data:{gender:"M"},rels:{children:[e.id]}});p._new_rel_data={rel_type:"father",label:n.father,rel_id:e.id},e.rels.parents.push(p.id),t.push(p)}if(u.length<2&&!h){let p=we({data:{gender:"F"},rels:{children:[e.id]}});p._new_rel_data={rel_type:"mother",label:n.mother,rel_id:e.id},e.rels.parents.push(p.id),t.push(p)}let f=t.find(p=>p.id===e.rels.parents[0]),l=t.find(p=>p.id===e.rels.parents[1]);f.rels.spouses||(f.rels.spouses=[]),l.rels.spouses||(l.rels.spouses=[]),f.rels.spouses.includes(l.id)||f.rels.spouses.push(l.id),l.rels.spouses.includes(f.id)||l.rels.spouses.push(f.id),f.rels.children||(f.rels.children=[]),l.rels.children||(l.rels.children=[]),f.rels.children.includes(e.id)||f.rels.children.push(e.id),l.rels.children.includes(e.id)||l.rels.children.push(e.id)}function a(){if(e.rels.spouses||(e.rels.spouses=[]),e.rels.children){let u;e.rels.children.forEach(d=>{let h=t.find(f=>f.id===d);if(h.rels.parents.length===1){let l=t.find(p=>p.id===h.rels.parents[0]).data.gender==="M"?"F":"M";u||(u=we({data:{gender:l},rels:{spouses:[e.id]}})),u._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},u.rels.children.push(h.id),e.rels.spouses.push(u.id),h.rels.parents.push(u.id),t.push(u)}})}}function s(){e.rels.spouses||(e.rels.spouses=[]);let u=e.data.gender==="M"?"F":"M",d=we({data:{gender:u},rels:{spouses:[e.id]}});d._new_rel_data={rel_type:"spouse",label:n.spouse,rel_id:e.id},e.rels.spouses.push(d.id),t.push(d)}function c(){e.rels.children||(e.rels.children=[]),e.rels.spouses||(e.rels.spouses=[]),e.rels.spouses.forEach(u=>{let d=t.find(l=>l.id===u);d.rels.children||(d.rels.children=[]);let h=we({data:{gender:"M"},rels:{parents:[e.id,d.id]}});h._new_rel_data={rel_type:"son",label:n.son,other_parent_id:d.id,rel_id:e.id},d.rels.children.push(h.id),e.rels.children.push(h.id),t.push(h);let f=we({data:{gender:"F"},rels:{parents:[e.id,d.id]}});f._new_rel_data={rel_type:"daughter",label:n.daughter,other_parent_id:d.id,rel_id:e.id},d.rels.children.push(f.id),e.rels.children.push(f.id),t.push(f)})}return t}var Ch=(e,t,n)=>new ci(e,t,n),ci=class{constructor(t,n,i){return this.store=t,this.onActivate=n,this.cancelCallback=i,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this.addRelLabels=this.addRelLabelsDefault(),this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;this.datum=t;let i=this.datum.data.gender;bh(t,this.getStoreData(),this.addRelLabels,this.canAdd),n.updateTree({}),this.onChange=r,this.onCancel=()=>o(this);function r(a,s){a?._new_rel_data?s?.link_rel_id?Ko(a,s.link_rel_id,n.getData()):delete a._new_rel_data:a.id===t.id?a.data.gender!==i&&(i=a.data.gender,xh(a,n.getData())):console.error("Something went wrong")}function o(a){a.is_active&&(a.is_active=!1,a.store.state.one_level_rels=!1,a.cleanUp(),a.cancelCallback(a.datum),a.datum=null,a.onChange=null,a.onCancel=null)}}setAddRelLabels(t){if(typeof t!="object"){console.error("add_rel_labels must be an object");return}for(let n in t){let i=n;this.addRelLabels[i]=t[i]}return this}setCanAdd(t){return this.canAdd=t,this}addRelLabelsDefault(){return{father:"Add Father",mother:"Add Mother",spouse:"Add Spouse",son:"Add Son",daughter:"Add Daughter"}}getStoreData(){return this.store.getData()}cleanUp(t){return t||(t=this.store.getData()),wh(t),t}},kh=(e,t,n,i)=>new ui(e,t,n,i),ui=class{constructor(t,n,i,r){return this.store=t,this.onActivate=n,this.cancelCallback=i,this.modal=r,this.datum=null,this.onChange=null,this.onCancel=null,this.is_active=!1,this}activate(t){this.is_active&&this.onCancel(),this.onActivate(),this.is_active=!0,this.store.state.one_level_rels=!0;let n=this.store;n.updateTree({}),this.datum=t,this.onChange=i.bind(this),this.onCancel=r.bind(this);function i(o,a){let s=f(o),c=t.rels;s==="parent"?u.call(this):s==="spouse"?d.call(this):s==="children"&&h.call(this);function u(){let l=o.data.id,p=n.getDatum(l);if(!p)throw new Error("Parent not found");if(!p.rels.children)throw new Error("Parent has no children");p.rels.children=p.rels.children.filter(g=>g!==t.id),c.parents=c.parents.filter(g=>g!==l),a()}function d(){let l=o.data;p()?g.call(this):m.call(this,!0);function p(){return(l.rels.children||[]).some(v=>{let y=n.getDatum(v);if(!y)throw new Error("Child not found");return!!y.rels.parents.includes(l.id)})}function g(){let _=t.data.gender==="M"?"f3-male-bg":t.data.gender==="F"?"f3-female-bg":null,v=l.data.gender==="M"?"f3-male-bg":l.data.gender==="F"?"f3-female-bg":null,y=ye("div").html(`
            <p>You are removing a spouse relationship. Since there are shared children, please choose which parent should keep them in the family tree.</p>
            <div class="f3-modal-options">
              <button data-option="assign-to-current" class="f3-btn ${_}">Keep children with current person</button>
              <button data-option="assign-to-spouse" class="f3-btn ${v}">Keep children with spouse</button>
            </div>
          `);y.selectAll('[data-option="assign-to-current"]').on("click",()=>{m(!0),this.modal.close()}),y.selectAll('[data-option="assign-to-spouse"]').on("click",()=>{m(!1),this.modal.close()}),this.modal.activate(y.node())}function m(_){o.data.rels.spouses=o.data.rels.spouses.filter(w=>w!==t.id),c.spouses=c.spouses.filter(w=>w!==o.data.id);let v=_?t:o.data,y=_?o.data:t;(c.children||[]).forEach(w=>{let R=n.getDatum(w);if(!R)throw new Error("Child not found");R.rels.parents.includes(y.id)&&(R.rels.parents=R.rels.parents.filter(N=>N!==y.id))}),y.rels.children&&(y.rels.children=y.rels.children.filter(w=>!(v.rels.children||[]).includes(w))),a()}}function h(){if(!c.children)throw new Error("Children not found");c.children=c.children.filter(l=>l!==o.data.id),o.data.rels.parents=o.data.rels.parents.filter(l=>l!==t.id),a()}function f(l){if(l.is_ancestry){if(t.rels.parents.includes(l.data.id))return"parent"}else if(l.spouse){if(!t.rels.spouses)throw new Error("Spouses not found");if(t.rels.spouses.includes(l.data.id))return"spouse"}else{if(!t.rels.children)throw new Error("Children not found");if(t.rels.children.includes(l.data.id))return"children"}return null}}function r(){if(this.is_active){if(this.is_active=!1,this.store.state.one_level_rels=!1,!this.datum)throw new Error("Datum not found");this.cancelCallback(this.datum),this.datum=null,this.onChange=null,this.onCancel=null}}}};function Sh(e){return new fi(e)}var fi=class{constructor(t){this.cont=t,this.active=!1,this.onClose=null,this.modal_cont=S(this.cont).append("div").attr("class","f3-modal").node(),S(this.modal_cont).style("display","none"),this.create()}create(){let t=S(this.modal_cont);t.html(`
      <div class="f3-modal-content">
        <span class="f3-modal-close">&times;</span>
        <div class="f3-modal-content-inner"></div>
        <div class="f3-modal-content-bottom"></div>
      </div>
    `),t.select(".f3-modal-close").on("click",()=>{this.close()}),t.on("click",n=>{n.target==t.node()&&this.close()})}activate(t,{boolean:n,onAccept:i,onCancel:r}={}){this.reset();let o=S(this.modal_cont).select(".f3-modal-content-inner").node();if(typeof t=="string"?o.innerHTML=t:o.appendChild(t),n){if(!i)throw new Error("onAccept is required");if(!r)throw new Error("onCancel is required");S(this.modal_cont).select(".f3-modal-content-bottom").html(`
        <button class="f3-modal-accept f3-btn">Accept</button>
        <button class="f3-modal-cancel f3-btn">Cancel</button>
      `),S(this.modal_cont).select(".f3-modal-accept").on("click",()=>{i(),this.reset(),this.close()}),S(this.modal_cont).select(".f3-modal-cancel").on("click",()=>{this.close()}),this.onClose=r}this.open()}reset(){this.onClose=null,S(this.modal_cont).select(".f3-modal-content-inner").html(""),S(this.modal_cont).select(".f3-modal-content-bottom").html("")}open(){this.modal_cont.style.display="block",this.active=!0}close(){this.modal_cont.style.display="none",this.active=!1,this.onClose&&this.onClose()}},Mh=(e,t)=>new hi(e,t),hi=class{constructor(t,n){return this.cont=t,this.store=n,this.fields=[{type:"text",label:"first name",id:"first name"},{type:"text",label:"last name",id:"last name"},{type:"text",label:"birthday",id:"birthday"},{type:"text",label:"avatar",id:"avatar"}],this.is_fixed=!0,this.no_edit=!1,this.onChange=null,this.editFirst=!1,this.postSubmit=null,this.onFormCreation=null,this.createFormEdit=null,this.createFormNew=null,this.formCont=this.getFormContDefault(),this.modal=this.setupModal(),this.addRelativeInstance=this.setupAddRelative(),this.removeRelativeInstance=this.setupRemoveRelative(),this.history=this.createHistory(),this}open(t){t.rels||(t=t.data),this.addRelativeInstance.is_active?n(this):this.removeRelativeInstance.is_active?i(this,this.store.getTreeDatum(t.id)):this.cardEditForm(t);function n(r){t._new_rel_data?r.cardEditForm(t):(r.addRelativeInstance.onCancel(),r.cardEditForm(t),r.store.updateMainId(t.id),r.store.updateTree({}))}function i(r,o){if(!o)throw new Error("Tree datum not found");if(!r.removeRelativeInstance.datum)throw new Error("Remove relative datum not found");if(!r.removeRelativeInstance.onCancel)throw new Error("Remove relative onCancel not found");if(!r.removeRelativeInstance.onChange)throw new Error("Remove relative onChange not found");if(t.id===r.removeRelativeInstance.datum.id)r.removeRelativeInstance.onCancel(),r.cardEditForm(t);else{let a=function(){r.removeRelativeInstance.onCancel(),r.updateHistory(),r.store.updateTree({})};r.removeRelativeInstance.onChange(o,a.bind(r))}}}setupAddRelative(){return Ch(this.store,()=>t(this),i=>n(this,i));function t(i){i.removeRelativeInstance.is_active&&i.removeRelativeInstance.onCancel()}function n(i,r){i.store.updateMainId(r.id),i.store.updateTree({}),i.openFormWithId(r.id)}}setupRemoveRelative(){return kh(this.store,t.bind(this),n.bind(this),this.modal);function t(){this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),i(this.cont,!0)}function n(r){i(this.cont,!1),this.store.updateMainId(r.id),this.store.updateTree({}),this.openFormWithId(r.id)}function i(r,o){S(r).select("#f3Canvas").classed("f3-remove-relative-active",o)}}createHistory(){let t=ih(this.store,this._getStoreDataCopy.bind(this),r.bind(this)),n=this.cont.querySelector(".f3-nav-cont");if(!n)throw new Error("Nav cont not found");let i=rh(n,t);return t.changed(),i.updateButtons(),Object.assign(Object.assign({},t),{controls:i});function r(){var o;console.log("historyUpdateTree"),this.addRelativeInstance.is_active&&this.addRelativeInstance.onCancel(),this.removeRelativeInstance.is_active&&this.removeRelativeInstance.onCancel(),this.store.updateTree({initial:!1}),this.history.controls.updateButtons(),this.openFormWithId((o=this.store.getMainDatum())===null||o===void 0?void 0:o.id),this.onChange&&this.onChange()}}openWithoutRelCancel(t){this.cardEditForm(t)}getFormContDefault(){let t=S(this.cont).select("div.f3-form-cont").node();return t||(t=S(this.cont).append("div").classed("f3-form-cont",!0).node()),{el:t,populate(n){t.innerHTML="",t.appendChild(n)},open(){S(t).classed("opened",!0)},close(){S(t).classed("opened",!1).html("")}}}setFormCont(t){return this.formCont=t,this}cardEditForm(t){let n={},i=t?._new_rel_data;i?n.onCancel=()=>this.addRelativeInstance.onCancel():(n.addRelative=this.addRelativeInstance,n.removeRelative=this.removeRelativeInstance,n.deletePerson=()=>{Lo(t,this.store.getData()),this.openFormWithId(this.store.getLastAvailableMainDatum().id),this.store.updateTree({})});let r=vh(Object.assign({store:this.store,datum:t,postSubmitHandler:s=>a(this,s),fields:this.fields,onCancel:()=>{},editFirst:this.editFirst,no_edit:this.no_edit,link_existing_rel_config:this.link_existing_rel_config,onFormCreation:this.onFormCreation,onSubmit:this.onSubmit,onDelete:this.onDelete,canEdit:this.canEdit,canDelete:this.canDelete},n)),o=i?(this.createFormNew||Jf)(r,this.closeForm.bind(this)):(this.createFormEdit||Qf)(r,this.closeForm.bind(this));this.formCont.populate(o),this.openForm();function a(s,c){if(s.addRelativeInstance.is_active){s.addRelativeInstance.onChange(t,c),s.postSubmit&&s.postSubmit(t,s.store.getData());let u=s.addRelativeInstance.datum;if(!u)throw new Error("Active datum not found");s.store.updateMainId(u.id),s.openWithoutRelCancel(u)}else(t.to_add||t.unknown)&&c?.link_rel_id?(Ko(t,c.link_rel_id,s.store.getData()),s.store.updateMainId(c.link_rel_id),s.openFormWithId(c.link_rel_id)):c?.delete||(s.postSubmit&&s.postSubmit(t,s.store.getData()),s.openFormWithId(t.id));s.is_fixed||s.closeForm(),s.store.updateTree({}),s.updateHistory()}}openForm(){this.formCont.open()}closeForm(){this.formCont.close(),this.store.updateTree({})}fixed(){return this.is_fixed=!0,this.formCont.el&&S(this.formCont.el).style("position","relative"),this}absolute(){return this.is_fixed=!1,this.formCont.el&&S(this.formCont.el).style("position","absolute"),this}setCardClickOpen(t){return t.setOnCardClick((n,i)=>{this.isAddingRelative()?this.open(i.data):this.isRemovingRelative()?this.open(i.data):(this.open(i.data),t.onCardClickDefault(n,i))}),this}openFormWithId(t){if(t){let n=this.store.getDatum(t);if(!n)throw new Error("Datum not found");this.openWithoutRelCancel(n)}else{let n=this.store.getMainDatum();if(!n)throw new Error("Main datum not found");this.openWithoutRelCancel(n)}}setNoEdit(){return this.no_edit=!0,this}setEdit(){return this.no_edit=!1,this}setFields(t){let n=[];if(!Array.isArray(t))return console.error("fields must be an array"),this;for(let i of t)typeof i=="string"?n.push({type:"text",label:i,id:i}):typeof i=="object"?i.id?n.push(i):console.error("fields must be an array of objects with id property"):console.error("fields must be an array of strings or objects");return this.fields=n,this}setOnChange(t){return this.onChange=t,this}setCanEdit(t){return this.canEdit=t,this}setCanDelete(t){return this.canDelete=t,this}setCanAdd(t){return this.addRelativeInstance.setCanAdd(t),this}addRelative(t){return t||(t=this.store.getMainDatum()),this.addRelativeInstance.activate(t),this}setupModal(){return Sh(this.cont)}setEditFirst(t){return this.editFirst=t,this}isAddingRelative(){return this.addRelativeInstance.is_active}isRemovingRelative(){return this.removeRelativeInstance.is_active}setAddRelLabels(t){return this.addRelativeInstance.setAddRelLabels(t),this}setLinkExistingRelConfig(t){return this.link_existing_rel_config=t,this}setOnFormCreation(t){return this.onFormCreation=t,this}setCreateFormEdit(t){return this.createFormEdit=t,this}setCreateFormNew(t){return this.createFormNew=t,this}_getStoreDataCopy(){let t=JSON.parse(JSON.stringify(this.store.getData()));return this.addRelativeInstance.is_active&&(t=this.addRelativeInstance.cleanUp(t)),t=wf(t),t}getStoreDataCopy(){return this.exportData()}exportData(){let t=this._getStoreDataCopy();return t=Ku(t,this.store.state.legacy_format),t}getDataJson(){return JSON.stringify(this.exportData(),null,2)}updateHistory(){this.history&&(this.history.changed(),this.history.controls.updateButtons()),this.onChange&&this.onChange()}setPostSubmit(t){return this.postSubmit=t,this}setOnSubmit(t){return this.onSubmit=t,this}setOnDelete(t){return this.onDelete=t,this}destroy(){return this.history.controls.destroy(),this.history=null,this.formCont.el&&S(this.formCont.el).remove(),this.addRelativeInstance.onCancel&&this.addRelativeInstance.onCancel(),this.store.updateTree({}),this}};function Eh(e,t,n){let i=[];t.data.forEach(f=>{f.coparent&&f.data.data.gender==="F"&&i.push({nodes:[f,f.coparent],id:`${f.data.id}--${f.coparent.data.id}`}),f.spouses&&f.spouses.forEach(l=>i.push({nodes:[l,f],id:`${l.data.id}--${f.data.id}`}))});let r=S(e).select(".links_view").selectAll("g.link-text").data(i,f=>f.id),o=r.exit(),a=r.enter().append("g").attr("class","link-text"),s=a.merge(r),c=(f,l)=>f.spouse&&f.data.data.gender==="F"?f.x-n.node_separation/2:l.spouse&&l.data.data.gender==="M"?l.x+n.node_separation/2:Math.min(f.x,l.x)+n.node_separation/2;o.each(h),a.each(u),s.each(d);function u(f){let[l,p]=f.nodes,g=S(this);g.attr("transform",`translate(${c(l,p)}, ${l.y-3})`).style("opacity",0),g.append("text").style("font-size","12px").style("fill","#fff").style("text-anchor","middle")}function d(f){let[l,p]=f.nodes,g=S(this),m=n.initial?_t(t,l,n.transition_time):0;g.select("text").text(n.linkSpouseText(l,p)),g.transition("text").duration(n.transition_time).delay(m).attr("transform",`translate(${c(l,p)}, ${l.y-3})`),g.transition("text-op").duration(100).delay(m+n.transition_time).style("opacity",1)}function h(f){let l=S(this);l.transition("text").duration(100).style("opacity",0).on("end",()=>l.remove())}}function Ah(e,t,n={}){return new di(e,t,n)}var di=class{constructor(t,n,i={}){this.cont=t,this.options=[],this.onSelect=n,this.config=i,this.autocomplete_cont=S(this.cont).append("div").attr("class","f3-autocomplete-cont").node(),this.create()}create(){var t;let n=this;S(this.autocomplete_cont).html(`
      <div class="f3-autocomplete">
        <div class="f3-autocomplete-input-cont">
          <input type="text" placeholder="${((t=this.config)===null||t===void 0?void 0:t.placeholder)||"Search"}">
          <span class="f3-autocomplete-toggle">${Vf()}</span>
        </div>
        <div class="f3-autocomplete-items" tabindex="0"></div>
      </div>
    `);let i=S(this.autocomplete_cont).select(".f3-autocomplete"),r=i.select("input"),o=i.select(".f3-autocomplete-items");i.on("focusout",()=>{setTimeout(()=>{i.node().contains(document.activeElement)||s()},200)}),r.on("focus",()=>{u(),a()}).on("input",a).on("keydown",d),o.on("wheel",h=>h.stopPropagation()),i.select(".f3-autocomplete-toggle").on("click",h=>{h.stopPropagation();let f=i.classed("active");i.classed("active",!f),f?s():(r.node().focus(),a())});function a(){i.classed("active",!0);let h=r.property("value"),f=n.options.filter(g=>g.label.toLowerCase().includes(h.toLowerCase()));f.forEach(l),f.sort(p),c(f);function l(g){let m=g.label.toLowerCase().indexOf(h.toLowerCase());m!==-1?g.label_html=_():g.label_html=g.label;function _(){return g.label.substring(0,m)+"<strong>"+g.label.substring(m,m+h.length)+"</strong>"+g.label.substring(m+h.length)}}function p(g,m){return g.label<m.label?-1:g.label>m.label?1:0}}function s(){i.classed("active",!1),c([])}function c(h){o.selectAll("div.f3-autocomplete-item").data(h,l=>l?.value).join("div").attr("class","f3-autocomplete-item").on("click",(l,p)=>{n.onSelect(p.value)}).html(l=>l.optionHtml?l.optionHtml(l):f(l));function f(l){return`<div class="${l.class?l.class:""}">${l.label_html}</div>`}}function u(){n.options=n.getOptions()}function d(h){let f=o.selectAll("div.f3-autocomplete-item").nodes(),l=f.findIndex(g=>S(g).classed("f3-selected"));if(h.key==="ArrowDown"){h.preventDefault();let g=l<f.length-1?l+1:0;p(f,g)}else if(h.key==="ArrowUp"){h.preventDefault();let g=l>0?l-1:f.length-1;p(f,g)}else if(h.key==="Enter"&&l!==-1){h.preventDefault();let g=S(f[l]).datum();g&&n.onSelect(g.value)}function p(g,m){g.forEach(_=>S(_).classed("f3-selected",!1)),g[m]&&(S(g[m]).classed("f3-selected",!0),g[m].scrollIntoView({block:"nearest"}))}}}setOptionsGetter(t){return this.getOptions=t,this}setOptionsGetterPerson(t,n){return this.getOptions=()=>{let o=[];return t().forEach(s=>{s.to_add||s.unknown||s._new_rel_data||o.find(c=>c.value===s.id)||o.push({label:n(s),value:s.id,optionHtml:i(s)})}),o},this;function i(o){let a=!Oo(o,t());return s=>`
        <div>
          <span style="float: left; width: 10px; height: 10px; margin-right: 10px;" class="f3-${r(o)}-color">${zo()}</span>
          <span>${s.label_html}</span>
          ${a?`<span style="float: right; width: 10px; height: 10px; margin-left: 5px;" title="This profile is not connected to the main profile">${Uf()}</span>`:""}
        </div>
      `}function r(o){return o.data.gender==="M"?"male":o.data.gender==="F"?"female":"genderless"}}destroy(){this.autocomplete_cont.remove()}};function Zo(e){let t=[];return Array.isArray(e)?e.forEach(n=>{typeof n=="function"?t.push(n):typeof n=="string"?t.push(i=>i.data[n]):Array.isArray(n)&&t.push(i=>n.map(r=>i.data[r]).join(" "))}):typeof e=="function"?t.push(e):typeof e=="string"&&t.push(n=>n.data[e]),t}function Th(e,t,n,i){let r=n.is_ancestry,o=t.data(),a=[],s=[];if(r){let h=[],f=n,l=0;for(;f!==i&&l<100;){l++;let g=o.find(m=>m.spouse===!0&&(m.source===f||m.target===f));if(g){let m=o.filter(v=>Array.isArray(v.target)&&v.target.includes(g.source)&&v.target.includes(g.target)),_=d(m,i);if(!_)break;h.push(g),h.push(_),f=_.source}else{let m=o.filter(v=>Array.isArray(v.target)&&v.target.includes(f)),_=d(m,i);if(!_)break;h.push(_),f=_.source}}t.each(function(g){h.includes(g)&&a.push({link:g,node:this})});let p=u(n,h);e.each(function(g){p.includes(g)&&s.push({card:g,node:this})})}else if(n.spouse&&n.spouse.data===i.data){t.each(function(f){f.target===n&&a.push({link:f,node:this})});let h=[i,n];e.each(function(f){h.includes(f)&&s.push({card:f,node:this})})}else if(n.sibling){t.each(function(f){if(!Array.isArray(n.parents))throw new Error("datum.parents is not an array");f.source===n&&a.push({link:f,node:this}),f.source===i&&Array.isArray(f.target)&&f.target.length===2&&a.push({link:f,node:this}),n.parents.includes(f.source)&&!Array.isArray(f.target)&&n.parents.includes(f.target)&&a.push({link:f,node:this})});let h=[i,n,...n.parents||[]];e.each(function(f){h.includes(f)&&s.push({card:f,node:this})})}else{let h=[],f=n,l=0;for(;f!==i&&l<100;){l++;let g=o.find(m=>m.target===f&&Array.isArray(m.source));if(g){let m=o.find(_=>_.spouse===!0&&c([_.source,_.target],g.source));h.push(g),h.push(m),m?f=m.source:f=g.source[0]}else{let m=o.find(_=>_.target===f&&!Array.isArray(_.source));if(!m)break;h.push(m),f=m.source}}t.each(function(g){h.includes(g)&&a.push({link:g,node:this})});let p=u(i,h);e.each(function(g){p.includes(g)&&s.push({card:g,node:this})})}return{cards_node_to_main:s,links_node_to_main:a};function c(h,f){return h.every(l=>f.some(p=>l===p))}function u(h,f){let l=f.filter(m=>m).reduce((m,_)=>(Array.isArray(_.target)?m.push(..._.target):m.push(_.target),Array.isArray(_.source)?m.push(..._.source):m.push(_.source),m),[]),p=[i,n];return g(h),p;function g(m){m.data.rels.children&&m.data.rels.children.forEach(_=>{let v=l.find(y=>y.data.id===_);v&&(p.push(v),g(v))})}}function d(h,f){return h.length===0?null:h.length===1?h[0]:h.find(l=>l.source===f)}}function Ao(e,t){return new $h(e,t)}var $h=class{constructor(t,n){return this.cont=t,this.svg=this.cont.querySelector("svg.main_svg"),this.store=n,this.card_display=[i=>`${i.data["first name"]} ${i.data["last name"]}`],this.cardImageField="avatar",this.onCardClick=this.onCardClickDefault,this.style="default",this.mini_tree=!1,this.card_dim={},this}getCard(){return dh({store:this.store,card_display:this.card_display,cardImageField:this.cardImageField,defaultPersonIcon:this.defaultPersonIcon,onCardClick:this.onCardClick,style:this.style,mini_tree:this.mini_tree,onCardUpdate:this.onCardUpdate,card_dim:this.card_dim,empty_card_label:this.store.state.single_parent_empty_card_label||"",unknown_card_label:this.store.state.unknown_card_label||"",cardInnerHtmlCreator:this.cardInnerHtmlCreator,duplicate_branch_toggle:this.store.state.duplicate_branch_toggle,onCardMouseenter:this.onCardMouseenter?this.onCardMouseenter.bind(this):void 0,onCardMouseleave:this.onCardMouseleave?this.onCardMouseleave.bind(this):void 0})}setCardDisplay(t){return this.card_display=Zo(t),this}setCardImageField(t){return this.cardImageField=t,this}setDefaultPersonIcon(t){return this.defaultPersonIcon=t,this}setOnCardClick(t){return this.onCardClick=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setStyle(t){return this.style=t,this}setMiniTree(t){return this.mini_tree=t,this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let i=t[n];if(typeof i!="number"&&typeof i!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=i}return this}resetCardDim(){return this.card_dim={},this}setCardInnerHtmlCreator(t){return this.cardInnerHtmlCreator=t,this}setOnHoverPathToMain(){return this.onCardMouseenter=this.onEnterPathToMain.bind(this),this.onCardMouseleave=this.onLeavePathToMain.bind(this),this}unsetOnHoverPathToMain(){return this.onCardMouseenter=void 0,this.onCardMouseleave=void 0,this}onEnterPathToMain(t,n){this.to_transition=n.data.id;let i=this.store.getTreeMainDatum(),r=S(this.cont).select("div.cards_view").selectAll(".card_cont"),o=S(this.cont).select("svg.main_svg .links_view").selectAll(".link"),{cards_node_to_main:a,links_node_to_main:s}=Th(r,o,n,i);return a.forEach(c=>{let u=Math.abs(n.depth-c.card.depth)*200;S(c.node.querySelector("div.card-inner")).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&S(c.node.querySelector("div.card-inner")).classed("f3-path-to-main",!0))}),s.forEach(c=>{let u=Math.abs(n.depth-c.link.depth)*200;S(c.node).transition().duration(0).delay(u).on("end",()=>this.to_transition===n.data.id&&S(c.node).classed("f3-path-to-main",!0))}),this}onLeavePathToMain(t,n){return this.to_transition=!1,S(this.cont).select("div.cards_view").selectAll("div.card-inner").classed("f3-path-to-main",!1),S(this.cont).select("svg.main_svg .links_view").selectAll(".link").classed("f3-path-to-main",!1),this}};function To(e,t){return new Ih(e,t)}var Ih=class{constructor(t,n){return this.cont=t,this.store=n,this.svg=this.cont.querySelector("svg.main_svg"),this.card_dim={w:220,h:70,text_x:75,text_y:15,img_w:60,img_h:60,img_x:5,img_y:5},this.card_display=[],this.mini_tree=!0,this.link_break=!1,this.onCardClick=this.onCardClickDefault.bind(this),this}getCard(){return gh({store:this.store,svg:this.svg,card_dim:this.card_dim,card_display:this.card_display,mini_tree:this.mini_tree,link_break:this.link_break,onCardClick:this.onCardClick,onCardUpdate:this.onCardUpdate})}setCardDisplay(t){return this.card_display=Zo(t),this}setCardDim(t){if(typeof t!="object")return console.error("card_dim must be an object"),this;for(let n in t){let i=t[n];if(typeof i!="number"&&typeof i!="boolean")return console.error(`card_dim.${n} must be a number or boolean`),this;n==="width"&&(n="w"),n==="height"&&(n="h"),n==="img_width"&&(n="img_w"),n==="img_height"&&(n="img_h"),n==="img_x"&&(n="img_x"),n==="img_y"&&(n="img_y"),this.card_dim[n]=i}return ph(this.svg,this.card_dim),this}setOnCardUpdate(t){return this.onCardUpdate=t,this}setMiniTree(t){return this.mini_tree=t,this}setLinkBreak(t){return this.link_break=t,this}onCardClickDefault(t,n){this.store.updateMainId(n.data.id),this.store.updateTree({})}setOnCardClick(t){return this.onCardClick=t,this}};function rn(e,t){return new pi(e,t)}var pi=class{constructor(t,n){this.getCard=null,this.transition_time=2e3,this.linkSpouseText=null,this.personSearch=null,this.is_card_html=!1,this.beforeUpdate=null,this.afterUpdate=null,this.cont=Rh(t);let{svg:i}=Io(this.cont);this.svg=i,Dh(this.cont);let r=n&&n.length>0?n[0].id:"";return this.store=this.createStore(n,r),this.setOnUpdate(),this.editTreeInstance=null,this}createStore(t,n){return Qu({data:t,main_id:n,node_separation:250,level_separation:150,single_parent_empty_card:!0,is_horizontal:!1})}setOnUpdate(){this.store.setOnUpdate(t=>{this.beforeUpdate&&this.beforeUpdate(t),t=Object.assign({transition_time:this.store.state.transition_time},t||{}),this.is_card_html&&(t=Object.assign({},t||{},{cardHtml:!0})),mf(this.store.getTree(),this.svg,this.getCard(),t||{}),this.linkSpouseText&&Eh(this.svg,this.store.getTree(),Object.assign({},t||{},{linkSpouseText:this.linkSpouseText,node_separation:this.store.state.node_separation})),this.afterUpdate&&this.afterUpdate(t)})}updateTree(t={initial:!1}){return this.store.updateTree(t),this}updateData(t){return this.store.updateData(t),this}setCardYSpacing(t){return typeof t!="number"?(console.error("card_y_spacing must be a number"),this):(this.store.state.level_separation=t,this)}setCardXSpacing(t){return typeof t!="number"?(console.error("card_x_spacing must be a number"),this):(this.store.state.node_separation=t,this)}setOrientationVertical(){return this.store.state.is_horizontal=!1,this}setOrientationHorizontal(){return this.store.state.is_horizontal=!0,this}setShowSiblingsOfMain(t){return this.store.state.show_siblings_of_main=t,this}setModifyTreeHierarchy(t){return this.store.state.modifyTreeHierarchy=t,this}setPrivateCardsConfig(t){return this.store.state.private_cards_config=t,this}setLinkSpouseText(t){return this.linkSpouseText=t,this}setSingleParentEmptyCard(t,{label:n="Unknown"}={}){return this.store.state.single_parent_empty_card=t,this.store.state.single_parent_empty_card_label=n,this.editTreeInstance&&this.editTreeInstance.addRelativeInstance.is_active&&this.editTreeInstance.addRelativeInstance.onCancel(),gi(this.store.getData()||[]),this}setCard(t){if(t===Ao)return this.setCardHtml();if(t===To)return this.setCardSvg();throw new Error("Card must be an instance of cardHtml or cardSvg")}setCardHtml(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!0,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="block";let n=Ao(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setCardSvg(){let t=this.cont.querySelector("#htmlSvg");if(!t)throw new Error("htmlSvg not found");this.is_card_html=!1,this.svg.querySelector(".cards_view").innerHTML="",t.style.display="none";let n=To(this.cont,this.store);return this.getCard=()=>n.getCard(),n}setTransitionTime(t){return this.store.state.transition_time=t,this}setSortChildrenFunction(t){return this.store.state.sortChildrenFunction=t,this}setSortSpousesFunction(t){return this.store.state.sortSpousesFunction=t,this}setAncestryDepth(t){return this.store.state.ancestry_depth=t,this}setProgenyDepth(t){return this.store.state.progeny_depth=t,this}getMaxDepth(t){return Uu(t,this.store.getData())}calculateKinships(t,n={}){return mh(t,this.store.getData(),n)}getKinshipsDataStash(t,n){return _h(t,n,this.store.getData(),this.calculateKinships(t))}setDuplicateBranchToggle(t){return this.store.state.duplicate_branch_toggle=t,this}editTree(){return this.editTreeInstance=Mh(this.cont,this.store)}updateMain(t){let n;return t.id?n=t.id:n=t.data.id,this.store.updateMainId(n),this.store.updateTree({}),this}updateMainId(t){return this.store.updateMainId(t),this}getMainDatum(){return this.store.getMainDatum()}setBeforeUpdate(t){return this.beforeUpdate=t,this}setAfterUpdate(t){return this.afterUpdate=t,this}setPersonDropdown(t,{cont:n=this.cont.querySelector(".f3-nav-cont"),onSelect:i,placeholder:r="Search"}={}){i||(i=o.bind(this)),this.personSearch=Ah(n,i,{placeholder:r}),this.personSearch.setOptionsGetterPerson(this.store.getData,t);function o(a){let s=this.store.getDatum(a);if(!s)throw new Error("Datum not found");this.editTreeInstance&&this.editTreeInstance.open(s),this.updateMainId(a),this.updateTree({initial:!1})}return this}unSetPersonSearch(){return this.personSearch.destroy(),this.personSearch=null,this}};function Rh(e){if(typeof e=="string"&&(e=document.querySelector(e)),!e)throw new Error("cont not found");return e}function Dh(e){S(e).append("div").attr("class","f3-nav-cont")}var Sp=Object.assign({},uf,{setupHtmlSvg:hf,setupReactiveTreeData:df,getUniqueId:pf});var Qo=`.f3 {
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
}`;function mi(e,t){return e<t?`${e}|${t}`:`${t}|${e}`}function Ph(e){let t=e.name.full?.trim()||e.id,n=e.name.given?.trim()??"",i=e.name.surname?.trim()??"";if(n||i)return{firstName:n,lastName:i,fullName:t};let r=t.split(/\s+/).filter(Boolean);return r.length<=1?{firstName:t,lastName:"",fullName:t}:{firstName:r.slice(0,-1).join(" "),lastName:r[r.length-1]??"",fullName:t}}function on(e,t={}){let n=t.locale??"en",i=t.showDates??!0,r=t.showAvatars??!0,o=t.avatarsByPersonId,a=$i(e),s=new Map,c=new Map,u=new Map,d=new Map,h=(l,p)=>{let g=l.get(p);return g||(g=new Set,l.set(p,g)),g};for(let l of e.individuals)h(s,l.id),h(c,l.id),h(u,l.id);for(let l of e.families){let p=l.husb&&a.peopleById.has(l.husb)?l.husb:void 0,g=l.wife&&a.peopleById.has(l.wife)?l.wife:void 0;if(p&&g&&p!==g&&(h(c,p).add(g),h(c,g).add(p),l.marriage?.date)){let _=bt(l.marriage.date,{locale:n});if(_){let v=n.toLowerCase().startsWith("pl")?"\u015Bl. ":"m. ";d.set(mi(p,g),`${v}${_}`)}}let m=[p,g].filter(_=>!!_);for(let _ of l.children)if(a.peopleById.has(_))for(let v of m)v!==_&&(h(s,_).add(v),h(u,v).add(_))}return{data:e.individuals.map(l=>{let{firstName:p,lastName:g,fullName:m}=Ph(l),_=i?Ti(l.birth,l.death,{locale:n}):"",v=r?o?.get(l.id):void 0,y=v&&v.startsWith("blob:")?v:void 0,w=l.sex==="M"||l.sex==="F"?l.sex:"U";return{id:l.id,data:{gender:w,rawSex:l.sex,firstName:p,lastName:g,fullName:m,lifespan:_,birthPlace:l.birth?.place?.trim()??"",occupation:l.occupations?.[0]?.trim()??"",...y?{avatar:y}:{}},rels:{parents:[...s.get(l.id)??[]],spouses:[...c.get(l.id)??[]],children:[...u.get(l.id)??[]]}}}),marriageLabels:d}}var ea={en:{layoutSection:"Tree Layout",cardsSection:"Cards & Details",orientation:"Orientation",vertical:"Vertical",horizontal:"Horizontal",cardStyle:"Card Style",styleSvg:"Vector Cards (SVG)",styleCircleRect:"Card + Circle Avatar",styleCircle:"Circle Avatar",styleRect:"Compact Rectangle",ancestryDepth:"Ancestor Generations",progenyDepth:"Descendant Generations",showSiblings:"Show Siblings of Root",duplicateToggle:"Duplicate Branch Toggles",showDates:"Show Birth / Death Years",showAvatars:"Show Portrait Avatars",showMarriageYears:"Show Marriage Years",showMiniTree:"Show Mini-Tree Indicators",fitBtn:"Fit",centerBtn:"Center",noRoot:"Select a person to display the family chart.",empty:"No family members to display.",partialNotice:"Showing a bounded neighborhood from a remote data source."},pl:{layoutSection:"Uk\u0142ad drzewa",cardsSection:"Karty i szczeg\xF3\u0142y",orientation:"Orientacja",vertical:"Pionowo",horizontal:"Poziomo",cardStyle:"Styl kart",styleSvg:"Karty wektorowe (SVG)",styleCircleRect:"Karta + okr\u0105g\u0142e zdj\u0119cie",styleCircle:"Okr\u0105g\u0142e zdj\u0119cie",styleRect:"Kompaktowy prostok\u0105t",ancestryDepth:"Pokolenia przodk\xF3w",progenyDepth:"Pokolenia potomk\xF3w",showSiblings:"Poka\u017C rodze\u0144stwo korzenia",duplicateToggle:"Prze\u0142\u0105czniki duplikat\xF3w",showDates:"Poka\u017C lata \u017Cycia",showAvatars:"Poka\u017C portrety",showMarriageYears:"Poka\u017C lata \u015Blub\xF3w",showMiniTree:"Poka\u017C ikony poddrzewa",fitBtn:"Dopasuj",centerBtn:"Wy\u015Brodkuj",noRoot:"Wybierz osob\u0119, aby wy\u015Bwietli\u0107 drzewo rodzinne.",empty:"Brak os\xF3b do wy\u015Bwietlenia.",partialNotice:"Wy\u015Bwietlanie ograniczonego otoczenia ze zdalnego \u017Ar\xF3d\u0142a danych."}};function Xe(e){return e.toLowerCase().startsWith("pl")?ea.pl:ea.en}var an={orientation:"vertical",cardStyle:"svg",ancestryDepth:4,progenyDepth:3,showSiblings:!0,duplicateToggle:!0,showDates:!0,showAvatars:!0,showMarriageYears:!0,showMiniTree:!0};function _i(e){let t=Xe(e);return{sections:[{id:"layout",title:t.layoutSection,fields:[{key:"orientation",type:"select",label:t.orientation,options:[{value:"vertical",label:t.vertical},{value:"horizontal",label:t.horizontal}],default:"vertical"},{key:"cardStyle",type:"select",label:t.cardStyle,options:[{value:"svg",label:t.styleSvg},{value:"imageCircleRect",label:t.styleCircleRect},{value:"imageCircle",label:t.styleCircle},{value:"rect",label:t.styleRect}],default:"svg"},{key:"ancestryDepth",type:"number",label:t.ancestryDepth,min:1,max:8,step:1,default:4},{key:"progenyDepth",type:"number",label:t.progenyDepth,min:1,max:8,step:1,default:3},{key:"showSiblings",type:"boolean",label:t.showSiblings,default:!0},{key:"duplicateToggle",type:"boolean",label:t.duplicateToggle,default:!0}]},{id:"cards",title:t.cardsSection,fields:[{key:"showDates",type:"boolean",label:t.showDates,default:!0},{key:"showAvatars",type:"boolean",label:t.showAvatars,default:!0},{key:"showMarriageYears",type:"boolean",label:t.showMarriageYears,default:!0},{key:"showMiniTree",type:"boolean",label:t.showMiniTree,default:!0}]}]}}function ta(e){return e.orientation==="horizontal"?"horizontal":"vertical"}function na(e){let t=String(e.cardStyle??"svg");return t==="imageCircleRect"||t==="imageCircle"||t==="rect"?t:"svg"}function je(e,t,n){let i=Number(e[t]??n);return Number.isFinite(i)?Math.max(1,Math.min(8,Math.round(i))):n}function sn(e,t){let{style:n,settings:i,marriageLabels:r,interactive:o,onCardClick:a,isSelectedNonRoot:s}=t,c=ta(i);c==="horizontal"?(e.setOrientationHorizontal(),e.setCardXSpacing(n==="svg"?295:260),e.setCardYSpacing(n==="svg"?125:155)):(e.setOrientationVertical(),e.setCardXSpacing(n==="svg"?295:260),e.setCardYSpacing(n==="svg"?145:170)),e.setAncestryDepth(je(i,"ancestryDepth",4)),e.setProgenyDepth(je(i,"progenyDepth",3)),e.setShowSiblingsOfMain(!!i.showSiblings),e.setDuplicateBranchToggle(!!i.duplicateToggle),e.setSingleParentEmptyCard(!1),e.setTransitionTime(o?450:0),i.showMarriageYears&&c==="vertical"?e.setLinkSpouseText((f,l)=>r.get(mi(f.data.id,l.data.id))??""):e.setLinkSpouseText(null);let u=!!i.showDates,d=!!i.showMiniTree,h=(f,l)=>{let p=f.querySelector(".card");p&&(p.setAttribute("data-id",l.data.id),p.classList.toggle("oaks-selected",!!s?.(l.data.id)))};if(n==="svg"){let f=e.setCardSvg();f.setCardDim({w:248,h:74,text_x:74,text_y:19,img_w:60,img_h:60,img_x:7,img_y:7}),f.setMiniTree(d);let l=[p=>Ct(p.data.fullName||p.id)];u&&l.push(p=>Ct(p.data.lifespan||"")),l.push(p=>Ct(p.data.birthPlace||p.data.occupation||"")),f.setCardDisplay(l),o&&(a&&f.setOnCardClick(a),f.setOnCardUpdate(function(p){h(this,p)}))}else{let f=e.setCardHtml();f.setStyle(n),f.setMiniTree(d),f.setCardImageField("avatar");let l=[p=>tt(p.data.fullName||p.id)];u&&l.push(p=>tt(p.data.lifespan||"")),f.setCardDisplay(l),o&&(a&&f.setOnCardClick(a),f.setOnHoverPathToMain(),f.setOnCardUpdate(function(p){h(this,p)}))}}function Oh(e,t){let n=e==="dark";return`
    svg { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; background: ${t??(n?"#0f172a":"#f8fafc")}; color: #ffffff; }
    text { fill: #ffffff; font-size: 13px; }
    g.link-text text { fill: ${n?"#f1f5f9":"#0f172a"} !important; font-size: 11px !important; font-weight: 500; }
    path.link { fill: none; stroke: ${n?"#64748b":"#94a3b8"}; stroke-width: 2px; }
    rect.card-male, .card-male .card-body-rect, .card-male .text-overflow-mask { fill: ${n?"#4a7c9b":"#3b6e8c"}; }
    rect.card-female, .card-female .card-body-rect, .card-female .text-overflow-mask { fill: ${n?"#b46474":"#a85b6d"}; }
    rect.card-genderless, .card-genderless .card-body-rect, .card-genderless .text-overflow-mask { fill: ${n?"#475569":"#64748b"}; }
    .card-outline { fill: none; }
    .card-main-outline { stroke: ${n?"#f8fafc":"#0f172a"}; stroke-width: 3px; }
  `}async function Lh(e){let t=()=>new Promise(n=>{requestAnimationFrame(()=>n())});for(let n=0;n<20;n++){await t();let i=e.querySelectorAll("g.card_cont");if(i.length===0)continue;let r=!0;for(let o of i){let a=o.getAttribute("transform")??"";if(o.style.opacity!=="1"||a.includes("undefined")){r=!1;break}}if(r){await t();return}}}async function Fh(e,t,n){if(!e.currentRootId||e.loadedData.individuals.length===0)throw new Error("Nothing to export");let i=n??e.currentTheme,r=null,o=null;if(e.mountedCardStyle==="svg"&&(r=e.chartContainer.querySelector("svg.main_svg")),!r){o=document.createElement("div"),o.className=`fc-root fc-chart f3${i==="dark"?" theme-dark":""}`,o.style.position="fixed",o.style.left="-99999px",o.style.top="0",o.style.width="1200px",o.style.height="800px",document.body.appendChild(o);let v=on(e.loadedData,{locale:e.currentLocale,showDates:!!e.currentSettings.showDates,showAvatars:!!e.currentSettings.showAvatars,avatarsByPersonId:e.avatarsByPersonId}),y=rn(o,v.data);sn(y,{style:"svg",settings:e.currentSettings,marriageLabels:v.marriageLabels,interactive:!1});let w=e.loadedData.individuals.some(R=>R.id===e.currentRootId);y.updateMainId(w?e.currentRootId:e.loadedData.individuals[0].id),y.updateTree({initial:!0,tree_position:"fit",transition_time:0}),r=o.querySelector("svg.main_svg"),r&&await Lh(r)}if(!r)throw o?.remove(),new Error("SVG canvas is not available");let a=r.querySelector("g.view"),s=a?a.getBBox():{x:0,y:0,width:900,height:600},c=s.width>0&&s.height>0?s:{x:0,y:0,width:900,height:600},u=40,d=Math.floor(c.x-u),h=Math.floor(c.y-u),f=Math.max(200,Math.ceil(c.width+u*2)),l=Math.max(150,Math.ceil(c.height+u*2)),p=r.cloneNode(!0);p.removeAttribute("style");let g=p.querySelector("g.view");g&&(g.removeAttribute("style"),g.removeAttribute("transform"),g.querySelectorAll("g.card_cont, path.link, g.link-text").forEach(v=>{v.style.opacity="1"})),p.setAttribute("viewBox",`${d} ${h} ${f} ${l}`),p.setAttribute("width",String(f)),p.setAttribute("height",String(l));let m=t??(i==="dark"?"#0f172a":"#f8fafc"),_=document.createElementNS("http://www.w3.org/2000/svg","rect");return _.setAttribute("x",String(d)),_.setAttribute("y",String(h)),_.setAttribute("width",String(f)),_.setAttribute("height",String(l)),_.setAttribute("fill",m),p.insertBefore(_,p.firstChild),{svg:p,cleanup:()=>{o?.remove()}}}async function ia(e,t,n){let i=t==="print-html"?"light":e.currentTheme,r=t==="print-html"?"#ffffff":i==="dark"?"#0f172a":"#f8fafc",o=n?.backgroundColor??r,{svg:a,cleanup:s}=await Fh(e,o,i),c=Oh(i,o);try{if(t==="svg")return{mimeType:"image/svg+xml",data:await St(a,{inlineBlobImages:!0,css:c}),filename:"donatso-family-chart.svg"};if(t==="png")return{mimeType:"image/png",data:await Ni(a,{scale:n?.scale??2,backgroundColor:o,inlineBlobImages:!0,css:c}),filename:"donatso-family-chart.png"};if(t==="print-html"){let u=await St(a,{inlineBlobImages:!0,css:c});return{mimeType:"text/html",data:`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${tt(n?.title??"Donatso Family Chart")}</title>
<style>
  @page { margin: 12mm; size: landscape; }
  html, body { margin: 0; padding: 0; background: #ffffff; }
  svg { width: 100%; height: auto; max-height: 100vh; display: block; }
</style>
</head>
<body>${u}</body>
</html>`,filename:"donatso-family-chart.html"}}throw new Error(`Unsupported export format: ${t}`)}finally{s()}}var ra=`html,
body,
#app {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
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

  --fc-bg: #f8fafc;
  --fc-fg: #0f172a;
  --fc-link: #94a3b8;
  --fc-male: #3b6e8c;
  --fc-female: #a85b6d;
  --fc-unknown: #64748b;
  --fc-card-text: #ffffff;
  --fc-main-outline: #0f172a;
  --fc-selected-outline: #f59e0b;
  --fc-surface: rgba(255, 255, 255, 0.92);
  --fc-border: rgba(15, 23, 42, 0.14);
}

.fc-root.theme-dark {
  --fc-bg: #0f172a;
  --fc-fg: #f1f5f9;
  --fc-link: #64748b;
  --fc-male: #4a7c9b;
  --fc-female: #b46474;
  --fc-unknown: #475569;
  --fc-card-text: #ffffff;
  --fc-main-outline: #f8fafc;
  --fc-selected-outline: #fbbf24;
  --fc-surface: rgba(30, 41, 59, 0.92);
  --fc-border: rgba(148, 163, 184, 0.25);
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

.fc-chart.f3 .card-main-outline {
  stroke: var(--fc-main-outline);
  stroke-width: 3px;
}

.fc-chart.f3 .card.oaks-selected .card-outline,
.fc-chart.f3 .card.oaks-selected .card-inner {
  outline: 3px solid var(--fc-selected-outline);
  stroke: var(--fc-selected-outline);
  stroke-width: 3px;
}

.fc-chart.f3 .card_cont .card-inner {
  border-radius: 8px;
}

.fc-chart.f3 .card-label {
  color: var(--fc-card-text);
}

.fc-toolbar {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 20;
  display: flex;
  gap: 6px;
}

.fc-btn {
  background: var(--fc-surface);
  color: var(--fc-fg);
  border: 1px solid var(--fc-border);
  border-radius: 6px;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  backdrop-filter: blur(6px);
}

.fc-btn:hover {
  border-color: var(--fc-male);
}

.fc-banner {
  position: absolute;
  left: 12px;
  bottom: 12px;
  z-index: 20;
  background: var(--fc-surface);
  color: var(--fc-fg);
  border: 1px solid var(--fc-border);
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 12px;
  max-width: min(440px, calc(100% - 24px));
  backdrop-filter: blur(6px);
}

.fc-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--fc-fg);
  opacity: 0.72;
  font-size: 14px;
  padding: 24px;
  text-align: center;
  pointer-events: none;
}

.fc-empty[hidden] {
  display: none !important;
}
`;gn(Qo,"oaks-family-chart-upstream-css");gn(ra,"oaks-family-chart-plugin-css");var Hh=document.getElementById("app"),fn=document.createElement("div");fn.className="fc-root";var _e=document.createElement("div");_e.className="fc-chart f3";var vt=document.createElement("div");vt.className="fc-toolbar";var hn=document.createElement("button");hn.className="fc-btn";var dn=document.createElement("button");dn.className="fc-btn";vt.append(hn,dn);var Qe=document.createElement("div");Qe.className="fc-banner";Qe.hidden=!0;var Ne=document.createElement("div");Ne.className="fc-empty";Ne.hidden=!0;fn.append(_e,vt,Qe,Ne);Hh.replaceChildren(fn);var oa=Di(),be="en",ln="light",le={...an},Z=null,Ce=null,cn=null,ce={individuals:[],families:[]},xi=!1,W=null,yt=null,Pe=null,Ke=null,Je=new Map,Ze=null;function yi(){let e=Xe(be);hn.textContent=e.fitBtn,dn.textContent=e.centerBtn,Qe.textContent=e.partialNotice,fn.classList.toggle("theme-dark",ln==="dark")}function un(e){e?(Ne.hidden=!1,Ne.textContent=e,_e.style.visibility="hidden",vt.hidden=!0):(Ne.hidden=!0,Ne.textContent="",_e.style.visibility="visible",vt.hidden=!1)}function xt(){_e.querySelectorAll(".card.oaks-selected").forEach(e=>{e.classList.remove("oaks-selected")}),!(!Ce||Ce===Z)&&_e.querySelectorAll("[data-id]").forEach(e=>{e.getAttribute("data-id")===Ce&&e.classList.add("oaks-selected")})}function qh(e,t){let n=t.data.id;!n||!Ze||(Ce=n,Ze.selectPerson(n),n!==Z?(Z=n,Ze.setRootPerson(n),Ze.init.sourceInfo.isEager&&W&&(Pe=n,W.updateMainId(n),W.updateTree({tree_position:"main_to_middle"}),xt())):xt())}async function Bh(e,t,n){if(!le.showAvatars)return!1;Ke||(Ke=Ii(t,{maxWidth:160,maxHeight:160}));let i=e.individuals.filter(o=>o.primaryMediaId&&!Je.has(o.id)).slice(0,60);if(i.length===0)return!1;let r=!1;return await Promise.all(i.map(async o=>{if(n.aborted||!o.primaryMediaId||!Ke)return;let a=await Ke.get(o.primaryMediaId,{signal:n});a&&!n.aborted&&(Je.set(o.id,a),r=!0)})),r}function wi(e,t="fit"){let n=Xe(be);if(!Z){un(n.noRoot);return}if(ce.individuals.length===0){un(n.empty);return}let r=ce.individuals.some(s=>s.id===Z)?Z:ce.individuals[0].id;un(null),Qe.hidden=!xi;let o=na(le);if(e==="focus"&&W&&yt===o){Pe!==r&&(Pe=r,W.updateMainId(r),W.updateTree({tree_position:t})),xt();return}let a=on(ce,{locale:be,showDates:!!le.showDates,showAvatars:!!le.showAvatars,avatarsByPersonId:Je});e==="recreate"||!W||yt!==o?(_e.replaceChildren(),W=rn(_e,a.data),yt=o,sn(W,{style:o,settings:le,marriageLabels:a.marriageLabels,interactive:!0,onCardClick:qh,isSelectedNonRoot:s=>!!(Ce&&s===Ce&&s!==Z)}),Pe=r,W.updateMainId(r),W.updateTree({initial:!0,tree_position:t})):(W.updateData(a.data),Pe=r,W.updateMainId(r),W.updateTree({tree_position:t})),xt()}async function vi(e,t={}){await oa.run(async n=>{let i=Xe(be);if(!Z){un(i.noRoot),Qe.hidden=!0;return}let r=e.init.sourceInfo.isEager,o=t.mode??"data";if(r){if(!cn){let s=await e.getAll({signal:n.signal});if(!n.isCurrent())return;cn=s.data,xi=!!s.scope?.truncated}ce=cn}else{let s=je(le,"ancestryDepth",4),c=je(le,"progenyDepth",3),[u,d,h]=await Promise.all([e.getAncestors({personId:Z,generations:s},{signal:n.signal}),e.getDescendants({personId:Z,generations:c},{signal:n.signal}),e.getPeople({ids:[Z],depth:1,includeParents:!0,includeSpouses:!0,includeChildren:!0,includeSiblings:!0},{signal:n.signal})]);if(!n.isCurrent())return;let f=kt(ce,u.data);f=kt(f,d.data),f=kt(f,h.data),ce=f,xi=!0,o==="focus"&&(o="data")}wi(o,t.position??"fit"),await Bh(ce,e,n.signal)&&n.isCurrent()&&wi("recreate",t.position??"fit")})}hn.onclick=()=>{W?.updateTree({tree_position:"fit"})};dn.onclick=()=>{W?.updateTree({tree_position:"main_to_middle"})};Ci({async onInit(e,t){return Ze=t,be=e.locale,ln=e.theme,Z=e.rootPersonId,Ce=e.selectedPersonId,le={...an,...e.settings},cn=null,ce={individuals:[],families:[]},Pe=null,Je.clear(),yi(),await vi(t,{mode:"recreate",position:"fit"}),{settingsSchema:_i(be),supportedExports:["svg","png","print-html"]}},async onRootPersonChange(e,t){Z=e,await vi(t,{mode:"focus",position:"main_to_middle"})},onSelectedPersonChange(e){Ce=e,xt()},async onSettingsChange(e,t){le={...an,...e},await vi(t,{mode:"recreate",position:"fit"})},async onLocaleChange(e,t){be=e,yi(),t.setSettingsSchema(_i(e)),wi("recreate","main_to_middle")},onThemeChange(e){ln=e,yi()},async onExport(e,t){return ia({chartContainer:_e,mountedCardStyle:yt,currentRootId:Z,loadedData:ce,currentLocale:be,currentTheme:ln,currentSettings:le,avatarsByPersonId:Je},e,t)},onDestroy(){oa.cancel(),Ke?.clear(),Ke=null,Je.clear(),W=null,yt=null,Pe=null,Ze=null}});})();
/*!
 * donatso-family-chart-oaks — OAKS v1 visualization plugin (Apache-2.0)
 * Copyright 2026 Przemek Więch
 *
 * Bundles family-chart (https://github.com/donatso/family-chart)
 * MIT License — Copyright (c) 2021-2026 Donat Soric (donatso)
 * Bundles D3.js (https://d3js.org) — ISC License, Copyright Mike Bostock
 */
