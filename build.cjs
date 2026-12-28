const fs=require('fs'), path=require('path')
const read=f=>fs.readFileSync(path.resolve(__dirname,'src',f),'utf8').replace(/^\uFEFF/,'')
const build=()=>{const content="(function(){\n'use strict'\nconst MV_CSS="+JSON.stringify(read('variant.css')+'\n'+read('bb.css'))+'\n'+['variants.js','controls.js','duplicates.js','materials.js','spread.js','tree-ui.js','bb-main.js'].map(read).join('\n')+'\n})()';new Function(content);return content}
if(require.main===module){const file=path.join(__dirname,'morph_variants.js');fs.writeFileSync(file,build());console.log(file,fs.statSync(file).size)}
module.exports=build