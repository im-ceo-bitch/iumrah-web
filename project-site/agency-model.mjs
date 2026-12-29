// Investor presentation only. All money is integer USD cents. No actual customer,
// staffing, revenue or payroll data is collected or implied by these assumptions.
export const agencyConfig={
  defaults:{clientStaff:6,operationsStaff:44,releasedStaff:0,staffCost:50000,subscription:50000,extraCost:0,accounts:10},
  ranges:{clientStaff:[1,20,1],operationsStaff:[1,60,1],releasedStaff:[0,59,1],staffCost:[10000,200000,5000],subscription:[10000,200000,10000],extraCost:[0,200000,10000]},
  accountChoices:[1,5,10,25,50,100,250,500],
};

// Self-contained so the same calculation is used in SSR, browser and later
// presentation models. One operations position is retained in every scenario.
export function createAgencyModel(config){
  return {
    config,
    rangeValue(raw,key,maxOverride){
      const [min,max,step]=config.ranges[key];
      const upper=maxOverride===undefined?max:maxOverride;
      const value=Number.isSafeInteger(raw[key])?raw[key]:config.defaults[key];
      return Math.max(min,Math.min(upper,min+Math.round((value-min)/step)*step));
    },
    normalize(raw={}){
      if(!raw||typeof raw!=='object')raw={};
      const d=config.defaults;
      const get=this.rangeValue.bind(this,raw);
      const operationsStaff=get('operationsStaff');
      return {
        clientStaff:get('clientStaff'),operationsStaff,releasedStaff:get('releasedStaff',operationsStaff-1),
        staffCost:get('staffCost'),subscription:get('subscription'),extraCost:get('extraCost'),
        accounts:config.accountChoices.includes(raw.accounts)?raw.accounts:d.accounts,
      };
    },
    calculate(raw){
      const input=this.normalize(raw);
      const retainedStaff=input.operationsStaff-input.releasedStaff;
      const staffBefore=input.clientStaff+input.operationsStaff;
      const staffAfter=input.clientStaff+retainedStaff;
      const payrollBefore=input.operationsStaff*input.staffCost;
      const payrollAfter=retainedStaff*input.staffCost;
      const grossSavings=input.releasedStaff*input.staffCost;
      const additionalCost=input.subscription+input.extraCost;
      const costAfter=payrollAfter+additionalCost;
      const netSavings=payrollBefore-costAfter;
      const breakEvenStaff=Math.ceil(additionalCost/input.staffCost);
      const monthlyRevenue=input.accounts*input.subscription;
      return {input,retainedStaff,staffBefore,staffAfter,payrollBefore,payrollAfter,grossSavings,additionalCost,costAfter,netSavings,annualSavings:netSavings*12,netPercent:Math.round(netSavings/payrollBefore*100),breakEvenStaff,breakEvenPossible:breakEvenStaff<input.operationsStaff,monthlyRevenue,annualRevenue:monthlyRevenue*12};
    },
    money(locale,cents){
      const tag=locale==='ar'?'ar-u-nu-latn':locale;
      return (cents<0?'−':'')+'$'+new Intl.NumberFormat(tag,{minimumFractionDigits:0,maximumFractionDigits:2}).format(Math.abs(cents)/100);
    },
    number(locale,value){return new Intl.NumberFormat(locale==='ar'?'ar-u-nu-latn':locale,{maximumFractionDigits:0}).format(value);},
    percent(locale,value){return (value<0?'−':'')+this.number(locale,Math.abs(value))+'%';},
    fill(pattern,values){return pattern.replace(/\{([a-zA-Z]+)\}/g,(match,key)=>Object.hasOwn(values,key)?String(values[key]):match);},
    display(q,locale,t){
      const m=this.money.bind(this,locale),n=this.number.bind(this,locale),p=this.percent.bind(this,locale),f=this.fill.bind(this);
      const i=q.input;
      return {
        clientStaff:n(i.clientStaff),operationsStaff:n(i.operationsStaff),releasedStaff:n(i.releasedStaff),staffCost:m(i.staffCost),subscription:m(i.subscription),extraCost:m(i.extraCost),accounts:n(i.accounts),
        retainedStaff:n(q.retainedStaff),staffBefore:n(q.staffBefore),staffAfter:n(q.staffAfter),
        payrollBefore:m(q.payrollBefore),payrollAfter:m(q.payrollAfter),grossSavings:m(q.grossSavings),
        costAfter:m(q.costAfter),netSavings:m(Math.abs(q.netSavings)),annualSavings:m(Math.abs(q.annualSavings)),netPercent:p(Math.abs(q.netPercent)),
        netLabel:q.netSavings<0?t.result.increase:t.result.savings,
        annualLabel:q.netSavings<0?t.result.annualIncrease:t.result.annualSavings,
        percentLabel:q.netSavings<0?t.result.percentIncrease:t.result.percentSavings,
        breakEven:q.breakEvenPossible?f(t.result.breakEven,{count:n(q.breakEvenStaff)}):f(t.result.noBreakEven,{count:n(q.breakEvenStaff)}),
        monthlyRevenue:m(q.monthlyRevenue),annualRevenue:m(q.annualRevenue),
        accountEquation:f(t.scale.equation,{accounts:n(i.accounts),subscription:locale==='ar'?'\u2066'+m(i.subscription)+'\u2069':m(i.subscription)}),
        announcement:f(t.result.announcement,{outcome:q.netSavings<0?t.result.increase:t.result.savings,value:m(Math.abs(q.netSavings)),staff:n(q.staffAfter)}),
      };
    },
  };
}
export const agencyModel=createAgencyModel(agencyConfig);
