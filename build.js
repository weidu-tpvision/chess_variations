const fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
fs.writeFileSync('EchecsLab.html',read('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace(/<script src=.*<\/script>/,()=>'<script>'+read('engine.js')+'\n'+read('languages.js')+'\n'+read('online.js')+'\n'+read('ui.js')+'</script>'))

