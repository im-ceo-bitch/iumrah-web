// Illustrative replacement labor only. Inputs are integer hours and USD/hour.
export const replacementConfig={defaults:{hours:10000,rate:75},ranges:{hours:[2000,15000,500],rate:[25,150,5]},rates:[55,75,100]};
export function createReplacementModel(config){
  return {
    config,
    calculate(raw={}){
      const input={};
      for(const [key,[min,max,step]] of Object.entries(config.ranges)){
        const n=Number.isSafeInteger(raw?.[key])?raw[key]:config.defaults[key];
        input[key]=Math.max(min,Math.min(max,min+Math.round((n-min)/step)*step));
      }
      return {input,total:input.hours*input.rate,scenarios:config.rates.map(rate=>({rate,total:rate*input.hours}))};
    },
    format(locale,value,money=false){
      return (money?'$':'')+new Intl.NumberFormat(locale==='ar'?'ar-u-nu-latn':locale).format(value);
    }
  };
}
export const replacementModel=createReplacementModel(replacementConfig);
