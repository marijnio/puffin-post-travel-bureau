import { getFullBureauState } from "@/db/queries";
import { BureauWorkspace } from "@/components/BureauWorkspace";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialState = getFullBureauState();
  return <BureauWorkspace initialState={initialState} />;
}
