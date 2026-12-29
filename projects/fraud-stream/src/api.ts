import "reflect-metadata";
import { Body, Controller, Get, Headers, HttpCode, HttpException, HttpStatus, Inject, Module, Post, type INestApplication } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { json } from "express";
import { timingSafeEqual } from "node:crypto";
import { eventSchema } from "./domain.js";
import { Store } from "./store.js";
import { Stream } from "./broker.js";
const CONFIG=Symbol("config");
export type Config={merchant:string;analystToken:string;ingestToken:string};
function role(header:string|undefined,token:string){
 const raw=Buffer.from(header??""),expected=Buffer.from("Bearer "+token);
 if(raw.length!==expected.length||!timingSafeEqual(raw,expected))throw new HttpException("Unauthorized",HttpStatus.UNAUTHORIZED);
}
@Controller("api")
class Api {
 constructor(@Inject(Store) private store:Store,@Inject(Stream) private stream:Stream,@Inject(CONFIG) private cfg:Config){}
 @Get("health") health(){return {status:"ready",demo:true,transport:"Kafka"}}
 @Get("cases") cases(@Headers("authorization") h?:string){role(h,this.cfg.analystToken);return this.store.cases(this.cfg.merchant)}
 @Get("events") events(@Headers("authorization") h?:string){role(h,this.cfg.analystToken);return this.store.events(this.cfg.merchant)}
 @Post("events") @HttpCode(202)
 async publish(@Headers("authorization") h:string|undefined,@Body() body:unknown){
  role(h,this.cfg.ingestToken);
  const parsed=eventSchema.safeParse(body);
  if(!parsed.success)throw new HttpException("Invalid event schema",400);
  if(parsed.data.merchantId!==this.cfg.merchant)throw new HttpException("Forbidden merchant",403);
  await this.stream.publish(parsed.data); // acknowledge only after Kafka acknowledges
  return {status:"accepted",eventId:parsed.data.eventId};
 }
}
export async function createApi(store:Store,stream:Stream,cfg:Config):Promise<INestApplication>{
 if(!cfg.analystToken||!cfg.ingestToken||cfg.analystToken===cfg.ingestToken)throw Error("Set distinct demo analyst and ingest tokens");
 @Module({controllers:[Api],providers:[{provide:Store,useValue:store},{provide:Stream,useValue:stream},{provide:CONFIG,useValue:cfg}]})
 class AppModule{}
 const app=await NestFactory.create(AppModule,{logger:["error","warn"],bodyParser:false});
 app.use(json({limit:"16kb"}));
 app.use((_req:any,res:any,next:any)=>{res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Cache-Control","no-store");next()});
 return app;
}
