const fs=require("fs"),z=require("zlib"),p=require("path");
const out=[];
for(const d of [".next/static/chunks",".next/static/chunks/app",".next/static/css"]){
  if(!fs.existsSync(d))continue;
  for(const f of fs.readdirSync(d)){
    const fp=p.join(d,f);
    if(!fs.statSync(fp).isFile())continue;
    const b=fs.readFileSync(fp);
    out.push({file:fp.replace(/\\/g,"/"),raw:b.length,gzip:z.gzipSync(b).length,brotli:z.brotliCompressSync(b).length});
  }
}
fs.writeFileSync("sizes.json",JSON.stringify(out,null,2));
console.log("ok",out.length,"archivos");
