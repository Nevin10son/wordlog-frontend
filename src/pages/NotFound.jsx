import { Link } from 'react-router';

export default function NotFound({ what = 'page' }) {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <p className="display text-[7rem] leading-none text-pop-red sm:text-[10rem]">404</p>
      <h1 className="display mt-6 text-3xl">This {what} isn&apos;t in the log</h1>
      <p className="mt-3 max-w-sm font-medium text-soft">
        It may have been removed, or the link points somewhere that was never written.
      </p>
      <Link to="/" className="btn-ink mt-8">
        Back to today
      </Link>
    </div>
  );
}
