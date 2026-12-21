import Link from "next/link";
import InfoPage, { infoMetadata } from "@/components/InfoPage";
import { SHOP_NAME } from "@/lib/products";

export const metadata = infoMetadata(
  "/privacy",
  "Privacy policy",
  "What numerasheets.com collects (aggregate page counts, no cookies, no accounts) and where purchases are handled.",
);

export default function Privacy() {
  return (
    <InfoPage kicker="Privacy" title="Privacy policy">
      <p>Last updated: December 2026.</p>
      <h2>What this site collects</h2>
      <p>
        numerasheets.com has no accounts, no sign-up forms and no newsletter,
        and it sets no cookies of its own. Page visits are counted with
        Cloudflare Web Analytics, which does not use cookies and reports only
        aggregate numbers (pages viewed, country, browser type), not who you
        are.
      </p>
      <h2>Buying a template</h2>
      <p>
        Purchases happen on {SHOP_NAME}, not here. Payment, delivery and the
        details you give at checkout are handled by {SHOP_NAME} under its own
        privacy policy. Links from this site to the shop carry a tag saying
        they came from numerasheets.com, so we can tell which pages lead to the
        shop; the tag holds nothing about you.
      </p>
      <h2>Free files and calculators</h2>
      <p>
        The free spreadsheet downloads straight from this site, without an
        email address. The calculators run in your browser: the numbers you
        type are not sent anywhere.
      </p>
      <h2>Questions</h2>
      <p>
        See the <Link href="/contact">contact page</Link>.
      </p>
    </InfoPage>
  );
}
