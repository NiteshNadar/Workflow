const fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({executablePath:'C:/Users/nites/.cache/puppeteer/chrome/win64-150.0.7871.24/chrome-win64/chrome.exe',args:['--no-sandbox','--disable-gpu','--no-zygote','--single-process'],headless:true});
const page=await browser.newPage();
const src=fs.readFileSync(path.resolve(__dirname,'../../../characters/rick.js'),'utf8').replace(/export const /g,'const ');
await page.addScriptTag({content:src+';window.drawRick=rick'});
for(const [name,options] of Object.entries({maya:{outfit:'hoodie',top:'#e35c47',hairStyle:'bun',hair:'#342a3d',glasses:'round'},dev:{outfit:'overalls',top:'#f9c65b',pants:'#21676c',hairStyle:'curly',hair:'#332e39'},seller:{outfit:'tee',top:'#547cb2',hat:'beanie'}})){
for(let pose=0;pose<5;pose++){
let url=await page.evaluate(([o,p])=>{let c=document.createElement('canvas');c.width=380;c.height=760;let g=c.getContext('2d');g.translate(190,740);window.drawRick(g,o,{R:['hang','wave','point','hip','hang'][p],L:p===2?'point':'hang',expr:['neutral','happy','shock','sad','happy'][p],headTilt:[0,7,-6,-10,4][p],talk:p===1?.65:0});return c.toDataURL()},[options,pose]);
fs.writeFileSync(path.resolve(__dirname,'../Raw',name+pose+'.png'),Buffer.from(url.split(',')[1],'base64'));
}}
await browser.close()})().catch(e=>{console.error(e);process.exit(1)});

