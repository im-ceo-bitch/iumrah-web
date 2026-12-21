// Private, local scenario. USD cents for all monetary inputs and outputs.
export const privateConfig={
 defaults:{bookings:100,growth:10,agencies:5,newAgencies:3,churn:2,componentCost:150000,fee:7,subscription:50000,paymentBps:200,orderCost:500,agencyCost:5000,fixedCost:1500000,acquisition:2000,launch:2000000,startingCash:5000000},
 ranges:{bookings:[0,10000,1],growth:[-50,50,1],agencies:[0,500,1],newAgencies:[0,100,1],churn:[0,100,1],componentCost:[50000,400000,100],fee:[5,9,1],subscription:[10000,200000,100],paymentBps:[0,500,25],orderCost:[0,10000,100],agencyCost:[0,50000,100],fixedCost:[0,10000000,100],acquisition:[0,50000,100],launch:[0,100000000,100],startingCash:[0,100000000,100]},
};
export function createPrivateModel(config){
  return {
    config,
    calculate(raw={}){
      const i={};
      for(const [key,[min,max,step]] of Object.entries(config.ranges)){
        const n=Number.isSafeInteger(raw?.[key])?raw[key]:config.defaults[key];
        i[key]=Math.max(min,Math.min(max,min+Math.round((n-min)/step)*step));
      }
      const fee=Math.round(i.componentCost*i.fee/100),price=i.componentCost+fee,processing=Math.round(price*i.paymentBps/10000);
      let agencies=i.agencies,bookings=i.bookings,balance=i.startingCash-i.launch,low=balance;
      const months=[],totals={bookings:0,gmv:0,revenue:0,costs:0,result:0};
      for(let month=1;month<=12;month++){
        if(month>1){
          bookings=Math.max(0,Math.round(bookings*(100+i.growth)/100));
          agencies=Math.max(0,agencies-Math.round(agencies*i.churn/100)+i.newAgencies);
        }
        const gmv=price*bookings,revenue=fee*bookings+i.subscription*agencies;
        const costs=(processing+i.orderCost+i.acquisition)*bookings+i.agencyCost*agencies+i.fixedCost,result=revenue-costs;
        balance+=result;low=Math.min(low,balance);
        months.push({month,bookings,agencies,gmv,revenue,costs,result,balance});
        for(const key of Object.keys(totals))totals[key]+=months.at(-1)[key];
      }
      return {i,months,totals,endingCash:balance,additionalCash:Math.max(0,-low)};
    },
    format(locale,n,money){
      return (n<0?'−':'')+(money?'$':'')+new Intl.NumberFormat(locale==='ar'?'ar-u-nu-latn':locale,{minimumFractionDigits:money&&n%100!==0?2:0,maximumFractionDigits:2}).format(Math.abs(n)/(money?100:1));
    }
  };
}
export const privateModel=createPrivateModel(privateConfig);
