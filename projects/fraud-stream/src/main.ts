import "reflect-metadata";
import { PGlite } from "@electric-sql/pglite";
import { Store } from "./store.js";
import { Stream } from "./broker.js";
import { createApi } from "./api.js";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import express from "express";
async function main(){
 const analystToken=process.env.ANALYST_TOKEN??"",ingestToken=process.env.INGEST_TOKEN??"";
 if(!analystToken||!ingestToken||analystToken===ingestToken)throw Error("Provide two distinct local tokens");
 const path=process.env.DATA_DIR??"./data";mkdirSync(path,{recursive:true});
 const store=new Store(new PGlite(path));await store.init();
 const stream=new Stream((process.env.KAFKA_BROKERS??"127.0.0.1:19092").split(","),process.env.TOPIC_PREFIX??"fraud-demo",store);
 await stream.start();
 const app=await createApi(store,stream,{merchant:"demo-shop",analystToken,ingestToken});
 app.use(express.static(resolve("web-dist")));
 await app.listen(Number(process.env.PORT??8080),"127.0.0.1");
 console.log("FraudStream local demo on http://127.0.0.1:"+String(process.env.PORT??8080));
 const close=async()=>{await app.close();await stream.close();await store.close();process.exit(0)};
 process.once("SIGINT",close);process.once("SIGTERM",close);
}
main().catch(err=>{console.error(err);process.exit(1)});
