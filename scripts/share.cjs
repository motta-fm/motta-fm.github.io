// Run with sharp installed in the build environment. Only the two PNGs are served.
const sharp = require("sharp");
const path = require("node:path");
const site = name=>path.join(__dirname,"..",name);
const svg = markup=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">'+markup+'</svg>');
async function render(en) {
 const name=await sharp(site("motta.svg")).resize(261).png().toBuffer();
 const shirt=await sharp(site("maglia.svg"),{density:300}).resize(837).png().toBuffer();
 const copy=svg(`<g font-family="Malgun Gothic, sans-serif" font-weight="bold" fill="#f1f3f5">
 <text x="66" y="255" font-size="${en?73:67}" letter-spacing="-3">${en?"More football.":"FM27을 더 편하게,"}</text>
 <text x="66" y="353" fill="#80baff" font-size="81" letter-spacing="-3">${en?"Less routine.":"재밌게"}</text>
 <text x="68" y="455" font-size="31" fill="#c1c7cd">${en?"Free FM27 mods by MOTTA":"Football Manager 27  ·  무료 한국어 모드"}</text>
 <path d="M68 511h543" stroke="#41454a" stroke-width="2"/>
 <text x="68" y="566" font-size="26" fill="#90bfff">motta-fm.github.io</text></g>`);
 await sharp({create:{width:1200,height:630,channels:3,background:"#141414"}})
 .composite([{input:shirt,left:512,top:72},{input:name,left:68,top:64},{input:copy}])
 .png({palette:true,colours:256}).toFile(site(en?"share-en.png":"share-ko.png"));
}
Promise.all([render(false),render(true)]).catch(e=>{console.error(e);process.exitCode=1});
