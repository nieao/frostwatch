const fs=require("fs"),path=require("path")
const deps=path.resolve(__dirname,'node_modules');
const text=require(path.join(deps,'esbuild')).buildSync({entryPoints:['geometry.js'],nodePaths:[deps],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text
new Function("require",text)(require)
