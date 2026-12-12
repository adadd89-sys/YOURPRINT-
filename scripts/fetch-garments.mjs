import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const models={
  "tee": "458fae7dde065a18127e6184bf8186b06641f20e89aa858e45153e5352874b62",
  "hoodie": "7fdc203b233689a85f3f0ab14a696555c18b2040d152a119bb54bb93e9efc8e8",
  "sweatshirt": "d99f3f044551ee8bc996bf50986dcfb7fc092d35bddf02afcaf995babd97d52a"
};
const dir=new URL("../apps/web/public/models/",import.meta.url);
await mkdir(dir,{recursive:true});
for(const [name,id] of Object.entries(models)){
  const response=await fetch("https://cdn.mint.gg/owned-artifacts/"+id,{signal:AbortSignal.timeout(60000)});
  if(!response.ok)throw Error("Model "+name+": HTTP "+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());
  if(bytes.length<20||bytes.length>10*1024*1024||bytes.toString("ascii",0,4)!=="glTF"||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error("Invalid GLB: "+name);
  await writeFile(new URL(name+".glb",dir),bytes);
  console.log(name,bytes.length,createHash("sha256").update(bytes).digest("hex"));
}
