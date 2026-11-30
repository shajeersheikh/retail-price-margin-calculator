"use strict";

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
    if(!Number.isFinite(margin)||margin<0||margin>95) throw Error("Target margin must be from 0% to 95%.");
    if(!Number.isFinite(discount)||discount<0||discount>90) throw Error("Discount must be from 0% to 90%.");
    if(!Number.isInteger(units)||units<1) throw Error("Units must be a whole number greater than zero.");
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
}];

if (typeof module !== "undefined") module.exports = projects;
