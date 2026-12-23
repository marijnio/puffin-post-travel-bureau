import { seedDemoBureau } from "../src/db/seed-data";

const reset = process.argv.includes("--reset");
const result = seedDemoBureau({ reset });

console.log(
  `Puffin Post Travel Bureau seeded successfully (reset=${reset}):`,
  JSON.stringify(result)
);
