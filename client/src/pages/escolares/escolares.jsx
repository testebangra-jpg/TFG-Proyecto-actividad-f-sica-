import { useState } from 'react';
import { StudentsPanel } from '@/components/school/students-panel/students-panel';
import { TeachersPanel } from '@/components/school/teachers-panel/teachers-panel';
import { Card } from '@/components/ui/card/card';
import { Tabs } from '@/components/ui/tabs/tabs';

const TABS = [
  { id: 'escolares', label: 'Escolares' },
  { id: 'docentes', label: 'Docentes' },
];

export default function StudentsPage() {
  const [active, setActive] = useState(TABS[0].id);
  return (
    <Card title="Escolares y docentes">
      <Tabs label="Escolares y docentes" tabs={TABS} active={active} onChange={setActive}>
        {active === 'escolares' ? <StudentsPanel /> : <TeachersPanel />}
      </Tabs>
    </Card>
  );
}
