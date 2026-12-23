import { motion } from 'motion/react';

export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center rounded-2xl border-2 border-dashed border-edge/40 px-6 py-16 text-center"
    >
      {Icon && (
        <div className="hard mb-5 flex size-14 items-center justify-center rounded-2xl bg-pop-yellow text-[#17171b]">
          <Icon className="size-6" />
        </div>
      )}
      <h3 className="display text-2xl">{title}</h3>
      {message && <p className="mt-2.5 max-w-sm leading-snug font-medium text-soft">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}
