import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import DonatePageContent from "@/components/DonatePageContent";
import { connectToDatabase } from "@/lib/mongodb";
import GlobalSettings from "@/lib/models/GlobalSettings";
import {
  defaultDonatePageContent,
  isDonatePageContent,
} from "@/lib/donatePageContent";

export default async function DonatePage() {
  let donateContent = defaultDonatePageContent;

  try {
    await connectToDatabase();
    const setting = await GlobalSettings.findOne({ key: "donate-page-content" }).lean();
    if (setting?.value && isDonatePageContent(setting.value)) {
      donateContent = setting.value;
    } else if (setting?.value) {
      console.error("Donate page content setting is invalid.");
    }
  } catch (error) {
    console.error("Error loading Donate page content:", error);
  }

  return (
    <div className="site-frame">
      <SiteHeader />
      <main>
        <DonatePageContent content={donateContent} />
      </main>
      <SiteFooter />
    </div>
  );
}
