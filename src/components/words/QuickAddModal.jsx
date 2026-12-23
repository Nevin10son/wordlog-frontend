import { useUI } from '../../context/UIContext';
import { stampLong, todayISO } from '../../lib/dates';
import Modal from '../ui/Modal';
import WordForm from './WordForm';

// "Add a word" from anywhere — it lands on today's page, which is created
// automatically if today has no page yet.
export default function QuickAddModal() {
  const { quickAddOpen, setQuickAddOpen } = useUI();
  const close = () => setQuickAddOpen(false);
  const today = todayISO();

  return (
    <Modal open={quickAddOpen} onClose={close} title="A word you met" description={stampLong(today)} size="lg">
      <WordForm date={today} onNavigate={close} />
    </Modal>
  );
}
