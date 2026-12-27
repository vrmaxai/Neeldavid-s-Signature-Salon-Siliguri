/* =====================================================================
   ROOT LAYOUT — Neeldavid's Signature Salon, Siliguri
   Lower Ground Floor, Planet Mall, Sevoke Rd, Siliguri, West Bengal 734001
   ===================================================================== */

export const metadata = {
  title: "Neeldavid's Signature Salon, Siliguri | AI Review Generator",
  description:
    "Share your experience with Neeldavid's Signature Salon on Lower Ground Floor, Planet Mall, Sevoke Rd, near Cosmos Mall, Siliguri — unisex haircuts & blowouts, highlights & balayage, keratin & smoothening, Hair Botox & Nanoplastia, hair spa, men's cuts & beard grooming, glass-skin facials & D-tan, bridal/party makeup and nail art.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f7f4ee",
        }}
      >
        {children}
      </body>
    </html>
  );
}
