const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const p=await b.newPage();p.on('pageerror',console.log);p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,450))})
await p.addScriptTag({path:'parks/stadium.min.js'})
const ids=await p.evaluate(()=>{window.rig=new Stadium3D.BroadcastRig();return Object.keys(Stadium3D.STADIUM_CONFIGS)})
for(const id of (process.argv.length>2?process.argv.slice(2):ids))for(const view of ['bat','pitch']){
const src=view==='bat'?'data:image/webp;base64,'+fs.readFileSync('parks/skies/'+id+'.webp','base64'):null
const [data,eye,color,mem]=await p.evaluate(async ({id,view,src})=>{
if(view==='bat'){
 const pano=new Image();pano.src=src;await pano.decode()
 rig.loadStadium(id,'game',pano)
}
const c=rig.frame(view);return [c.toDataURL('image/webp',.94),Array.from(c.getContext('2d').getImageData(480,view==='bat'?318:140,1,1).data),rig.builder.cfg.palette.batterEyeColor,rig.renderer.info.memory]
},{id,view,src})
console.log(id,view,eye,color,mem)
fs.writeFileSync('parks/'+id+'-'+view+'.webp',Buffer.from(data.split(',')[1],'base64'))
assert.equal(Buffer.from(eye.slice(0,3)).toString('hex'),color.slice(1).toLowerCase())
}
console.log(await p.evaluate(()=>{rig.dispose();return rig.renderer.info.memory}))
}finally{await b.close()}})()
