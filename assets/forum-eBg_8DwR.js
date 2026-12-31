import{C as e,E as t,G as n,H as r,I as i,L,O,P,Q,S,U,W,h as ee,k as te,n as ne,nt as f,o as re,t as ie,tt,y as oe}from"./BufferGeometryUtils-BEXixduh.js";import{n as se,t as ce}from"./people-_cT7AyfO.js";var p=1672,m=941,h=1100,g=(e,t,n)=>new f((e-p/2)*n/h,(m/2-t)*n/h,-n),_=[[837,487,49,128,1100],[310,496,54,115,1100],[1406,548,53,91,1069],[1287,558,37,73,1069],[1483,547,51,93,1069],[1343,552,44,82,1069]],v=e=>Math.min(1,Math.max(0,e)),y=e=>v(e)**2*(3-2*v(e));function b(f,b,x){let l=f.getContext(`webgl2`,{alpha:!0,antialias:!1,powerPreference:`high-performance`});if(!l)throw Error(`No WebGL`);let le=l.getExtension(`WEBGL_debug_renderer_info`),C=le&&/swiftshader|llvmpipe|software/i.test(l.getParameter(le.UNMASKED_RENDERER_WEBGL)),w=new ne({canvas:f,context:l,alpha:!0,antialias:!1}),T=new U,E=new P(2*Math.atan(m/2/h)*180/Math.PI,p/m,1,3e3),ue=new ee(0xffe4bb,3.2);ue.position.set(-1.5,1,.46),T.add(ue,new oe(0xfff5eb,0xf4b192,1.7));let D=new Q(b);D.colorSpace=r,D.needsUpdate=!0;let o=new W({side:2,uniforms:{plate:{value:D},t:{value:0}},vertexShader:`
      varying vec3 point;
      void main(){
        point=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`
      varying vec3 point;
      uniform sampler2D plate;
      uniform float t;
      vec2 plateUV(vec2 p){return vec2(p.x/1672.,1.-p.y/941.);}
      void main(){
        vec2 p=vec2(836.,470.5)+vec2(point.x,-point.y)*1100./-point.z;
        float d=-point.z;
        // Extend paving under the fountain, the lamp and the desk.
        if(t>0. && d>240. && d<1120.){
          if(p.y>816.)p.y=816.-mod(p.y-816.,57.);
          if(p.y>768. && p.x<530.)p.y=1536.-p.y;
          if(p.y>701. && p.x>1347.)p.x=2694.-p.x;
          if(p.y>648. && p.x<228.)p.x=456.-p.x;
          if(p.x>610.&&p.x<1065.&&p.y>613.&&p.y<738.)
            p.x=1082.+abs(p.x-836.);
          if(p.x>776.&&p.x<900.&&p.y>555.&&p.y<=613.)
            p.x=930.+abs(p.x-836.)*.5;
        }
        vec2 base=vec2(836.,470.5)+vec2(point.x,-point.y)*1100./-point.z;
        vec3 col=mix(texture2D(plate,plateUV(base)).rgb,texture2D(plate,plateUV(p)).rgb,t);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`});function k(e,t,n=o){let r=new re().setFromPoints(e);r.setIndex(t);let i=new O(r,n);return T.add(i),i}function A(e,t,n,r,i,L=i,O){return k([g(e,t,i),g(n,t,i),g(n,r,L),g(e,r,L)],[0,1,2,0,2,3],O)}function j(e,t,r){return k(e.map(([e,n,r=t])=>g(e,n,r)),n.triangulateShape(e.map(([e,t])=>new tt(e,t)),[]).flat(),r)}A(-80,-100,1750,554,1103);for(let e=0;e<12;e++){let t=554+5*e,n=1103-e*2;A(122,t,1110,t+3.8,n),A(122,t+3.8,1110,t+5,n,n-2)}A(-80,554,124,614,1103,1079),A(1108,554,1752,614,1103,1079);let M=e=>144*h/(e-m/2);A(-100,614,1772,1050,M(614),M(1050));for(let[e,t,n,r,i,L]of[[129,494,193,303,554,[163,212,267,354,410,460]],[588,1087,192,311,550,[622,680,742,792,881,934,995,1046]]]){j([[e,r-30],[(e+t)/2,n],[t,r-30],[t-7,r+14],[e+7,r+14]],1062);for(let e of L){for(let t=0;t<8;t++){let n=t*Math.PI/8,L=(t+1)*Math.PI/8,O=(t,n)=>g(e+12*Math.cos(t),n,1075-12*Math.sin(t));k([O(n,r),O(L,r),O(L,i),O(n,i)],[0,1,2,0,2,3])}A(e-17,r+10,e+17,r+33,1060),A(e-17,i-11,e+17,i,1060)}}for(let e=0;e<21;e++){let t=e/21,n=(e+1)/21,r=(e,t)=>g(1198+410*e,t,1101-44*Math.sin(e*2.59));k([r(t,255-120*Math.sqrt(t)),r(n,255-120*Math.sqrt(n)),r(n,493),r(t,493)],[0,1,2,0,2,3])}let N=[...T.children].filter(e=>e.isMesh),de=new O(ie(N.map(e=>e.geometry)),o);N.forEach(e=>{T.remove(e),e.geometry.dispose()}),T.add(de);let s=o.clone();s.uniforms.plate.value=D,j([[625,668],[681,655],[689,636],[717,623],[716,609],[729,606],[741,626],[746,651],[771,646],[780,591],[816,586],[823,565],[813,558],[829,555],[837,535],[846,556],[859,557],[849,566],[858,586],[893,590],[905,648],[930,649],[942,607],[955,607],[955,625],[983,653],[1045,665],[1051,695],[1064,710],[1033,724],[966,733],[810,739],[687,733],[614,714],[613,698],[626,688]],607,s),j([[-35,-35],[185,-35],[142,51],[79,136],[76,593],[99,612],[103,708],[132,754],[131,875],[-35,875]],173,s),j([[1510,-35],[1720,-35],[1720,869],[1544,869],[1547,770],[1584,716],[1580,618],[1611,594],[1602,124],[1550,67]],173,s),A(-100,827,1772,970,88,54,s),j([[105,662],[148,672],[180,696],[198,720],[212,751],[221,799],[239,800],[246,824],[261,832],[259,870],[151,872],[159,839],[182,826],[189,804],[208,799],[201,781],[148,742],[117,687]],75,s),j([[274,788],[399,770],[513,779],[508,811],[529,815],[524,856],[275,878]],82,s),j([[1345,758],[1367,750],[1373,718],[1380,751],[1414,746],[1462,742],[1491,747],[1496,712],[1519,702],[1541,705],[1558,721],[1560,763],[1520,809],[1492,819],[1498,841],[1489,858],[1387,858],[1397,820],[1383,800]],81,s),j([[1072,839],[1086,808],[1143,821],[1157,818],[1257,846],[1253,857],[1099,864]],77,s);let F=new Q(b);F.colorSpace=r;let I=new W({uniforms:{room:{value:F},angle:{value:1}},vertexShader:`
      varying vec4 projected;
      void main(){
        projected=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position=projected;
      }`,fragmentShader:`
      varying vec4 projected;
      uniform float angle;
      uniform sampler2D room;
      void main(){
        vec2 uv=projected.xy/projected.w*.5*angle+.5;
        gl_FragColor=texture2D(room,uv);
        #include <colorspace_fragment>
      }`}),a=_.map(([e,t,n,r,L])=>{n*=L/h,r*=L/h;let P=new O(new i(n+1,r+1),I);return P.position.copy(g(e,t,L-2)),T.add(P),{opening:P,leaves:[-1,1].map(P=>{let Q=new i(n/2+.14,r),S=Q.attributes.uv;for(let i=0;i<S.count;i++)S.setXY(i,(e+(P-1)*n/4+(S.getX(i)-.5)*n/2)/p,1-(t+(.5-S.getY(i))*r)/m);Q.translate(-P*n/4,0,0);let U=new O(Q,new te({map:D,side:2}));return U.position.copy(g(e+P*n*h/L/2,t,L-4)),T.add(U),U})}}),et=T.children.filter(e=>e.isMesh&&e.material!==s);T.children.filter(e=>e.material===s).forEach(e=>e.renderOrder=-1);let R=ce(T,C),ae=se(T),z=new re,B=[];for(let[e,t,n,r]of[[19,560,29,11],[58,591,55,26],[94,649,22,47]])for(let i=0;i<r;i++){let L=(i+.4)*Math.PI/r;for(let r=0;r<14;r++)B.push(e,t,n,L,r/14+Math.sin(i*3.3),i*19+r*2.33)}let V=new S(new Float32Array(B),6);z.setAttribute(`position`,new e(V,3,0)),z.setAttribute(`stream`,new e(V,3,3));let H={value:0},u=new L(z,new W({uniforms:{time:H},transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec3 stream;
      uniform float time;
      varying float opacity;
      void main(){
        float a=stream.x;
        float u=fract(time*(1.32+.21*sin(43.*a))+stream.y);
        float r=position.x + (3.+4.*sin(a*7.))*u+1.4*sin(stream.z)*u;
        float y=position.y+position.x*sin(a)*.056+position.z*u*u;
        float depth=602.-sin(a)*.16*r;
        vec3 p=vec3((1.+cos(a)*r)*depth/1100.,(470.5-y)*depth/1100.,-depth);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp((1.75+sin(stream.z)+u)*600./gl_Position.w,1.,6.);
        opacity=(.56+.27*sin(12.*time+stream.z))*(.76+.24*u);
      }`,fragmentShader:`
      varying float opacity;
      void main(){
        float sparkle=1.-smoothstep(.06,.5,length((gl_PointCoord-.5)*vec2(1.5,1.)));
        gl_FragColor=vec4(.94,1.,.98,opacity*sparkle);
      }`}));u.frustumCulled=!1,T.add(u);function d(){let{clientWidth:e,clientHeight:t}=f,n=C?Math.min(($?660:1100)/e,1):Math.min(devicePixelRatio,2200/e,1400/t);e&&t&&w.setSize(Math.ceil(e*n),Math.ceil(t*n),!1),c=0}let G=new ResizeObserver(d);G.observe(f);let K,q=0,J=0,Y=0,X=0,Z=!0,c=0,nt=0,$;d();let rt=new IntersectionObserver(([e])=>{Z=e.isIntersecting});function it(e){if(K=requestAnimationFrame(it),!$&&(!Z||document.hidden||e-c<(C?62:32)||x.matches&&c&&f.width))return;nt+=Math.min(.1,(e-c)/1e3),c=e;let n=x.matches?0:nt;R(n),ae(n),H.value=n,Y+=(q-Y)*.065,X+=(J-X)*.065;let r=x.matches||C?0:.15;if(et.forEach(e=>e.visible=!C||!!$),a.forEach(e=>e.opening.visible=!1),s.colorWrite=!C||!!$,E.position.set((Y*1.65+Math.sin(n*.32)*.32)*r,(X*1.07+.19*Math.cos(n*.57))*r,0),$){let n=v((e-$.start)/1600),[r,i,,,L]=_[$.gate],O=y(n*1.1);o.uniforms.t.value=y(n*9);let P=g(r,i,L-6);E.position.lerp(P,O);let Q=O+(1-O)*y((O-.12)/.6);E.position.x+=t.clamp(P.x*Q,-O*805,O*805)-P.x*O,E.position.y=P.y*Q+Math.sin(O*Math.PI)*38*(1-y((O-.52)/.4)),I.uniforms.angle.value=.68+.32*y((n-.65)/.21);let S=y((n-.38)*3.4),{opening:U,leaves:W}=a[$.gate];U.visible=n>.35&&F.image!==b,W.forEach((e,t)=>e.rotation.y=(t===0?1:-1)*-S*1.52),n===1&&$.done()}w.render(T,E)}return rt.observe(f),a.forEach(e=>e.opening.visible=!1),it(performance.now()),f.style.opacity=1,{look(e,t){q=e,J=t},enter(e,t,n){$={gate:e,start:performance.now(),done:n},t.decode().then(()=>{F.image=t,F.needsUpdate=!0}).catch(()=>{}),d()},cancel(){$=null,o.uniforms.t.value=0,a.forEach(e=>e.leaves.forEach(e=>e.rotation.y=0)),d()},dispose(){R.dispose(),cancelAnimationFrame(K),G.disconnect(),rt.disconnect(),T.traverse(e=>{e.geometry?.dispose(),e.skeleton?.dispose(),e.material?.dispose(),e.isInstancedMesh&&e.dispose()}),F.dispose(),D.dispose(),w.dispose()}}}export{b as buildForum};