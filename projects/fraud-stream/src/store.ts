import { PGlite } from "@electric-sql/pglite";
import { createHash } from "node:crypto";
import { type Event, projectCases } from "./domain.js";
export const schema=`
CREATE TABLE IF NOT EXISTS events(merchant_id text NOT NULL,event_id uuid NOT NULL,customer_id text NOT NULL,kind text NOT NULL,occurred_at timestamptz NOT NULL,payload jsonb NOT NULL,digest text NOT NULL,PRIMARY KEY(merchant_id,event_id));
CREATE INDEX IF NOT EXISTS event_customer_time ON events(merchant_id,customer_id,occurred_at);
CREATE TABLE IF NOT EXISTS cases(merchant_id text NOT NULL,order_id text NOT NULL,customer_id text NOT NULL,occurred_at timestamptz NOT NULL,amount_cents int NOT NULL,status text NOT NULL CHECK(status IN ('ALLOW','REVIEW','DISPUTE')),severity text NOT NULL,reasons jsonb NOT NULL,PRIMARY KEY(merchant_id,order_id));
CREATE INDEX IF NOT EXISTS cases_merchant_time ON cases(merchant_id,occurred_at DESC);
CREATE TABLE IF NOT EXISTS audit(merchant_id text NOT NULL,event_id uuid NOT NULL,processed_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(merchant_id,event_id),FOREIGN KEY(merchant_id,event_id) REFERENCES events(merchant_id,event_id));
`;
export class Store {
 constructor(public readonly db:PGlite){}
 async init(){await this.db.exec(schema)}
 async accept(event:Event):Promise<"processed"|"duplicate"|"conflict">{
  const normalized=JSON.stringify(event,Object.keys(event).sort());
  const digest=createHash("sha256").update(normalized).digest("hex");
  return this.db.transaction(async tx=>{
   const inserted=await tx.query("INSERT INTO events VALUES($1,$2,$3,$4,$5,$6::jsonb,$7) ON CONFLICT DO NOTHING RETURNING event_id",[event.merchantId,event.eventId,event.customerId,event.kind,event.occurredAt,JSON.stringify(event),digest]);
   if(!inserted.rows.length){
    const existing=await tx.query<{digest:string}>("SELECT digest FROM events WHERE merchant_id=$1 AND event_id=$2",[event.merchantId,event.eventId]);
    return existing.rows[0]?.digest===digest?"duplicate":"conflict";
   }
   const history=await tx.query<{payload:Event}>("SELECT payload FROM events WHERE merchant_id=$1 AND customer_id=$2 ORDER BY occurred_at,event_id",[event.merchantId,event.customerId]);
   for(const c of projectCases(history.rows.map(x=>x.payload))){
    const existing=await tx.query<{customer_id:string}>("SELECT customer_id FROM cases WHERE merchant_id=$1 AND order_id=$2",[c.merchantId,c.orderId]);
    if(existing.rows[0]&&existing.rows[0].customer_id!==c.customerId)continue; // never overwrite another customer
    await tx.query(`INSERT INTO cases VALUES($1,$2,$3,$4,$5,$6,$7,$8::jsonb) ON CONFLICT(merchant_id,order_id) DO UPDATE SET occurred_at=EXCLUDED.occurred_at,amount_cents=EXCLUDED.amount_cents,status=EXCLUDED.status,severity=EXCLUDED.severity,reasons=EXCLUDED.reasons WHERE cases.customer_id=EXCLUDED.customer_id`,[c.merchantId,c.orderId,c.customerId,c.occurredAt,c.amountCents,c.status,c.severity,JSON.stringify(c.reasons)]);
   }
   await tx.query("INSERT INTO audit(merchant_id,event_id) VALUES($1,$2)",[event.merchantId,event.eventId]);
   return "processed";
  });
 }
 async cases(merchant:string){return (await this.db.query(`SELECT merchant_id AS "merchantId",order_id AS "orderId",customer_id AS "customerId",amount_cents AS "amountCents",occurred_at AS "occurredAt",status,severity,reasons FROM cases WHERE merchant_id=$1 ORDER BY occurred_at DESC,order_id LIMIT 100`,[merchant])).rows}
 async events(merchant:string){return (await this.db.query<{payload:Event}>("SELECT payload FROM events WHERE merchant_id=$1 ORDER BY occurred_at DESC,event_id LIMIT 100",[merchant])).rows.map(r=>r.payload)}
 async close(){await this.db.close()}
}
