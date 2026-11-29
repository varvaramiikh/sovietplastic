import pg from 'pg';
import sharp from 'sharp';
import {mkdirSync, writeFileSync} from 'node:fs';
mkdirSync('.qa-tools/reports/qa-2026-11-27', { recursive: true });
const pool=new pg.Pool({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||5432),database:process.env.DB_NAME,user:process.env.DB_USER,password:process.env.DB_PASSWORD});
const result={checked:0,empty:[],broken:[]};
try {
 const {rows}=await pool.query('SELECT id,picture,picture_compressed FROM public.photo ORDER BY id');
 for(const row of rows){
  for(const key of ['picture','picture_compressed']){
   const bytes=row[key];
   if(!bytes?.length){result.empty.push({id:row.id,column:key});continue;}
   try {const decoded=await sharp(bytes,{animated:true,limitInputPixels:100000000}).raw().toBuffer({resolveWithObject:true});if(!decoded.info.width||!decoded.info.height)throw Error('Empty image');result.checked++;}
   catch(e){result.broken.push({id:row.id,column:key,error:e.message});}
  }
 }
 result.rows=rows.length;
 console.log(JSON.stringify({rows:result.rows,checked:result.checked,empty:result.empty.length,broken:result.broken.length}));
}finally{await pool.end();writeFileSync('.qa-tools/reports/qa-2026-11-27/photo-integrity.json',JSON.stringify(result,null,2));}
process.exitCode=result.broken.length?1:0;
