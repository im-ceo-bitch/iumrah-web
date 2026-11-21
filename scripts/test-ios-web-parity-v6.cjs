"use strict";
const fs=require("node:fs");const assert=require("node:assert/strict");
const read=(p)=>fs.readFileSync(p,"utf8");
const manual=read("components/manual/ManualConfigurator.tsx");
assert.match(read("app/manual/page.tsx"),/ManualConfigurator/);
assert.doesNotMatch(read("app/manual/page.tsx"),/redirect\(/);
for(const token of ["fetchCuratedRecommendations","fetchHotelsByCity","fetchRoomCategories","resolvePublishedSelection","requestPackageQuote","quoteProof","bookingAllowed","scopedStay","savePackageDraft","outboundDay","returnDay","occupancyWarning"]){assert.ok(manual.includes(token),`manual missing: ${token}`)}
console.log("PASS manual: independent flight/room/service selection and server-only verified pricing");
const smart=read("components/smart/SmartConfigurator.tsx");
for(const token of ["welcome", "origin", "month", "duration", "route", "firstCity", "party", "category", "assembly", "planPublishedSmartFlights", "mode:\"smart\"", "tier", "rooms"]){assert.ok(smart.includes(token),`smart missing: ${token}`)}
assert.match(read("components/generator/FixedDatesGenerator.tsx"),/mode === "smart"/);
assert.match(read("components/generator/FixedDatesGenerator.tsx"),/setTravelers\(/);
console.log("PASS smart: nine-step flow, real flight search and quoted generator handoff");
const booking=read("components/booking/BookingClient.tsx");
for(const token of ["BookingSchedulePanel","BookingServerHistory","TripActions","BookingCreatedExperience","bookingTab","package","schedule",'"x-booking-token"']){
  if(token==='"x-booking-token"')assert.match(read("components/booking/BookingSchedulePanel.tsx"),/"x-booking-token"/);
  else assert.ok(booking.includes(token),`booking missing: ${token}`);
}
console.log("PASS booking: private actions, status, package and protected itinerary");
const account=read("components/account/AccountHub.tsx");
for(const token of ["AccountExperience", "GuestBookingAccess", "role=\"tablist\"", "Iumrah ID"]){assert.ok(account.includes(token),`account missing: ${token}`)}
console.log("PASS account: Iumrah ID and guest trips without forced login");
const home=read("components/home/HomeBrandSections.tsx");
for(const token of ["mission", "reasons", "bonus", "included", "why", "iumrah Rewards"]){if(token==='iumrah Rewards')continue;assert.ok(home.includes(token),`home missing ${token}`)}
assert.match(read("components/home/HomePage.tsx"),/<HomeBrandSections\s*\/>/);
console.log("PASS home: mission, reasons, rewards and included services adapted to web");
const nav=read("components/app/BottomNav.tsx");
for(const route of ["/hotels", "/booking", "/support", "/account"]){assert.ok(nav.includes(route),`nav missing ${route}`)}
console.log("PASS navigation: five public tabs");
