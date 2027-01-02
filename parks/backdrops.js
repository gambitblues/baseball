// Distant scenery is drawn on the sky layer so it costs no draws during a pitch.
// The near bowl, wall, light towers and field use world coordinates in metres.
const {sin,cos,PI}=Math;
function house(p,x,y,size){
  const {rect,path}=p;
  p.c.save();p.c.translate(x,y);p.c.scale(size,size);
  rect(-63,-39,126,44,'#994934');
  for(let j=-55;j<60;j+=17)rect(j,-32,11,32,'#345560');
  path('M-92 -52Q-65 -42 -28 -71H28Q65 -42 92 -52L68 -35H-68Z','#263c54','#415c69',3);
  rect(-67,-37,134,5,'#e8a765');
  p.c.restore();
}
function needle(p,x,y){
  p.rect(x-5,y,10,210,'#bcceda');
  p.rect(x-2,y-48,4,62,'#ee653f');
  p.oval(x,y+10,27,12,'#354f6e');p.rect(x-17,y-5,34,11,'#ebf4f6');
  p.glow(x,y-48,14,'#ff634ac9');
}
export const BACKDROP_MODULES={
  urban_skyline({rect,random,night}){
    for(let j=0;j<2;j++)for(let x=-10;x<960;){
      const w=16+random()*48,y=122+random()*110+37*j;
      rect(x,y,w,360-y,j?'#6f94ae':'#96b7ca');
      rect(x,y,w*.34,360-y,j?'#41627f':'#60869e');
      rect(x,y,w,4,'#badbe1');rect(x+.4*w,y-7,w*.48,7,'#6e91ac');
      for(let r=y+9;r<328;r+=8)for(let k=x+w*.4;k<x+w-4;k+=7)
        rect(k,r,4,4,night&&random()<.45?'#ffe1a0':'#30466c72');
      x+=w+random()*10;
    }
  },
  tower(p){needle(p,645,102)},
  science_spire(p){needle(p,275,115);p.oval(275,149,53,9,'#44cded')},
  river_tower({path}){path('M644 213L661 46 673 24 685 49 701 213Z','#608fa7');path('M644 213L661 46 673 24 670 213Z','#bde0ec')},
  ocean_horizon({rect,random,gradient}){
    rect(0,212,960,148,gradient(212,110,'#4999bc','#64ced0'));
    for(let j=0;j<275;j++)rect(random()*960,214+random()*68,random()*32+3,1.5,'#c2f6fc7a');
  },
  suspension_bridge({line,path,rect},cfg){
    const paint=cfg.type==='dome'?'#e6eef8':'#d3583c';
    for(const x of [158,718]){
      rect(x-7,99,14,154,paint);
      for(let j=-5;j<=5;j++)line(x,112,x+j*41,223,paint,1.7);
    }
    path('M158 101Q438 298 718 101',null,paint,5);
    rect(0,219,960,11,paint);rect(0,230,960,5,'#344967');
  },
  bridge_arch({path,rect}){path('M0 265Q207 100 416 265M520 265Q724 100 960 265',null,'#64dcee',8);rect(0,236,960,8,'#eee9dc')},
  elevated_rail({rect,path}){
    for(let x=0;x<960;x+=148){
      path('M'+x+' 225q74 -85 148 0',null,'#132c4b',7);
      rect(x,211,145,29,'#f4f4e9');rect(x,234,145,5,'#e74837');
      for(let j=0;j<7;j++)rect(x+7+20*j,216,14,11,'#265477');
    }
    rect(0,240,960,8,'#203651');
  },
  harbor_cranes({rect,line}){
    for(let x of [130,632]){
      rect(x,136,10,103,'#d66a35');
      line(x-44,166,x+156,105,'#fb8d3e',9);line(x+127,113,x+127,203,'#253c54',2);
      line(x,136,x+64,146,'#fee3b1',2);rect(x+109,199,38,17,'#ba5e48');
    }
  },
  wind_farm({c,rect,oval,path}){
    for(const [x,y] of [[304,101],[559,149],[830,117]]){
      rect(x-3,y,6,242-y,'#e1f1f7');c.save();c.translate(x,y);c.rotate(x);
      for(let j=0;j<3;j++){c.rotate(2*PI/3);path('M-3 0L-6 -16 0 -66 2 -12Z','#fcfded','#93b9c6')}
      oval(0,0,5,5,'#e6b980');c.restore();
    }
  },
  whale({path,oval}){
    path('M74 214Q139 137 222 206L252 201Q247 178 229 171Q265 173 268 192Q283 170 308 172Q270 203 269 219L189 236 98 230Z','#1a4869');
    path('M76 215Q119 229 162 216L191 240 102 231Z','#c3f0ee');
    oval(113,201,4,4,'white');path('M137 178Q135 121 99 153M137 178Q160 114 177 148',null,'#edf9ff',4);
  },
  layered_mountains({path,random}){
    for(let k=0;k<3;k++){
      let d='M0 347';
      for(let x=0;x<=990;x+=33)d+='L'+x+' '+(135+37*k+45*sin(x*.013+k)+random()*17);
      path(d+'V360H0Z',['#90b5cd','#658fa3','#487a75'][k]);
    }
  },
  snowy_ridge({path}){path('M0 230L258 71 480 197 736 88 960 248V365H0Z','#395a7d');path('M147 139L258 71 362 130 269 99 228 127 233 113ZM611 141L736 88 800 132 724 112Z','#edf9ff')},
  basalt_cliffs({rect}){for(let j=0;j<18;j++)rect(104+j*13,96+11*Math.floor(j/4)+7*sin(j),12,170,j%2?'#546971':'#657a85')},
  cable_car({line,rect}){line(0,184,960,51,'#364855',3);for(let x of [217,694]){let y=184-x*.138;rect(x,y,4,19,'#334a5e');rect(x-18,y+16,40,32,'#d54439');rect(x-15,y+19,34,15,'#e5fafc')}},
  pine_forest({path,random}){for(let x=0;x<960;x+=11){let y=210+random()*46;path('M'+x+' '+y+'l-22 72h44Z','#24595b')}},
  city_gate(p){for(const x of [231,722]){p.rect(x-117,170,234,120,'#899699');house(p,x,178,1.53);house(p,x,126,1.06)}},
  fortress_wall(p){p.rect(0,221,960,58,'#707b86');for(let x=0;x<960;x+=22)p.rect(x,209,17,13,'#687579');house(p,684,210,1.35)},
  hanok_village(p){for(let j=0;j<2;j++)for(let x=0;x<1050;x+=175)house(p,x+81*j,202+j*49,1.25)},
  pear_orchard({oval,random}){for(let j=0;j<135;j++){let x=random()*960,y=190+random()*65;oval(x,y,27,21,'#538656');for(let k=0;k<9;k++)oval(x+random()*42-21,y+random()*25-22,7,7,k%2?'#fff5f8':'#eeeade')}},
  volcanic_peak({path,gradient}){
    path('M0 219Q173 193 280 133L375 96 439 60 474 58 492 64 515 62 571 101Q741 202 960 218V300H0Z',gradient(60,160,'#595882','#568b8a'));
    path('M439 60L474 58 424 85 358 113 316 119ZM515 62L571 101 752 181 582 125Z','#ffc89750');
    path('M0 200Q122 132 259 191T560 195Q779 128 960 201V221H0Z','#427974');
  },
  lighthouse({rect,path,glow}){path('M128 231L140 140H156L168 231Z','#fff7e4');rect(135,169,26,19,'#e85235');rect(134,134,28,8,'#28354b');rect(140,117,16,17,'#ffdfa1');path('M130 117L148 101 166 117Z','#ca402e');glow(148,125,33,'#fff688db')},
  palm_silhouette({c,path,line}){
    for(let x of [53,834,911]){
      const y=x===834?99:146;line(x,y,x+18,277,'#45383c',8);
      c.save();c.translate(x,y);c.rotate(x*.1);
      for(let j=0;j<8;j++){c.rotate(PI/4);path('M0 0Q31 -35 72 7Q37 -7 0 0Z','#20484a')}
      c.restore();
    }
  },
  stone_wall_terrace({oval,random}){for(let x=0;x<960;x+=14)oval(x,248+random()*12,18,12,'#354552')},
  dome_truss_roof({path,line,glow}){
    path('M0 0H960V160Q480 40 0 160Z','#213853');
    for(let y=16;y<=160;y+=36)path('M0 '+y+'q480 -120 960 0',null,'#71889f',3);
    for(let x=0;x<=980;x+=54){
      const y=100+60*((x-480)/480)**2;
      line(x,y,x+(480-x)*.38,0,'#102038',10);line(x,y,x+(480-x)*.38,0,'#a1b9cf',3);
      line(x,y,x+52,y-39,'#7d9fb8',2);
    }
    for(const x of [120,324,636,840])glow(x,116,56,'#dbf8ff90');
  },
  ribbon_led_board({rect},cfg){rect(0,228,960,16,cfg.palette.wallColor);for(let j=0;j<960;j+=6)rect(j,231,4,10,cfg.sponsorPalette[j%5%3])}
};
// A dome is shut: an upper deck all the way round, a lit ring and the roof over it. No view of the town.
function closedDome({c,rect,gradient,random,glow,line,path},cfg,pitch){
  c.setTransform(1.5,0,0,1.5,0,0);
  const top=pitch?40:84,deck=pitch?70:150,base=pitch?134:301;
  rect(0,0,960,540,gradient(0,deck,'#16263c','#3b526c'));
  // Ribs run to a point high above the picture, cross beams follow the curve.
  for(let x=-900;x<=1860;x+=92){line(x,deck,480+(x-480)*.16,-60,'#0f1c2e',7);line(x,deck,480+(x-480)*.16,-60,'#7288a1',1.6)}
  for(let k=0;k<5;k++){const y=deck*(.12+k*.2);path(`M0 ${y+deck*.16}Q480 ${y-deck*.12} 960 ${y+deck*.16}`,null,'#8ca2ba',1.5)}
  for(let x=60;x<960;x+=120){const y=top+((x-480)/480)**2*deck*.2;rect(x-20,y-3,40,6,'#f4fbff');glow(x,y,pitch?30:62,'#dcefff66')}
  rect(0,deck,960,540,'#22354c');
  for(let y=deck+8,r=0;y<base;y+=7,r++)for(let x=(r%2)*3.5;x<960;x+=7){
    if(Math.floor((x+r*.4)/88)!==Math.floor((x+7+r*.4)/88))continue;
    const q=random();c.fillStyle=['#e9e4da','#b8453f','#3f62a3','#d9b13f','#5b6a78','#2e3b4b','#d8d8dc'][Math.floor(q*7)];c.fillRect(x+1,y+2.4,4.6,4);c.fillStyle=q>.5?'#d9a883':'#c48f6b';c.fillRect(x+1.8,y,3,2.8);
  }
  rect(0,deck-3,960,9,cfg.palette.wallColor);rect(0,deck-4,960,1.5,'#dbe8f4');
  const shade=c.createLinearGradient(0,deck,0,base);shade.addColorStop(0,'#0b162688');shade.addColorStop(1,'#0b162622');rect(0,deck+6,960,base-deck,shade);
}
export function paintSky(cfg,seed,pitch){
  const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=810;
  const c=canvas.getContext('2d'),{palette:p}=cfg;
  c.scale(1.5,1.5);
  if(pitch){c.translate(0,-6);c.scale(1,.56)}
  const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
  const gradient=(y,h,a,b)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const kit={c,rect,gradient,random:()=>((seed=seed*16807%2147483647)/2147483647),
    night:['night','indoor'].includes(cfg.timeOfDay),
    line(x,y,X,Y,t,n){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=n;c.strokeStyle=t;c.stroke()},
    oval(x,y,w,h,t){c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=t;c.fill()},
    path(s,f,t,n=1){const d=new Path2D(s);if(f){c.fillStyle=f;c.fill(d)}if(t){c.strokeStyle=t;c.lineWidth=n;c.stroke(d)}},
    glow(x,y,r,t){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,t);g.addColorStop(1,'#fff0');rect(x-r,y-r,r*2,r*2,g)}
  };
  rect(0,0,960,1000,gradient(0,242,p.skyTop,p.skyHorizon));
  if(cfg.type==='dome'){closedDome(kit,cfg,pitch);return canvas}
  if(cfg.panorama){
    const photo=cfg.panorama;
    const height=960*photo.height/photo.width;
    // The pitching camera sees a shallow sliver of sky behind home.
    // Keep the landmarks above the top row on each camera.
    const bottom=pitch?134:301;
    c.save();
    if(pitch)c.setTransform(1.5,0,0,1.5,0,0);
    const depth=pitch?height*.67:height;
    c.drawImage(photo,0,bottom-depth,960,depth);
    rect(0,bottom,960,540,p.wallColor);
    if(cfg.weather==='rain')rect(0,0,960,bottom,'#394e6585');
    else if(cfg.weather==='night'&&cfg.id!=='science')rect(0,0,960,bottom,'#0a173891');
    if(cfg.type==='dome'){
      c.scale(1,pitch?.25:.68);
      BACKDROP_MODULES.dome_truss_roof(kit,cfg);
    }
    c.restore();
    return canvas;
  }
  if(!kit.night){
    kit.glow(291,103,206,'#ffebce94');
    if(cfg.timeOfDay==='sunset')kit.oval(284,137,30,30,'#ffebac');
    for(let j=0;j<10;j++){
      c.save();c.translate(kit.random()*960,kit.random()*98+20);const r=kit.random()*1.2+.45;c.scale(r,r);
      kit.path('M-60 0Q-40 -8 -29 -6Q-12 -26 3 -14Q26 -40 42 -6L72 0Z','#fff9ed94');c.restore();
    }
  }
  for(const name of cfg.backdrops)BACKDROP_MODULES[name](kit,cfg);
  c.globalAlpha=Math.min(.32,p.fogDensity*70);rect(0,0,960,360,p.fogColor);
  return canvas;
}
