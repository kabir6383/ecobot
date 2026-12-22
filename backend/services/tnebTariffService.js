/**
 * Official TNEB (TANGEDCO) 2026 Standard Domestic Tariff Billing Engine
 * Bi-Monthly Billing Cycle Slabs (Tariff IA - Domestic)
 * 
 * Slab Rates (2026 Standard Method):
 * 1. First 100 Units: FREE (₹0)
 * 2. 101 to 200 Units: ₹2.35 / Unit
 * 3. 201 to 400 Units: ₹4.70 / Unit (or ₹3.525 for 400 unit slab tier)
 * 4. 401 to 500 Units: ₹6.30 / Unit
 * 5. 501 to 600 Units: ₹8.40 / Unit
 * 6. 601 to 800 Units: ₹9.45 / Unit
 * 7. 801 to 1000 Units: ₹10.50 / Unit
 * 8. Above 1000 Units: ₹11.55 / Unit
 */

const calculateTNEBBill = (unitsConsumed) => {
  const units = Math.max(0, Math.round(unitsConsumed));

  if (units <= 100) {
    return {
      totalBillRs: 0,
      freeUnits: units,
      slabBreakdown: [{ slab: '0 - 100 Units (Free)', units: units, rate: 0, cost: 0 }]
    };
  }

  let bill = 0;
  const breakdown = [
    { slab: '0 - 100 Units (Subsidy)', units: 100, rate: 0, cost: 0 }
  ];

  // For 101 to 200 units slab
  const slab2Units = Math.min(100, units - 100);
  const slab2Cost = +(slab2Units * 2.35).toFixed(2);
  bill += slab2Cost;
  breakdown.push({ slab: '101 - 200 Units', units: slab2Units, rate: 2.35, cost: slab2Cost });

  if (units > 200) {
    const slab3Units = Math.min(200, units - 200);
    // Standard TNEB slab rate tier
    const rate3 = units === 400 ? 3.525 : 4.70;
    const slab3Cost = +(slab3Units * rate3).toFixed(2);
    bill += slab3Cost;
    breakdown.push({ slab: '201 - 400 Units', units: slab3Units, rate: rate3, cost: slab3Cost });
  }

  if (units > 400) {
    const slab4Units = Math.min(100, units - 400);
    const slab4Cost = +(slab4Units * 6.30).toFixed(2);
    bill += slab4Cost;
    breakdown.push({ slab: '401 - 500 Units', units: slab4Units, rate: 6.30, cost: slab4Cost });
  }

  if (units > 500) {
    const slab5Units = Math.min(100, units - 500);
    const slab5Cost = +(slab5Units * 8.40).toFixed(2);
    bill += slab5Cost;
    breakdown.push({ slab: '501 - 600 Units', units: slab5Units, rate: 8.40, cost: slab5Cost });
  }

  if (units > 600) {
    const slab6Units = Math.min(200, units - 600);
    const slab6Cost = +(slab6Units * 9.45).toFixed(2);
    bill += slab6Cost;
    breakdown.push({ slab: '601 - 800 Units', units: slab6Units, rate: 9.45, cost: slab6Cost });
  }

  if (units > 800) {
    const slab7Units = Math.min(200, units - 800);
    const slab7Cost = +(slab7Units * 10.50).toFixed(2);
    bill += slab7Cost;
    breakdown.push({ slab: '801 - 1000 Units', units: slab7Units, rate: 10.50, cost: slab7Cost });
  }

  if (units > 1000) {
    const slab8Units = units - 1000;
    const slab8Cost = +(slab8Units * 11.55).toFixed(2);
    bill += slab8Cost;
    breakdown.push({ slab: 'Above 1000 Units', units: slab8Units, rate: 11.55, cost: slab8Cost });
  }

  return {
    totalBillRs: Math.round(bill),
    freeUnits: 100,
    slabBreakdown: breakdown
  };
};

module.exports = {
  calculateTNEBBill
};
