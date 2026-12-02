import DashboardLoading from '@/components/dashboard/DashboardLoading/DashboardLoading';

// Shown instantly when a dashboard page is opened from inside the dashboard (Leads, Blogs, the
// editor, the Recycle bin…), until its data arrives. The sidebar and top bar stay.
// Coming in from the website, the first load still waits for the login check in
// src/app/(dashboard)/layout.tsx – a loading screen can't show before a layout has finished.
export default function Loading() {
  return <DashboardLoading />;
}
