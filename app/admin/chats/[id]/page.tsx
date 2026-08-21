import { AdminChatPage } from "@/components/AdminChatPage";
export const metadata = { title: "Chat · iumrah Control", robots: { index: false, follow: false } };
export default async function AdminChatRoute({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <AdminChatPage id={id} />; }
