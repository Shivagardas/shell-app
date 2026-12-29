import test from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { eventSchema, scenario, projectCases } from "../src/domain.js";
import { Store } from "../src/store.js";
import { mkdtempSync,rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
test("three workflows, strict event contract and late arrivals",()=>{
 const normal=scenario("normal","N"),review=scenario("review","R"),dispute=scenario("dispute","D");
 assert.deepEqual(projectCases([...normal,...review,...dispute]).map(x=>x.status).sort(),["ALLOW","DISPUTE","REVIEW"]);
 assert.equal(projectCases([...dispute].reverse())[0].status,"DISPUTE");
 assert.equal(eventSchema.safeParse({...normal[0],email:"not-allowed@example.com"}).success,false);
 assert.equal(eventSchema.safeParse({...normal[0],schemaVersion:2}).success,false);
});
test("PostgreSQL duplicate, conflict, isolation, audit and persistence",async()=>{
 const dir=mkdtempSync(join(tmpdir(),"fraud-db-"));
 let store=new Store(new PGlite(dir));try{
 await store.init();const batch=scenario("review","persist");
 assert.equal(await store.accept(batch[2]),"processed"); // intentionally out of arrival order
 assert.equal(await store.accept(batch[0]),"processed");
 assert.equal(await store.accept(batch[1]),"processed");
 assert.equal(await store.accept(batch[1]),"duplicate");
 const altered={...batch[1],occurredAt:new Date().toISOString()}; assert.equal(await store.accept(altered),"conflict");
 assert.equal((await store.cases("demo-shop"))[0] && (await store.cases("demo-shop") as any[])[0].status,"REVIEW");
 assert.equal((await store.events("other-shop")).length,0);
 assert.equal((await store.db.query<{n:number}>("SELECT count(*)::int n FROM audit")).rows[0].n,3);
 await store.close();store=new Store(new PGlite(dir));await store.init();
 assert.equal((await store.events("demo-shop")).length,3);
 assert.equal((await store.cases("demo-shop")).length,1);
 }finally{await store.close();rmSync(dir,{recursive:true,force:true})}
});
