import{$ as at,B as st,C as ct,D,F as i,H as a,I as o,L as s,M as c,N as l,O as u,P,S,T,U,V,W,Y,_,a as ee,b,c as te,g,h as ne,i as x,j as re,k as ie,l as ae,m as oe,n as se,nt as f,o as ce,p,rt,s as ue,t as de,tt,u as et,y as nt,z as le}from"./BufferGeometryUtils-BEXixduh.js";import{t as it}from"./people-_cT7AyfO.js";import{F as e,t as ot}from"./index-B0ZMhxhd.js";var t={x:-7,z:39,yaw:.135,pitch:.15},w=[{id:`opinions`,name:`Opinions`,x:-28,z:-15,w:18,d:21,door:-3},{id:`un-reform`,name:`UN Reforms`,x:0,z:-15,w:22,d:22,door:-2.5},{id:`youth`,name:`Youth`,x:29,z:-14,r:13.4,door:.18}],n=[{name:`Fountain`,x:-6,z:23,yaw:.785,pitch:-.021},{name:`Market`,x:-40,z:21,yaw:-.82,pitch:.09},{name:`Triumphal Arch`,x:0,z:-45.65,yaw:Math.PI,pitch:.355},{name:`Cypress Garden`,x:45,z:20.45,yaw:0,pitch:-.102}],lt=[[-15,1],[15,1],[-15,-24],[15,-24],[-36,13],[-36,31],[36,26],[45,-33],[-43,-33],[-22,36],[21,36],[-16,-39],[16,-39]],ut=[[40,6],[50,6],[40,14],[50,14],[40,22],[50,22],[40,30],[50,30]],dt=[-22,-12,-2,8,18,28],C={left:-54,right:54,north:-46,south:45},E=[...w,{x:0,z:17,r:4.1},...[-5,5].map(e=>({x:e,z:-35,w:4,d:4})),...lt.map(([e,t])=>({x:e,z:t,r:1.28})),...ut.map(([e,t])=>({x:e,z:t,r:.99})),...dt.map(e=>({x:-49,z:e,w:5,d:7.6})),{x:45,z:11,w:4.8,d:13},{x:0,z:45,w:23,d:5},...[-37,-28,-19,19,28,37].map(e=>({x:e,z:-39,r:.92}))],A=.59,O=(e,t,n)=>Math.min(n,Math.max(t,e)),k=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z),r=e=>Math.atan2(Math.sin(e),Math.cos(e));function j({x:e,z:t}){if(e<C.left||e>C.right||t<C.north||t>C.south)return!1;for(let n of E){let r=Math.abs(e-n.x),i=Math.abs(t-n.z);if(n.r?r*r+i*i<(n.r+A)**2:r<n.w/2+A&&i<n.d/2+A)return!1}return!0}function M(e,t,n){let r=Math.ceil(Math.hypot(t,n)/.18);for(let i=0;i<r;i++)j({x:e.x+t/r,z:e.z})&&(e.x+=t/r),j({x:e.x,z:e.z+n/r})&&(e.z+=n/r)}function N(e,t){let n=t.x-e.x,r=t.z-e.z,i=n*n+r*r;if(i===0)return!0;for(let t of E){let a=t.x-e.x,o=t.z-e.z;if(t.r){let e=O((a*n+o*r)/i,0,1);if((a-n*e)**2+(o-r*e)**2<(t.r+A)**2)return!1}else{let e=t.w/2+A,i=t.d/2+A;if(n===0&&Math.abs(a)>=e||r===0&&Math.abs(o)>=i)continue;let s=n?(a-e)/n:0,c=n?(a+e)/n:1,l=r?(o-i)/r:0,u=r?(o+i)/r:1;if(Math.max(0,Math.min(s,c),Math.min(l,u))<Math.min(1,Math.max(s,c),Math.max(l,u)))return!1}}return!0}var d;function en(e,t){if(!j(t))return[];if(N(e,t))return[t];d??=function(){let e=[];for(let t of E)if(t.r){let n=t.r>2?16:6,r=(t.r+A+.12)/Math.cos(Math.PI/n);for(let i=0;i<n;i++)e.push({x:t.x+r*Math.cos(i*Math.PI*2/n),z:t.z+r*Math.sin(i*Math.PI*2/n)})}else for(let n of[-1,1])for(let r of[-1,1])e.push({x:t.x+n*(t.w/2+.79),z:t.z+r*(t.d/2+.79)});let t=e.filter(j),n=t.map(()=>[]);for(let e=0;e<t.length;e++)for(let r=0;r<e;r++)k(t[e],t[r])<35&&N(t[e],t[r])&&(n[e].push(r),n[r].push(e));return{nodes:t,links:n}}();let n=d.nodes.concat([e,t]),r=n.length-2,i=r+1,a=n.map(()=>1/0),o=[],s=new Set([r]);for(a[r]=0;s.size;){let c=null,l=1/0;for(let e of s){let r=a[e]+k(n[e],t);r<l&&(c=e,l=r)}if(c===i){let e=[];for(let t=i;t!==r;t=o[t])e.unshift(n[t]);return e}s.delete(c);let u=c===r?d.nodes.flatMap((t,n)=>N(e,t)?[n]:[]):d.links[c],P=N(n[c],t)?[...u,i]:u;for(let e of P){let t=a[c]+k(n[c],n[e]);t<a[e]&&(a[e]=t,o[e]=c,s.add(e))}}return[]}function tn({x:e,z:t}){return t<-29?`Via Triumphalis`:e<=-39?`The Market`:e>36&&t>1?`Cypress Garden`:t<4?e<-15?`Library Steps`:e>15?`Arena Walk`:`Senate Steps`:`Roman Forum`}var nn=2*Math.PI;function rn(e,t,n){e.fillStyle=`#f0d6a8`,e.fillRect(0,0,t,n);for(let n of[0,7,14,108,116,125])e.fillStyle=n===7||n===116?`#d39849`:`#7b3d29`,e.fillRect(0,n,t,n===14||n===108?6:3);e.strokeStyle=`#86452e`,e.lineWidth=10,e.beginPath();for(let n=-104;n<=t;n+=104)e.moveTo(n,34),e.lineTo(n+72,34),e.lineTo(n+72,74),e.lineTo(n+52,74),e.lineTo(n+52,54),e.lineTo(n+32,54),e.lineTo(n+32,94),e.lineTo(n+104,94),e.lineTo(n+104,34);e.stroke()}var F=e({city:()=>h,loadCity:()=>R}),I=Math.PI*2,L;function R(){if(!L){let e=Object.entries({pavers:`district/travertine`,stone:`hall/stone-1`,trim:`hall/stone-3`,mosaic:`hall/stone-0`,door:`hall/view-1`,arc:`district/face-0`,brick:`district/face-1`,shop:`district/face-2`,sky:`district/sky`,forum:`rome`}).map(async([e,t])=>{let n=new Image;return n.src=`/p5-reformer/`+t+`.webp`,await n.decode(),[e,n]});L=Promise.all([Promise.all(e),document.fonts.load(`600 64px Cinzel`)]).then(([e])=>Object.fromEntries(e))}return L}function z(e,t,n){let r=document.createElement(`canvas`);return r.width=e,r.height=t,n(r.getContext(`2d`),e,t),r}function B(e,t,n,r,i){return z(r,i,a=>a.drawImage(e,t,n,r,i,0,0,r,i))}function h(e,t){let n=e.getContext(`webgl2`,{antialias:!1,alpha:!1,powerPreference:`high-performance`});if(!n)return null;let r=n.getExtension(`WEBGL_debug_renderer_info`),C=r&&/swiftshader|llvmpipe|software/i.test(n.getParameter(r.UNMASKED_RENDERER_WEBGL)),E=new se({canvas:e,context:n}),A=new U;A.background=new et(4821470),A.fog=new _(0xffe0bd,.0054);let O=function(e){let{trim:t,forum:n,stone:r}=e,i={...e};i.sky=z(1984,794,(t,n,r)=>{t.drawImage(e.sky,0,0,n,r);let i=t.createLinearGradient(0,0,0,100);i.addColorStop(0,`#4991de`),i.addColorStop(.3,`#4991de`),i.addColorStop(1,`#4991de00`),t.fillStyle=i,t.fillRect(0,0,n,100)}),i.patina=z(960,512,(e,t,n)=>{e.drawImage(r,0,0,t,n);let i=e.createLinearGradient(0,0,0,n);i.addColorStop(0,`#398e8ae9`),i.addColorStop(.52,`#21666eec`),i.addColorStop(1,`#10474ee3`),e.fillStyle=i,e.fillRect(0,0,t,n);for(let t=0;t<=32;t++)e.fillStyle=`#112e3070`,e.fillRect(t*30,0,1.6,n),e.fillStyle=`#b1cdc170`,e.fillRect(t*30+2,0,1.8,n);for(let n=0;n<=8;n++)e.fillStyle=`#143b3f90`,e.fillRect(0,n*64,t,3),e.fillStyle=`#9fcbc16e`,e.fillRect(0,n*64+3,t,1.6)}),i.garland=B(t,1,12,616,150),i.border=B(t,0,363,618,91),i.crown=B(t,0,491,613,122),i.banner=B(n,691,355,31,145),i.gable=B(n,144,199,332,78);for(let{id:e}of w)i[e]=ot(e,r);return i.key=z(416,128,rn),i.shade=z(2048,2048,(e,t,n)=>{e.translate(t/2,n/2),e.scale(t/120,n/104);function r(t,n,r,i,a){e.save(),e.translate(t,n),e.fillStyle=`#261b39a8`,e.beginPath(),e.moveTo(-r/2,i/2),e.lineTo(r/2,i/2),e.lineTo(r/2+a*.92,i/2-a*.6),e.lineTo(r/2+a*.92,-i/2-a*.6),e.lineTo(-r/2+a*.92,-i/2-a*.6),e.lineTo(-r/2,-i/2),e.fill(),e.restore()}function i(t,n,r,i){e.save(),e.translate(t,n),e.scale(r,i);let a=e.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,`#25122ae6`),a.addColorStop(.6,`#3e284282`),a.addColorStop(1,`#38243a00`),e.fillStyle=a,e.fillRect(-1,-1,2,2),e.restore()}for(let e=0;e<7;e++)r(-53,42-e*5,1.12,1.2,19);for(let e=0;e<7;e++)r(-39+e*9.1,49,1.31,1.65,18);for(let e of w)e.r?(i(e.x+3,e.z-2,24,23),i(e.x,e.z,17,17)):(r(e.x,e.z,e.w,e.d,14),i(e.x,e.z,e.w*.83,e.d*.805));for(let[e,t]of[...ut,...lt])r(e,t,1.32,1.4,6),i(e,t,2,2);r(-5,-35,4,4,12),r(5,-35,4,4,12),r(9,-41,14,3,2);for(let e of dt)r(-49,e,5,7.7,3.6);for(let e=-4;e<=4;e++)r(e*5.5,45,1.45,1.65,12);i(0,17,6.3,6.3),i(1.5,16,6,5)}),i.needles=z(384,384,(e,t,n)=>{e.fillStyle=`#626e55`,e.fillRect(0,0,t,n);let r=153,i=()=>(r=r*48271%0x7fffffff)/0x7fffffff;for(let r=0;r<7200;r++){let a=i()*t,o=i()*n;e.fillStyle=[`#434d3a`,`#738451`,`#9eaa75`,`#c6c996`,`#3b4837`,`#d6d498`][r%6],e.beginPath(),e.moveTo(a-2,o+5),e.lineTo(a+5*i(),o-11*i()),e.lineTo(a+3,o+6),e.fill()}}),i.canopy=z(512,512,(e,t)=>{for(let t=0;t<16;t++)e.fillStyle=t%2?`#fff0c6`:`#b63125`,e.fillRect(t*32,0,32,512)}),i.roof=z(512,512,(e,t,n)=>{e.drawImage(r,0,0,t,n),e.fillStyle=`#982f13bf`,e.fillRect(0,0,t,n);for(let t=0;t<24;t++)e.fillStyle=`#722707`,e.fillRect(t*22,0,6,n),e.fillStyle=`#f59754`,e.fillRect(t*22,0,2,n)}),i}(t),k=new Map,j=new Map,M=new Map,N=new D,d=new l,en=new D,tn=new f(-.84,.76,.51).normalize(),F=new f,L=new f,R=new et,h=`outskirts`;function H(e){if(k.has(e))return k.get(e);let t=new ue(O[e]);return t.colorSpace=a,t.wrapS=t.wrapT=st,e===`sky`&&(t.wrapS=re,t.wrapT=ae),w.some(t=>t.id===e)&&(t.wrapT=ae,t.wrapS=ae),t.anisotropy=[`pavers`,`mosaic`,`key`].includes(e)?C?2:12:C?1:6,k.set(e,t),t}function an(e){if(!j.has(e)){let t=new ie({vertexColors:!0,side:2,fog:e!==`sky`});O[e]&&(t.map=H(e)),j.set(e,t)}return j.get(e)}function m(e=0,t=0,n=0){N.makeRotationY(n).setPosition(e,0,t)}let y=0xf3b453,G=0xffffff;function K(e,t,n,r,i,a=G,o=0,s=0,c=1,l=1){d.position.set(n,r,i),d.rotation.set(s,o,0,`YXZ`),d.updateMatrix(),t.applyMatrix4(en.multiplyMatrices(N,d.matrix));let u=t.index?t.toNonIndexed():t,{position:P,normal:S,uv:T}=u.attributes,U=new Float32Array(P.count*3),V=new et(a),W=e===`sky`;for(let t=0;t<P.count;t++){if(F.fromBufferAttribute(S,t),L.fromBufferAttribute(P,t),R.copy(V),!W){let t=Math.max(0,F.dot(tn)),n=.69+.31*Math.min(Math.max(0,L.y),1),r=(.425+t*.985+F.y*.14)*n;R.r*=r*(.92+.23*t),R.g*=r,R.b*=r*(1.09-.21*t),e===`metal`&&R.multiplyScalar(1+t**14*2)}R.toArray(U,t*3),T.setXY(t,T.getX(t)*c,T.getY(t)*l)}u.setAttribute(`color`,new ee(U,3)),u.deleteAttribute(`normal`);let Y=h+`|`+e;M.has(Y)||M.set(Y,[]),M.get(Y).push(u),u!==t&&t.dispose()}function q(e,t,n,r,i,a,o,s,c,l,u=0){K(e,new x(t,n,r),i,a,o,s,u,0,c,l)}function J(e,t,n,r,i,a,s,c=1,l=1,u=0){K(e,new o(t,n),r,i,a,s,u,0,c,l)}function v(e,t,n,r,i,a,o,s=G,c=16,l=1){K(e,new p(t,n,r,c),i,a,o,s,0,0,l)}function X(e,t,n,r,i=0){let a=n*.11;q(`stone`,2.62*r,a*.45,2.62*r,e,i+a*.225,t,0xead2b2);for(let[n,o,s,c]of[[.58,1.25,.26,`stone`],[.82,1.12,.23,`crown`],[1,1.08,.14,`stone`]])v(c,r*o,r*o,a*s,e,i+a*n,t,G,16,3);let o=new p(r*.83,r,n-2*a,32,1,!0),s=o.attributes.position;for(let e=0;e<s.count;e++)e%33%2&&(s.setX(e,s.getX(e)*.944),s.setZ(e,s.getZ(e)*.944));o.computeVertexNormals(),K(`stone`,o,e,i+n/2,t,0xffebce,0,0,1,3),v(`crown`,r*.99,r*.89,.17*a,e,i+n-a,t,G,16,3),v(`garland`,r*1.36,r*.94,a*.71,e,i+n-a*.56,t,G,16,2),q(`stone`,r*2.78,a*.22,r*2.78,e,i+n-a*.11,t,G)}K(`sky`,new p(160,160,152,88,1,!0),0,59,0,G,0,0,4);let on=function(e,t,n){let r=new rt(512,320,{generateMipmaps:!0,minFilter:T}),i=new P;i.layers.set(1);let a=new D,o=new D,s=new D().makeScale(1,-1,1);return{reflected:{value:r.texture},draw(c){if(a.equals(c.matrixWorld)&&o.equals(c.projectionMatrix))return;a.copy(c.matrixWorld),o.copy(c.projectionMatrix),i.projectionMatrix.copy(o),i.projectionMatrixInverse.copy(c.projectionMatrixInverse),i.matrixAutoUpdate=i.matrixWorldAutoUpdate=!1,i.matrixWorld.multiplyMatrices(s,a),i.matrixWorldInverse.copy(i.matrixWorld).invert();let l=n?320:640;r.setSize(Math.round(l*Math.min(1,c.aspect)),Math.round(l*Math.min(1,1/c.aspect))),e.setRenderTarget(r),e.render(t,i),e.setRenderTarget(null)},dispose(){r.dispose()}}}(E,A,C);{let e={pavers:H(`pavers`),border:H(`key`),medallion:H(`mosaic`),shade:H(`shade`)},t={reflected:on.reflected};for(let[n,r]of Object.entries(e))t[n]={value:r};let n=new W({uniforms:t,vertexShader:`
    varying vec3 world;
    varying vec4 screen;
    void main(){
      world = (modelMatrix * vec4(position,1.)).xyz;
      screen = projectionMatrix * viewMatrix * vec4(world,1.);
      gl_Position=screen;
    }`,fragmentShader:`
    uniform sampler2D pavers, border, medallion, shade, reflected;
    varying vec3 world;
    varying vec4 screen;
    void main(){
      vec2 p=world.xz;
      // A four-tile repeat, with large-scale colour variation across courses.
      vec3 stone = texture2D(pavers,p/5.6).rgb;
      vec3 mottling = texture2D(pavers,p.yx/27.0).rgb;
      vec3 base = stone * (.82 + .24*mottling) * vec3(1.,.988,.97);
      float joint=min(abs(abs(p.x)-18.),abs(abs(p.x)-39.));
      float crossway=min(abs(p.y-4.),abs(abs(p.y)-31.));
      vec2 strip = joint < crossway ? vec2(p.y,joint) : vec2(p.x,crossway);
      // Use signed offsets to preserve the complete Greek key on each band.
      float offset=joint<crossway ? abs(p.x)-(abs(p.x)>28.5?39.:18.) :
                    p.y-(p.y < -13.5?-31.:(p.y>17.5?31.:4.));
      vec3 key = texture2D(border, vec2(strip.x/2.86,offset/.88+.5)).rgb;
      vec2 delta = p-vec2(0.,17.);
      vec2 seal = p-vec2(p.x<-14.?-28.:(p.x>14.?29.:0.),4.);
      float radius=length(delta);
      vec2 motif=radius<7.1?delta/14.:seal/4.4;
      vec3 mosaic=texture2D(medallion,motif+.5).rgb;
      float dist=length(cameraPosition-world);
      float edge=min(.18,.002*dist);
      base=mix(base,key*(.56+.65*stone),1.-smoothstep(.42-edge,.44+edge,strip.y));
      base=mix(base,mosaic*(.71+.38*stone),1.-smoothstep(.494,.5+edge*.1,length(motif)));
      vec4 occ=texture2D(shade,vec2(.5)+p/vec2(120.,-104.));
      base = mix(base, occ.rgb, occ.a * .84);
      vec3 eye=normalize(cameraPosition-world);
      float gloss = clamp(stone.g*1.45-.32,0.,1.);
      vec2 uv=screen.xy/screen.w*.5+.5;
      vec3 mirrored = texture2D(reflected,uv+vec2(stone.r-.7,mottling.r-.67)*.023,2.).rgb;
      float fresnel = pow(1.-max(0.,eye.y),2.);
      float polish = (.064+.38*fresnel)*gloss;
      base=mix(base,mirrored,polish);
      float sun=pow(max(0.,dot(eye,normalize(vec3(.84,.46,-.51)))),18.);
      base+=vec3(.58,.47,.33)*sun*gloss*(1.-occ.a);
      gl_FragColor=vec4(mix(base,vec3(.99,.75,.52),1.-exp(-.000029*dist*dist)),1.);
      #include <colorspace_fragment>
    }`}),r=new u(new o(120,104),n);r.rotation.x=-Math.PI/2,r.layers.enable(2),A.add(r)}function sn(e,t,n){let r=new ce;r.setAttribute(`position`,new g([-e/2,0,0,e/2,0,0,0,e*.211,0],3)),r.setAttribute(`uv`,new g([0,0,1,0,.5,1],2)),r.computeVertexNormals(),K(`gable`,r,0,t,n);for(let r of[-1,1]){let i=-r*.4;for(let[a,o,s]of[[`stone`,.32,0],[`border`,.21,.225]])K(a,new x(e*.552,o,.7).rotateZ(i),r*e*.25,t+e*.106+s,n,G,0,0,7);v(`metal`,.12,.26,.7,r*e*.46,t+.93,n,y)}K(`metal`,new Y(.36,12,7),0,t+e*.211+.56,n,y)}function cn(e){h=e.id;let t=h===`un-reform`,n=e.w,r=e.d,i=t?10.9:9.6,a=i+1.55,o=r/2-3;m(e.x,e.z);for(let e=0;e<8;e++)q(`stone`,n-e*.24,.21,r-e*.62,0,.1+e*.197,0,0xecd1af,6),q(`stone`,n-e*.24+.04,.048,r-e*.62+.073,0,.19+e*.197,0,0xfff1db,6);q(`brick`,n-5.6,i,r-10,0,1.56+i/2,0,0x997457,3,2);for(let e of[-1,1]){let s=t?4:3;for(let t=0;t<s;t++){let r=e*(2.1+(n/2-4)*t/(s-1));X(r,o,i,.54,1.56),X(r,-o,i,.54,1.56)}for(let t=0;t<4;t++)X(e*(n/2-1.9),(-.6+.4*t)*o,i,.51,1.56);J(`banner`,1.75,i*.81,e*(t?4.88:4.08),a-i*.42,o-.46,0xffd3b7),J(`arc`,4.38,7.31,e*(n/2-2.79),5.25,0,0xf5d6ad,1,1,e*Math.PI/2),J(`arc`,n-5.5,i,0,1.58+i/2,-r/2+4.97,G,3,1,Math.PI)}q(`crown`,n-1,.55,r-4,0,a,0,G,9),q(`brick`,n-1.25,1.78,r-4,0,a+1,0,G,4),J(e.id,n-1.14,1.99,0,a+.99,r/2-1.964,G),q(`border`,n-.7,.33,r-3.5,0,a+2.05,0,G,8);for(let t of[-1,1])m(e.x,e.z,t===1?0:Math.PI),sn(n-.5,a+2.22,r/2-1.8);if(m(e.x,e.z),t){v(`garland`,8.68,8.82,2.26,0,15.74,0,G,48,12),v(`crown`,8.86,8.82,.54,0,16.93,0,G,48,20),K(`patina`,new Y(8.8,52,16,0,I,0,Math.PI/2).scale(1,.76,1),0,17.14,0,G,0,0,3,2);for(let e=0;e<24;e++)K(`metal`,new at(8.84,.077,4,18,Math.PI/2).scale(1,.76,1),0,17.14,0,y,e*I/24);v(`metal`,.12,.55,1.42,0,24.22,0,y,12),v(`crown`,1.175,1.21,.46,0,23.83,0,G,24,3),K(`metal`,new Y(.27,10,8),0,24.91,0,y)}else for(let e of[-1,1])K(`roof`,new x(n*.538,.35,r-3.8).rotateZ(-e*.4),e*n*.244,a+2.28+n*.1,0,G,0,0,2,3);J(`door`,4.65,7.88,0,5.49,r/2-4.92);for(let e of[-2.63,2.63])q(`garland`,.53,8.06,.43,e,5.56,r/2-5);q(`crown`,5.93,.62,.7,0,9.64,r/2-5,G,4)}for(let e of w.slice(0,2))cn(e);let Z=w[2];h=Z.id;let Q=Z.r;for(let e=0;e<20;e++){let t=e*I/20;m(Z.x+Math.sin(t)*Q,Z.z+Math.cos(t)*Q,t);let n=2*Q*Math.tan(Math.PI/20);for(let t=0;t<3;t++)J(t===0&&e===0?`door`:`arc`,n+.03,5.02,0,t*5+2.51,0,t===0?0xe4c3a7:G),q(`border`,n+.24,.21,.48,0,5*t+4.99,0,G,2);q(`brick`,n+.15,2.1,.49,0,16,0,G),e%2&&(J(`banner`,1.31,4.12,0,7.85,.265),v(`metal`,.038,.06,2.5,0,18.15,0,y,6),J(`solid`,1.68,.62,.81,19,0,0xa92121)),v(`stone`,.172,.23,15.14,-n/2,7.53,0)}m(Z.x,Z.z),K(`youth`,new p(Q+.49,Q+.49,2.1,42,1,!0,-.91,1.26),0,16,0),v(`crown`,Q+.51,Q+.51,.37,0,17.15,0,G,64,23),h=`neighborhood`,m();function ln(e,t,n){v(`solid`,.12,.29,n*.4,e,n*.2,t,5779749,7);for(let r=0;r<5;r++){let i=new b(1,2).scale(n*(.14-r*.019),n*.258,n*(.14-r*.018)),a=i.attributes.position;for(let e=0;e<a.count;e++){let t=a.getX(e),n=a.getZ(e),r=a.getY(e),i=.94+Math.sin(21*t+18*r+15*n)*.127;a.setXYZ(e,t*i,r,n*i)}K(`needles`,i,e,n*(.38+.135*r),t,[5933114,7051838,9152326,981e4,0x9cb352][r],r,0,2,1)}}for(let[e,t]of[...ut,...lt]){v(`garland`,.99,1.1,.6,e,.31,t,G,16,4),v(`stone`,1.07,1.04,.13,e,.65,t),v(`solid`,1.01,1,.05,e,.734,t,5463072),ln(e,t,5.4+Math.sin(e*t)*1.48);for(let n=0;n<12;n++)K(`solid`,new b(.23),e+.865*Math.sin(n*I/12),.89,t+.865*Math.cos(n*I/12),[0xb72625,0xffcc42,0xa53b36][n%3],n)}q(`stone`,4.8,.54,13,45,.27,11);for(let e of[-1,1])q(`stone`,.34,.15,13.13,45+e*2.24,.59,11),q(`stone`,4.16,.15,.33,45,.59,11+e*6.37),q(`border`,13,.31,.04,45+e*2.41,.31,11,G,6,1,Math.PI/2),q(`border`,4.8,.31,.04,45,.31,11+e*6.51,G,2);for(let e of[7,11,15])v(`garland`,.56,.6,.91,45,.94,e),v(`stone`,.91,.36,.28,45,1.56,e),v(`crown`,.92,.89,.08,45,1.67,e,G,32,4),v(`metal`,.072,.14,.22,45,1.75,e,y);for(let e of dt){q(`solid`,3,.95,7.24,-49,.49,e,7617569),q(`stone`,3.21,.155,7.4,-49,1,e);for(let t of[-1,1])for(let n of[-1,1])v(`solid`,.08,.11,3.24-n*.31,-49+n*2.15,1.56-n*.14,e+t*3.51,5779749,8);K(`canopy`,new x(5,.12,7.6).rotateZ(-.14),-49,3.26,e),J(`canopy`,7.6,.52,-46.52,2.67,e,G,1,1,Math.PI/2);for(let t=0;t<9;t++){let n=e-3+t*.731,r=[0xc5451b,0xf2aa44,8753471,9446465][(t+Math.abs(e))%4];v(`solid`,.37,.29,.34,-47.95,1.21,n,0x9a5526,10);for(let e=0;e<7;e++){let i=e*I/6,a=e===6?0:.205;K(`solid`,new b(.131,0),-47.95+a*Math.sin(i),e===6?1.637:1.487,n+a*Math.cos(i),r,t+e)}}}for(let e of[-1,1]){q(`brick`,4,10.8,4,e*5,5.4,-35,G,1,2);for(let t of[-1,1]){J(`arc`,3.51,6.47,e*5,4.19,-35+t*2.014,G,1,1,t<0?Math.PI:0);for(let n of[-1.73,1.73])X(e*5+n,-35+t*2.07,9.65,.32)}}q(`garland`,14.9,1.92,4.91,0,10.95,-35,G,5),q(`border`,15.2,.38,5,0,12.06,-35,G,8);for(let e of[-36.88,-35.9,-34.9,-33.92,-33.07])K(`stone`,new at(3.43,.55,9,28,Math.PI),0,6.48,e);for(let e of[-37,-28,-19,19,28,37])X(e,-39,8,.61);for(let e of[-28,28])q(`garland`,20.3,1.57,1.75,e,8.69,-39,G,13),q(`stone`,20.8,.38,2,e,9.61,-39,G,6);h=`balcony`,m(0,48,Math.PI);for(let e=0;e<7;e++)q(`stone`,23-e*.23,.29,11-e*.62,0,.13+e*.28,0,G,6);for(let e=-4;e<=4;e++)X(e*5.5,1.74,12,.74);q(`garland`,48,1.6,8,0,12.51,0,G,16),q(`border`,48.4,.58,8.25,0,13.52,0,G,20);for(let e=-3;e<=3;e++)J(e?`banner`:`door`,e?2.75:4.6,8.6,e*5.5,6,-.64);for(let e of[-1,1]){m(0,e*51,e<0?0:Math.PI);for(let t=-5;t<=5;t++){let n=10.8+Math.cos(t*19.29+e)*3.47;q(`shop`,11,n,3,t*11,n/2,0),q(`roof`,11.25,1.3,3.5,t*11,n+.49,0)}m(e*59,0,-e*Math.PI/2);for(let t=-4;t<=4;t++){let n=10.9+Math.sin(t*5.29+e)*3.36;q(`shop`,12.4,n,4,t*12.35,n/2,0),q(`roof`,12.66,1,4.37,t*12.35,n+.44,0)}}m(),h=`fountain`;for(let[e,t,n,r,i]of[[.14,4.08,4.18,.26,`stone`],[.52,3.88,3.96,.64,`garland`],[.905,4.11,4.1,.17,`stone`],[1.39,.81,1,.74,`garland`],[1.83,2.14,.86,.4,`stone`],[2.09,2.22,2.16,.19,`crown`],[2.62,.38,.55,.91,`stone`],[3.01,1.15,.44,.29,`stone`],[3.2,1.17,1.18,.13,`crown`],[3.66,.15,.29,.71,`metal`]])v(i,t,n,r,0,e,17,i===`metal`?y:G,64,6);for(let[e,t,n,r,i]of[[3.94,1,.127,`stone`,G],[4.065,.806,.059,`metal`,y],[4.003,.27,.085,`stone`,G],[2.2,2.16,.054,`metal`,y],[1.13,3.253,.05,`metal`,y],[.91,1.28,.072,`metal`,y]])K(r,new at(e,n,8,80),0,t,17,i,0,Math.PI/2,10);K(`metal`,new Y(.18,20,10),0,4,17,y);let un=function(e,t){let n={reflected:t,time:{value:0}};(function(e,t){let n=[];function r(e,t,r,i,a){let s=i?new te(i,72):new o(4.19,12.43);s.rotateX(-Math.PI/2).translate(e,t,r);let c=s.attributes.position.count,l=new g(new Float32Array(c*4),4);for(let t=0;t<c;t++)l.setXYZW(t,e,r,i,a);s.setAttribute(`basin`,l),n.push(s)}r(0,1.017,17,3.84,2.91),r(0,2.213,17,2.165,1.72),r(0,3.294,17,1.14,.57),r(45,.558,11,0,1.34);for(let e of[7,11,15])r(45,1.72,e,.865,.43);let i=new W({uniforms:t,vertexShader:`
      attribute vec4 basin;
      varying vec4 shape, screen;
      varying vec3 point;
      void main(){
        point=position;
        shape=basin;
        screen=projectionMatrix*viewMatrix*vec4(position,1.);
        gl_Position=screen;
      }`,fragmentShader:`
      uniform sampler2D reflected;
      uniform float time;
      varying vec4 shape, screen;
      varying vec3 point;
      void main(){
        vec2 p=point.xz-shape.xy;
        vec2 local=p;
        float edge = shape.z-length(p);
        if(shape.z<.01){
          local.y-=clamp(floor(p.y/4.+.5),-1.,1.)*4.;
          edge=min(2.09-abs(p.x),6.21-abs(p.y));
        }
        float r=length(local);
        float t=time;
        float d=r-shape.w;
        vec2 flow = vec2(
          sin(dot(p,vec2(3.9,-7.3))+t*2.6) + .58*cos(p.x*15.1-t*4.3),
          cos(dot(p,vec2(7.2,4.3))-t*2.9) + .66*sin(p.y*19.3+t*3.4));
        vec2 q=p+flow*.042;
        float rings=sin(31.*abs(d)-t*8.+flow.x)*exp(-2.45*abs(d));
        vec2 wave=flow*.64+sin(28.*q.yx+t*3.)*.36+rings*local/max(r,.01);
        vec3 n=normalize(vec3(wave.x*.104,1.,wave.y*.104));
        vec3 v=normalize(cameraPosition-point);
        float grazing=1.-clamp(dot(n,v),0.,1.);
        vec2 uv=screen.xy/screen.w*.5+.5;
        vec3 env=texture2D(reflected,clamp(uv+wave*.043,0.,1.)).rgb;
        // Refracted stone tesserae and a moving network of caustic light.
        vec2 tile=abs(fract((p+.061*wave)*6.)-.5);
        float grout=smoothstep(.431,.482,max(tile.x,tile.y));
        vec2 a=12.*q+.75*wave;
        float rays=abs(sin(a.x+.7*cos(a.y))+sin(a.y+t*.61)+.61*sin(a.y-a.x+t*.9));
        float caustic=pow(1.-min(1.,rays*.92),5.);
        vec3 bottom=mix(vec3(.008,.125,.135),vec3(.026,.45,.40),.54+.2*flow.y);
        bottom*=.97-.18*grout;
        bottom+=vec3(.17,.39,.27)*caustic;
        bottom*=.59+.41*smoothstep(.0,.56,edge);
        vec3 reflectedSky=mix(env,vec3(.29,.69,.91),.39);
        vec3 col=mix(bottom,reflectedSky,.16+.65*pow(grazing,2.6));
        float crest=smoothstep(.87,1.28,abs(wave.x*.45+wave.y*.61));
        float foam=exp(-11.*abs(d+.044*wave.y))*(.42+.33*sin(a.x*2.+t)+crest);
        float light=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.84,.76,.51)))),36.);
        col+=vec3(1.,.95,.8)*(light*1.95+.38*crest+.12*max(0.,rings));
        col=mix(col,vec3(.88,1.,.93),clamp(foam+exp(-45.*edge)*.57,0.,1.));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`});e.add(new u(de(n),i)),n.forEach(e=>e.dispose())})(e,n);let r=[],i=[],a=[],c=[],l=[];function P(e,t,n,o,s,u,P,S,T){for(let U=0;U<P;U++){let V=(U+.41)*nn/P,W=Math.sin(V),Y=Math.cos(V),_=u-s+.045*Math.sin(U*7.9),ee=S*(1+.24*Math.cos(U*11.2)),b=r.length/3;for(let l=0;l<=13;l++){let u=l/13,P=s+_*u,S=n+T*u-(T+n-o+.024)*u*u;for(let n=0;n<6;n++){let o=nn*n/6,s=Math.sin(o)*ee*(1-.48*u),T=Math.cos(o)*.023;if(r.push(e+W*(P+T)+Y*s,S,t+Y*(P+T)-W*s),c.push(Math.sin(V+o),0,Math.cos(V+o)),i.push(u,Math.sin(o)+U*4.13),l===13)continue;let _=b+l*6+n,te=b+l*6+(n+1)%6;a.push(_,te,_+6,te,te+6,_+6)}}for(let n=0;n<11;n++)l.push(e+W*u,o,t+Y*u,U*7.85+n*1.79)}}P(0,17,2.22,1.017,2.15,2.91,29,.133,.22),P(0,17,3.31,2.21,1.12,1.72,19,.106,.18),P(0,17,3.98,3.294,.12,.57,11,.036,1.32);for(let e of[7,11,15])P(45,e,1.73,.558,.85,1.34,13,.104,.18),P(45,e,1.76,1.72,.07,.43,9,.026,2.48);let T=new ce;T.setAttribute(`position`,new g(r,3)),T.setAttribute(`normal`,new g(c,3)),T.setAttribute(`uv`,new g(i,2)),T.setIndex(a);let U=new W({uniforms:n,transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,vertexShader:`
      uniform float time;
      varying vec2 v;
      varying float rim;
      void main() {
        v=uv;
        vec3 p=position+normal*.013*uv.x*sin(47.*uv.x+uv.y*6.-time*14.);
        rim=abs(dot(normal,normalize(cameraPosition-p)));
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,fragmentShader:`
      uniform float time;
      varying vec2 v;
      varying float rim;
      void main(){
        float a = v.x*23.-time*14.+v.y*7.;
        float b = sin(a)*.45+cos(2.7*a+v.y*12.)*.3+sin(v.y*28.+a*.24)*.23;
        float shine = smoothstep(.16,.75,b+.54*(1.-rim));
        vec3 col = mix(vec3(.135,.42,.46),vec3(.97,1.,.96),shine+.14);
        gl_FragColor=vec4(col,.30+.46*shine+.09*v.x);
        #include <colorspace_fragment>
      }`}),V=new u(T,U);V.renderOrder=4,e.add(V);let Y=new ce,_=new S(new Float32Array(l),4);Y.setAttribute(`position`,new ct(_,3,0)),Y.setAttribute(`seed`,new ct(_,1,3));let ee=new W({uniforms:n,depthWrite:!1,transparent:!0,vertexShader:`
      attribute float seed;
      uniform float time;
      varying float opacity;
      void main() {
        float t=fract(seed+time*(1.7+.58*sin(seed*11.)));
        vec3 p=position;
        p.xz+=vec2(sin(seed*8.79),cos(seed*8.79))*(.035+.27*t);
        p.y+=(.22+.16*sin(seed*3.))*4.*t*(1.-t);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        gl_PointSize=clamp(23./gl_Position.w,1.,7.)*(1.-t*.48);
        opacity=(1.-t)*.96;
      }`,fragmentShader:`
      varying float opacity;
      void main(){
        float fade=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.94,1.,.99,opacity*fade);
      }`}),b=new s(Y,ee);return b.renderOrder=5,e.add(b),e=>{n.time.value=e}}(A,on.reflected),dn=[];for(let[e,t]of M){let[n,r]=e.split(`|`),i=new u(de(t),an(r));i.layers.enable(1),i.layers.enable(2),i.geometry.computeBoundingSphere(),i.renderOrder=r===`sky`?3:0,w.some(e=>e.id===n)&&(i.userData.venue=n,dn.push(i)),t.forEach(e=>e.dispose()),A.add(i)}M.clear(),A.add(new nt(0xfff4e7,0xe9bd87,1.86));let er=new ne(0xffe0b9,2.55);er.position.copy(tn),A.add(er);let tr=it(A,C,!0),nr=new le,rr=new i(new f(0,1,0),0),ir=new f,$=new u(new V(.39,.47,28),new ie({color:0xffefca,side:2,transparent:!0}));$.rotation.x=-Math.PI/2,$.visible=!1,A.add($);let ar=!1,or=C?function(e,t){let n=new rt(1,1,{depthTexture:new oe(1,1),magFilter:c,minFilter:c}),r=new D,i=new D,a=new tt,s=new u(new o(2,2),new W({depthFunc:1,uniforms:{picture:{value:n.texture},depth:{value:n.depthTexture}},vertexShader:`
      void main(){
        gl_Position=vec4(position.xy,0.,1.);
      }`,fragmentShader:`
      uniform sampler2D picture,depth;
      void main(){
        ivec2 p=ivec2(gl_FragCoord.xy);
        gl_FragDepth=texelFetch(depth,p,0).r;
        gl_FragColor=texelFetch(picture,p,0);
        #include <colorspace_fragment>
      }`}));return s.renderOrder=-100,s.frustumCulled=!1,s.layers.set(3),t.add(s),{draw(o){e.getDrawingBufferSize(a),n.width===a.x&&n.height===a.y&&r.equals(o.matrixWorld)&&i.equals(o.projectionMatrix)||(n.setSize(a.x,a.y),r.copy(o.matrixWorld),i.copy(o.projectionMatrix),o.layers.set(2),e.setRenderTarget(n),e.render(t,o),e.setRenderTarget(null)),o.layers.set(3),e.render(t,o),o.layers.set(0)},dispose(){n.dispose()}}}(E,A):null;return or&&A.traverse(e=>{e.layers.isEnabled(2)||e.layers.enable(3)}),{cpu:C,pick:function(e,t){nr.setFromCamera(t,e);let n=nr.ray.intersectPlane(rr,ir),r=nr.intersectObjects(dn,!1)[0];return r&&(!n||r.distance<ir.distanceTo(e.position))?{venue:r.object.userData.venue}:n?{x:ir.x,z:ir.z}:null},resize(e,t,n){ar=n;let r=Math.min(C?devicePixelRatio:Math.max(1.25,devicePixelRatio),C?(n?650:1540)/e:2200/e,C?(n?420:1050)/t:1650/t);E.setSize(Math.round(e*r),Math.round(t*r),!1)},draw(e,t,n){$.visible=!!n,n&&($.position.set(n.x,.06,n.z),$.scale.setScalar(1+.11*Math.sin(t*5))),tr(t,e),un(t),C&&ar||on.draw(e),or&&!ar?or.draw(e):E.render(A,e)},dispose(){tr.dispose(),A.traverse(e=>{e.geometry?.dispose(),e.skeleton?.dispose(),e.material?.dispose(),e.isInstancedMesh&&e.dispose()}),or?.dispose(),on.dispose(),k.forEach(e=>e.dispose()),E.dispose()}}}export{j as a,en as c,h as city,dt as d,M as f,O as i,n as l,R as loadCity,w as m,r as n,k as o,ut as p,lt as r,tn as s,F as t,t as u};