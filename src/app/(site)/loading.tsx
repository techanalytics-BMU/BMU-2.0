import PageLoading from '@/components/layout/PageLoading/PageLoading';

// Shown instantly when a link on the website is clicked, until the next page has arrived – so a
// click always visibly does something. The navbar and footer (src/app/(site)/layout.tsx) stay.
export default function Loading() {
  return <PageLoading />;
}
