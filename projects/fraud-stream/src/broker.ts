import { Kafka, logLevel, Partitioners } from "kafkajs";
import { createHash } from "node:crypto";
import { eventSchema, type Event } from "./domain.js";
import { Store } from "./store.js";
export class Stream {
 readonly kafka:Kafka; readonly topic:string; readonly dlq:string; readonly producer; readonly consumer;
 constructor(brokers:string[],prefix:string,readonly store:Store){
  this.kafka=new Kafka({clientId:"fraud-stream",brokers,logLevel:logLevel.ERROR});
  this.topic=prefix+".events.v1";this.dlq=prefix+".invalid.v1";
  this.producer=this.kafka.producer({createPartitioner:Partitioners.DefaultPartitioner,allowAutoTopicCreation:false});
  this.consumer=this.kafka.consumer({groupId:prefix+".risk-projection.v1",allowAutoTopicCreation:false});
 }
 async start(){
  const admin=this.kafka.admin();await admin.connect();
  try{await admin.createTopics({waitForLeaders:true,topics:[{topic:this.topic,numPartitions:3,replicationFactor:1},{topic:this.dlq,numPartitions:1,replicationFactor:1}]})}finally{await admin.disconnect()}
  await this.producer.connect();await this.consumer.connect();await this.consumer.subscribe({topic:this.topic,fromBeginning:true});
  await this.consumer.run({partitionsConsumedConcurrently:1,eachMessage:async({topic,partition,message})=>{
   const raw=message.value?.toString()??""; let v:unknown;
   const quarantine=async(reason:string)=>{await this.producer.send({topic:this.dlq,acks:-1,messages:[{key:message.key,value:JSON.stringify({reason,source:topic,partition,offset:message.offset,digest:createHash("sha256").update(raw).digest("hex")})}]})};
   try{v=JSON.parse(raw)}catch{await quarantine("invalid-json");return}
   const parsed=eventSchema.safeParse(v);
   if(!parsed.success){await quarantine("invalid-schema");return}
   const event=parsed.data;
   if(message.key?.toString()!==event.merchantId+":"+event.customerId){await quarantine("invalid-partition-key");return}
   // Do not swallow database/transient exceptions: Kafka can redeliver.
   if(await this.store.accept(event)==="conflict")await quarantine("duplicate-id-conflict");
  }});
 }
 async publish(event:Event){await this.producer.send({topic:this.topic,acks:-1,messages:[{key:event.merchantId+":"+event.customerId,value:JSON.stringify(event),headers:{"schema-version":"1"}}]})}
 async close(){await this.consumer.disconnect();await this.producer.disconnect()}
}
