import * as T from 'three';

// Continue the existing outfield and backstop stands into foul ground for
// oblique cameras. One instanced crowd and one material for all side sections.
export function closeBowl(builder){
  const {root,cfg}=builder,mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86});
  const blocks=[],colors=[],fans=[],palette=[...cfg.sponsorPalette,'#fde5bb','#ef5152','#3474ad','#e5eff5'];
  const dummy=new T.Object3D();
  for(const side of [-1,1]){
    const pole=(side<0?cfg.dimensions.left:cfg.dimensions.right)/Math.SQRT2;
    const line=[[pole,-pole],[pole+2,-pole+11],[50,-26],[24,4],[9,18],[0,18]];
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[x,z]=line[i],length=Math.hypot(x-a,z-b);
      const dx=(x-a)/length,dz=(z-b)/length;
      const place=(u,y,v,width,h,depth)=>{
        dummy.position.set(side*(a+dx*u+dz*v),y,b+dz*u-dx*v);
        dummy.rotation.y=Math.atan2(-dz,side*dx);
        dummy.scale.set(width,h,depth);dummy.updateMatrix();return dummy.matrix.clone();
      };
      const block=(y,v,h,color,depth)=>{
        blocks.push(place(length/2,y,v,length+.7,h,depth));colors.push(color);
      };
      block(1.42,.3,2.84,cfg.palette.wallColor,.64);
      block(2.84,.3,.1,'#d7b375',.71);
      for(let row=0;row<10;row++){
        const v=1+row*.88,y=3+row*.45;
        block(y-.36,v,.71,'#254263',.98);
        for(let j=.4;j<length;j+=.69)if(Math.floor(j)%13!==0){
          fans.push(place(j,y+.26,v,.53,.65,.5));
        }
      }
    }
  }
  const seats=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),blocks.length);
  blocks.forEach((matrix,i)=>{seats.setMatrixAt(i,matrix);seats.setColorAt(i,new T.Color(colors[i]))});
  const geo=new T.SphereGeometry(.5,6,5),shades=[];
  for(let i=0;i<geo.attributes.position.count;i++){
    const y=geo.attributes.position.getY(i);
    shades.push(...new T.Color(y>.19?'#ffffff':y>-.09?'#ffdbad':'#c7d5dd').toArray());
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  const crowd=new T.InstancedMesh(geo,mat,fans.length);
  fans.forEach((matrix,i)=>{crowd.setMatrixAt(i,matrix);crowd.setColorAt(i,new T.Color(palette[(i*31+Math.floor(i/7))%palette.length]))});
  root.add(seats,crowd);
}
