// From repository root with three@0.170.0 and esbuild@0.25.12 on NODE_PATH.
const fs=require('node:fs'),path=require('node:path');
const license=fs.readFileSync(path.resolve(path.dirname(require.resolve('three')),'../LICENSE'),'utf8');
require('esbuild').buildSync({
  entryPoints:['parks/BaseballPlayerSuite.js'],nodePaths:require.resolve.paths('three'),
  outfile:'parks/players.min.js',bundle:true,minify:true,format:'iife',globalName:'Player3D',
  banner:{js:'/*!\n'+license.trim()+'\n*/'}
});
// Three includes multiline GLSL source with trailing tabs.
const bundle='parks/players.min.js';
fs.writeFileSync(bundle,fs.readFileSync(bundle,'utf8').replace(/[ \t]+$/gm,''));
