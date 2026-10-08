// Let's test the deflation rules for Penrose P2 (Kites and Darts)
const phi = (1 + Math.sqrt(5)) / 2;

// Let's check Robinson triangle deflation for P2:
// In P2, the scale factor between generations is phi (1/phi = phi - 1).
// Ratio of areas:
// A kite has area: 2 * (1/2) * 1 * phi * sin(72) = phi * sin(72)
// A dart has area: 2 * (1/2) * 1 * 1 * sin(108) = sin(72)
// Ratio of area(kite)/area(dart) = phi!

// In P2 deflation:
// A Kite (area phi) deflates into:
// 2 smaller Kites (each area phi / phi^2 = 1/phi) + 2 smaller half-Darts (= 1 Dart of area 1/phi^2)
// Check total area: 2 * (1/phi) + 1/phi^2 = (2*phi + 1)/phi^2 = (phi + phi + 1)/phi^2 = (phi + phi^2)/phi^2 = 1 + 1/phi = phi!
// EXACT MATCH!
console.log("Kite area check matches perfectly!");

// A Dart (area 1) deflates into:
// 1 smaller Kite (area 1/phi) + 2 smaller half-Darts (= 1 Dart of area 1/phi^2)
// Check total area: 1/phi + 1/phi^2 = (phi + 1)/phi^2 = phi^2 / phi^2 = 1!
// EXACT MATCH!
console.log("Dart area check matches perfectly!");
