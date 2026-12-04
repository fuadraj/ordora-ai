import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { createServer } from "vite";

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
  logLevel: "silent",
});

after(async () => {
  await vite.close();
});

const { SAMPLE_NEW_ORDER_DATA } = await vite.ssrLoadModule(
  "/src/data/newOrderOptions.ts"
);
const { calculateOrderSummary, getShortUnitLabel, validateStep } =
  await vite.ssrLoadModule("/src/utils/newOrderValidation.ts");
const { analyzeOrder } = await vite.ssrLoadModule(
  "/src/utils/orderAnalysisEngine.ts"
);

describe("New Order calculation and validation", () => {
  it("calculates Pieces (pcs) orders accurately and matches analysis engine", () => {
    const piecesOrder = {
      ...SAMPLE_NEW_ORDER_DATA,
      totalQuantity: "10000",
      unitOfMeasurement: "Pieces (pcs)",
      targetFobPrice: "4.50",
      fabricCostPerPiece: "2.00",
      cmCostPerPiece: "1.00",
      accessoriesCostPerPiece: "0.30",
      otherCostPerPiece: "0.20",
    };

    const summary = calculateOrderSummary(piecesOrder);
    const analysis = analyzeOrder(piecesOrder);

    assert.equal(summary.quantityNum, 10000);
    assert.equal(summary.effectivePieces, 10000);
    assert.equal(summary.unitCostTotal, 3.5);
    assert.equal(summary.unitMargin, 1.0);
    assert.equal(summary.totalOrderValue, 45000);
    assert.equal(summary.estimatedTotalProfit, 10000);
    assert.equal(getShortUnitLabel(piecesOrder.unitOfMeasurement), "pcs");

    assert.equal(
      summary.effectivePieces,
      analysis.profitability.normalizedPieces
    );
    assert.equal(
      summary.totalOrderValue,
      analysis.profitability.totalEstimatedOrderValue
    );
    assert.equal(
      summary.estimatedTotalProfit,
      analysis.profitability.totalEstimatedNetProfit
    );
  });

  it("normalizes Dozens (dz) once by 12 and matches analysis engine financials", () => {
    const dozensOrder = {
      ...SAMPLE_NEW_ORDER_DATA,
      totalQuantity: "1000",
      unitOfMeasurement: "Dozens (dz)",
      sizeBreakdown: {
        xs: "80",
        s: "180",
        m: "300",
        l: "260",
        xl: "120",
        xxl: "60",
      },
      targetFobPrice: "4.50",
      fabricCostPerPiece: "2.00",
      cmCostPerPiece: "1.00",
      accessoriesCostPerPiece: "0.30",
      otherCostPerPiece: "0.20",
    };

    const summary = calculateOrderSummary(dozensOrder);
    const analysis = analyzeOrder(dozensOrder);

    assert.equal(summary.quantityNum, 1000);
    assert.equal(summary.effectivePieces, 12000);
    assert.equal(summary.sizeBreakdownSum, 1000);
    assert.equal(summary.sizeMatchesTotal, true);
    assert.equal(summary.totalOrderValue, 54000);
    assert.equal(summary.estimatedTotalProfit, 12000);
    assert.equal(getShortUnitLabel(dozensOrder.unitOfMeasurement), "dz");

    assert.equal(
      summary.effectivePieces,
      analysis.profitability.normalizedPieces
    );
    assert.equal(
      summary.totalOrderValue,
      analysis.profitability.totalEstimatedOrderValue
    );
    assert.equal(
      summary.estimatedTotalProfit,
      analysis.profitability.totalEstimatedNetProfit
    );
  });

  it("rejects fractional totalQuantity values in validateStep(2)", () => {
    for (const badQty of ["100.5", "0.25", "12.1"]) {
      const order = {
        ...SAMPLE_NEW_ORDER_DATA,
        totalQuantity: badQty,
      };
      const errors = validateStep(2, order);
      assert.ok(errors.totalQuantity, `Expected error for ${badQty}`);
      assert.match(errors.totalQuantity, /whole number/i);
    }
  });

  it("accepts valid integer totalQuantity and matching size breakdown for pcs and dz", () => {
    const validSizes = {
      xs: "80",
      s: "180",
      m: "300",
      l: "260",
      xl: "120",
      xxl: "60",
    };

    const pcsErrors = validateStep(2, {
      ...SAMPLE_NEW_ORDER_DATA,
      totalQuantity: "1000",
      unitOfMeasurement: "Pieces (pcs)",
      sizeBreakdown: validSizes,
    });
    assert.deepEqual(pcsErrors, {});

    const dzErrors = validateStep(2, {
      ...SAMPLE_NEW_ORDER_DATA,
      totalQuantity: "1000",
      unitOfMeasurement: "Dozens (dz)",
      sizeBreakdown: validSizes,
    });
    assert.deepEqual(dzErrors, {});
  });
});
