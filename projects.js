"use strict";

const quantity = (key, label, value, extra = {}) => ({key, label, value, type: "number", min: 0, step: "any", ...extra});
const area = (key, label, value, hint) => ({key, label, value, hint, type: "textarea"});
const choice = (key, label, value, options) => ({key, label, value, options, type: "select"});
const money = value => value.toLocaleString("en-PK", {style:"currency", currency:"PKR", maximumFractionDigits:2});
const number = value => new Intl.NumberFormat("en", {maximumFractionDigits:2}).format(value);
const date = value => value.toISOString().slice(0,10);

function lines(text, columns) {
  const records = text.trim().split(/\r?\n/).filter(line => line.trim());
  if (!records.length) throw Error("Enter at least one row.");
  return records.map((line, index) => {
    const fields = line.split(",").map(value => value.trim());
    if (fields.length !== columns || fields.some(value => value === "")) throw Error("Check the values in row " + (index + 1) + ".");
    return fields;
  });
}

function amount(text) {
  const value = Number(text);
  if (!Number.isFinite(value) || value < 0) throw Error("Use valid, nonnegative amounts.");
  return value;
}

function parseDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw Error("Use a date in YYYY-MM-DD format.");
  const value = new Date(text + "T00:00:00Z");
  if (!Number.isFinite(+value) || date(value) !== text) throw Error("Enter a valid calendar date.");
  return value;
}

const projects = [
  {
    id:"pricing", group:"SAP SD", title:"Pricing Priority Simulator",
    description:"Resolve a sales price from active condition records. This demo uses a configurable lookup order and selects the latest valid-from date when a table has overlapping records.",
    fields:[
      {key:"priority",label:"Table priority",value:"191,150,350,516"},
      {key:"asOf",label:"Pricing date",value:"2026-11-29",type:"date"},
      area("records","Condition records","150,2026-01-01,2026-12-31,1240\n191,2026-12-01,2027-02-28,1180\n350,2026-01-01,2027-03-31,1290","One per line. Table, valid from, valid to, price.")
    ],
    run({priority, asOf, records}){
      const tables = priority.split(",").map(value => value.trim());
      if (tables.some(value => !/^\d+$/.test(value)) || new Set(tables).size !== tables.length) throw Error("Enter unique comma-separated numeric table IDs.");
      const day = parseDate(asOf);
      const parsed = lines(records,4).map(([table,start,end,rate]) => {
        const from = parseDate(start), until = parseDate(end);
        if (from > until) throw Error("Valid-to must be on or after valid-from.");
        return {table,from,until,rate:amount(rate)};
      });
      let winner;
      const rows = tables.map(table => {
        const matches = parsed.filter(record => record.table === table && record.from <= day && day <= record.until)
          .sort((left,right) => right.from - left.from);
        if (!matches.length) return [table,"No active record","—"];
        if (winner) return [table,"Lower priority",money(matches[0].rate)];
        winner = matches[0];
        return [table,"Selected",money(winner.rate)];
      });
      return {headers:["Table","Lookup result","Rate"],rows};
    }}
];
if (typeof module !== "undefined") module.exports = projects;
