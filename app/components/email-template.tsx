// Inquiry email, rendered to HTML in app/api/send/route.ts.
// Email clients need tables and inline styles, so no Tailwind here.

import type { CSSProperties, ReactNode } from "react";
import { render } from "@react-email/render";
import { BTW_PERCENTAGE, formatEuro, includeBtw, totalBtw } from "@/lib/price";

// price is per day
type EmailItem = { name: string; quantity: number; price: number | null };

type EmailTemplateProps = {
  company: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  startDate: string;
  endDate: string;
  days: number;
  // Price is excl. BTW, charged once
  delivery: { label: string; price: number };
  items: EmailItem[];
};

const fontFamily =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif";
const section: CSSProperties = { padding: "8px 24px" };
const h2: CSSProperties = {
  margin: 0,
  paddingTop: "0.4em",
  fontSize: "1.8em",
  lineHeight: "1.44em",
  fontWeight: 600,
};
const p: CSSProperties = { margin: 0, padding: "0.5em 0" };
const table: CSSProperties = { width: "100%", borderCollapse: "collapse" };
const cell: CSSProperties = {
  padding: "0.5em 0",
  borderBottom: "1px solid #e5e7eb",
};
const labelCell: CSSProperties = { ...cell, width: "40%", color: "#6b7280" };
const numberCell: CSSProperties = { ...cell, textAlign: "right" };

function Section({ children }: { children: ReactNode }) {
  return (
    <table width="100%" cellPadding={0} cellSpacing={0} role="presentation">
      <tbody>
        <tr>
          <td style={section}>{children}</td>
        </tr>
      </tbody>
    </table>
  );
}

function DetailsTable({ rows }: { rows: [string, string][] }) {
  return (
    <table cellPadding={0} cellSpacing={0} role="presentation" style={table}>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <td style={labelCell}>{label}</td>
            <td style={cell}>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function EmailTemplate(props: EmailTemplateProps) {
  // Products without a price count as 0, like the total on /mijn-aanvraag
  const total =
    props.items.reduce(
      (sum, item) => sum + (item.price ?? 0) * item.quantity * props.days,
      0,
    ) + props.delivery.price;

  return (
    <html lang="nl">
      <head>
        <meta content="text/html; charset=UTF-8" httpEquiv="Content-Type" />
        <meta content="width=device-width" name="viewport" />
      </head>
      <body style={{ margin: 0, fontFamily, lineHeight: "155%" }}>
        <table
          align="center"
          width="100%"
          cellPadding={0}
          cellSpacing={0}
          role="presentation"
          style={{ maxWidth: 600 }}
        >
          <tbody>
            <tr>
              <td>
                <Section>
                  <h1
                    style={{
                      margin: 0,
                      paddingTop: 16,
                      fontSize: "2.25em",
                      lineHeight: "1.44em",
                    }}
                  >
                    Wij hebben uw aanvraag ontvangen
                  </h1>
                  <p style={p}>Hallo {props.name},</p>
                  <p style={p}>
                    Bedankt voor uw huuraanvraag bij Barning Rental. Hieronder
                    vindt u een overzicht van de aangevraagde artikelen, de
                    gewenste huurperiode en uw gegevens. Dit is nog geen
                    bevestiging van de huur: wij controleren de beschikbaarheid
                    en nemen zo snel mogelijk contact met u op.
                  </p>
                  <p style={p}>
                    Klopt er iets niet? Beantwoord dan deze e-mail.
                  </p>
                </Section>

                <Section>
                  <h2 style={h2}>Huurperiode</h2>
                  <DetailsTable
                    rows={[
                      ["Begindatum", props.startDate],
                      ["Einddatum", props.endDate],
                      [
                        "Aantal dagen",
                        props.days == 1 ? "1 dag" : `${props.days} dagen`,
                      ],
                      ["Levering", props.delivery.label],
                    ]}
                  />
                </Section>

                <Section>
                  <h2 style={h2}>Aangevraagde artikelen</h2>
                  <table
                    cellPadding={0}
                    cellSpacing={0}
                    role="presentation"
                    style={table}
                  >
                    <thead>
                      <tr>
                        <th align="left" style={cell}>
                          Product
                        </th>
                        <th align="right" style={cell}>
                          Aantal
                        </th>
                        <th align="right" style={cell}>
                          Prijs per dag
                        </th>
                        <th align="right" style={cell}>
                          Subtotaal
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {props.items.map((item, i) => (
                        <tr key={i}>
                          <td style={cell}>{item.name}</td>
                          <td style={numberCell}>{item.quantity}</td>
                          <td style={numberCell}>
                            {item.price == null ? "-" : formatEuro(item.price)}
                          </td>
                          <td style={numberCell}>
                            {item.price == null
                              ? "-"
                              : formatEuro(
                                  item.price * item.quantity * props.days,
                                )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={3} style={cell}>
                          Verzendkosten ({props.delivery.label})
                        </td>
                        <td style={numberCell}>
                          {formatEuro(props.delivery.price)}
                        </td>
                      </tr>
                      <tr>
                        <td colSpan={3} style={cell}>
                          Subtotaal excl. BTW
                        </td>
                        <td style={numberCell}>{formatEuro(total)}</td>
                      </tr>
                      <tr>
                        <td colSpan={3} style={cell}>
                          BTW ({BTW_PERCENTAGE * 100}%)
                        </td>
                        <td style={numberCell}>{formatEuro(totalBtw(total))}</td>
                      </tr>
                      <tr>
                        <td colSpan={3} style={{ ...cell, fontWeight: "bold" }}>
                          Totaal incl. BTW
                        </td>
                        <td style={{ ...numberCell, fontWeight: "bold" }}>
                          {formatEuro(includeBtw(total))}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </Section>

                <Section>
                  <h2 style={h2}>Klant informatie</h2>
                  <DetailsTable
                    rows={[
                      ["Naam", props.name],
                      ["Bedrijfsnaam", props.company || "-"],
                      ["E-mail", props.email],
                      ["Tel", props.phone],
                      ["Adres", props.address],
                    ]}
                  />
                </Section>

                <Section>
                  <p style={p}>
                    Met vriendelijke groet,
                    <br />
                    Barning Rental
                  </p>
                </Section>

                <table
                  width="100%"
                  cellPadding={0}
                  cellSpacing={0}
                  role="presentation"
                >
                  <tbody>
                    <tr>
                      <td style={{ padding: "16px 24px 32px" }}>
                        <hr
                          style={{
                            border: "none",
                            borderTop: "2px solid #eaeaea",
                          }}
                        />
                        <p
                          style={{
                            ...p,
                            fontSize: "0.8em",
                            color: "#6b7280",
                            textAlign: "center",
                          }}
                        >
                          © {new Date().getFullYear()} Barning Rental
                        </p>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
}

export function renderEmail(props: EmailTemplateProps) {
  return render(<EmailTemplate {...props} />);
}
