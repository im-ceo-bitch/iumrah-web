// B2C presentation only. All amounts are illustrative USD cents, not supplier
// offers, production prices, a quote, or money collected by iumrah.
export const packageConfig = {
  defaults: { route:'both', arrival:'JED', guests:1, flight:'standard', hotel:'standard', makkahNights:3, madinahNights:2, ziyarat:true, fee:7 },
  routes:['both','makkah'],
  arrivals:['JED','MED'],
  guests:[1,2,3,4],
  nightsMakkah:[1,2,3,4,5,6,7,8,9,10],
  nightsMadinah:[1,2,3,4,5,6,7],
  flightRates:{ standard:60000, extended:80000 },
  hotelRates:{ economy:7500, standard:10000, comfort:15000 },
  transferRates:{ airport:3500, intercity:8000 },
  guideRate:10000,
  ziyaratRate:7500,
  guestsPerRoom:2,
  feeRates:[5,6,7,8,9],
};

// Self-contained factory shared by the worker SSR and browser. Money is always
// integer cents; the fee is rounded once on the entire component subtotal.
export function createPackageModel(config) {
  return {
    config,
    normalize(raw={}) {
      if (!raw || typeof raw !== 'object') raw={};
      const d=config.defaults;
      const route=config.routes.includes(raw.route)?raw.route:d.route;
      const arrival=route==='makkah'?'JED':config.arrivals.includes(raw.arrival)?raw.arrival:d.arrival;
      const guests=config.guests.includes(raw.guests)?raw.guests:d.guests;
      const flight=typeof raw.flight==='string'&&Object.hasOwn(config.flightRates,raw.flight)?raw.flight:d.flight;
      const hotel=typeof raw.hotel==='string'&&Object.hasOwn(config.hotelRates,raw.hotel)?raw.hotel:d.hotel;
      const makkahNights=config.nightsMakkah.includes(raw.makkahNights)?raw.makkahNights:d.makkahNights;
      const madinahNights=route==='both'?(config.nightsMadinah.includes(raw.madinahNights)?raw.madinahNights:d.madinahNights):0;
      const ziyarat=typeof raw.ziyarat==='boolean'?raw.ziyarat:d.ziyarat;
      const fee=config.feeRates.includes(raw.fee)?raw.fee:d.fee;
      return {route,arrival,guests,flight,hotel,makkahNights,madinahNights,ziyarat,fee};
    },
    calculate(raw) {
      const input=this.normalize(raw);
      const both=input.route==='both';
      const exit=both?(input.arrival==='JED'?'MED':'JED'):'JED';
      const cities=input.arrival==='MED'?['madinah','makkah']:both?['makkah','madinah']:['makkah'];
      const rooms=Math.ceil(input.guests/config.guestsPerRoom);
      const nights=input.makkahNights+input.madinahNights;
      const flightRate=config.flightRates[input.flight];
      const hotelRate=config.hotelRates[input.hotel];
      const transferCount=both?3:2;
      const visitCount=input.ziyarat?cities.length:0;
      const costs={
        flight:flightRate*input.guests,
        hotel:hotelRate*nights*rooms,
        transfers:2*config.transferRates.airport+(both?config.transferRates.intercity:0),
        guide:config.guideRate,
        ziyarat:visitCount*config.ziyaratRate,
      };
      const subtotal=Object.values(costs).reduce((sum,amount)=>sum+amount,0);
      const revenue=Math.round(subtotal*input.fee/100);
      const total=subtotal+revenue;
      const itinerary=[
        {kind:'flightOut',from:'TAS',to:input.arrival},
        {kind:'airportTransfer',from:input.arrival,to:cities[0]},
      ];
      for(let i=0;i<cities.length;i++){
        const city=cities[i];
        if(i>0)itinerary.push({kind:'intercity',from:cities[i-1],to:city});
        itinerary.push({kind:'stay',city,nights:city==='makkah'?input.makkahNights:input.madinahNights,rooms});
        if(city==='makkah')itinerary.push({kind:'guide',city});
        if(input.ziyarat)itinerary.push({kind:'ziyarat',city});
      }
      itinerary.push({kind:'airportTransfer',from:cities[cities.length-1],to:exit},{kind:'flightBack',from:exit,to:'TAS'});
      return {input,exit,cities,rooms,nights,flightRate,hotelRate,transferCount,visitCount,costs,subtotal,revenue,total,itinerary};
    },
    money(locale,cents) {
      const tag=locale==='ar'?'ar-u-nu-latn':locale;
      return '$'+new Intl.NumberFormat(tag,{minimumFractionDigits:cents%100===0?0:2,maximumFractionDigits:2}).format(cents/100);
    },
    number(locale,value) {
      return new Intl.NumberFormat(locale==='ar'?'ar-u-nu-latn':locale,{maximumFractionDigits:0}).format(value);
    },
    interpolate(pattern,values) {
      return pattern.replace(/\{([a-zA-Z]+)\}/g,(match,key)=>Object.hasOwn(values,key)?String(values[key]):match);
    },
    quantity(locale,t,unit,count) {
      const forms=t.units[unit],category=new Intl.PluralRules(locale).select(count);
      return this.interpolate(forms[category]??forms.other,{n:this.number(locale,count)});
    },
    scenario(quote,locale,t) {
      const cities=quote.cities.map(city=>t.places[city]+' — '+this.quantity(locale,t,'nights',quote.input[city+'Nights']));
      return [t.scenario,...cities].join(' · ');
    },
    // Use a method so the browser copy stays self-contained in a bundled Worker.
    inlineMoney(locale,amount) {
      const value=this.money(locale,amount);
      return locale==='ar'?'\u2066'+value+'\u2069':value;
    },
    breakdown(quote,locale,t) {
      const unit=this.quantity.bind(this,locale,t);
      const m=this.inlineMoney.bind(this,locale);
      const fill=this.interpolate.bind(this);
      return [
        {key:'flight',label:t.costLabels.flight,amount:quote.costs.flight,note:fill(t.costNotes.flight,{rate:m(quote.flightRate),guests:unit('guests',quote.input.guests)})},
        {key:'hotel',label:t.costLabels.hotel,amount:quote.costs.hotel,note:fill(t.costNotes.hotel,{rate:m(quote.hotelRate),nights:unit('nights',quote.nights),rooms:unit('rooms',quote.rooms)})},
        {key:'transfers',label:t.costLabels.transfers,amount:quote.costs.transfers,note:fill(quote.input.route==='both'?t.costNotes.transfersBoth:t.costNotes.transfersOne,{airport:m(config.transferRates.airport),intercity:m(config.transferRates.intercity)})},
        {key:'guide',label:t.costLabels.guide,amount:quote.costs.guide,note:t.costNotes.guide},
        {key:'ziyarat',label:t.costLabels.ziyarat,amount:quote.costs.ziyarat,note:quote.visitCount?fill(t.costNotes.ziyarat,{rate:m(config.ziyaratRate),visits:unit('visits',quote.visitCount)}):t.costNotes.omitted},
      ];
    },
    describe(segment,locale,t) {
      const unit=this.quantity.bind(this,locale,t);
      const fill=this.interpolate.bind(this);
      if(segment.kind==='stay')return {title:t.places[segment.city],detail:fill(t.itinerary.stay,{nights:unit('nights',segment.nights),rooms:unit('rooms',segment.rooms)})};
      if(segment.kind==='guide'||segment.kind==='ziyarat')return {title:t.itinerary[segment.kind],detail:t.places[segment.city]};
      if(segment.kind==='flightOut'||segment.kind==='flightBack'){
        return {title:t.itinerary[segment.kind],detail:fill(t.itinerary.flight,{from:t.places[segment.from],to:t.places[segment.to]})};
      }
      return {title:t.itinerary[segment.kind],detail:fill(t.itinerary.transfer,{from:t.places[segment.from],to:t.places[segment.to]})};
    },
  };
}
export const packageModel=createPackageModel(packageConfig);
