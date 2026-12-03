"use strict";

// Round away float noise (1.2 - 0.1 = 1.0999999999999999) before taking the ceiling.
const ceil = value => Math.ceil(Number(value.toFixed(6)));
const MAX_MONEY = 1e12;

const quantity = (key, label, value, extra = {}) => ({key, label, value, type: "number", min: 0, step: "any", ...extra});
const money = value => value.toLocaleString("en-PK", {style:"currency", currency:"PKR", maximumFractionDigits:2});
const percent = value => value.toLocaleString("en-PK", {maximumFractionDigits:2}) + "%";

const projects = [{
  id:"retail-pricing",
  group:"Retail pricing",
  title:"Retail Price & Margin Calculator",
  description:"Set a profitable selling price from unit cost, target gross margin and discount. See per-unit and total gross profit before changing a shelf price.",
  fields:[
    {key:"product",label:"Product name",value:"Cooking oil · 1 litre",type:"text"},
    quantity("cost","Unit purchase cost (PKR)",280,{min:0.01,step:"0.01"}),
    quantity("margin","Target gross margin (%)",25,{min:0,max:95,step:"0.1"}),
    quantity("discount","Customer discount (%)",5,{min:0,max:90,step:"0.1"}),
    quantity("units","Units to sell",12,{min:1,step:"1"})
  ],
  run({product,cost,margin,discount,units}){
    if(!product.trim()) throw Error("Enter a product name.");
    if(!Number.isFinite(cost)||cost<=0) throw Error("Unit cost must be greater than zero.");
    if(cost>MAX_MONEY) throw Error("Unit cost is too large to calculate.");
    if(!Number.isFinite(margin)||margin<0||margin>95) throw Error("Target margin must be from 0% to 95%.");
    if(!Number.isFinite(discount)||discount<0||discount>90) throw Error("Discount must be from 0% to 90%.");
    if(!Number.isInteger(units)||units<1||units>MAX_MONEY) throw Error("Units must be a whole number greater than zero.");
    const list=cost/((1-margin/100)*(1-discount/100));
    const discountValue=list*discount/100;
    const selling=list-discountValue;
    const profit=selling-cost;
    const realised=selling>0?profit/selling*100:0;
    const rows=[
      ["Product",product],
      ["List selling price / unit",money(list)],
      ["Discount / unit",money(discountValue)],
      ["Final selling price / unit",money(selling)],
      ["Gross profit / unit",money(profit)],
      ["Realised gross margin",percent(realised)],
      ["Quantity",String(units)],
      ["Total sales value",money(selling*units)],
      ["Total gross profit",money(profit*units)],
      ["Margin check",profit<0?"Selling below cost — review price":"Price covers unit cost"]
    ];
    return {headers:["Retail pricing result","Value"],rows};
  }
},
{
  id:"break-even",
  group:"Retail planning",
  title:"Break-Even Volume Planner",
  description:"Estimate the sales volume and revenue needed to cover fixed costs and reach a target operating profit.",
  fields:[
    {key:"product",label:"Product or scenario",value:"Retail product"},
    quantity("price","Selling price per unit (PKR)",500,{min:0.01,step:"0.01"}),
    quantity("variable","Variable cost per unit (PKR)",320,{min:0,step:"0.01"}),
    quantity("fixed","Fixed costs for the period (PKR)",45000,{min:0,step:"0.01"}),
    quantity("target","Target operating profit (PKR)",15000,{min:0,step:"0.01"})
  ],
  run({product,price,variable,fixed,target}){
    if(!product.trim()) throw Error("Enter a product or scenario name.");
    if(!Number.isFinite(price)||price<=0) throw Error("Selling price must be greater than zero.");
    if([price,variable,fixed,target].some(value=>value>MAX_MONEY)) throw Error("Values are too large to calculate.");
    if(!Number.isFinite(variable)||variable<0) throw Error("Variable cost must be non-negative.");
    if(!Number.isFinite(fixed)||fixed<0||!Number.isFinite(target)||target<0) throw Error("Fixed costs and target profit must be non-negative.");
    const contribution=price-variable;
    if(contribution<=0) throw Error("Selling price must exceed variable cost to produce a positive contribution.");
    const breakEvenUnits=ceil(fixed/contribution);
    const targetUnits=ceil((fixed+target)/contribution);
    return {headers:["Break-even metric","Result"],rows:[
      ["Scenario",product],
      ["Contribution per unit",money(contribution)],
      ["Contribution margin",percent(contribution/price*100)],
      ["Break-even units",String(breakEvenUnits)],
      ["Break-even sales revenue",money(breakEvenUnits*price)],
      ["Units for target profit",String(targetUnits)],
      ["Sales revenue for target profit",money(targetUnits*price)],
      ["Assumption","Constant price, variable cost and fixed costs; one product; no tax or capacity constraints."]
    ]};
  }
}
,{
  id:"fuel-cost-sensitivity",
  group:"Retail planning",
  title:"Fuel Cost Sensitivity Planner",
  description:"Estimate how a change in delivery fuel prices affects monthly logistics spend, per-unit cost and gross margin.",
  fields:[
    {key:"product",label:"Product or delivery scenario",value:"Cooking oil · 1 litre",type:"text"},
    quantity("unitCost","Product unit cost excluding delivery (PKR)",300,{min:0,step:"0.01"}),
    quantity("sellingPrice","Selling price per unit (PKR)",450,{min:0.01,step:"0.01"}),
    quantity("baselineFuel","Baseline fuel price (PKR/litre)",250,{min:0,step:"0.01"}),
    quantity("currentFuel","Current fuel price (PKR/litre)",300,{min:0,step:"0.01"}),
    quantity("distance","Round-trip delivery distance (km)",40,{min:0.01,step:"0.1"}),
    quantity("efficiency","Vehicle efficiency (km/litre)",10,{min:0.01,step:"0.1"}),
    quantity("deliveries","Deliveries per month",20,{min:1,step:"1"}),
    quantity("units","Units delivered per month",400,{min:1,step:"1"}),
    {key:"observationDate",label:"Fuel-price observation date",value:"2026-12-02",type:"date"},
    {key:"source",label:"Fuel-price source or URL",value:"Example only — replace with a dated source",type:"text"}
  ],
  run({product,unitCost,sellingPrice,baselineFuel,currentFuel,distance,efficiency,deliveries,units,observationDate,source}){
    if(!product.trim()) throw Error("Enter a product or delivery scenario.");
    if(!/^\d{4}-\d{2}-\d{2}$/.test(observationDate||"") || Number.isNaN(Date.parse(observationDate+"T00:00:00Z")) || new Date(observationDate+"T00:00:00Z").toISOString().slice(0,10)!==observationDate) throw Error("Enter a valid fuel-price observation date in YYYY-MM-DD format.");
    if(!source.trim()) throw Error("Enter the fuel-price source or URL.");
    const amounts=[unitCost,sellingPrice,baselineFuel,currentFuel,distance,efficiency,deliveries,units];
    if(amounts.some(value=>!Number.isFinite(value)||value<0||value>MAX_MONEY)) throw Error("Enter finite, non-negative values within the supported range.");
    if(sellingPrice<=0) throw Error("Selling price must be greater than zero.");
    if(distance<=0) throw Error("Round-trip delivery distance must be greater than zero.");
    if(efficiency<=0) throw Error("Vehicle efficiency must be greater than zero.");
    if(!Number.isInteger(deliveries)||deliveries<1) throw Error("Deliveries per month must be a positive whole number.");
    if(!Number.isInteger(units)||units<1) throw Error("Units delivered per month must be a positive whole number.");
    const litresPerDelivery=distance/efficiency;
    const monthlyLitres=litresPerDelivery*deliveries;
    const baselineSpend=baselineFuel*monthlyLitres;
    const currentSpend=currentFuel*monthlyLitres;
    const baselineFuelPerUnit=baselineSpend/units;
    const currentFuelPerUnit=currentSpend/units;
    const baselineCost=unitCost+baselineFuelPerUnit;
    const currentCost=unitCost+currentFuelPerUnit;
    const values=[litresPerDelivery,monthlyLitres,baselineSpend,currentSpend,baselineFuelPerUnit,currentFuelPerUnit,baselineCost,currentCost];
    if(values.some(value=>!Number.isFinite(value)||Math.abs(value)>MAX_MONEY)) throw Error("The calculated delivery cost is outside the supported range.");
    const baselineMargin=(sellingPrice-baselineCost)/sellingPrice*100;
    const currentMargin=(sellingPrice-currentCost)/sellingPrice*100;
    const change=currentMargin-baselineMargin;
    return {headers:["Fuel-cost sensitivity metric","Result"],rows:[
      ["Scenario",product],
      ["Fuel-price observation date",observationDate],
      ["Fuel-price source",source],
      ["Fuel used per delivery",litresPerDelivery.toLocaleString("en",{maximumFractionDigits:3})+" litres"],
      ["Monthly fuel spend at baseline",money(baselineSpend)],
      ["Monthly fuel spend at current price",money(currentSpend)],
      ["Change in monthly fuel spend",money(currentSpend-baselineSpend)],
      ["Baseline fuel cost per unit",money(baselineFuelPerUnit)],
      ["Current fuel cost per unit",money(currentFuelPerUnit)],
      ["Baseline variable cost per unit",money(baselineCost)],
      ["Current variable cost per unit",money(currentCost)],
      ["Gross margin at baseline fuel price",percent(baselineMargin)],
      ["Gross margin at current fuel price",percent(currentMargin)],
      ["Gross-margin change",change.toLocaleString("en-PK",{maximumFractionDigits:2})+" percentage points"],
      ["Current margin check",currentMargin<0?"Selling below delivered cost — review price":"Selling price covers estimated delivered cost"],
      ["Assumption","Manual fuel-price inputs; round-trip distance; constant vehicle efficiency, delivery count and monthly units. No live price feed."]
    ]};
  }
}
];

if (typeof module !== "undefined") module.exports = projects;
