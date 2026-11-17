import type {Metadata} from "next";
import {GuestBookingAccess} from "@/components/booking/GuestBookingAccess";
export const metadata:Metadata={title:"iumrah — Booking status",robots:{index:false,follow:false}};
export default function StatusPage(){return <main style={{padding:"16px"}}><GuestBookingAccess/></main>;}
