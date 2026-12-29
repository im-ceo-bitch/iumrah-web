import {packageConfig,packageModel} from './package-model.mjs';
import {agencyConfig} from './agency-model.mjs';

// One public, illustrative steady-state model. All monetary fields are in USD
// cents; rate fields are integer percent (booking fee) or bps (payment fee).
// Orders use completed, paid direct bookings. Acquisition is an incremental
// spend per completed order. Default zero means this expense is not yet included.
export const financeConfig={
  defaults:{bookings:500,componentCost:packageModel.calculate().subtotal,fee:packageConfig.defaults.fee,agencies:agencyConfig.defaults.accounts,subscription:agencyConfig.defaults.subscription,paymentBps:200,orderCost:500,acquisitionCost:0,agencyCost:5000,fixedCost:1500000},
  ranges:{bookings:[0,10000,1],componentCost:[50000,870000,500],fee:[packageConfig.feeRates[0],packageConfig.feeRates.at(-1),1],agencies:[0,500,1],subscription:agencyConfig.ranges.subscription,paymentBps:[0,500,25],orderCost:[0,10000,100],acquisitionCost:[0,100000,1],agencyCost:[0,50000,1000],fixedCost:[0,10000000,50000]},
  presets:{pilot:{bookings:100,agencies:5},base:{bookings:500,agencies:10},expansion:{bookings:2000,agencies:50}},
};

// Same deterministic implementation on server and client; no external access.
export function createFinanceModel(config){
  return {
    config,
    normalize(raw={}){
      if(!raw||typeof raw!=='object')raw={};
      const result={};
      for(const [key,[min,max,step]] of Object.entries(config.ranges)){
        const v=Number.isSafeInteger(raw[key])?raw[key]:config.defaults[key];
        result[key]=Math.max(min,Math.min(max,min+Math.round((v-min)/step)*step));
      }
      return result;
    },
    // Whole counts and percentages stay in their original units. Dollar
    // values and percentage points shown to visitors use two decimal places.
    factor(key){
      return ['bookings','agencies','fee'].includes(key)?1:100;
    },
    parse(key,raw){
      if(!Object.hasOwn(config.ranges,key))return null;
      const text=String(raw).trim().replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)%16)).replace(/[,٫]/,'.');
      const factor=this.factor(key);
      if(!(factor===1?/^\d+$/:/^\d+(?:\.\d{0,2})?$/).test(text))return null;
      const value=Math.round(Number(text)*factor),[min,max,step]=config.ranges[key];
      return Number.isSafeInteger(value)&&value>=min&&value<=max&&(value-min)%step===0?value:null;
    },
    // Accept only the fields owned by each demo. Reject out-of-range
    // transfers rather than silently changing the visitor's chosen prices.
    applyExample(raw,detail){
      if(!detail||typeof detail!=='object')return null;
      const keys=detail.source==='package'?['componentCost','fee']:detail.source==='agency'?['subscription','agencies']:null;
      if(!keys)return null;
      const merged=this.normalize(raw);
      for(const key of keys){
        const value=detail[key],[min,max,step]=config.ranges[key];
        if(!Number.isSafeInteger(value)||value<min||value>max||(value-min)%step)return null;
        merged[key]=value;
      }
      return merged;
    },
    calculate(raw){
      const input=this.normalize(raw),i=input;
      const feePerBooking=Math.round(i.componentCost*i.fee/100);
      const bookingPrice=i.componentCost+feePerBooking;
      // Assumed full B2C booking value processed by the platform; round once
      // per booking, rather than treating supplier proceeds as platform revenue.
      const paymentPerBooking=Math.round(bookingPrice*i.paymentBps/10000);
      const contributionPerBooking=feePerBooking-paymentPerBooking-i.orderCost-i.acquisitionCost;
      const contributionPerAgency=i.subscription-i.agencyCost;
      const supplierVolume=i.bookings*i.componentCost;
      const grossVolume=i.bookings*bookingPrice;
      const b2cRevenue=i.bookings*feePerBooking;
      const b2bRevenue=i.agencies*i.subscription;
      const revenue=b2cRevenue+b2bRevenue;
      const paymentCost=i.bookings*paymentPerBooking;
      const orderCosts=i.bookings*i.orderCost;
      const acquisitionCosts=i.bookings*i.acquisitionCost;
      const agencyCosts=i.agencies*i.agencyCost;
      const totalCosts=paymentCost+orderCosts+acquisitionCosts+agencyCosts+i.fixedCost;
      const operatingResult=revenue-totalCosts;
      // Largest cent-denominated spend per completed booking which keeps
      // this month's operating result non-negative at the selected volume.
      const beforeAcquisition=operatingResult+acquisitionCosts;
      const acquisitionLimit=i.bookings>0&&beforeAcquisition>=0?Math.floor(beforeAcquisition/i.bookings):null;
      const revenueMixMax=Math.max(revenue,1);
      const fixedGap=i.fixedCost-i.agencies*contributionPerAgency;
      const breakEven=contributionPerBooking>0?Math.max(0,Math.ceil(fixedGap/contributionPerBooking)):null;
      const zeroBookingCovered=fixedGap<=0;
      return {input,feePerBooking,bookingPrice,paymentPerBooking,contributionPerBooking,contributionPerAgency,supplierVolume,grossVolume,b2cRevenue,b2bRevenue,revenue,paymentCost,orderCosts,acquisitionCosts,acquisitionLimit,agencyCosts,totalCosts,operatingResult,annualRevenue:revenue*12,annualResult:operatingResult*12,revenueMixMax,breakEven,zeroBookingCovered};
    },
    scenario(raw,key){
      const p=Object.hasOwn(config.presets,key)?config.presets[key]:config.presets.base;
      return this.calculate({...this.normalize(raw),...p});
    },
    money(locale,cents){
      return (cents<0?'−':'')+'$'+new Intl.NumberFormat(locale==='ar'?'ar-u-nu-latn':locale,{minimumFractionDigits:cents%100===0?0:2,maximumFractionDigits:2}).format(Math.abs(cents)/100);
    },
    number(locale,value){
      return new Intl.NumberFormat(locale==='ar'?'ar-u-nu-latn':locale,{maximumFractionDigits:2}).format(value);
    },
    fill(pattern,values){
      return pattern.replace(/\{([a-zA-Z]+)\}/g,(all,key)=>Object.hasOwn(values,key)?String(values[key]):all);
    },
    display(q,locale,t){
      const m=this.money.bind(this,locale),n=this.number.bind(this,locale),i=q.input;
      const v={bookings:n(i.bookings),componentCost:m(i.componentCost),fee:n(i.fee)+'%',agencies:n(i.agencies),subscription:m(i.subscription),paymentBps:n(i.paymentBps/100)+'%',orderCost:m(i.orderCost),acquisitionCost:m(i.acquisitionCost),agencyCost:m(i.agencyCost),fixedCost:m(i.fixedCost)};
      for(const key of ['feePerBooking','bookingPrice','paymentPerBooking','contributionPerBooking','contributionPerAgency','supplierVolume','grossVolume','b2cRevenue','b2bRevenue','revenue','paymentCost','orderCosts','acquisitionCosts','agencyCosts','totalCosts','operatingResult','annualRevenue','annualResult'])v[key]=m(q[key]);
      v.breakEven=q.breakEven===null?(q.zeroBookingCovered?t.model.noPositiveCovered:t.model.noPositive):q.breakEven===0?t.model.covered:this.fill(q.breakEven>config.ranges.bookings[1]?t.model.beyond:t.model.breakEven,{count:n(q.breakEven)});
      v.acquisitionLimit=q.acquisitionLimit===null?(i.bookings?t.model.lossWithoutAcquisition:t.model.noOrders):this.fill(t.model.acquisitionLimit,{limit:'\u2066'+m(q.acquisitionLimit)+'\u2069'});
      v.announcement=this.fill(t.model.announcement,{revenue:v.revenue,result:v.operatingResult});
      return v;
    },
    currentPreset(raw){
      const i=this.normalize(raw);
      return Object.keys(config.presets).find(key=>config.presets[key].bookings===i.bookings&&config.presets[key].agencies===i.agencies)||null;
    }
  };
}
export const financeModel=createFinanceModel(financeConfig);
