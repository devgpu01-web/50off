// Cross-platform build: node build.cjs [vendor]
const fs=require('fs');
fs.mkdirSync('vendor',{recursive:true});
fs.copyFileSync('node_modules/qrcode-generator/qrcode.js','vendor/qrcode.js');
if(process.argv[2]==='vendor'){console.log('QR library ready in vendor/');process.exit(0);}
const JO=require('javascript-obfuscator');
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist/vendor',{recursive:true});
['index.html','links.html','style.css','products.json'].forEach(f=>fs.copyFileSync(f,'dist/'+f));
fs.copyFileSync('vendor/qrcode.js','dist/vendor/qrcode.js');
if(fs.existsSync('images'))fs.cpSync('images','dist/images',{recursive:true});
['config.js','app.js','links.js'].forEach(f=>{
  const o=JO.obfuscate(fs.readFileSync(f,'utf8'),{compact:true,stringArray:true,stringArrayEncoding:['base64'],stringArrayThreshold:0.8,identifierNamesGenerator:'hexadecimal',renameGlobals:false,sourceMap:false,selfDefending:false,debugProtection:false});
  fs.writeFileSync('dist/'+f,o.getObfuscatedCode());});
console.log('Built. Upload the dist folder.');
