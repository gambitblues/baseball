// Run from repository root. Optional arguments are venue keys like river or tower.
const {chromium}=require('playwright')
const sharp=require('sharp'),fs=require('node:fs')
const art=require('../art-pack.js'),venues=Object.values(require('../league.js').T)
const crowd=require('./overviewCrowd.cjs')

async function build(){
  const {overviewArc}=await import('./infield.mjs')
  const keys=process.argv.slice(2)
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
  try{
    const page=await browser.newPage()
    const fans=await page.evaluate(crowd)
    await page.evaluate(async pics=>{
      window.fans=await Promise.all(pics.map(async data=>{
        const img=new Image()
        img.src='data:image/png;base64,'+data
        await img.decode()
        return img
      }))
    },fans)
    await page.addScriptTag({path:__dirname+'/overview.js'})
    for(const [i,venue] of venues.entries()){
      if(keys.length&&!keys.includes(venue.look))continue
      const team=Object.keys(art.clubs)[i],club=art.clubs[team]
      const mark='data:image/svg+xml;base64,'+fs.readFileSync('photos/mark-'+team+'.svg','base64')
      const landscape=venue.dome?null:'data:image/webp;base64,'+fs.readFileSync('parks/skies/'+venue.look+'.webp','base64')
      const output=await page.evaluate(opts=>bake(opts),{arc:overviewArc(venue.dome),i,venue,team,club,mark,landscape})
      for(const [view,data] of Object.entries(output)){
        const file='parks/'+venue.look+'-'+view+'.webp'
        let frame=sharp(Buffer.from(data,'base64'))
        if(view==='turf'&&process.env.OVERVIEW_ONLY==='1')continue
        if(view==='turf'){
          // Keep the existing player's silhouette and the foreground chalk mask.
          const old=await sharp(file).ensureAlpha().raw().toBuffer()
          const sky=await frame.ensureAlpha().raw().toBuffer()
          for(let j=0;j<1000*320*4;j+=4)sky.copy(old,j,j,j+3)
          frame=sharp(old,{raw:{width:1000,height:563,channels:4}})
        }
        await frame.webp({quality:90}).toFile(file)
      }
      console.log(venue.look)
    }
  }finally{await browser.close()}
}
build()
