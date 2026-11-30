import type { ReactNode } from 'react';
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react';

export interface TabItem {
  label: string;
  content: ReactNode;
}

export default function Tabs({ items }: { items: TabItem[] }) {
  return (
    <TabGroup>
      <TabList className="mb-5 flex flex-wrap gap-2 rounded-xl border border-amber-900/20 bg-amber-900/10 p-1.5 dark:border-amber-500/20 dark:bg-black/30">
        {items.map((item) => (
          <Tab
            key={item.label}
            className="cursor-pointer rounded-lg px-4 py-2 text-xs font-bold transition outline-none data-selected:bg-amber-700 data-selected:text-amber-50 data-selected:shadow-xs text-amber-950/75 hover:text-amber-950 dark:text-amber-200/75 dark:hover:text-amber-50"
          >
            {item.label}
          </Tab>
        ))}
      </TabList>
      <TabPanels>
        {items.map((item) => (
          <TabPanel key={item.label} className="outline-none">
            {item.content}
          </TabPanel>
        ))}
      </TabPanels>
    </TabGroup>
  );
}