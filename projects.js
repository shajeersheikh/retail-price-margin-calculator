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
];

if (typeof module !== "undefined") module.exports = projects;
