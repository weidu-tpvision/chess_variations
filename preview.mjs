import {spawn} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+resolve('.preview/profile'),pathToFileURL(resolve('EchecsLab.html')).href],{windowsHide:true})
const url=await new Promise(r=>proc.stderr.on('data',d=>{let m=String(d).match(/ws:\/\/[^/]+/);if(m)r(m[0].replace('ws','http'))}))
await new Promise(r=>setTimeout(r,950))
let page=(await (await fetch(url+'/json')).json()).find(p=>p.url.startsWith('file:'))
let ws=new WebSocket(page.webSocketDebuggerUrl)
await new Promise(r=>ws.onopen=r)
let id=0
function call(method,params={}){return new Promise(r=>{ws.onmessage=e=>{let msg=JSON.parse(e.data);if(msg.id===id)r(msg.result)};ws.send(JSON.stringify({id:++id,method,params}))})}
async function run(expression){console.log(await call('Runtime.evaluate',{expression}))}
await run(`Object.keys(modes).map(k=>{
 start(k,false)
 const {i,j}=options[0]
 $('#board').children[i].click()
 $('button[lang=en]').click()
 if(selected!==i||document.documentElement.lang!=='en'||$('p').textContent!==translations.en.variants[k][1])throw Error(k)
 $('#board').children[j].click()
 const before=s
 $('button[lang=fr]').click()
 if(s!==before||stack.length!==1||$('p').textContent!==translations.fr.variants[k][1])throw Error(k)
 return k
}).join(',')`)
await run("start('classic',false);$('button[lang=en]').click();localStorage.getItem('chessLab.language')")
await call('Page.reload')
await new Promise(r=>setTimeout(r,600))
await run("document.documentElement.lang+' '+$('#status').textContent")
for(let [width,height] of [[1280,800],[390,844]]){
await call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1})
writeFileSync('.preview/'+width+'.png',Buffer.from((await call('Page.captureScreenshot')).data,'base64'))
}
await run("Object.keys(modes).map(k=>{start(k,false);let {i,j}=options[0];$('#board').children[i].click();$('#board').children[j].click();if(stack.length!==1)throw Error(k);$('#undo').click();return k}).join(',')")
await run("start('classic',true);commit(options[0]);document.querySelector('button[lang=fr]').click();document.querySelector('button[lang=en]').click()")
await new Promise(r=>setTimeout(r,1100))
await run("stack.length")
ws.send(JSON.stringify({id:++id,method:'Browser.close'}))



