// Offline instanced geometry. One indexed mesh for every spectator.
async function render(){
 const canvas=document.createElement('canvas');canvas.width=2400;canvas.height=600
 const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,antialias:true})
 const program=gl.createProgram()
 function shader(type,text){
   const sh=gl.createShader(type); gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+text);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
   gl.attachShader(program,sh)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 n;
 layout(location=2) in float part;
 layout(location=3) in vec4 offset;
 layout(location=4) in vec3 hat;
 layout(location=5) in vec3 shirt;
 out vec3 N;out vec3 C;out float ao;
 void main(){
 float t=offset.w, c=cos(t),s=sin(t);
 mat3 R=mat3(c,0,s,0,1,0,-s,0,c);
 vec3 v=R*pos;N=R*n;
 float z=(v.z-offset.y*2.)/1500.;
 gl_Position=vec4((offset.xy+v.xy*offset.z)/vec2(600.,150.)-1.,-z,1.);
 C=part==0.?shirt:part==1.?vec3(.98,.745,.53):part==2.?hat:part==3.?vec3(.1,.08,.13):vec3(.95);
 ao=part==1.&&pos.y>0.55?.72:part==0.?.8:1.;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 in vec3 N;in vec3 C;in float ao;
 out vec4 frag;void main(){
 vec3 n=normalize(N),l=normalize(vec3(-.6,.85,.42));
 float d=max(dot(n,l),0.);
 vec3 h=normalize(l+vec3(0.,0.,1.));
 frag=vec4(C*(vec3(.53,.57,.7)+d*vec3(.62,.58,.5))*ao+.22*pow(max(dot(n,h),0.),22.),1.);
 }`)
 gl.linkProgram(program);gl.useProgram(program)
 const v=[],idx=[]
 function sphere(X,Y,Z,w,h,d,k,low=-1){
  const off=v.length/7,r=12,m=8
  for(let i=0;i<=m;i++)for(let j=0;j<=r;j++){
   const a=(low+(1-low)*i/m)*Math.PI/2,b=j*Math.PI*2/r
   const x=Math.cos(a)*Math.cos(b),y=Math.sin(a),z=Math.cos(a)*Math.sin(b)
   v.push(X+x*w,Y+y*h,Z+z*d,x,y,z,k)
   const q=off+i*(r+1)+j
   if(i<m&&j<r)idx.push(q,q+1,q+r+1,q+1,q+r+2,q+r+1)
  }
 }
 sphere(0,0,0,.43,.51,.37,0)
 sphere(0,.67,0,.58,.49,.54,1)
 sphere(0,.79,0,.62,.51,.595,2,-.09)
 sphere(0,.75,.48,.59,.058,.39,2)
 sphere(0,1.29,0,.097,.063,.09,2)
 for(const d of [-1,1]){
  sphere(.21*d,.602,.51,.052,.105,.035,3)
  sphere(.46*d,.08,.14,.151,.164,.145,1)
  sphere(.24*d,-.43,.07,.2,.12,.32,4)
 }
 function attrs(data,fields,start,divisor){
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
  let p=0;fields.forEach((n,i)=>{gl.enableVertexAttribArray(start+i);gl.vertexAttribPointer(start+i,n,gl.FLOAT,false,fields.reduce((a,b)=>a+b)*4,p);gl.vertexAttribDivisor(start+i,divisor);p+=n*4})
 }
 attrs(v,[3,3,1],0,0)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW)
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.11,.23,.34,1)
 let seed=824
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const colors=['eee9d6','fffefd','4fa6d0','183461','f1be4b','c73836','f9e4c9','2a6994','233659','f9fcfc','154462','448da4','eee8e1']
 const pick=()=>colors[Math.floor(rnd()*colors.length)].match(/../g).map(x=>parseInt(x,16)/255)
 const images=[]
 for(const [r,c,rev] of [[24,124,0],[9,44,0],[7,31,1],[30,182,0]]){
  const data=[],s=1200/c
  for(let i=0;i<r;i++)for(let j=0;j<c;j++)data.push((j+.25+i%2*.46)*s,(i+.16+rnd()*.22)*300/r,s*(.716+rnd()*.11),rev*Math.PI+(rnd()-.5)*1.25,...pick(),...pick())
  attrs(data,[4,3,3],3,1)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.drawElementsInstanced(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0,r*c)
  if(gl.getError())throw Error('crowd geometry')
  images.push(canvas.toDataURL().split(',')[1])
 }
 return images
}
module.exports=render
