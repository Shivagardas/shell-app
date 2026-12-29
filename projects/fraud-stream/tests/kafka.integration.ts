import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { Kafka, logLevel } from "kafkajs";
import { scenario } from "../src/domain.js";
import { Store } from "../src/store.js";
import { Stream } from "../src/broker.js";
import { createApi } from "../src/api.js";
import type { INestApplication } from "@nestjs/common";
import { setTimeout as delay } from "node:timers/promises";
const waitUntil=async(fn:()=>Promise<boolean>)=>{for(let i=0;i<100;i++){if(await fn())return;await delay(200)}throw Error("Projection did not complete")};
test("actual Kafka -> NestJS API -> PostgreSQL projection, authorization, replay and quarantine", {timeout:120000},async()=>{
 const store=new Store(new PGlite());await store.init();
 const prefix="test-"+crypto.randomUUID(),brokers=(process.env.KAFKA_BROKERS??"127.0.0.1:19092").split(",");
 const stream=new Stream(brokers,prefix,store);let app:INestApplication|undefined;
 const readKafka=new Kafka({clientId:"verification",brokers,logLevel:logLevel.ERROR});const consumer=readKafka.consumer({groupId:prefix+"-dlq-check"});let invalid=0;
 try{
  await stream.start();await consumer.connect();await consumer.subscribe({topic:stream.dlq,fromBeginning:true});await consumer.run({eachMessage:async()=>{invalid++}});
  app=await createApi(store,stream,{merchant:"demo-shop",analystToken:"demo-analyst",ingestToken:"demo-ingest"});await app.listen(0,"127.0.0.1");
  const url=await app.getUrl(),req=(path:string,token?:string,body?:unknown)=>fetch(url+"/api/"+path,{method:body?"POST":"GET",headers:{...(token?{Authorization:"Bearer "+token}:{}),...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{})});
  assert.equal((await req("cases")).status,401);
  assert.equal((await req("cases","demo-ingest")).status,401);
  const batch=scenario("dispute","actual-kafka");
  assert.equal((await req("events","demo-analyst",batch[0])).status,401);
  assert.equal((await req("events","demo-ingest",{...batch[0],merchantId:"other-shop"})).status,403);
  assert.equal((await req("events","demo-ingest",{...batch[0],cardNumber:"not-accepted"})).status,400);
  for(const e of [...batch].reverse())assert.equal((await req("events","demo-ingest",e)).status,202);
  assert.equal((await req("events","demo-ingest",batch[0])).status,202);
  await stream.producer.send({topic:stream.topic,messages:[{key:"invalid",value:"{bad-json"}]});
  await waitUntil(async()=> (await store.events("demo-shop")).length===4 && invalid===1);
  const cases=await (await req("cases","demo-analyst")).json() as any[];
  assert.equal(cases.length,1);assert.equal(cases[0].status,"DISPUTE");assert.equal((await store.events("other-shop")).length,0);
  assert.equal((await store.db.query<{n:number}>("SELECT count(*)::int n FROM audit")).rows[0].n,4);
 }finally{await app?.close();await consumer.disconnect();await stream.close();await store.close()}
});
