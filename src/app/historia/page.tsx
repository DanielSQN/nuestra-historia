import type { Metadata } from "next";
import { HistoryGame } from "@/components/HistoryGame";

export const metadata: Metadata = { title: "Nuestra Historia · El camino" };

export default function HistoriaPage() {
  return <HistoryGame />;
}
