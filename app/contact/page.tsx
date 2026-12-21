import InfoPage, { INSTAGRAM_URL, infoMetadata } from "@/components/InfoPage";
import { SHOP_GO_PATH, SHOP_NAME } from "@/lib/products";

export const metadata = infoMetadata(
  "/contact",
  "Contact NumeraSheets",
  "How to reach NumeraSheets with a question about a template, before or after you buy.",
);

export default function Contact() {
  return (
    <InfoPage kicker="Contact" title="Contact">
      <p>
        The quickest way to reach us is a message through the shop on{" "}
        <a href={SHOP_GO_PATH}>{SHOP_NAME}</a>: it keeps your order next to
        the conversation, so a question about a file you bought can be answered
        with that file in view.
      </p>
      <p>
        You can also send a direct message on{" "}
        <a href={INSTAGRAM_URL} rel="me noopener">
          Instagram (@numerasheets)
        </a>
        .
      </p>
      <h2>Before you write</h2>
      <p>
        Each template comes with a START-HERE guide that answers the questions
        people ask most: how to open it in Google Sheets, where to type, and
        what each total means.
      </p>
    </InfoPage>
  );
}
