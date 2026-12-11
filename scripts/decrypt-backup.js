const fs=require("fs");
const crypto=require("crypto");
const zlib=require("zlib");

const [input,output]=process.argv.slice(2);
const password=process.env.MULPS_BACKUP_PASSWORD;
if(!input||!output||!password){
  console.error("Usage: MULPS_BACKUP_PASSWORD='your DG password' node scripts/decrypt-backup.js backup.enc backup.json");
  process.exit(1);
}
try{
  const data=fs.readFileSync(input);
  const magic=Buffer.from("MULPSBK1");
  if(data.length<52||!data.subarray(0,8).equals(magic))throw new Error("Format de sauvegarde MULPS invalide.");
  const salt=data.subarray(8,24),iv=data.subarray(24,36),tag=data.subarray(36,52),encrypted=data.subarray(52);
  const key=crypto.scryptSync(password,salt,32,{N:32768,r:8,p:1,maxmem:64*1024*1024});
  const decipher=crypto.createDecipheriv("aes-256-gcm",key,iv);
  decipher.setAuthTag(tag);
  const compressed=Buffer.concat([decipher.update(encrypted),decipher.final()]);
  const json=zlib.gunzipSync(compressed);
  JSON.parse(json.toString("utf8"));
  fs.writeFileSync(output,json,{flag:"wx"});
  console.log("Sauvegarde déchiffrée et vérifiée :",output);
}catch(error){
  console.error("Échec du déchiffrement :",error.message);
  process.exit(1);
}
