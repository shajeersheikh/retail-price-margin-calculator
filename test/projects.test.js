"use strict";
const test=require("node:test");const assert=require("node:assert/strict");const project=require("../projects.js")[0];
test("discounted price preserves the target gross margin",()=>{const r=project.run({product:"Oil",cost:280,margin:25,discount:5,units:12});const val=label=>r.rows.find(x=>x[0]===label)[1];assert.equal(val("Realised gross margin"),"25%");assert.equal(val("Quantity"),"12");assert.equal(val("Margin check"),"Price covers unit cost");});
test("pricing rejects invalid margin, discount and quantity",()=>{for(const args of [{product:"Oil",cost:280,margin:96,discount:5,units:1},{product:"Oil",cost:280,margin:25,discount:91,units:1},{product:"Oil",cost:280,margin:25,discount:5,units:1.5}])assert.throws(()=>project.run(args));});
test("pricing rejects blank product and non-positive cost",()=>{assert.throws(()=>project.run({product:" ",cost:280,margin:25,discount:5,units:1}));assert.throws(()=>project.run({product:"Oil",cost:0,margin:25,discount:5,units:1}));});

test("break-even planner calculates contribution and target sales volume",()=>{const r=require("../projects.js").find(item=>item.id==="break-even").run({product:"Widget",price:500,variable:320,fixed:45000,target:15000});const value=label=>r.rows.find(row=>row[0]===label)[1];assert.equal(value("Contribution per unit"),"Rs 180");assert.equal(value("Break-even units"),"250");assert.equal(value("Units for target profit"),"334");});
test("break-even planner rejects non-positive contribution and invalid costs",()=>{const run=args=>require("../projects.js").find(item=>item.id==="break-even").run(args);assert.throws(()=>run({product:"X",price:100,variable:100,fixed:0,target:0}),/exceed variable cost/);assert.throws(()=>run({product:"X",price:100,variable:-1,fixed:0,target:0}));});

test("README example: default inputs give a list price of Rs 392.98 and a 25% realised margin",()=>{
  const r=require("../projects.js").find(item=>item.id==="retail-pricing").run({product:"Oil",cost:280,margin:25,discount:5,units:12});
  const row=name=>r.rows.find(item=>item[0]===name)[1];
  assert.match(row("List selling price / unit"),/392\.98/);
  assert.match(row("Final selling price / unit"),/373\.33/);
  assert.equal(row("Realised gross margin"),"25%");
});
test("break-even rounds up whole units without floating-point overshoot (1.1 / 1.1 is 1 unit, not 2)",()=>{
  const r=require("../projects.js").find(item=>item.id==="break-even").run({product:"x",price:1.2,variable:0.1,fixed:1.1,target:0});
  assert.equal(r.rows.find(item=>item[0]==="Break-even units")[1],"1");
});
test("absurdly large inputs are rejected instead of printing infinity",()=>{
  const run=(id,args)=>require("../projects.js").find(item=>item.id===id).run(args);
  assert.throws(()=>run("retail-pricing",{product:"x",cost:1e308,margin:95,discount:90,units:1}),/too large/);
  assert.throws(()=>run("break-even",{product:"x",price:1e15,variable:0,fixed:1e30,target:0}),/too large/);
});


test("fuel-cost sensitivity allocates a fuel-price increase to unit margin",()=>{
  const run=args=>require("../projects.js").find(item=>item.id==="fuel-cost-sensitivity").run(args);
  const r=run({product:"Oil",unitCost:300,sellingPrice:450,baselineFuel:250,currentFuel:300,distance:40,efficiency:10,deliveries:20,units:400,observationDate:"2026-12-02",source:"Pump-price notice"});
  const value=label=>r.rows.find(row=>row[0]===label)[1];
  assert.match(value("Monthly fuel spend at baseline"),/20,000/);
  assert.match(value("Monthly fuel spend at current price"),/24,000/);
  assert.match(value("Change in monthly fuel spend"),/4,000/);
  assert.match(value("Baseline fuel cost per unit"),/50/);
  assert.match(value("Current fuel cost per unit"),/60/);
  assert.equal(value("Gross margin at current fuel price"),"20%");
  assert.match(value("Gross-margin change"),/-2.22% percentage points/);
});

test("fuel-cost sensitivity handles unchanged and falling fuel prices",()=>{
  const run=args=>require("../projects.js").find(item=>item.id==="fuel-cost-sensitivity").run(args);
  const base={product:"Delivery",unitCost:100,sellingPrice:200,baselineFuel:300,currentFuel:300,distance:20,efficiency:10,deliveries:10,units:100,observationDate:"2026-12-02",source:"Dated source note"};
  const unchanged=run(base).rows;
  const margin=label=>unchanged.find(row=>row[0]===label)[1];
  assert.equal(margin("Gross-margin change"),"0% percentage points");
  const lower=run({...base,currentFuel:250}).rows;
  assert.equal(lower.find(row=>row[0]==="Gross-margin change")[1],"5% percentage points");
});

test("fuel-cost sensitivity rejects invalid distance, efficiency, quantities and missing provenance",()=>{
  const run=args=>require("../projects.js").find(item=>item.id==="fuel-cost-sensitivity").run(args);
  const base={product:"Delivery",unitCost:100,sellingPrice:200,baselineFuel:300,currentFuel:320,distance:20,efficiency:10,deliveries:10,units:100,observationDate:"2026-12-02",source:"Dated source note"};
  for(const patch of [{distance:0},{efficiency:0},{deliveries:1.5},{units:0},{currentFuel:-1},{source:" "},{observationDate:"2026-02-30"},{unitCost:1e15}]){
    assert.throws(()=>run({...base,...patch}));
  }
});
