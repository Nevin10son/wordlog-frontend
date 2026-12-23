import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useUI } from '../../context/UIContext';
import { useCreateDay } from '../../hooks/queries';
import { formatLong, todayISO } from '../../lib/dates';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';

export default function AddDayModal() {
  const { addDayOpen, setAddDayOpen } = useUI();
  const navigate = useNavigate();
  const createDay = useCreateDay();
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');

  useEffect(() => {
    if (addDayOpen) {
      setDate(todayISO());
      setNote('');
    }
  }, [addDayOpen]);

  const close = () => setAddDayOpen(false);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { day } = await createDay.mutateAsync({ date, note: note.trim() });
      toast.success(`${formatLong(day.date)} is open`);
      close();
      navigate(`/days/${day._id}`);
    } catch (err) {
      if (err.status === 409 && err.data?.dayId) {
        toast.info('That day already has a page — opening it');
        close();
        navigate(`/days/${err.data.dayId}`);
      } else {
        toast.error(err.message);
      }
    }
  };

  return (
    <Modal open={addDayOpen} onClose={close} title="Open a page" description="One page per day" size="sm">
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="stamp mb-2 block text-soft" htmlFor="day-date">
            Which day
          </label>
          <input
            id="day-date"
            type="date"
            className="field font-mono"
            value={date}
            max={todayISO()}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          {date && <p className="mt-2 text-[13px] font-bold text-soft">{formatLong(date)}</p>}
        </div>
        <div>
          <label className="stamp mb-2 block text-soft" htmlFor="day-note">
            Note <span className="normal-case">(optional)</span>
          </label>
          <textarea
            id="day-note"
            className="field resize-none"
            rows={3}
            maxLength={1000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What were you reading, watching or doing?"
          />
        </div>
        <div className="flex justify-end gap-2.5">
          <button type="button" className="btn-plain" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="btn-ink" disabled={createDay.isPending || !date}>
            {createDay.isPending && <Spinner />}
            Open the page
          </button>
        </div>
      </form>
    </Modal>
  );
}
