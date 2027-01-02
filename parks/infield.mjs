// Metres from home toward first (+x) and centre field (+depth).
export const baseline=27.432;
export const corner=baseline/Math.SQRT2;
const mound=18.44, radius=28.96;
const foul=(mound+Math.sqrt(2*radius**2-mound**2))/2;
const angle=Math.atan2(foul,foul-mound);

// A 95-foot outfield cut centred at the rubber, extending past both bags.
export const dirtArc=Array.from({length:65},(_,i)=>{
  const a=(i/32-1)*angle;
  return [radius*Math.sin(a),mound+radius*Math.cos(a)];
});

// Preserve the field anchors used by the roster overlay. The two
// illustrations have different vertical foreshortening beyond second.
export function overviewArc(dome){
  const y=dome?836:799,h=dome?232:300,w=(dome?220:246)*1.0588;
  return dirtArc.map(([x,depth])=>[
    450+w*x/corner,
    depth<=2*corner ? y-h*(.02+.49*depth/corner) :
      y-h-(depth-2*corner)*(dome?5.8:6.9)
  ]);
}
