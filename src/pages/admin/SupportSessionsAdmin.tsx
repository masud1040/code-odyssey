import { CrudList } from "./CrudList";

export default function SupportSessionsAdmin() {
  return (
    <CrudList
      table="support_sessions"
      title="Support Session Schedule"
      subtitle="সাপ্তাহিক সাপোর্ট সেশনের সময়সূচি — student dashboard এ দেখানো হবে"
      displayFields={{ primary: "day", secondary: "slots" }}
      fields={[
        { key: "day", label: "Day (Sat / Sun / Mon ...)", placeholder: "Mon" },
        { key: "slots", label: "Time slots", placeholder: "11:00 AM | 04:00 PM | 09:00 PM - 2h" },
      ]}
    />
  );
}
