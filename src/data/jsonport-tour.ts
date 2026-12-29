/**
 * The recorded tour of JSONPort. `wide` and `square` are the seconds at which each
 * tool opens in the two clips. scripts/record-jsonport.mjs prints them.
 */
export const tour = [
  { name: 'Explore', detail: 'Search and browse a document', wide: 0, square: 0 },
  { name: 'Diff', detail: 'See what changed between two files', wide: 7.783, square: 4.9 },
  { name: 'XML', detail: 'Check it and turn it into JSON', wide: 12.6, square: 9.383 },
  { name: 'JSON to CSV', detail: 'Get a table ready for a spreadsheet', wide: 18.067, square: 14.717 },
  { name: 'JWT Decoder', detail: 'Read a token and verify its signature', wide: 22.917, square: 19.267 },
];
