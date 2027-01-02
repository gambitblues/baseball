import {Vector3} from 'three';

const {sin, PI}=Math;
const world=part=>part.getWorldPosition(new Vector3());
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);

function limbs(player){
  const {torsoGroup:body,headGroup:head,leftHand,rightHand,leftFoot,rightFoot}=player.parts;
  const left=player.handedness==='L';
  return {body,head,leftFoot,rightFoot,d:left?-1:1,
    glove:left?rightHand:leftHand,hand:left?leftHand:rightHand,
    pivot:left?leftFoot:rightFoot,lead:left?rightFoot:leftFoot};
}

// Every pose is absolute. Sample each crossed event at its exact time, even on
// a long frame. A callback may replace the job with a follow-up throw.
function schedule(motion,player,opts,duration,pose,events){
  const seconds=opts.duration??duration;
  if(!Number.isFinite(seconds)||seconds<=0)throw new RangeError('Invalid fielding duration');
  player.resetPose();
  motion.play(player,seconds,(t,last)=>{
    const job=motion.jobs.get(player);
    for(const [at,fire] of events){
      if(last<at&&at<=t){
        pose(at);
        fire();
        if(motion.jobs.get(player)!==job)return;
      }
    }
    pose(t);
  },opts.onComplete);
}

export function attachFieldingActions(juice){
  const {motion,vfx}=juice;
  const shake=n=>{juice.trauma=Math.min(1,juice.trauma+n)};
  function receive(player,opts,impact,wall=false){
    const pos=world(limbs(player).glove),success=opts.catchSuccess??true;
    if(success){
      juice.ballTrail.stop();
      juice.hitstopTimer=Math.max(juice.hitstopTimer,wall?.062:.045);
      shake(impact);
      vfx.spawnContactBurst(pos,{sweetSpot:wall});
      player.setExpression('happy');
    }
    opts.onCatch?.(pos,success);
  }
  function release(hand,opts){
    juice.ballTrail.start(opts.trailPreset??'fastball');
    opts.onRelease?.(world(hand));
  }

  motion.playDiveCatch=(player,opts={})=>{
    const {body,head,glove,hand,leftFoot,rightFoot,d}=limbs(player);
    const s=opts.side==='left'?-1:1,color=opts.dustColor??'#DEC2A0';
    const events=[
      [.05,()=>vfx.spawnDust(world(s>0?leftFoot:rightFoot),{count:6,color,spread:1.2})],
      [.304,()=>receive(player,opts,.26)]
    ];
    const duration=opts.duration??1.05;
    const skid=()=>vfx.spawnDust(player.root.localToWorld(new Vector3(.24*s,.05,.06)),
      {count:4,color,spread:1.35,scale:1.2});
    if(Number.isFinite(duration))for(let i=1;i<=Math.min(60,Math.floor(6*duration));i++)
      events.push([.46+.05*i/duration,skid]);
    schedule(motion,player,opts,1.05,t=>{
      const reach=smooth(clamp(t/.23))*(1-smooth(clamp((t-.76)/.24)));
      const air=sin(PI*clamp((t-.16)/.30)),land=smooth(clamp((t-.39)/.10));
      const skid=clamp((t-.46)/.3),bounce=Math.abs(sin(2*PI*skid))*.04*(1-skid);
      const lift=air*.28+bounce;
      body.position.set(.24*s*reach,.56-(.22+.12*land)*reach+lift,.06*reach);
      body.rotation.set(.17*reach,0,-1.46*s*reach);
      head.position.set(.66*s*reach,1.12-(.68+.08*land)*reach+lift,.14*reach);
      head.rotation.set(-.14*reach,-.24*s*air,-.87*s*reach);
      glove.position.set(mix(-.34*d,(1.13-.1*land)*s,reach),.6-(.2+.14*land)*reach+lift*1.15,.12+.18*reach);
      hand.position.set(mix(.34*d,.12*s,reach),.6-.44*reach+lift,.12-.24*reach);
      for(const [foot,i] of [[leftFoot,-1],[rightFoot,1]]){
        foot.position.set(mix(.18*i,(-.55-.05*i)*s,reach),.035+(.22+.05*i-.10*land)*reach+lift*.85,.04+.1*i*reach);
        foot.rotation.z=-1.35*s*reach;
      }
    },events);
  };

  function jump(player,opts,wall){
    const {body,head,glove,hand,pivot,lead,d}=limbs(player);
    const height=opts.jumpHeight??(wall?1.55:.95),z=opts.wallBackZ??-.35;
    const start=wall?.14:.18,up=wall?.30:start,land=wall?.70:.66;
    const at=up+.46*(land-up),success=opts.catchSuccess??true;
    const events=[];
    if(wall)events.push([.204,()=>{
      const pos=world(pivot);
      shake(.12);
      vfx.spawnDust(pos,{count:3,color:'#a5714c',spread:.7,scale:.32});
      opts.onWallKick?.(pos);
    }]);
    events.push([at,()=>receive(player,opts,wall?.38:.22,wall)],[land,()=>{
      if(wall)shake(.16);
      vfx.spawnDust(world(player.root),{count:wall?10:7,color:opts.dustColor??(wall?'#B8825A':'#DEC2A0'),spread:wall?1.5:1.25});
    }]);
    schedule(motion,player,opts,wall?1.15:.84,t=>{
      const k=clamp((t-up)/(land-up)),reach=sin(PI*k);
      const push=wall?smooth(clamp((t-start)/.064))*(1-smooth(clamp((t-.30)/.14))):0;
      const step=wall?.48*smooth(clamp((t-start)/.16))*(1-k):0;
      const lift=step+reach*(height-(wall?.24:0));
      const load=clamp(t/start)**2*(1-smooth(clamp((t-start)/.17)));
      const squash=sin(PI*clamp((t-land)/(1-land)));
      // The arm starts up with the knees, so the glove is there when the ball is.
      const arm=.992*smooth(clamp((t+.06)/(at+.04)))*smooth(clamp(t/.1))*(1-smooth(clamp((t-at-.06)/(land-at))));
      const drop=.15*load+(wall?.18:.12)*squash;
      const recoil=t>at&&success?.16*clamp(1-(t-at)*6):0;
      const lean=wall?z*(.48*push+.75*reach):0;
      body.position.set(0,.56+lift-drop,lean);
      body.rotation.set(drop*1.3-.14*reach,.52*d*push,.2*d*reach);
      head.position.set(0,1.12+lift-drop,.04*load+lean);
      head.rotation.set(-.28*load-.4*reach,.2*d*push,0);
      glove.position.set(-d*(.34-.18*arm),.6+lift-drop+1.05*arm-recoil+(wall&&success?.38*squash:0),
        mix(.12,wall?z:.36,arm));
      hand.position.set(.34*d,.6+lift-drop-.13*reach,mix(.12,z,push));
      pivot.position.set(.18*d,.035+lift+.19*push,mix(.04,z,push));
      lead.position.set(-.18*d,.035+lift*.91,.04-.12*reach);
      pivot.rotation.x=1.25*Math.sign(z)*push+.54*reach;lead.rotation.x=.44*reach;
    },events);
  }
  motion.playJumpCatch=(p,o={})=>jump(p,o,false);
  motion.playWallJumpCatch=(p,o={})=>jump(p,o,true);

  motion.playDoublePlayPivot=(player,opts={})=>{
    const {body,head,glove,hand,pivot,lead,d}=limbs(player);
    const spin=opts.pivotDir==='left'?1:-1;
    schedule(motion,player,opts,.78,t=>{
      const gather=smooth(clamp(t/.12)),coil=smooth(clamp((t-.24)/.22));
      const snap=1-(1-clamp((t-.46)/.22))**3,hold=1-smooth(clamp((t-.68)/.32));
      const hop=sin(PI*clamp((t-.24)/.44)),lift=hop*(opts.hopHeight??.42);
      const dip=.08*gather*(1-coil)+.07*sin(PI*clamp((t-.68)/.32));
      body.position.y=.56+lift-dip;
      body.rotation.set(dip+.22*snap*hold,spin*(-.35*gather-.60*coil+1.73*snap)*hold,spin*(-.14*coil+.30*snap)*hold);
      head.position.y=1.12+lift-dip;head.rotation.y=spin*(.3*coil-.5*snap)*hold;
      const transfer=gather*(1-coil);
      hand.position.set(d*(.34+(-.26*gather+.38*coil-.60*snap)*hold),.6+lift+.24*coil*hold,mix(.12,.32,transfer)+(-.34*coil+.82*snap)*hold);
      glove.position.set(d*(-.34+.26*transfer),.6+lift,.12+.22*transfer);
      pivot.position.set(.18*d,.035+lift+.12*hop,.04+.12*transfer-.14*hop);
      lead.position.set(-.18*d,.035+lift+.18*hop,.04+.14*hop);
      pivot.rotation.x=.72*hop;lead.rotation.x=-.45*hop;
    },[[.071,()=>{
      juice.ballTrail.stop();
      const pos=world(pivot);
      vfx.spawnDust(pos,{count:5,color:opts.dustColor,spread:1,scale:.9});
      opts.onBagTouch?.(pos);
    }],[.501,()=>{shake(.16);release(hand,opts)}],
    [.68,()=>vfx.spawnDust(world(player.root),{count:6,color:opts.dustColor,spread:1.1})]]);
  };

  motion.playQuickThrow=(player,opts={})=>{
    const {body,glove,hand,lead,d}=limbs(player);
    schedule(motion,player,opts,.48,t=>{
      const wind=clamp(t/.36)**2,snap=1-(1-clamp((t-.36)/.26))**3;
      const hold=1-smooth(clamp((t-.62)/.38));
      body.rotation.set(.18*snap*hold,d*(-.62*wind+1.20*snap)*hold,0);
      hand.position.set(d*(.34+(.08*wind-.48*snap)*hold),.6+.26*wind*hold,.12+(-.3*wind+.72*snap)*hold);
      glove.position.set(d*(-.34+.06*wind*hold),.6+.04*wind*hold,.12+.16*wind*hold);
      lead.position.z=.04+.34*wind*hold;
    },[[.417,()=>release(hand,opts)]]);
  };
  for(const name of ['DiveCatch','JumpCatch','WallJumpCatch','DoublePlayPivot','QuickThrow']){
    juice['trigger'+name]=(player,opts)=>motion['play'+name](player,opts);
  }
  return juice;
}
