import { z } from "zod";
const key = z.string().regex(/^[a-zA-Z0-9_-]{1,50}$/);
const base = {eventId:z.uuid(),merchantId:key,customerId:key,occurredAt:z.iso.datetime(),schemaVersion:z.literal(1)};
export const eventSchema = z.discriminatedUnion("kind", [
 z.strictObject({...base,kind:z.literal("identity.signal"),newDevice:z.boolean(),accountAgeDays:z.number().int().min(0).max(36500)}),
 z.strictObject({...base,kind:z.literal("behavior.signal"),attemptCount:z.number().int().min(0).max(100),sessionAnomaly:z.boolean()}),
 z.strictObject({...base,kind:z.literal("order.placed"),orderId:key,amountCents:z.number().int().positive().max(10000000),currency:z.literal("USD")}),
 z.strictObject({...base,kind:z.literal("chargeback.opened"),orderId:key,reason:z.enum(["unrecognized","product_dispute","other"])})
]);
export type Event = z.infer<typeof eventSchema>;
export type Order = Extract<Event,{kind:"order.placed"}>;
export type Decision = {status:"ALLOW"|"REVIEW"|"DISPUTE"; severity:"low"|"medium"|"high"; reasons:string[]};
export type Case = Decision & {merchantId:string;customerId:string;orderId:string;amountCents:number;occurredAt:string};
export function assess(order:Order,history:Event[]):Decision {
 // Example policy only: transparent illustrative signals, not a real merchant's thresholds.
 const preceding=history.filter(e=>e.merchantId===order.merchantId&&e.customerId===order.customerId&&e.occurredAt<=order.occurredAt);
 const desc=(a:Event,b:Event)=>b.occurredAt.localeCompare(a.occurredAt)||b.eventId.localeCompare(a.eventId);
 const identity=preceding.filter(e=>e.kind==="identity.signal").sort(desc)[0];
 const behavior=preceding.filter(e=>e.kind==="behavior.signal").sort(desc)[0];
 if(history.some(e=>e.kind==="chargeback.opened"&&e.orderId===order.orderId&&e.customerId===order.customerId&&e.merchantId===order.merchantId)) return {status:"DISPUTE",severity:"high",reasons:["Chargeback opened for this order"]};
 const reasons:string[]=[];
 if(identity?.newDevice) reasons.push("New device");
 if(behavior?.sessionAnomaly) reasons.push("Unusual session");
 if(preceding.some(e=>e.kind==="chargeback.opened")) reasons.push("Previous disputed order");
 if(reasons.length) return {status:"REVIEW",severity:reasons.length>1?"high":"medium",reasons};
 return {status:"ALLOW",severity:"low",reasons:["No simulated risk signals"]};
}
export function projectCases(events:Event[]):Case[] {
 const orders=events.filter((e):e is Order=>e.kind==="order.placed").sort((a,b)=>a.occurredAt.localeCompare(b.occurredAt)||a.eventId.localeCompare(b.eventId));
 const distinct=new Map<string,Order>();for(const o of orders){const k=o.merchantId+":"+o.orderId;if(!distinct.has(k))distinct.set(k,o)}
 return [...distinct.values()].map(o=>({merchantId:o.merchantId,customerId:o.customerId,orderId:o.orderId,amountCents:o.amountCents,occurredAt:o.occurredAt,...assess(o,events)}));
}
export function scenario(kind:"normal"|"review"|"dispute",seed:string,now=new Date().toISOString()):Event[] {
 const id=()=>globalThis.crypto.randomUUID(),customerId="customer-"+seed,orderId="order-"+seed;
 const start=Date.parse(now), at=(n:number)=>new Date(start+n*1000).toISOString();
 const b={merchantId:"demo-shop",customerId,schemaVersion:1 as const};
 const list:Event[]=[
 {...b,eventId:id(),occurredAt:at(0),kind:"identity.signal",newDevice:kind!=="normal",accountAgeDays:kind==="normal"?420:3},
 {...b,eventId:id(),occurredAt:at(1),kind:"behavior.signal",attemptCount:kind==="normal"?1:6,sessionAnomaly:kind!=="normal"},
 {...b,eventId:id(),occurredAt:at(2),kind:"order.placed",orderId,amountCents:kind==="normal"?5900:24990,currency:"USD"}];
 if(kind==="dispute")list.push({...b,eventId:id(),occurredAt:at(3),kind:"chargeback.opened",orderId,reason:"unrecognized"});
 return list;
}
