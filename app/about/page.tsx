import Link from "next/link";
import InfoPage, { INSTAGRAM_URL, infoMetadata } from "@/components/InfoPage";
import { SHOP_GO_PATH, SHOP_NAME, products } from "@/lib/products";

export const metadata = infoMetadata(
  "/about",
  "About NumeraSheets",
  "NumeraSheets makes spreadsheet templates for Excel and Google Sheets, and one Notion template: each built around a single job, with the maths already done.",
);

export default function About() {
  return (
    <InfoPage kicker="About" title="About NumeraSheets">
      <p>
        NumeraSheets is a small, one-person shop that makes templates for
        Excel, Google Sheets and Notion — {products.length} of them today. Each
        one is built around a single job: paying off debt, running a cleaning
        business, planning a wedding, keeping the books for an online shop.
      </p>
      <p>
        Every template opens with an example already filled in, so you can see
        what it does before you type anything. The formulas are written out in
        the cells, with no macros and nothing to install, and each one comes
        with a short START-HERE guide.
      </p>
      <p>
        The templates are sold and delivered through{" "}
        <a href={SHOP_GO_PATH}>{SHOP_NAME}</a>. This site shows what each one
        does, with free calculators and a free spreadsheet you can use without
        buying anything.
      </p>
      <h2>Elsewhere</h2>
      <p>
        <a href={INSTAGRAM_URL} rel="me noopener">
          Instagram: @numerasheets
        </a>
        <br />
        <Link href="/contact">Contact</Link> · <Link href="/privacy">Privacy</Link>
      </p>
    </InfoPage>
  );
}
