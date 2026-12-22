"use client";

import { Card, Tabs, type TabItem } from "@/shared/ui";
import { RegisterStudentForm } from "./RegisterStudentForm";

export type RegistrationRoleTab = "estudiante";

const REGISTER_TABS: TabItem[] = [
  { id: "estudiante", label: "Soy estudiante" },
];

interface RegisterTabsProps {
  initialTab?: RegistrationRoleTab;
  embedded?: boolean;
  onSwitchToLogin?: () => void;
}

/**
 * Contenedor de registro exclusivo para estudiantes.
 */
export function RegisterTabs({
  initialTab = "estudiante",
  embedded = false,
  onSwitchToLogin,
}: RegisterTabsProps) {
  const body = (
    <div className="space-y-4">
      <Tabs
        items={REGISTER_TABS}
        activeId={initialTab}
        onChange={() => undefined}
      />

      <RegisterStudentForm onSwitchToLogin={onSwitchToLogin} />
    </div>
  );

  if (embedded) {
    return body;
  }

  return <Card padding="lg">{body}</Card>;
}
