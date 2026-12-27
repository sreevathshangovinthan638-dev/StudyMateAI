import {generateRegistrationOptions,generateAuthenticationOptions,verifyRegistrationResponse,verifyAuthenticationResponse} from '@simplewebauthn/server';
import {Buffer} from 'node:buffer';

const id = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
const bytes = v => new Uint8Array(Buffer.from(v,'base64url'));
const digest = async v => Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))).toString('hex');
const ensure = condition => {if(!condition)throw Error('denied')};
const clock=()=>Math.floor(Date.now()/1000);
const cookie=(k,v,age)=>'__Host-'+k+'='+v+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age;
const headers={'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':"default-src 'none'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
const json=(body={},cookies=[])=>{
 const response=Response.json(body,{headers});
 for(const v of cookies)response.headers.append('set-cookie',v);
 return response
};
async function main(req,env){
 const url=new URL(req.url),origin='https://'+env.RP,db=env.DB;
 const get=k=>(req.headers.get('cookie')||'').split(/; */).find(v=>v.startsWith('__Host-'+k+'='))?.split('=')[1]||'';
 ensure(url.origin===origin && env.GATE && get('pilot')===env.GATE);
 if(url.pathname==='/' && req.method==='GET')return new Response('Private passkey pilot · '+env.APP,{headers:{...headers,'content-type':'text/plain; charset=utf-8'}});
 ensure(req.method==='POST' && req.headers.get('origin')===origin && req.headers.get('content-type')==='application/json');
 const text=await req.text();ensure(text.length<24000);
 const {action,assertion}=JSON.parse(text);
 const q=(s,...args)=>db.prepare(s).bind(...args);
 const now=clock(), user=env.ACCOUNT;
 let row=await q('SELECT * FROM pilot_identity_v1 WHERE username=?',user).first();
 if(url.pathname==='/logout'){
  await q('DELETE FROM pilot_session_v1 WHERE digest=?',await digest(get('sid'))).run();
  return json({ok:true},[cookie('sid','',0)])
 }
 if(url.pathname==='/me'){
  ensure(row && await q('SELECT 1 FROM pilot_session_v1 WHERE digest=? AND account=? AND epoch=? AND expires>?',await digest(get('sid')),row.account,row.epoch,now).first());
  return json({app:env.APP,user:row.username,backup:!!row.backup_key})
 }
 ensure(['enrol','login','backup','recover'].includes(action));
 const registration=action==='enrol'||action==='backup';
 if(url.pathname==='/begin'){
  if(action==='enrol'){
   ensure(!row?.primary_key);
   const proof=req.headers.get('authorization')||'';
   ensure(/^Bearer [\w.-]{50,4096}$/.test(proof));
   // One-time grant issued by a trusted operator after Django login and identity verification.
   const grant=await q('DELETE FROM pilot_grant_v1 WHERE digest=? AND username=? AND expires>? RETURNING account',await digest(proof.slice(7)),user,now).first();
   ensure(grant);
   const uid=grant.account;
   await q('INSERT OR IGNORE INTO pilot_identity_v1(account,username,handle) VALUES(?,?,?)',uid,user,id()).run();
   row=await q('SELECT * FROM pilot_identity_v1 WHERE account=? AND username=?',uid,user).first();
   ensure(row&&!row.primary_key)
  }else ensure(row?.primary_key);
  if(action==='backup'){
   ensure(!row.backup_key && await q('SELECT 1 FROM pilot_session_v1 WHERE digest=? AND account=? AND epoch=? AND expires>?',await digest(get('sid')),row.account,row.epoch,now).first());
  }
  const key=JSON.parse(action==='recover'?row.backup_key:row.primary_key);
  if(!registration)ensure(key);
  const options=registration?await generateRegistrationOptions({
   rpName:env.APP+' pilot',rpID:env.RP,userID:bytes(row.handle),userName:user,attestationType:'none',timeout:90000,
   authenticatorSelection:{residentKey:'required',userVerification:'required'},
   excludeCredentials:key?[{id:key.id}]:[]
  }):await generateAuthenticationOptions({rpID:env.RP,timeout:90000,userVerification:'required',allowCredentials:[{id:key.id}]});
  const flow=id();
  await db.batch([q('DELETE FROM pilot_challenge_v1 WHERE expires<=?',now),q('DELETE FROM pilot_session_v1 WHERE expires<=?',now),
   q('INSERT INTO pilot_challenge_v1 VALUES(?,?,?,?,?,?)',await digest(flow),row.account,row.epoch,action,options.challenge,now+90)]);
  return json(options,[cookie('flow',flow,90)])
 }
 ensure(url.pathname==='/finish' && row && assertion && get('flow'));
 const flow=await q('DELETE FROM pilot_challenge_v1 WHERE id=? AND account=? AND epoch=? AND action=? AND expires>? RETURNING challenge',await digest(get('flow')),row.account,row.epoch,action,now).first();
 ensure(flow);
 const opts={response:assertion,expectedChallenge:flow.challenge,expectedOrigin:origin,expectedRPID:env.RP,requireUserVerification:true};
 let sql,value;
 if(registration){
  const check=await verifyRegistrationResponse(opts);
  ensure(check.verified && check.registrationInfo.userVerified);
  const c=check.registrationInfo.credential;
  value=JSON.stringify({id:c.id,publicKey:Buffer.from(c.publicKey).toString('base64url'),counter:c.counter});
  if(action==='enrol'){
   ensure(!row.primary_key);
   sql='primary_key=?'
  }else{
   ensure(!row.backup_key && JSON.parse(row.primary_key).id!==c.id);
   ensure(await q('SELECT 1 FROM pilot_session_v1 WHERE digest=? AND account=? AND epoch=? AND expires>?',await digest(get('sid')),row.account,row.epoch,now).first());
   sql='backup_key=?'
  }
 }else{
  const key=JSON.parse(action==='recover'?row.backup_key:row.primary_key);
  ensure(key && assertion.id===key.id && (!assertion.response.userHandle||assertion.response.userHandle===row.handle));
  const check=await verifyAuthenticationResponse({...opts,credential:{...key,publicKey:bytes(key.publicKey)}});
  ensure(check.verified && check.authenticationInfo.userVerified);
  key.counter=check.authenticationInfo.newCounter;
  value=JSON.stringify(key);
  sql=action==='recover'?'primary_key=?,backup_key=NULL':'primary_key=?'
 }
 // Compare-and-swap also revokes all prior sessions on login and recovery.
 const changed=await q('UPDATE pilot_identity_v1 SET '+sql+',epoch=epoch+1 WHERE account=? AND epoch=?',value,row.account,row.epoch).run();
 ensure(changed.meta.changes===1);
 const sid=id();
 await q('INSERT INTO pilot_session_v1 VALUES(?,?,?,?)',await digest(sid),row.account,row.epoch+1,now+900).run();
 return json({ok:true},[cookie('sid',sid,900),cookie('flow','',0)])
}
export default {async fetch(req,env){try{return await main(req,env)}catch{return new Response('Denied',{status:403,headers})}}};

