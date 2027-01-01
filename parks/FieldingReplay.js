// Browser entry point. Preserve the player suite API and its non-fielding shots.
export * from './BaseballPlayerSuite.js';
import {ReplayPlayers as Players,createChibiPlayer} from './BaseballPlayerSuite.js';
import {attachFieldingActions} from './BaseballFieldingAddon.js';
export {attachFieldingActions};

const screen=v=>[480+160*v.x,270-160*v.y];
const glove=p=>screen(p.parts.leftHand.getWorldPosition(p.root.position.clone()));

const unit=t=>Math.max(0,Math.min(1,t));

export class ReplayPlayers extends Players{
  constructor(m,art,hardwareOnly){
    super(m,art,hardwareOnly);
    attachFieldingActions(this.juice);
    this.homer=m.type==='hr';
    this.cut=this.homer?1.91:1.68;
    this.fielding=this.homer||['go','dp','e'].includes(m.type);
    this.fly=this.homer||m.type==='e'&&m.flyError;
    this.wall=this.homer||this.fly&&m.fieldPos==='중견수';
    const add=(playerName='',number='')=>{
      const kit=art.kit(m.field,m.field===m.host?m.homeKit:'road');
      const player=createChibiPlayer({role:'fielder',kit,teamPrimary:kit.body,teamSecondary:kit.ink,
        teamAccent:kit.cuff,monogram:art.monograms[m.field],helmetHex:kit.base,chestText:kit.name,
        pinstripe:!!kit.spacing,playerName,number});
      player.root.visible=false;
      this.scene.add(player.root);this.players.push(player);
      return player;
    };
    if(m.type==='dp')this.second=add(m.pivotName,m.pivotNo);
    if(this.second||m.type==='e'&&!this.fly)this.first=add();
  }

  startFielding(){
    const {juice:j,fielder:f,second,m}=this;
    j.stopRun(f);j.ballTrail.start();this.ballPos=null;
    j.vfx.pool.forEach(p=>p.mesh.visible=false);
    for(const p of [...this.players,...this.extras])p.root.visible=false;
    this.spots=[];
    const place=(p,x,y,h,yaw)=>{
      const o=p.root;o.visible=true;o.scale.setScalar(h/248);
      o.position.set((x-480)/160,(270-y)/160,0);o.rotation.y=yaw;
      this.spots.push({x,y,h});
    };
    const release=pos=>{
      this.ballPos=null;
      this.throwFrom=screen(pos);
      this.thrown=this.time-this.cut;
    };
    const touch=()=>{this.received=true;this.ballPos=null};
    const left=['1루수','2루수'].includes(m.fieldPos);
    this.sign=left?-1:1;
    if(m.type==='go'){
      place(f,480-this.sign*142,388,192,.07*this.sign);
      this.arrival=.304*.85;
      j.triggerDiveCatch(f,{side:left?'left':'right',duration:.85,onCatch:touch,
        onComplete:()=>j.triggerQuickThrow(f,{duration:.32,onRelease:release})});
    }else if(second){
      place(f,145,378,168,.85);
      place(second,470,375,193,.53);
      place(this.first,823,367,155,-.69);
      this.arrival=.52+.071*.68;
      j.triggerQuickThrow(f,{duration:.46,onRelease:pos=>{
        this.toss=screen(pos);this.tossAt=this.time-this.cut;this.ballPos=null;
      }});
    }else if(this.fly){
      place(f,480,this.wall?271:369,this.wall?111:180,.28);
      this.arrival=this.wall?.484*1.15:.4008*.84;
      // A home run or a dropped fly must never turn into a successful catch.
      const miss={catchSuccess:false,onCatch:pos=>{
        this.missed=screen(pos);f.setExpression('shocked');
      }};
      if(this.wall)j.triggerWallJumpCatch(f,miss);
      else j.triggerJumpCatch(f,{...miss,dustColor:'#8cb369'});
    }else{
      place(f,182,380,184,.68);
      place(this.first,687,375,181,-.53);
      this.arrival=.42;
    }
    this.release=release;this.touch=touch;
  }

  advance(dt){
    if(!this.fielding||this.time<this.cut){
      const t=super.advance(dt);
      if(this.fielding&&t>=this.cut)this.startFielding();
      return t;
    }
    const j=this.juice;
    const {simDt,shake}=j.step(dt,this.camera,this.ballPos);
    const last=this.time-this.cut;
    this.shake=shake;this.time+=simDt;
    const now=this.time-this.cut;
    if(this.second&&last<.52&&now>=.52){
      j.triggerDoublePlayPivot(this.second,{duration:.68,
        pivotDir:this.sign<0?'left':'right',onBagTouch:this.touch,onRelease:this.release});
    }
    if(!this.fly&&this.m.type==='e'&&last<this.arrival&&now>=this.arrival){
      this.touch();j.ballTrail.stop();
      j.triggerQuickThrow(this.fielder,{duration:.59,onRelease:pos=>{
        this.release(pos);
        j.triggerJumpCatch(this.first,{duration:.59,catchSuccess:false,
          onCatch:()=>this.first.setExpression('shocked')});
      }});
    }
    if(this.second&&this.throwFrom&&now>=this.thrown+.30)j.ballTrail.stop();
    return this.time;
  }

  // Only the replay ball follows these screen-space arcs. Positions come from
  // the animated glove and throwing hand in the same orthographic shot.
  drawFielding(c,ball){
    for(const {x,y,h} of this.spots){
      c.save();c.translate(x,y);c.scale(h*.39,h*.052);
      const shadow=c.createRadialGradient(0,0,0,0,0,1);
      shadow.addColorStop(0,'#261412aa');shadow.addColorStop(1,'#26141200');
      c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
    }
    this.renderer.render(this.scene,this.camera);
    if(this.renderer.getContext().isContextLost())throw Error('Fielding context lost');
    c.drawImage(this.renderer.domElement,0,0);
    const t=this.time-this.cut;
    const flight=([x,y],[X,Y],progress,h)=>{
      const k=unit(progress);
      ball(x+(X-x)*k,y+(Y-y)*k-h*Math.sin(Math.PI*k),11,Math.sign(X-x)*17,(Y-y)*.035);
    };
    if(this.throwFrom){
      const elapsed=t-this.thrown;
      if(this.second){
        if(elapsed<.30)flight(this.throwFrom,glove(this.first),elapsed/.30,34);
      }else if(this.first){
        // A high throw sails just above the first baseman's extended glove.
        const k=elapsed/.24;
        const [x,y]=this.throwFrom;
        ball(x+(650-x)*k,y+(51-y)*k+135*k*(k-1),11,19,-4);
      }else flight(this.throwFrom,[1040,280],elapsed/.26,52);
    }else if(this.missed){
      const [x,y]=this.missed,k=Math.max(0,t-this.arrival);
      if(this.homer)ball(x+505*k,y-32-114*k,10,18,-6);
      else ball(x+505*k,y+90*k+860*k*k,11,16,16*k);
    }else if(!this.received){
      if(this.second){
        if(this.toss)flight(this.toss,glove(this.second),(t-this.tossAt)/(this.arrival-this.tossAt),58);
      }else{
        const target=glove(this.fielder);
        if(this.fly){
          // Lead the rising glove, then converge during the final approach.
          const k=unit(t/this.arrival),lead=unit((k-.78)/.22);
          const y=this.wall?44:76;
          flight([65,this.homer?142:-25],[444+(target[0]-444)*lead,y+(target[1]-y)*lead-(this.homer?32:0)],k,14);
        }else flight([480+this.sign*484,335],target,t/this.arrival,18);
      }
    }
  }
}
