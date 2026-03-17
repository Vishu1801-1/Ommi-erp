import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, addDays } from "date-fns";
import type { Product, ProductCosting } from "@shared/schema";

export default function CostingPriceCardPage() {
  const params = new URLSearchParams(window.location.search);
  const costingId = params.get("costingId");
  const productId = params.get("productId");

  const { data: costing, isLoading: costingLoading } = useQuery<ProductCosting>({
    queryKey: ["/api/product-costing", costingId],
    queryFn: () =>
      fetch(`/api/product-costing/${costingId}`, { credentials: "include" }).then(r => r.json()),
    enabled: !!costingId,
  });

  const { data: product, isLoading: productLoading } = useQuery<Product>({
    queryKey: ["/api/products", productId],
    queryFn: () =>
      fetch(`/api/products/${productId}`, { credentials: "include" }).then(r => r.json()),
    enabled: !!productId,
  });

  const isLoading = costingLoading || productLoading;

  useEffect(() => {
    if (!isLoading && costing && product) {
      const t = setTimeout(() => window.print(), 700);
      return () => clearTimeout(t);
    }
  }, [isLoading, costing, product]);

  if (!costingId || !productId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Missing costingId or productId parameters.</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-muted-foreground">Preparing price card…</div>
      </div>
    );
  }

  if (!costing || !product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Could not load costing or product data.</p>
      </div>
    );
  }

  const finalisedPrice = parseFloat(String(costing.finalisedCostPerPiece || 0));
  const finalisedPriceKg = parseFloat(String(costing.finalisedCostPerKg || 0));
  const today = new Date();
  const validUntil = addDays(today, 30);

  const details = [
    { label: "Part Number", value: product.partNumber || "—" },
    { label: "Description", value: product.partName || product.partDescription || "—" },
    { label: "Material Grade", value: (product as any).materialGrade || "As per drawing" },
    { label: "Heat Treatment", value: (product as any).htProcess || "As per spec" },
    { label: "Price / kg", value: finalisedPriceKg > 0 ? `₹ ${finalisedPriceKg.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—" },
    { label: "Costing Version", value: `v${costing.version}` },
    { label: "Delivery Terms", value: "Ex-Works, Ommi Plant" },
    { label: "Valid Until", value: format(validUntil, "d MMMM yyyy") },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700;800&display=swap');

        @page { size: A5 landscape; margin: 0; }
        * { margin: 0; padding: 0; box-sizing: border-box; }

        :root {
          --of-dark: #222222;
          --of-saffron: #FF9933;
          --of-green: #138808;
          --of-cream: #d8d2c8;
          --of-saffron-soft: #e8a35c;
          --of-green-soft: #3d8a33;
          --dark-text: #1a1917;
          --subtle-text: #4d4842;
          --medium-gray: #6b6560;
          --border: #d4cfc7;
          --table-alt: #f3f1ee;
          --saffron-tint: #fff3e5;
        }

        .pc-body {
          font-family: 'Poppins', sans-serif;
          background: #e8e5e0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding: 20px 0;
        }

        .pc-page {
          width: 210mm;
          height: 148mm;
          background: white;
          position: relative;
          box-shadow: 0 4px 30px rgba(0,0,0,0.15);
          display: flex;
          flex-direction: column;
        }

        .pc-page::before {
          content: '';
          position: absolute;
          top: 28mm;
          bottom: 10mm;
          left: 4mm;
          right: 4mm;
          border: 0.5mm solid var(--of-saffron-soft);
          pointer-events: none;
          z-index: 1;
        }
        .pc-page::after {
          content: '';
          position: absolute;
          top: 28mm;
          bottom: 10mm;
          left: 5.4mm;
          right: 5.4mm;
          border: 0.5mm solid var(--of-green-soft);
          pointer-events: none;
          z-index: 1;
        }
        .pc-border-mid {
          position: absolute;
          top: 28mm;
          bottom: 10mm;
          left: 4.7mm;
          right: 4.7mm;
          border: 0.5mm solid var(--of-cream);
          pointer-events: none;
          z-index: 1;
        }

        .pc-header {
          background: var(--of-dark);
          padding: 3.5mm 12mm;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          z-index: 2;
          flex-shrink: 0;
        }
        .pc-header-logo { height: 14mm; width: auto; }
        .pc-header-title {
          font-weight: 700;
          font-size: 11pt;
          color: white;
          letter-spacing: 1.5px;
          text-align: right;
        }
        .pc-header-sub {
          font-size: 7pt;
          font-weight: 300;
          color: #a09890;
          letter-spacing: 0.5px;
          text-align: right;
          margin-top: 1mm;
        }

        .pc-content {
          padding: 4mm 12mm 3mm 12mm;
          position: relative;
          z-index: 2;
          flex: 1;
          display: flex;
          gap: 8mm;
        }

        .pc-left {
          flex: none;
          width: 68mm;
          display: flex;
          flex-direction: column;
          gap: 2mm;
        }

        .pc-right {
          flex: 1;
        }

        .pc-section-label {
          font-size: 6.5pt;
          font-weight: 700;
          color: var(--of-saffron);
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 1.5mm;
        }

        .pc-price-box {
          background: var(--saffron-tint);
          border: 0.3mm solid var(--of-saffron-soft);
          border-radius: 1.5mm;
          padding: 3mm 4mm;
          text-align: center;
          margin-bottom: 3mm;
        }
        .pc-price-label {
          font-size: 6.5pt;
          font-weight: 600;
          color: var(--medium-gray);
          text-transform: uppercase;
          letter-spacing: 0.6px;
          margin-bottom: 1mm;
        }
        .pc-price-value {
          font-size: 22pt;
          font-weight: 800;
          color: var(--of-dark);
          letter-spacing: 0.5px;
          line-height: 1;
        }
        .pc-price-unit {
          font-size: 7pt;
          color: var(--subtle-text);
          margin-top: 1mm;
          font-weight: 400;
        }

        .pc-detail-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          padding: 0.8mm 0;
          border-bottom: 0.1mm solid var(--border);
        }
        .pc-detail-label {
          font-size: 6.5pt;
          font-weight: 600;
          color: var(--medium-gray);
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }
        .pc-detail-value {
          font-size: 8pt;
          font-weight: 700;
          color: var(--dark-text);
          text-align: right;
          max-width: 55mm;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .pc-divider {
          height: 0.3mm;
          background: var(--of-saffron);
          margin: 2mm 0;
          opacity: 0.6;
        }

        .pc-fine-print {
          font-size: 5.5pt;
          font-weight: 300;
          color: var(--medium-gray);
          line-height: 1.5;
          margin-top: 1.5mm;
          font-style: italic;
        }

        .pc-footer {
          background: var(--of-dark);
          padding: 2mm 12mm;
          display: flex;
          justify-content: space-between;
          position: relative;
          z-index: 2;
          flex-shrink: 0;
        }
        .pc-footer::before {
          content: '';
          position: absolute;
          top: -0.5mm;
          left: 0;
          right: 0;
          height: 0.5mm;
          background: var(--of-saffron);
        }
        .pc-footer span {
          font-size: 5pt;
          font-weight: 300;
          color: #908a82;
        }

        .no-print { display: flex; }
        @media print {
          .no-print { display: none !important; }
          .pc-body { background: none; padding: 0; gap: 0; }
          .pc-page { box-shadow: none; }
        }
      `}</style>

      <div className="no-print items-center gap-3 px-4 py-2 border-b bg-background">
        <button onClick={() => window.print()} className="px-4 py-1.5 bg-primary text-primary-foreground rounded text-sm font-medium">
          Print / Save PDF
        </button>
        <button onClick={() => window.close()} className="px-4 py-1.5 border rounded text-sm">
          Close
        </button>
      </div>

      <div className="pc-body">
        <div className="pc-page">
          <div className="pc-border-mid" />

          <div className="pc-header">
            <img src="/ommi-forge-logo.png" className="pc-header-logo" alt="Ommi Forge" />
            <div>
              <div className="pc-header-title">PRICING REFERENCE</div>
              <div className="pc-header-sub">Confidential — Commercial Use Only</div>
            </div>
          </div>

          <div className="pc-content">
            <div className="pc-left">
              <div className="pc-section-label">Confirmed Price</div>
              <div className="pc-price-box">
                <div className="pc-price-label">Unit Price (Ex-GST)</div>
                <div className="pc-price-value">
                  ₹ {finalisedPrice > 0 ? finalisedPrice.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—"}
                </div>
                <div className="pc-price-unit">per piece</div>
              </div>
              <p className="pc-fine-print">
                All prices exclusive of GST at prevailing rates. Subject to revision at time of order confirmation per standard T&amp;C.
              </p>
            </div>

            <div className="pc-right">
              <div className="pc-section-label">Product & Terms</div>
              <div className="pc-divider" />
              {details.map(d => (
                <div className="pc-detail-row" key={d.label}>
                  <span className="pc-detail-label">{d.label}</span>
                  <span className="pc-detail-value">{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pc-footer">
            <span>Ommi Forge Pvt. Ltd. | Malur, Kolar District, Karnataka 563130 | ISO 9001</span>
            <span>v{costing.version} | {format(today, "d MMM yyyy")}</span>
          </div>
        </div>
      </div>
    </>
  );
}
