import type { Metadata, Viewport } from "next";
import { AccountHub } from "@/components/account/AccountHub";
export const metadata: Metadata = { title:"Iumrah — Аккаунт и Мои поездки", description:"Iumrah ID, поездки и безопасный доступ к бронированиям без обязательной регистрации." };
export const viewport: Viewport = {themeColor:"#09090a",viewportFit:"cover",width:"device-width",initialScale:1};
export default function AccountPage(){return <AccountHub/>;}
