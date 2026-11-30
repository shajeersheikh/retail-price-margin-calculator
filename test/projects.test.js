"use strict";
const test=require("node:test");const assert=require("node:assert/strict");const project=require("../projects.js")[0];
test("discounted price preserves the target gross margin",()=>{const r=project.run({product:"Oil",cost:280,margin:25,discount:5,units:12});const val=label=>r.rows.find(x=>x[0]===label)[1];assert.equal(val("Realised gross margin"),"25%");assert.equal(val("Quantity"),"12");assert.equal(val("Margin check"),"Price covers unit cost");});
test("pricing rejects invalid margin, discount and quantity",()=>{for(const args of [{product:"Oil",cost:280,margin:96,discount:5,units:1},{product:"Oil",cost:280,margin:25,discount:91,units:1},{product:"Oil",cost:280,margin:25,discount:5,units:1.5}])assert.throws(()=>project.run(args));});
test("pricing rejects blank product and non-positive cost",()=>{assert.throws(()=>project.run({product:" ",cost:280,margin:25,discount:5,units:1}));assert.throws(()=>project.run({product:"Oil",cost:0,margin:25,discount:5,units:1}));});
