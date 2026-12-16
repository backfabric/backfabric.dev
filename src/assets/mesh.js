'use strict';
// The camera, nodes and routes share screen-space anchors.
function buildScene(canvas, staticOnly = false) {
  const gl = staticOnly ? null : canvas.getContext('webgl2', {
    alpha: false, antialias: false, depth: true, powerPreference: 'low-power'
  });
  const flat = gl ? null : canvas.getContext('2d');
  if (!gl && !flat) return null;
  let w = 0, h = 0, image;
  // Anchor, screen-space diameter in viewport widths, depth, route mask.
  const meshView=[
    [.772,.468,.218,1,3],[.632,.211,.109,.48,5],[.873,.157,.079,.21,3],
    [1.002,.336,.16,.77,2],[.553,.686,.104,.53,4],[.737,.815,.14,.6,6],[.976,.704,.174,.79,5],
    [.367,.15,.043,.12,1],[.408,.853,.06,.14,4],[1.15,.572,.1,.1,3],[.79,-.12,.1,.1,1],[.886,1.13,.1,.1,2]
  ];
  const mobileView=[
    [.482,.622,.31,1,3],[.234,.506,.15,.54,5],[.69,.486,.119,.37,3],
    [.974,.555,.228,.86,2],[.052,.691,.206,.71,4],[.36,.789,.136,.57,6],[.832,.743,.221,.78,5],
    [-.106,.49,.12,.12,1],[-.06,.842,.065,.14,4],[1.15,.723,.12,.13,3],[.34,.44,.056,.17,1],[.64,.825,.072,.18,2]
  ];
  const links=[
    [7,1,0,.066],[1,2,0,-.073],[2,0,0,.066],[0,6,0,.067],[6,9,0,.086],[10,2,0,-.044],
    [11,5,1,-.08],[5,0,1,-.082],[0,3,1,-.04],[3,2,1,.054],[3,9,1,-.055],
    [1,4,2,.055],[8,4,2,.075],[4,5,2,-.06],[5,6,2,-.047]
  ];
  const hues = [[.075,.33,1], [.012,.83,.91], [.53,.25,1]];
  const colors=[0,2,0,1,2,1,0,0,2,1,0,1];
  const peers=Array.from({length:12},()=>({x:0,y:0,s:0,angle:0,light:1,hue:0}));
  if(!gl)return {live:false,resize,draw};
  const common=`#version 300 es
  precision highp float;
  precision highp int;
  uniform vec2 size,center;
  uniform float clock,scale,energy;
  uniform vec3 tint;
  uniform vec3 angles;
  const float tau=6.2831853;
  mat2 rotate(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  vec3 orient(vec3 p){p.xz=rotate(angles.x)*p.xz;p.yz=rotate(angles.y)*p.yz;p.xy=rotate(angles.z)*p.xy;return p;}
  vec4 project(vec3 p){float w=1.-p.z/12.5;return vec4((center*2.-1.)*w+p.xy*2.*scale/size,-.087*p.z,w);}
  float hash(vec2 p){vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
  float noise(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
  float sat(float x){return clamp(x,0.,1.);}
  float peak(float d,float r){return exp2(-abs(d)*r);}
  float sceneBand(float value,float low,float high,float blur){return smoothstep(low-blur,low+blur,value)*(1.-smoothstep(high-blur,high+blur,value));}
  `;
  function program(vert,frag){
    const p=gl.createProgram();
    for(const [kind,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const s=gl.createShader(kind);gl.shaderSource(s,common+src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);gl.deleteShader(s);
    }
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const loc = {};
    for (const key of ['size','center','clock','scale','energy','tint','angles','ends','bend','seed','unit']) {
      loc[key] = gl.getUniformLocation(p, key);
    }
    return {p,loc};
  }
  const screen=`out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`;
  const bg=program(screen,`in vec2 uv;out vec4 color;
  void main(){
    vec2 p=(uv-center)*size/scale;
    vec2 f=rotate(-angles.z)*p;
    float d=length(p*vec2(.82,1.));
    float glow=exp(-.14*d*d);
    float sky=exp(-.084*dot(p-vec2(2.,1.8),p-vec2(2.,1.8)));
    float fog=.5*noise(f*.92+clock*.024)+.3*noise(f*2.47-clock*.015)+.2*noise(f*5.6);
    float flank=peak(f.y+.24,1.6)*smoothstep(0.,3.6,f.x);
    vec3 col=vec3(.013,.021,.041)+vec3(.014,.023,.04)*uv.y;
    col+=vec3(.025,.069,.145)*sky*(.62+fog*.68);
    col+=vec3(.035,.076,.22)*glow*(.43+fog*.64);
    col+=vec3(.14,.19,.285)*sky*sky*(.42+fog*.59);
    col+=vec3(.02,.115,.39)*(.31*flank+.2*glow);
    col+=vec3(.04,.09,.2)*peak(f.y+.03,1.6)*glow;
    color=vec4(col,1.);
  }`);
  const paths=program(`uniform vec4 ends;uniform float bend,seed,unit;
    out float across,along,halfWidth;
    void main(){
      int rail=gl_InstanceID;
      float k=float(rail)-3.;
      float i=float(gl_VertexID/2)/72.;
      float side=float(gl_VertexID%2)*2.-1.;
      float d=length(ends.zw-ends.xy);
      vec2 dir=normalize(ends.zw-ends.xy);
      vec2 perp=vec2(-dir.y,dir.x);
      float lane=k*unit*(3.5+sin(tau*i+seed)*.75);
      float bow=bend*d*(4.*i*(1.-i));
      float halo=rail==3?15.:1.4;
      vec2 pos=mix(ends.xy,ends.zw,i)+perp*(bow+lane+side*unit*halo);
      gl_Position=vec4(pos*2./size-1.,0.,1.);
      across=side*halo;along=i;halfWidth=halo;
    }`,`in float across,along,halfWidth;uniform float seed;out vec4 color;
    void main(){
      float dx=abs(across);
      float dt=fract(along*1.8-clock*(.24+.060*mod(seed,3.))+seed*.379+.55)-.55;
      float head=peak(dt,105.);
      float tail=peak(dt,dt>0.?70.:12.);
      bool core=halfWidth>3.;
      float alpha=core?peak(dx,1.7)*(.79+.4*tail)+peak(dx,.3)*(.13+.4*tail):peak(dx,1.5)*.28;
      alpha*=energy;
      vec3 c=tint;
      if(core)c+=vec3(.85,.92,1.)*(.68*head+.76*tail);
      color=vec4(c*alpha,alpha);
    }`);
  const aura=program(`out vec2 pos;void main(){
    vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    pos=(p*2.-1.)*4.5;gl_Position=vec4(center*2.-1.+pos*scale*2./size,0.,1.);
  }`,`in vec2 pos;out vec4 color;void main(){
    vec2 p=rotate(-angles.z)*pos;
    p.x*=.62;
    float amt=.45*exp(-dot(p,p)*.47)+peak(p.y,3.)*peak(p.x,1.3);
    color=vec4(tint*amt*energy,amt*energy);
  }`);
  const body=program(`layout(location=0)in vec3 position;
  layout(location=1)in vec3 normal;
  layout(location=2)in vec4 section;
  layout(location=3)in vec2 bounds;
  out vec3 world,local,nrm,face;
  flat out vec4 data;flat out vec2 dimensions;
  void main(){
    local=position;data=section;dimensions=bounds;face=normal;
    float level=section.y;
    vec3 p=position;
    p.y+=level*(.72+.055*sin(clock*.65+angles.x)+.08*energy);
    world=orient(p);nrm=orient(normal);gl_Position=project(world);
  }`, `in vec3 world,local,nrm,face;
  flat in vec4 data;flat in vec2 dimensions;out vec4 color;
  float rect(vec2 p,vec2 r,float rad){vec2 q=abs(p)-r+rad;return length(max(q,0.))+min(max(q.x,q.y),0.)-rad;}
  float stripe(float x,float at,float width){float aa=max(.0004,fwidth(x)*.58);return 1.-smoothstep(width-aa,width+aa,abs(x-at));}
  float logo(vec2 p){
    float a=abs(p.x)*.5;
    float first=abs(p.y-.25)+a;
    float layer=max(abs(p.y)+a-.25,.346-first);
    float last=max(abs(p.y+.25)+a-.25,.346-(abs(p.y)+a));
    float d=min(first-.25,min(layer,last));
    float aa=max(.002,.65*fwidth(d));return 1.-smoothstep(-aa,aa,d);
  }
  vec3 studio(vec3 r,vec3 p,float rough){
    float a=r.x+.12*r.y+.035*p.z;
    float y=r.y+.07*r.z;
    float strip=peak(a+.46,59.-rough*38.)+.44*peak(a+.57,90.-rough*64.);
    float top=sceneBand(y,.18,.85,.27);
    float panel=sceneBand(a,-.75,-.43,.1+rough*.2)*smoothstep(-.56,.15,y);
    float edge=sceneBand(a,.41,.69,.055+rough*.17);
    float softbox=sceneBand(y,.5,.78,.07+rough*.11)*(.7+.3*r.z);
    float sheen=peak(y+.55,15.-rough*8.);
    vec3 env=vec3(.034,.058,.10)+vec3(.13,.2,.32)*top;
    env+=vec3(.67,.77,.95)*panel+vec3(.67,.85,1.)*strip;
    env+=vec3(.78,.88,1.)*softbox+vec3(.38,.54,.8)*edge;
    env+=vec3(.75,.81,.96)*sheen;
    env+=vec3(.16,.33,.68)*peak(a+.93,18.);
    return env;
  }
  void main(){
    vec3 n=normalize(nrm),v=normalize(vec3(0,0,12.5)-world),r=reflect(-v,n);
    float fr=pow(1.-sat(dot(n,v)),2.4);
    float h=dimensions.y,x=dimensions.x;
    float rim=1.-abs(normalize(face).y);
    float elevation=local.y/h;
    float worldY=local.y+data.y;
    float lights=hash(floor(gl_FragCoord.xy));
    float t=clock*.55;
    vec2 uv=local.xz;
    float along=abs(face.z)>.7?local.x:local.z;
    float kind=data.x;
    float level=data.y;
    float edge=rect(uv,vec2(x),.26);
    float corner=1.-abs(face.y)-abs(abs(face.x)-abs(face.z));
    vec3 env=studio(r,world,.16);
    vec3 blue=tint;
    float sheen=peak(along-.8*sin(t*.53),3.1)*.25;
    vec3 steel=mix(vec3(.036,.056,.096),vec3(.145,.19,.255),sat(dot(n,normalize(vec3(-.24,.82,.58)))));
    float gloss=.42+.5*fr;
    vec3 col=steel+env*gloss;
    float lineLight=peak(abs(elevation)-.82,12.)*rim;
    if(kind<.5){
      // Each peer is lit by the work traversing its links.
      float z=elevation;
      float conduit=peak(z,4.);
      float dual=peak(abs(z)-.77,23.);
      float xx=along+world.y*.09+.12*sin(4.*z);
      float vertical=pow(.5+.5*sin(xx*187.),8.)*.25+.075*sin(xx*57.);
      float window=pow(abs(sin(xx*4.+.2*t)),5.);
      float cells=hash(vec2(floor(xx*98.+(z*6.)),floor(z*8.)));
      float bright=.22+.33*window+.46*conduit+.25*dual+.14*sheen+vertical*.5;
      float pulse=peak(fract(along*.3-t*.33+.5)-.5,20.);
      col=blue*(bright+.35*cells+.8*pulse)+vec3(.07,.17,.24)*fr;
      col+=mix(blue,vec3(.92,.99,1.),.61)*(.34*conduit+.28*dual+max(0.,corner)*.62+.31*pulse);
      col+=env*.125+vec3(.82,.93,1.)*stripe(z,0.,.047);
      col+=blue*.58*peak(abs(z)-.94,24.);
      if(abs(face.y)>.93){
        float circuit=0.;
        for(int j=0;j<4;j++){
          float f=float(j);float q=rect(uv,vec2(.36+.288*f),.125);
          circuit+=stripe(q,0.,.004+f*.0007);
          circuit+=.33*peak(q,31.);
        }
        float field=pow(max(0.,sin(uv.x*36.)*sin(uv.y*36.)),18.);
        float dist=length(uv);
        float pulseRing=peak(fract(.5*dist-.21*clock)-.5,12.);
        col=vec3(.012,.05,.145)+blue*(.20+.22*field+circuit*.41+pulseRing*.41)+.22*env;
        col+=vec3(.45,.83,1.)*(.55*circuit+field*.52+logo(vec2(uv.x,-uv.y)*1.43));
        col+=blue*(.7*peak(edge,9.));
      }
    }else if(kind<1.5){
      col=vec3(.017,.026,.054)+env*.15;
      col+=blue*peak(abs(worldY)-.23,8.)*(.7+.22*sin(along*16.));
    }else if(kind<2.5){
      col=steel*.51+env*(.46+.47*fr)+vec3(.016,.042,.06)*rim;
      col*=.46+.58*abs(elevation)+.42*corner;
      col+=(vec3(.09,.12,.19)+env*.62)*lineLight;
      col+=blue*(.85*peak(abs(worldY)-.28,7.5)+.10*peak(abs(worldY)-.6,4.));
      if(abs(face.y)>.95)col*=.23+.65*peak(edge,8.);
    }else if(kind<3.5){
      col=vec3(.009,.015,.028)+env*.065+blue*(.24*peak(abs(worldY)-.32,7.)+.02);
    }else if(kind<4.5){
      float soft=dot(n,normalize(vec3(-.58,.66,.48)))*.5+.5;
      float glint=peak(uv.x+.6*uv.y-.3*sin(clock*.35)-.4,2.3);
      col=vec3(.012,.024,.047)+vec3(.03,.052,.083)*soft+env*(.22+.64*fr)+vec3(.023,.043,.077)*glint;
      col+=vec3(.18,.22,.32)*corner*.57;
      col+=lineLight*env*.42;
      if(abs(face.y)>.97){
        float faceLight=peak(uv.x-.38*uv.y+.62-.62*sin(clock*.29),1.2);
        col=vec3(.032,.045,.079)+vec3(.08,.125,.196)*faceLight+env*(.075+.16*fr);
        col+=vec3(.03,.042,.058)*sat((uv.y-.14)*1.2);
        col+=vec3(.083,.112,.164)*peak(edge+.055,40.);
        col*=1.-.64*stripe(edge,-.091,.0046);
        vec2 logoUV=rotate(-.78)*vec2(uv.x,-uv.y)*.92;
        float stamp=logo(logoUV);
        col=mix(col,vec3(.27,.36,.51)+.54*env,stamp);
        col+=vec3(.28,.4,.6)*abs(logo(logoUV+vec2(0.,.015))-stamp);
      }
      col+=(lights-.5)*.029;
    }else{
      col=env*.54+vec3(.16,.25,.39)+blue*.42;
      col+=vec3(.34,.67,.97)*lineLight;
    }
    float aura=peak(abs(worldY)-.25,6.7);
    col+=blue*rim*aura*.18;
    col=mix(vec3(.035,.068,.138),col,energy);
    color=vec4(max(col,vec3(.003)),1.);
  }`);
  const motes=program(`out float light;
    void main(){float a=float(gl_VertexID);float i=hash(vec2(a,21.)),j=hash(vec2(a,28.)),k=hash(vec2(a,32.));
      float flow=clock*(.004+j*.009);
      float x=(fract(i+flow)-.5)*18.;float y=(j-.5)*10.;float z=k*12.-7.;
      vec3 p=vec3(x+angles.x*.15*z,y+angles.z*.15*z+.08*sin(x+clock*.5),z);
      light=(.4+.6*pow(.5+.5*cos(a+clock*.47),3.))*(.055+.55*pow(k,6.));
      if(mod(a,3.)<1.)light*=.6;
      gl_Position=project(p);gl_PointSize=max(1.5,(.006+.012*k*k)*scale);
    }`, `in float light;out vec4 color;void main(){vec2 z=gl_PointCoord*2.-1.;float a=max(0.,1.-dot(z,z));color=vec4(vec3(.46,.66,1.)*a*a*light,1.);}`);
  const print=program(screen,`in vec2 uv;uniform sampler2D image;out vec4 color;
    void main(){
      vec3 col=textureLod(image,uv,0.).rgb;
      float f=clamp(log2(size.x/1300.),-.5,1.);
      vec3 close=textureLod(image,uv,2.8+f).rgb;
      vec3 fog=textureLod(image,uv,5.5+f).rgb;
      vec3 diffusion=textureLod(image,uv,7.2+f).rgb;
      col+=max(vec3(0.),close-.35)*.24+pow(fog,vec3(2.))*vec3(.30,.37,.49)+diffusion*diffusion*.14;
      col+=vec3(.016,.033,.065)*pow(fog.b,1.2);
      vec2 dist=(uv-.54)*vec2(1.,.82);
      col*=1.-.52*dot(dist,dist);
      col-=vec3(.008,.011,.015);
      col+=(hash(gl_FragCoord.xy)-.5)*.022;
      color=vec4(col,1.);
    }`);
  // One indexed mesh of profiled, radiused plates. Every ring has consistent normals.
  const vertices=[],indices=[];
  function plate(half,y,height,radius,bevel,type,direction,rank){
    const steps=20, sides=4*(steps+1), h=height*.5;
    let prev=-1;
    function ring(rad,dy,nr,ny){
      const at=vertices.length/12;
      for(let i=0;i<sides;i++){
        const corner=Math.floor(i/(steps+1));
        const phi=(corner+(i%(steps+1))/steps)*Math.PI*.5, u=Math.cos(phi), v=Math.sin(phi);
        const cx=corner===0||corner===3?1:-1, cz=corner<2?1:-1;
        vertices.push(rad===0?0:(half-radius)*cx+rad*u,dy,rad===0?0:(half-radius)*cz+rad*v,nr*u,ny,nr*v,type,y,direction,rank,half,h);
        if(prev>=0){const j=(i+1)%sides;indices.push(prev+i,at+i,prev+j,at+i,at+j,prev+j)}
      }
      prev=at;
    }
    ring(0,-h,0,-1);
    for(const sign of [-1,1])for(let k=0;k<=5;k++){
      const phi=(sign<0?k-5:k)*Math.PI/10;
      ring(radius-bevel+bevel*Math.cos(phi),sign*(h-bevel)+Math.sin(phi)*bevel,Math.cos(phi),Math.sin(phi));
    }
    ring(0,h,0,1);
  }
  plate(1.50,0,.38,.235,.031,0,0,0);
  for(const side of [-1,1]){
    const slab=(x,y,h,kind,round,b)=>plate(x,y*side,h,round,b,kind,side,y);
    slab(1.56,.201,.032,5,.241,.01);
    slab(1.62,.356,.104,2,.26,.023);
    slab(1.64,.555,.124,2,.272,.024);
    slab(1.645,.805,.23,4,.28,.044);
  }
  const mesh=gl.createVertexArray();gl.bindVertexArray(mesh);
  const verts=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,verts);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  const index=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  let cursor=0;[3,3,4,2].forEach((length,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,length,gl.FLOAT,false,48,cursor);cursor+=length*4});gl.bindVertexArray(null);
  const fbo=gl.createFramebuffer(),depth=gl.createRenderbuffer();
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    const dpr=Math.min(Math.max(1.35,devicePixelRatio),2.25,Math.sqrt(2700000/(width*height)));
    const W=Math.round(width*dpr),H=Math.round(height*dpr);if(w===W&&h===H)return;
    w=canvas.width=W;h=canvas.height=H;
    if(!gl)return;
    if(image)gl.deleteTexture(image);
    image=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,image);
    gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(w,h)))+1,gl.RGBA8,w,h);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    for(const dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('Cannot render mesh at this resolution');
    }
    gl.viewport(0,0,w,h);
  }
  // Static projection for browsers without GPU access, with the same route filters.
  function drawMap(route) {
    const c = flat;
    const x0=peers[0].x*w,y0=(1-peers[0].y)*h;
    const wash=c.createRadialGradient(x0,y0,0,x0,y0,Math.max(w,h)*.58);
    wash.addColorStop(0, '#154cc7');
    wash.addColorStop(1, '#030712');
    c.fillStyle=wash;c.fillRect(0,0,w,h);
    const tones = ['#5a98ff', '#47ffea', '#c699ff'];
    for(const [from,to,key,bend] of links){
      const x=peers[from].x*w,y=(1-peers[from].y)*h;
      const u=peers[to].x*w,v=(1-peers[to].y)*h;
      c.strokeStyle=c.shadowColor=tones[key];c.shadowBlur=8;
      c.globalAlpha = route < 0 || route === key ? .95 : .14;
      c.lineWidth=Math.max(1.4,w/830);
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo((x+u)/2+2*(v-y)*bend,(y+v)/2-2*(u-x)*bend,u,v);c.stroke();
    }
    c.shadowBlur=0;
    for(const n of peers){
      const hue=tones[hues.indexOf(n.hue)];
      c.save();c.translate(n.x*w,(1-n.y)*h);c.scale(n.s*2,n.s*2);
      c.globalAlpha=n.light;c.lineWidth=.01;
      for(let layer=2;layer>=-2;layer--){
        const y=layer*.12;
        c.beginPath();c.moveTo(-1,y);c.lineTo(0,y-.45);c.lineTo(1,y);c.lineTo(0,y+.45);c.closePath();
        c.fillStyle=layer===0?hue:layer===-2?'#263a65':'#101932';
        c.fill();c.strokeStyle=hue;c.stroke();
      }
      c.restore();
    }
    c.globalAlpha=1;
  }
  function draw(p, t, x, y, small, route, top, bottom) {
    const coordinates = small ? mobileView : meshView;
    const unit = Math.min(w / 950, h / 520), zoom = Math.min(w * .13, h * .245);
    const originX = small ? .5 : .783, originY = small ? .398 : .52;
    const moveX = x * .026, moveY = -y * .035, sway = Math.sin(t * .33);
    // On narrow screens, fit the mesh between the copy and route controls.
    const start = top + (bottom - top) * .118;
    const end = bottom - (bottom - top) * .112;
    const span = small ? (end - start) / (.842 - .44) : 1;
    const diameter = Math.min(w, h * (small ? .59 : 1.77) * Math.min(1.14, span));
    for (let i = 0; i < peers.length; i++) {
      const [cx, cy, width, depth, mask] = coordinates[i];
      const n = peers[i];
      const baseY = small ? start + (cy - .44) * span : cy;
      n.x = cx + depth * (moveX + .009 * Math.sin(t * .38 + i * .8)) + (cx - originX) * p * .14;
      n.y = 1 - baseY + depth * (moveY + .014 * Math.sin(t * .62 + i * 2.1)) - p * (small ? .07 : .25) * depth;
      n.s = width * diameter * (1 + p * .24 * depth) / 4.27;
      n.angle = .776 + .098 * Math.sin(i * 2.15 + t * .31) + x * .14 + p * .53;
      const highlighted = route >= 0 && (mask & (1 << route));
      n.hue = hues[highlighted ? route : colors[i]];
      n.light = (.30 + .7 * Math.min(1, depth * 1.7)) * (route < 0 || highlighted ? 1 : .27);
    }
    if (!gl) return drawMap(route);
    const use = ({p: program, loc: l}) => {
      gl.useProgram(program);
      gl.uniform2f(l.size, w, h);
      gl.uniform2f(l.center, originX + moveX * .55, originY + moveY * .55 - p * .13);
      gl.uniform1f(l.scale, zoom);
      gl.uniform1f(l.clock, t);
      gl.uniform1f(l.energy, 1);
      gl.uniform3fv(l.tint, hues[0]);
      gl.uniform3f(l.angles,.7+x*.12,.46-y*.09,.04*sway);return l;
    };
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.bindTexture(gl.TEXTURE_2D,null);
    gl.disable(gl.DEPTH_TEST);use(bg);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);use(motes);gl.drawArrays(gl.POINTS,0,2200);
    const arc=use(paths);
    gl.uniform1f(arc.unit,Math.max(.65,Math.min(2.5,unit)));
    for(let i=0;i<links.length;i++){
      const [from,to,key,bend]=links[i],a=peers[from],b=peers[to];
      gl.uniform4f(arc.ends,w*a.x,h*a.y,w*b.x,h*b.y);gl.uniform1f(arc.bend,bend);
      gl.uniform1f(arc.seed, i + .47);
      gl.uniform3fv(arc.tint, hues[key]);
      gl.uniform1f(arc.energy, route < 0 ? .76 : route === key ? 1.35 : .10);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,146,7);
    }
    const glow=use(aura);
    for(const n of peers){
      gl.uniform2f(glow.center,n.x,n.y);gl.uniform1f(glow.scale,n.s);
      gl.uniform3fv(glow.tint,n.hue);gl.uniform1f(glow.energy,n.light*.73);gl.drawArrays(gl.TRIANGLES,0,3);
    }
    gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    const piece=use(body);gl.bindVertexArray(mesh);
    for(let i=peers.length-1;i>=0;i--){
      const n=peers[i];if(n.x<-.16||n.x>1.16||n.y<-.22||n.y>1.18)continue;
      gl.uniform2f(piece.center,n.x,n.y);gl.uniform1f(piece.scale,n.s);gl.uniform3fv(piece.tint,n.hue);
      gl.uniform1f(piece.energy, n.light);
      gl.uniform3f(piece.angles, n.angle,
        .445 + .055 * Math.cos(i + t * .48) - y * .07 + p * .12,
        .105 * Math.sin(i * 1.38 + t * .42) - x * .035 - .078);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    }
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.bindTexture(gl.TEXTURE_2D,image);gl.generateMipmap(gl.TEXTURE_2D);
    use(print);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {live:true,resize,draw};
}

function setupMenu() {
  const menu = document.querySelector('.menu');
  const bar = document.querySelector('.topbar');
  function setOpen(open) {
    bar.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }

  menu.addEventListener('click', event => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    setOpen(open);
    if (open && event.detail === 0) bar.querySelector('#links a').focus();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && bar.classList.contains('open')) {
      setOpen(false);
      menu.focus();
    }
  });
  document.documentElement.classList.add('interactive');
}

function setupMesh() {
  const stage = document.querySelector('.stage');
  const copy = stage.querySelector('.copy');
  const routes = stage.querySelector('.routes');
  const buttons = routes.querySelectorAll('[data-route]');
  const motion = stage.querySelector('#motion');
  const icon = motion.querySelector('use');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-width: 780px), (max-aspect-ratio: 4/5)');
  let canvas = stage.querySelector('#world');
  let scene, paused = reduce.matches, inView = true;
  let chosen = -1, hover = -1, topEdge = 0, bottomEdge = 1;
  let time = 0, previous = 0, frame = 0, offset = 0;
  let px = 0, py = 0, dx = 0, dy = 0;

  function request() {
    if (scene && !frame && inView && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function draw(ms) {
    frame = 0;
    if (!scene || !inView || document.hidden) return;
    const dt = Math.min(.06, (ms - previous) * .001);
    previous = ms;
    const moving = scene.live && !paused;
    if (moving) {
      time += dt;
      const k = 1 - Math.exp(-5.3 * dt);
      px += (dx - px) * k;
      py += (dy - py) * k;
    }
    try {
      scene.draw(moving ? offset : 0, time, moving ? px : 0, moving ? py : 0,
        portrait.matches, hover >= 0 ? hover : chosen, topEdge, bottomEdge);
    } catch {
      fallback();
      return;
    }
    if (moving) request();
  }

  function onScroll() {
    offset = Math.min(1, Math.max(0, scrollY / stage.offsetHeight));
    if (scene?.live && !paused) request();
  }

  function resize() {
    if (!scene) return;
    topEdge = (copy.offsetTop + copy.offsetHeight) / stage.offsetHeight;
    bottomEdge = routes.offsetTop / stage.offsetHeight;
    try {
      scene.resize();
    } catch {
      fallback();
      return;
    }
    onScroll();
    request();
  }

  function fallback() {
    motion.hidden = true;
    if (!scene || scene.live) {
      // A canvas that acquired WebGL cannot switch to a 2D context.
      const replacement = canvas.cloneNode(false);
      canvas.removeEventListener('webglcontextlost', fallback);
      canvas.replaceWith(replacement);
      canvas = replacement;
      try {
        scene = buildScene(canvas, true);
      } catch {
        scene = null;
      }
    } else {
      scene = null;
    }
    routes.hidden = !scene;
    resize();
  }

  try {
    scene = buildScene(canvas);
  } catch {
    fallback();
  }
  routes.hidden = !scene;
  motion.hidden = !scene?.live;
  if (!scene) return;
  if (scene.live) canvas.addEventListener('webglcontextlost', fallback, {once: true});

  function setPaused(value) {
    paused = value;
    motion.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion');
    icon.setAttribute('href', paused ? '#play' : '#pause');
    request();
  }

  function highlight(index) {
    hover = index;
    const current = hover >= 0 ? hover : chosen;
    buttons.forEach((button, i) => {
      button.classList.toggle('dimmed', current >= 0 && current !== i);
      button.setAttribute('aria-pressed', String(i === chosen));
    });
    request();
  }

  buttons.forEach((button, i) => {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') highlight(i);
    });
    button.addEventListener('pointerleave', () => highlight(-1));
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) highlight(i);
    });
    button.addEventListener('blur', () => highlight(-1));
    button.addEventListener('click', () => {
      chosen = chosen === i ? -1 : i;
      highlight(-1);
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      chosen = -1;
      highlight(-1);
    }
  });
  motion.addEventListener('click', () => setPaused(!paused));
  reduce.addEventListener('change', event => setPaused(event.matches));
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    dx = 2 * event.clientX / innerWidth - 1;
    dy = 2 * event.clientY / innerHeight - 1;
  }, {passive: true});
  stage.addEventListener('pointerleave', () => { dx = dy = 0; });
  window.addEventListener('scroll', onScroll, {passive: true});
  const layout = new ResizeObserver(resize);
  for (const area of [stage, copy, routes]) layout.observe(area);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    request();
  }).observe(stage);
  document.addEventListener('visibilitychange', request);
  resize();
  setPaused(reduce.matches);
}

setupMenu();
setupMesh();
