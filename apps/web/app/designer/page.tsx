import { TopBar } from "../components/TopBar";
import { PrintDesigner } from "../components/PrintDesigner";

export default function DesignerPage() {
  return (
    <main className="page studio-screen">
      <TopBar title="Конструктор" />
      <PrintDesigner />
    </main>
  );
}
